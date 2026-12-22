const branchIds=['mohammadiyah','nuzhah','khurais','wadi','khobar','abha','makkah','taif','other'];
const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const reply=(v,status=200)=>Response.json(v,{status,headers});
const fail=(status)=>reply({error:status},status);
const isDate=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
async function digest(str){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
function cleanRecord(r,branch){
 if(!r||!r.data||!isDate(r.data.date)||!Array.isArray(r.ticks)||!Array.isArray(r.paths)||!r.paths.length||!['ar','en'].includes(r.lang)||!/^[-a-f0-9]{36}$/.test(r.nonce))return;
 const data={};
 for(const [k,n] of Object.entries({date:10,order:28,vehicle:42,plate:22,km:10,tech:55,issue:650,advice:650,custom:36})){
  if(typeof r.data[k]!=='string'||r.data[k].length>n)return;
  data[k]=r.data[k].trim()
 }
 if(!data.tech||!(data.plate||data.order)||branch==='other'&&!data.custom)return;
 if(branch!=='other')data.custom='';
 const paths=r.paths;
 if(paths.length>1200||!paths.every(line=>Array.isArray(line)&&line.length>=2&&line.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isInteger(v)&&Math.abs(v)<=10000))))return;
 const input=new Set(r.ticks);
 const selected=Array.from({length:8},(_,i)=>i).filter(i=>input.has('s'+i));
 if(!selected.length)return;
 const hold=input.has('hold');
 if(hold&&!data.issue)return;
 const ticks=selected.map(i=>'s'+i);
 if(hold)ticks.push('hold');
 selected.push(8);
 let checked=0,total=0,excluded=0;
 for(const i of selected)for(let j=0;j<(i===8?6:4);j++){
  const id='c'+i+j;
  if(['c82','c11','c72'].includes(id)&&input.has('na'+id)){ticks.push('na'+id);excluded++;continue}
  total++;
  if(input.has(id)){checked++;ticks.push(id)}
 }
 if(!hold&&checked!==total)return;
 return {version:1,branch,data,ticks,selected,paths,hold,checked,total,excluded,lang:r.lang,nonce:r.nonce}
}
const prefix=(branch,date)=>'inspections/'+branch+'/'+date.replaceAll('-','/')+'/';
async function archive(req,env){
 if(req.method!=='POST')return fail(405);
 if(!env.BUCKET||!env.INSPECTION_LINKS)return fail(503);
 const key=req.headers.get('x-inspection-link')||'';
 if(!/^[A-Za-z0-9_-]{32}$/.test(key))return fail(403);
 const links=JSON.parse(env.INSPECTION_LINKS);
 const fingerprint=await digest(key);
 const mode=fingerprint===links.office?'office':fingerprint===links.submit?'submit':null;
 if(!mode)return fail(403);
 const branch=req.headers.get('x-branch-id');
 if(Number(req.headers.get('content-length')||0)>900000)return fail(413);
 let arg;
 try{const s=await req.text();if(s.length>900000)return fail(413);arg=JSON.parse(s)}catch{return fail(400)}
 const store=env.BUCKET;
 if(!arg||typeof arg!=='object')return fail(400);
 if(arg.action==='verify')return arg.mode===mode?reply({valid:true}):fail(403);
 if(!branchIds.includes(branch))return fail(403);
 if(mode==='submit'&&arg.action!=='save')return fail(403);
 if(mode==='office'&&!['list','get'].includes(arg.action))return fail(403);
 if(arg.action==='save'){
  const record=cleanRecord(arg.record,branch);
  if(!record)return fail(422);
  const id=await digest(JSON.stringify({...record,lang:undefined}));
  const name=prefix(branch,record.data.date)+id+'.json';
  const savedAt=new Date().toISOString();
  const {order,plate,tech,custom}=record.data;
  const meta={order,plate,tech,custom,hold:record.hold,services:record.selected.slice(0,-1),savedAt};
  const out=await store.put(name,JSON.stringify({...record,id,savedAt}),{
   onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'},
   customMetadata:{summary:encodeURIComponent(JSON.stringify(meta))}
  });
  if(!out&&!await store.head(name))return fail(503);
  return reply({id,branch,date:record.data.date,duplicate:!out});
 }
 if(arg.action==='get'){
  if(!isDate(arg.date)||typeof arg.id!=='string'||!/^[a-f0-9]{64}$/.test(arg.id))return fail(400);
  const item=await store.get(prefix(branch,arg.date)+arg.id+'.json');
  if(!item)return fail(404);
  return new Response(item.body,{headers:{...headers,'Content-Type':'application/json'}})
 }
 if(arg.action==='list'){
  if(typeof arg.period!=='string'||!/^20\d\d(?:-(?:0[1-9]|1[0-2])(?:-\d\d)?)?$/.test(arg.period)||(arg.period.length===10&&!isDate(arg.period)))return fail(400);
  const pre=prefix(branch,arg.period);
  const opt={prefix:pre,limit:200,include:['customMetadata']};
  if(arg.cursor){
   if(typeof arg.cursor!=='string'||arg.cursor.length>4096)return fail(400);
   opt.cursor=arg.cursor
  }
  const result=await store.list(opt);
  const rows=result.objects.filter(o=>o.key.startsWith(pre)).map(o=>{
   const parts=o.key.split('/');
   const id=parts.at(-1).slice(0,-5),date=parts.slice(2,5).join('-');
   let summary={savedAt:o.uploaded};
   if(o.customMetadata?.summary)summary=JSON.parse(decodeURIComponent(o.customMetadata.summary));
   return {...summary,date,id}
  });
  return reply({rows,cursor:result.truncated?result.cursor:null})
 }
 return fail(400)
}
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path==='/api/records'){
   try{return await archive(request,env)}catch{return fail(503)}
  }
  if(!['GET','HEAD'].includes(request.method))return fail(405);
  const file=assets[path==='/admin'?'/admin.html':['/','/branches'].includes(path)?'/index.html':path];
  if(!Array.isArray(file))return fail(404);
  const [mime,b64]=file;
  const raw=atob(b64),data=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
  return new Response(request.method==='HEAD'?null:data,{headers:{...headers,'content-type':mime,'cache-control':mime.startsWith('font')?'public, max-age=86400':'no-cache'}})
 }
};
