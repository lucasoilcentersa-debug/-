'use strict';
const branches=['','mohammadiyah','nuzhah','khurais','wadi','khobar','abha','makkah','taif','other'];
let draftId=crypto.randomUUID(),candidate=null,records=[],viewId=0,loading=false;
function newRecord(){draftId=crypto.randomUUID();candidate=null}
const words=(ar,english)=>en?english:ar;
function selectedId(){return branches[$('branch').selectedIndex]}
function branchLabel(id){return tr($('branch').options[branches.indexOf(id)].value)}
function note(id,text,kind=''){const el=$(id);el.textContent=text;el.className=kind}
function archiveError(e){
 if(e.status===403)return words('رمز الدخول غير صحيح لهذا الفرع.','The code does not match this branch.');
 if(e.status===422||e.status===400)return words('راجع بيانات الفحص والتاريخ.','Check the inspection details and date.');
 if(e.status===413)return words('حجم التوقيع كبير. امسحه ووقّع مرة أخرى.','Signature too large. Clear it and sign again.');
 return words('تعذّر الاتصال بسجل الفرع. حاول مرة أخرى.','Could not reach branch records. Try again.')
}
async function callArchive(branch,code,body){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),25000);
 try{
  const key=code.trim().replace(/[ -]/g,'').toUpperCase();
  if(!/^[A-Z2-9]{16}$/.test(key))throw {status:403};
  const res=await fetch('/api/records',{method:'POST',headers:{'Content-Type':'application/json','x-branch-id':branch,'x-branch-key':key},body:JSON.stringify(body),cache:'no-store',signal:ctl.signal});
  if(!res.ok)throw {status:res.status};
  return await res.json()
 }finally{clearTimeout(timer)}
}
function prepareArchive(data){
 const branch=selectedId();
 candidate={branch,record:{nonce:draftId,paths:JSON.parse(JSON.stringify(paths)),data:{...data,custom:branch==='other'?data.custom:''},lang:en?'en':'ar',ticks:checkedBoxes()}};
 $('close').textContent=tr('رجوع للتعديل');$('savePanel').hidden=false;$('archiveSave').hidden=false;
 $('saveCode').value='';$('download').hidden=true;
 $('saveTitle').textContent=data.branch+'  •  '+data.date;
 $('saveNote').textContent=branch==='other'?words('للفروع الأخرى استخدم رمز الإدارة.','Use the management code for other branches.'):words('لم يُحفظ التقرير في السجل بعد.','This report has not been archived yet.');
 note('saveResult','');
}
async function submitRecord(e){
 e.preventDefault();if(!candidate||loading)return;
 loading=true;$('saveButton').disabled=$('close').disabled=true;
 note('saveResult',words('جارٍ حفظ التقرير…','Saving report…'));
 try{
  const a=await callArchive(candidate.branch,$('saveCode').value,{action:'save',record:candidate.record});
  if(!a.id||a.branch!==candidate.branch||a.date!==candidate.record.data.date)throw Error();
  $('archiveSave').hidden=true;$('download').hidden=false;$('saveCode').value='';
  const msg=words('تم الحفظ في سجل الفرع','Saved to branch records')+'  •  '+candidate.record.data.branch+'  /  '+a.date.replaceAll('-','/')+'  •  '+a.id.slice(0,8);
  note('saveResult',msg,'ok');$('privacy').textContent=msg;
 }catch(err){
  note('saveResult',archiveError(err)+' '+words('لم يتم تأكيد الحفظ.','Save not confirmed.'),'error');
 }finally{loading=false;$('close').disabled=$('saveButton').disabled=false}
}
function archiveOptions(id,limit,sel){
 const s=$(id);s.replaceChildren(new Option(words('الكل','All'),''));
 for(let i=1;i<=limit;i++){let val=String(i).padStart(2,'0');s.add(new Option(val,val))}
 s.value=+sel<=limit?sel:'';if(s.selectedIndex<0)s.selectedIndex=0
}
function updateDays(day){
 const m=$('month').value,y=+$('year').value;
 archiveOptions('day',m?new Date(Date.UTC(y,+m,0)).getUTCDate():0,day);
 $('day').disabled=!m
}
function clearResults(){
 viewId++;records=[];$('results').replaceChildren();$('findRecord').value='';$('filterBox').hidden=true;note('listNotice','');$('listButton').disabled=false
}
function openArchive(){
 clearResults();
 $('viewBranch').replaceChildren(...Array.from($('branch').options,(opt,n)=>new Option(opt.textContent,branches[n])));
 $('viewBranch').selectedIndex=$('branch').selectedIndex;
 const [y,m,d]=(/^20\d\d-\d\d-\d\d$/.test($('date').value)?$('date').value:today()).split('-');
 $('year').replaceChildren();for(let i=2099;i>=2000;i--)$('year').add(new Option(i,i));
 $('year').value=y;archiveOptions('month',12,m);updateDays(d);
 $('viewCode').value='';$('archive').showModal();$('archive').scrollTop=0
}
function period(){return ['year','month','day'].map(k=>$(k).value).filter(Boolean).join('-')}
async function queryArchive(e){
 e.preventDefault();clearResults();
 const current=viewId,branch=$('viewBranch').value,code=$('viewCode').value,filter=period();
 $('listButton').disabled=true;note('listNotice',words('جارٍ تحميل السجلات…','Loading records…'));
 try{
  let cursor=null;const found=[];
  do{
   const response=await callArchive(branch,code,{action:'list',period:filter,cursor});
   if(current!==viewId)return;
   if(!Array.isArray(response.rows))throw Error();
   found.push(...response.rows);cursor=response.cursor
  }while(cursor);
  records=found.sort((a,b)=>b.date.localeCompare(a.date)||String(b.savedAt).localeCompare(String(a.savedAt)));
  note('listNotice',records.length?'':words('لا توجد تقارير لهذا الفرع في الفترة المحددة.','No reports for this branch in the selected period.'));
  $('filterBox').hidden=!records.length;displayRecords()
 }catch(err){if(viewId===current)note('listNotice',archiveError(err),'error')}
 finally{if(viewId===current)$('listButton').disabled=false}
}
function rowEl(tag,txt,cls=''){const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n}
function displayRecords(){
 const clean=v=>String(v).normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632);
 const q=clean($('findRecord').value);
 const hits=records.filter(r=>[r.order,r.plate,r.tech,r.custom,r.id].some(v=>clean(v||'').includes(q)));
 $('resultCount').textContent=words('نتائج البحث ','Showing ')+hits.length+words(' من ',' of ')+records.length;
 const area=$('results');area.replaceChildren();let previous;
 for(const r of hits){
  if(r.date!==previous){area.append(rowEl('h3',r.date.replaceAll('-',' / '),'dateHeading'));previous=r.date}
  const row=rowEl('div','','entry'),info=rowEl('div',''),button=rowEl('button',words('فتح التقرير','Open report'),'btn');
  info.append(rowEl('strong',[r.order,r.plate,r.custom].filter(Boolean).join('  •  ')||r.id.slice(0,8)));
  const text=[r.tech,(r.services||[]).map(i=>en?enShort[i]:short[i]).join(en?', ':'، '),new Date(r.savedAt).toLocaleTimeString('en-GB',{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit'})].filter(Boolean).join('  •  ');
  info.append(rowEl('p',text,'small'),rowEl('span',r.hold?tr('التسليم موقوف'):tr('اكتمل الفحص'),r.hold?'error':'ok'));
  button.type='button';button.onclick=()=>openRecord(r,button);row.append(info,button);area.append(row)
 }
}
async function openRecord(row,btn){
 const current=viewId;btn.disabled=true;note('listNotice','');
 try{
  const branch=$('viewBranch').value;
  const rec=await callArchive(branch,$('viewCode').value,{action:'get',date:row.date,id:row.id});
  await document.fonts.ready;await $('brand').decode();
  if(current!==viewId)return;
  if(rec.id!==row.id||rec.branch!==branch)throw Error();
  const sig=document.createElement('canvas');sig.width=1100;sig.height=330;
  const ctx=sig.getContext('2d');ctx.strokeStyle='#102f60';ctx.lineWidth=5;ctx.lineCap=ctx.lineJoin='round';
  for(const path of rec.paths){ctx.beginPath();ctx.moveTo(...path[0]);for(const p of path)ctx.lineTo(...p);ctx.stroke()}
  rec.data.branch=branch==='other'?rec.data.custom:branchLabel(branch);
  const pages=makeReport({...rec,groups:en?enGroups:groups,signature:sig,logo:$('brand')});
  $('pages').replaceChildren(...pages.map((src,i)=>{const im=new Image();im.alt=tr('صفحة ')+(i+1);im.src=src;return im}));
  reportURL=URL.createObjectURL(pdfBlob(pages));$('download').href=reportURL;
  $('download').download='AutoLube-'+branch+'-'+row.date+'-'+row.id.slice(0,8)+'.pdf';
  $('close').textContent=tr('إغلاق التقرير');$('download').hidden=false;$('savePanel').hidden=true;
  $('report').showModal();$('report').scrollTop=0
 }catch(e){if(current===viewId){note('listNotice',archiveError(e),'error');$('listNotice').scrollIntoView({block:'center'})}}
 finally{btn.disabled=false}
}
function initArchive(){
 $('date').min='2000-01-01';$('date').max='2099-12-31';
 $('archiveOpen').onclick=openArchive;$('exitArchive').onclick=()=>$('archive').close();
 $('archive').onclose=()=>{clearResults();$('viewCode').value=''};
 $('viewBranch').onchange=()=>{$('viewCode').value='';clearResults()};
 $('year').onchange=$('month').onchange=()=>{updateDays($('day').value);clearResults()};
 $('day').onchange=$('viewCode').oninput=clearResults;
 $('findRecord').oninput=displayRecords;$('query').onsubmit=queryArchive;
 $('archiveSave').onsubmit=submitRecord;
 $('report').oncancel=e=>{if(loading)e.preventDefault()};
 $('report').addEventListener('close',()=>{$('saveCode').value='';candidate=null});

 const clearReceipt=()=>{$('privacy').textContent=tr('بعد المعاينة، احفظ التقرير برمز الفرع قبل بدء فحص جديد.')};
 $('sheet').addEventListener('input',clearReceipt);$('sheet').addEventListener('reset',clearReceipt);
 $('pad').addEventListener('pointerdown',clearReceipt);$('erase').addEventListener('click',clearReceipt)
}
