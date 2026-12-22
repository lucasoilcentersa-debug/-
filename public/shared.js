'use strict';
const $=id=>document.getElementById(id);
const words=(ar,english)=>en?english:ar;
const branches=['','mohammadiyah','nuzhah','khurais','wadi','khobar','abha','makkah','taif','other'];
const branchNames=['كل الفروع','جدة – المحمدية','جدة – النزهة','الرياض – خريص','الرياض – الوادي','الخبر','أبها','مكة المكرمة','الطائف','فرع آخر'];
function branchLabel(id){return id?tr(branchNames[branches.indexOf(id)]):words('كل الفروع','All branches')}
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh'}).format(new Date())}
function note(id,text,kind=''){const el=$(id);el.textContent=text;el.className=kind}
function archiveError(e){
 if(e.status===403)return words('الرابط غير صالح. افتح الرابط الجديد كاملًا.','Invalid link. Open the full updated link.');
 if(e.status===422||e.status===400)return words('راجع بيانات الفحص والتاريخ.','Check the inspection details and date.');
 if(e.status===413)return words('حجم التوقيع كبير. امسحه ووقّع مرة أخرى.','Signature too large. Clear it and sign again.');
 return words('تعذّر الاتصال بالسجل. حاول مرة أخرى.','Could not reach the archive. Try again.')
}
const access=location.hash.substring(1);
let ready=false;
window.addEventListener('hashchange',()=>location.reload());
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
async function callArchive(branch,body){
 if(!/^[A-Za-z0-9_-]{32}$/.test(access))throw {status:403};
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),25000);
 try{
  const res=await fetch('/api/records',{method:'POST',headers:{'Content-Type':'application/json','x-branch-id':branch,'x-inspection-link':access},body:JSON.stringify(body),credentials:'same-origin',referrerPolicy:'no-referrer',cache:'no-store',signal:ctl.signal});
  if(!res.ok)throw {status:res.status};
  return await res.json()
 }finally{clearTimeout(timer)}
}
async function activate(mode,init){
 try{
  const check=await callArchive('',{action:'verify',mode});
  if(!check.valid)throw {status:403};
  ready=true;init();document.body.classList.remove('pending');$('gate').hidden=true
 }catch(err){
  ready=false;
  $('gate').textContent=err.status===403?'أوتو لوب  |  افتح الرابط الجديد كاملًا من الإدارة.  •  Please open the full updated link provided by management.':archiveError(err);
  if(err.status!==403){const retry=document.createElement('button');retry.className='btn';retry.textContent=words('إعادة المحاولة','Retry');retry.onclick=()=>location.reload();$('gate').append(retry)}
 }
}
