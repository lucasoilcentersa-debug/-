'use strict';

const icons={
  file:'<path d="M14 2H5v20h14V7z M14 2v6h5 M8 12h8m-8 4h6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  car:'<path d="m4 10 2-5q.25-1 2-1h8q1.75 0 2 1l2 5M2 9l2 1h16l2-1M4 10l-2 3v5h20v-5l-2-3M4 18v2m16-2v2M6 14h2m8 0h2"/>',
  tool:'<path d="M20.8 4.9 17 8.7l-2.1-.6-.6-2.1 3.8-3.8A6 6 0 0 0 10 9.7L2.9 17a2.9 2.9 0 0 0 4.1 4.1l7.3-7.2a6 6 0 0 0 6.5-9Z"/>',
  note:'<path d="M13 4H4v17h16v-8M9 16l1-4L20 2l3 3-10 10Z"/>',
  sign:'<path d="M2 20h20M4 16Q14-1 8 3C1 8 1 23 13 10q-4 11 4 3 0 4 5 1"/>',
  list:'<rect x="5" y="4" width="15" height="18" rx="2"/><rect x="9" y="2" width="7" height="4" rx="1" fill="white"/><path d="m9 14 2 2 5-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5 M3 15v6h18v-6"/>',
  0:'<path d="M5 21v-6h8l5 5h8l14-5 4 6-5-1-10 15H10L5 21ZM17 20v-9m-6 0h12M5 16H2v8l5 2"/><path class="accent" d="M15 29h10m16-3c-2 4-4 6-4 8a4 4 0 0 0 8 0c0-2-2-4-4-8Z"/>',
  1:'<path d="m20 4-1 5-4 2-5-2-5 7 4 4v6l-4 4 5 8 6-2 4 2 1 6h8l1-6 4-2 5 2 5-8-4-4v-6l4-4-5-7-5 2-4-2-1-5Z"/><circle cx="24.5" cy="24" r="10"/><path class="accent" d="M20 20v8m9-8v8m-9-4h9"/>',
  2:'<circle cx="24" cy="24" r="15"/><path d="M9 10a21 21 0 0 0 0 28m30 0a21 21 0 0 0 0-28"/><path class="accent" d="M24 14c-4 6-7 10-7 13a7 7 0 0 0 14 0c0-3-3-7-7-13Zm-3 13q0 3 3 3"/>',
  3:'<circle cx="23" cy="25" r="18"/><circle cx="23" cy="25" r="9"/><circle cx="23" cy="25" r="3"/><path d="m12 18 1-1m-3 9v1m6 9 1 1m10 1h1m7-6 1-1"/><path class="accent" fill="white" d="M25 4q17 1 19 19l-9 1q-2-10-12-11Z"/>',
  4:'<path d="M5 14h38v23H5zM9 11v29m30-29v29M2 20h3m38 10h3M16 14V8h8v6m-10-6h12M14 19v13m5-13v13m10-13v13m5-13v13"/><path d="M24 19v13" class="accent"/>',
  5:'<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="15"/><path d="M9 22q15-6 30 0M9 26q11 1 12 13m6 0q1-12 12-13"/><circle class="accent" cx="24" cy="26" r="4"/>',
  6:'<g transform="rotate(35 24 24)"><path d="M18 6h12v5H18zM20 11v5l-3 2v11l3 2v5h8v-5l3-2V18l-3-2v-5m3 9 7-3v6l-7 2m-14 2h14m-14-7h14m-9 16v3h4v-3"/><path class="accent" d="M24 42v4m-4-4-2 3m10-3 2 3"/></g>',
  7:'<path d="M11 6h26l5 5v26l-5 5H11l-5-5V11zM11 11h1m24 0h1M11 37h1m24 0h1"/><circle cx="24" cy="24" r="13"/><path class="accent" d="m11 25 24-7m-22 12 24-7"/>'
};
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 '+(Number.isInteger(+key)?'48 48':'24 24')+'">'+icons[key]+'</svg>'}
document.querySelectorAll('i[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const ids=['branch','custom','order','date','vehicle','plate','km','issue','advice','tech'];
const short=['زيت المحرك والفلتر','زيت القير والفلتر','سائل الفرامل','خرط الهوبات','سائل التبريد','زيت الدركسون','تنظيف البخاخات','تنظيف الثروتل'];
groups.forEach(([name,...checks],i)=>{
 if(i<8)$('choices').insertAdjacentHTML('beforeend','<label class="choice" id="choice'+i+'"><input type="checkbox" id="s'+i+'"><i>'+icon(i)+'</i>'+short[i]+'</label>');
 $('checks').insertAdjacentHTML('beforeend','<section id="list'+i+'"><div class="spread"><h2><i>'+icon('list')+'</i>'+name+'</h2><span class="counter" id="n'+i+'"></span></div>'+checks.map((s,j)=>'<label class="check"><input type="checkbox" id="c'+i+j+'">'+s+'</label>').join('')+'</section>');
});
const conditions=['c82','c11','c72'];
for(const id of conditions){
 const row=$(id).parentElement;
 const wrap=document.createElement('div');wrap.className='condition';row.before(wrap);wrap.append(row);
 wrap.insertAdjacentHTML('beforeend','<label class="na"><input type="checkbox" id="na'+id+'"><span>لا ينطبق</span></label>');
}

const pad=$('pad'),pen=pad.getContext('2d'),key='autolube-post-v2';
let paths=[],current=null,active=null,selected,checked,total,excluded,hold,reportURL,timeout;
const checkedBoxes=()=>[...document.querySelectorAll('input[type=checkbox]:checked')].map(b=>b.id);
function save(){
 if(!ready||submitted)return;
 try{sessionStorage.setItem(key,JSON.stringify({data:ids.map(k=>$(k).value),ticks:checkedBoxes(),paths,nonce:draftId}))}
 catch{$('privacy').textContent=tr('تعذّر الاحتفاظ بالمسودة. احفظ التقرير قبل مغادرة الصفحة.')}
}
function render(){
 selected=[];checked=total=excluded=0;hold=$('hold').checked;
 groups.forEach((g,i)=>{
   let show=i===8||$('s'+i).checked;
   if(i!==8)$('choice'+i).classList.toggle('selected',show);
   $('list'+i).hidden=!show;if(!show)return;
   selected.push(i);
   let n=g.slice(1).filter((_,j)=>$('c'+i+j).checked).length;
   const omit=g.slice(1).filter((_,j)=>$('nac'+i+j)?.checked).length;
   excluded+=omit;
   $('n'+i).textContent=n+tr(' من ')+(g.length-1-omit);$('n'+i).classList.toggle('done',n===g.length-1-omit);
   total+=g.length-1-omit;checked+=n;
 });
 $('custom').hidden=$('branch').value!=='فرع آخر';
 $('warning').hidden=!hold;$('count').textContent=selected.length-1+tr(' من 8');
 $('done').textContent=checked+tr(' من ')+total+' '+(total<11?tr('بنود'):tr('بندًا'));
 $('pc').textContent=Math.round(100*checked/total)+'%';
 document.querySelector('.circle').style.setProperty('--part',$('pc').textContent);
 $('state').textContent=hold?tr('التسليم موقوف'):selected.length===1?tr('اختر خدمة واحدة على الأقل'):checked!==total?tr('الفحص غير مكتمل • المتبقي ')+(total-checked):!$('tech').value.trim()||!paths.length?tr('اكتملت البنود بانتظار توقيع الفني واسمه'):tr('اكتمل الفحص والتوقيع');
 save()
}
function draw(path){
 pen.lineWidth=5;pen.lineCap=pen.lineJoin='round';pen.strokeStyle='#102f60';pen.beginPath();pen.moveTo(...path[0]);path.forEach(p=>pen.lineTo(...p));pen.stroke()
}
function redraw(){pen.clearRect(0,0,pad.width,pad.height);paths.forEach(draw);$('hint').hidden=!!paths.length}
function point(e){const r=pad.getBoundingClientRect();return [Math.round((e.clientX-r.left)*pad.width/r.width),Math.round((e.clientY-r.top)*pad.height/r.height)]}
pad.onpointerdown=e=>{if(active!==null||e.button!==0)return;e.preventDefault();active=e.pointerId;pad.setPointerCapture(active);current=[point(e)];$('hint').hidden=true};
pad.onpointermove=e=>{if(e.pointerId!==active)return;const next=point(e);draw([current[current.length-1],next]);current.push(next)};
pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId!==active)return;active=null;if(current.length>1)paths.push(current);current=null;redraw();render()};
$('erase').onclick=()=>{paths=[];redraw();render()};
$('sheet').oninput=e=>{
 let id=e.target.id;
 if(conditions.includes(id)&&e.target.checked)$('na'+id).checked=false;
 if(conditions.includes(id.slice(2))&&e.target.checked)$(id.slice(2)).checked=false;
 if(/^s[0-7]$/.test(e.target.id)&&!e.target.checked){
  const i=e.target.id[1];groups[i].slice(1).forEach((_,j)=>{$('c'+i+j).checked=false;if($('nac'+i+j))$('nac'+i+j).checked=false})
 }
 render()
};
$('sheet').onchange=render;$('sheet').onsubmit=e=>e.preventDefault();
$('start').onclick=()=>$('reset').showModal();$('cancel').onclick=()=>$('reset').close();
$('confirm').onclick=()=>{newRecord();$('sheet').reset();$('date').value=today();paths=[];redraw();render();$('reset').close();window.scrollTo(0,0)};
function warn(msg,el){clearTimeout(timeout);$('message').textContent=msg;$('message').hidden=false;el.scrollIntoView({block:'center'});el.focus({preventScroll:true});timeout=setTimeout(()=>$('message').hidden=true,4200)}
$('show').onclick=async()=>{
 render();
 if(selected.length===1)return warn(tr('اختر الخدمة التي نُفّذت على المركبة.'),$('s0'));
 if(!hold&&checked<total)return warn(tr('أكمل البنود المتبقية أو سجّل إيقاف التسليم عند وجود خلل يمسّ السلامة.'),[...document.querySelectorAll('#checks section:not([hidden]) .check input:not(:checked)')].find(el=>!$('na'+el.id)?.checked));
 if(hold&&!$('issue').value.trim())return warn(tr('سجّل سبب إيقاف التسليم.'),$('issue'));
 for(const [id,message] of [['branch',tr('اختر الفرع.')],['custom',tr('اكتب اسم الفرع.')],['date',tr('حدّد تاريخ الفحص.')],['tech',tr('أدخل اسم الفني.')]])if(!$(id).hidden&&!$(id).value.trim())return warn(message,$(id));
 if(!$('order').value.trim()&&!$('plate').value.trim())return warn(tr('أدخل رقم اللوحة أو رقم أمر العمل لتمييز التقرير.'),$('plate'));
 if(!paths.length)return warn(tr('أضف توقيع الفني داخل الإطار.'),pad);
 $('message').hidden=true;$('show').disabled=true;
 try{
  await document.fonts.ready;await $('brand').decode();
  const data=Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));
  if(!$('custom').hidden)data.branch=data.custom;else data.branch=tr(data.branch);
  prepareArchive(data);const pages=makeReport({data,selected,checked,total,excluded,hold,groups:en?enGroups:groups,signature:pad,logo:$('brand'),ticks:checkedBoxes()});
  $('pages').replaceChildren(...pages.map((src,n)=>{const im=new Image();im.alt=tr('صفحة ')+(n+1);im.src=src;return im}));
  reportURL=URL.createObjectURL(pdfBlob(pages));$('download').href=reportURL;
  $('download').download='AutoLube-'+(data.order||data.plate).replace(/[^a-zA-Z0-9ء-ي٠-٩-]+/g,'_')+'-'+data.date+'.pdf';
  $('report').showModal();$('report').scrollTop=0;await submitRecord()
 }catch(e){console.error(e);warn(tr('تعذّر إعداد الملف. أعد المحاولة بعد تحميل الصفحة.'),$('show'))}finally{$('show').disabled=false}
};
$('close').onclick=()=>$('report').close();$('report').onclose=()=>{if(reportURL)URL.revokeObjectURL(reportURL);$('pages').replaceChildren();candidate=null;if(submitted){newRecord();$('sheet').reset();$('date').value=today();paths=[];redraw();render();window.scrollTo(0,0)}};
activate('submit',()=>{
$('date').value=today();
try{let s=JSON.parse(sessionStorage.getItem(key));if(s){ids.forEach((k,i)=>$(k).value=s.data[i]);s.ticks.forEach(id=>$(id).checked=true);paths=s.paths;if(s.nonce)draftId=s.nonce}}catch{}
redraw();setupLanguage();initArchive();
});
