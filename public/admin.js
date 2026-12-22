'use strict';
let records=[],viewId=0,reportURL,lastLoaded=null;
const short=['زيت المحرك والفلتر','زيت القير والفلتر','سائل الفرامل','خرط الهوبات','سائل التبريد','زيت الدركسون','تنظيف البخاخات','تنظيف الثروتل'];
const labels={
 heading:['سجل فحوصات الفروع','Branch inspection records'],
 summary:['التقارير الموقّعة حسب الفرع وتاريخ الفحص. يتحدّث السجل تلقائيًا كل 30 ثانية.','Signed reports by branch and inspection date. Refreshes every 30 seconds.'],
 refreshText:['تحديث السجلات','Refresh records'],branchTitle:['الفرع','Branch'],yearTitle:['السنة','Year'],monthTitle:['الشهر','Month'],dayTitle:['اليوم','Day'],
 today:['عرض اليوم','Today'],totalLabel:['إجمالي التقارير','Total reports'],doneLabel:['فحوصات مكتملة','Completed inspections'],holdLabel:['تسليم موقوف','Release on hold'],close:['إغلاق التقرير','Close report'],download:['حفظ PDF','Save PDF']
};
function options(id,max,sel){
 const el=$(id);el.replaceChildren(new Option(words('الكل','All'),''));
 for(let i=1;i<=max;i++){const n=String(i).padStart(2,'0');el.add(new Option(n,n))}
 el.value=+sel<=max?sel:'';if(el.selectedIndex<0)el.selectedIndex=0
}
function days(d){
 const m=$('month').value;
 options('day',m?new Date(Date.UTC(+$('year').value,+m,0)).getUTCDate():0,d);
 $('day').disabled=!m
}
function setDate([y,m,d]){$('year').value=y;options('month',12,m);days(d)}
function period(){return ['year','month','day'].map(k=>$(k).value).filter(Boolean).join('-')}
function language(){
 document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';
 $('language').textContent=words('English','العربية');
 for(const [id,pair] of Object.entries(labels))$(id).textContent=words(...pair);
 document.title=words('أوتو لوب | سجل الفروع','Auto Lube | Branch records');
 $('findRecord').placeholder=words('بحث برقم اللوحة أو أمر العمل أو اسم الفني','Search by plate, work order or technician');
 $('findRecord').setAttribute('aria-label',$('findRecord').placeholder);
 const b=$('viewBranch').value;
 $('viewBranch').replaceChildren(...branches.map(v=>new Option(branchLabel(v),v)));$('viewBranch').value=b;
 if($('month').options.length)setDate(['year','month','day'].map(k=>$(k).value))
}
function rowEl(tag,txt,cls=''){const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n}
function display(){
 const clean=v=>String(v).normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632);
 const q=clean($('findRecord').value);
 const hits=records.filter(r=>[r.order,r.plate,r.tech,r.custom,r.id,branchLabel(r.branch)].some(v=>clean(v||'').includes(q)));
 $('resultCount').textContent=words('التقارير المعروضة ','Showing ')+hits.length+words(' من ',' of ')+records.length;
 const held=hits.filter(v=>v.hold).length;
 $('numTotal').textContent=hits.length;$('numHeld').textContent=held;$('numDone').textContent=hits.length-held;
 $('updated').textContent=lastLoaded?words('آخر تحديث ','Updated ')+clock(lastLoaded):'';
 const area=$('results');area.replaceChildren();let previous;
 if(!hits.length)area.append(rowEl('p',q?words('لا توجد نتائج مطابقة للبحث.','No matching reports.'):words('لا توجد تقارير للفترة والفروع المحددة.','No reports for the selected branches and dates.'),'empty'));
 for(const r of hits){
  if(r.date!==previous){area.append(rowEl('h3',r.date.replaceAll('-',' / '),'dateHeading'));previous=r.date}
  const row=rowEl('div','','entry'),info=rowEl('div','','details'),button=rowEl('button',words('فتح التقرير','Open report'),'btn');
  info.append(rowEl('strong',[r.custom||branchLabel(r.branch),r.order||'',r.plate||''].filter(Boolean).join('  •  ')));
  const text=[r.tech,(r.services||[]).map(i=>en?enShort[i]:short[i]).join(en?', ':'، '),clock(r.savedAt)].filter(Boolean).join('  •  ');
  info.append(rowEl('p',text,'small'));
  const status=rowEl('span',r.hold?tr('التسليم موقوف'):tr('اكتمل الفحص'),r.hold?'error':'ok');
  button.type='button';button.onclick=()=>openRecord(r,button);row.append(info,status,button);area.append(row)
 }
}
function clock(t){return new Date(t).toLocaleTimeString('en-GB',{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit',second:'2-digit'})}
async function queryArchive(quiet=false){
 if(quiet&&($('refresh').disabled||document.hidden||$('report').open||document.activeElement?.closest('.entry')))return;
 const current=++viewId,filter=period(),selected=$('viewBranch').value;
 $('refresh').disabled=true;
 if(!quiet){lastLoaded=null;records=[];$('metrics').hidden=true;$('results').replaceChildren();note('updated','');note('resultCount','');note('listNotice',words('جارٍ تحميل السجلات…','Loading records…'))}
 try{
  const found=[];
  await Promise.all((selected?[selected]:branches.slice(1)).map(async branch=>{
   let cursor=null;
   do{
    const response=await callArchive(branch,{action:'list',period:filter,cursor});
    if(current!==viewId)return;
    if(!Array.isArray(response.rows))throw Error();
    for(const row of response.rows)found.push({...row,branch});
    cursor=response.cursor
   }while(cursor)
  }));
  if(current!==viewId)return;
  records=found.sort((a,b)=>b.date.localeCompare(a.date)||String(b.savedAt).localeCompare(String(a.savedAt)));
  lastLoaded=Date.now();note('listNotice','');$('metrics').hidden=false;display()
 }catch(err){if(viewId===current){if(err.status===403){records=[];$('results').replaceChildren();$('metrics').hidden=true}note('listNotice',archiveError(err),'error')}}
 finally{if(viewId===current)$('refresh').disabled=false}
}
async function openRecord(row,btn){
 const current=viewId;btn.disabled=true;note('listNotice','');
 try{
  const branch=row.branch;
  const rec=await callArchive(branch,{action:'get',date:row.date,id:row.id});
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
  $('close').textContent=tr('إغلاق التقرير');$('download').hidden=false;
  $('report').showModal();$('report').scrollTop=0
 }catch(e){if(current===viewId){note('listNotice',archiveError(e),'error');$('listNotice').scrollIntoView({block:'center'})}}
 finally{btn.disabled=false}
}
activate('office',()=>{
 language();
 for(let i=2099;i>=2000;i--)$('year').add(new Option(i,i));
 setDate(today().split('-'));
 $('language').onclick=()=>{en=!en;try{localStorage.setItem('autolube-lang',en?'en':'ar')}catch{}language();queryArchive()};
 $('today').onclick=()=>{setDate(today().split('-'));$('findRecord').value='';queryArchive()};
 $('refresh').onclick=()=>queryArchive();
 $('viewBranch').onchange=$('day').onchange=()=>queryArchive();
 $('year').onchange=$('month').onchange=()=>{days($('day').value);queryArchive()};
 $('findRecord').oninput=()=>{if(lastLoaded)display()};
 $('close').onclick=()=>$('report').close();
 $('report').onclose=()=>{if(reportURL)URL.revokeObjectURL(reportURL);$('pages').replaceChildren()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)queryArchive(true)});
 setInterval(()=>queryArchive(true),30000);
 queryArchive()
});
