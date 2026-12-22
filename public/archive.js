'use strict';
let draftId=crypto.randomUUID(),candidate=null,loading=false,submitted=false;
function newRecord(){draftId=crypto.randomUUID();candidate=null;submitted=false}
function prepareArchive(data){
 const branch=branches[$('branch').selectedIndex];
 candidate={branch,record:{nonce:draftId,paths:JSON.parse(JSON.stringify(paths)),data:{...data,custom:branch==='other'?data.custom:''},lang:en?'en':'ar',ticks:checkedBoxes()}};
 $('close').textContent=tr('رجوع للتعديل');$('download').hidden=true;$('retry').hidden=true;
 note('saveResult','')
}
async function submitRecord(){
 if(!candidate||loading||submitted)return;
 loading=true;$('close').disabled=true;$('retry').hidden=true;
 note('saveResult',words('جارٍ إرسال التقرير إلى الإدارة…','Submitting report to management…'));
 try{
  const {branch,record}=candidate;
  const a=await callArchive(branch,{action:'save',record});
  if(!a.id||a.branch!==branch||a.date!==record.data.date)throw Error();
  submitted=true;
  try{sessionStorage.removeItem(key)}catch{}
  $('download').hidden=false;$('close').textContent=words('إغلاق وبدء فحص جديد','Close and start new inspection');
  const msg=words('تم الحفظ في سجل الإدارة','Saved to management records')+'  •  '+record.data.branch+'  /  '+a.date.replaceAll('-','/')+'  •  '+a.id.slice(0,8);
  note('saveResult',msg,'ok')
 }catch(err){
  note('saveResult',words('لم يتم تأكيد الإرسال. ','Submission unconfirmed. ')+archiveError(err),'error');
  $('retry').hidden=false
 }finally{loading=false;$('close').disabled=false}
}
function initArchive(){
 $('date').min='2000-01-01';$('date').max='2099-12-31';
 $('retry').onclick=submitRecord;
 $('report').oncancel=e=>{if(loading)e.preventDefault()};
}
