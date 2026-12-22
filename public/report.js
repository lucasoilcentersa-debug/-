'use strict';
function makeReport({data:d,selected,checked,total,excluded,hold,groups,signature,logo,ticks}){
 const c=document.createElement('canvas');c.width=1654;c.height=2339;
 const ctx=c.getContext('2d'),pics=[],navy='#112e4c',red='#be1832',gray='#506780',green='#076451',pale='#edf3f8',edge='#c7d5e1',M=47,R=780,W=733;
 ctx.scale(2,2);ctx.direction=en?'ltr':'rtl';
 const rect=(x,y,w,h,bg)=>{ctx.fillStyle=bg;ctx.fillRect(en?827-x-w:x,y,w,h)};
 const font=(s,b)=>{ctx.font=(b?'700 ':'400 ')+s+(en?'px Arial, Auto, sans-serif':'px Auto, Arial, sans-serif')};
 function text(str,x,y,size=14,bold=false,color=navy,max=W,align='right'){
   if(en){x=827-x;align=align==='center'?'center':align==='left'?'right':'left'}
   font(size,bold);ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str||'—',x,y,max)
 }
 function header(){
  rect(0,0,827,1170,'white');
  ctx.drawImage(logo,115,43,252,151,M,28,88,53);
  ctx.drawImage(logo,868,43,276,151,R-99,28,99,54);
  text(tr('تقرير فحص ما بعد الصيانة'),414,65,24,true,navy,480,'center');
  rect(M,95,W,2,navy);rect(R-135,95,135,3,red);
  rect(M,111,W,39,hold?'#fff0f0':'#e8f6f1');
  text(hold?tr('التسليم موقوف • يلزم الرجوع للمسؤول'):tr('اكتمل الفحص'),R-14,136,15,true,hold?red:green,405);
  text(tr('البنود المفحوصة  ')+checked+tr(' من ')+total+(excluded?tr('  •  لا ينطبق ')+excluded:''),M+14,136,14,true,navy,245,'left');
  const fields=[[tr('الفرع'),d.branch],[tr('أمر العمل'),d.order],[tr('التاريخ'),d.date],[tr('المركبة'),d.vehicle],[tr('رقم اللوحة'),d.plate],[tr('الممشى (كم)'),d.km]];
  fields.forEach(([k,v],i)=>{let x=R-(i%3)*248,y=174+53*Math.floor(i/3);text(k,x,y,12,true,gray);text(v,x,y+23,15,false,navy,232)});
  rect(M,261,W,1,edge)
 }
 function finish(){
  rect(M,1113,W,1.4,navy);text(tr('أوتو لوب  |  فحص ما بعد الصيانة'),R,1139,12,true,gray);
  text(tr('صفحة ')+(pics.length+1),M,1139,12,true,gray,130,'left');
  pics.push(c.toDataURL('image/jpeg',.96))
 }
 function title(str,x,y,w){rect(x-w,y,w,28,pale);rect(x-3,y,3,28,red);text(str,x-12,y+19,14,true,navy,w-20)}
 function item(i,j,x,y){
   let yes=ticks.includes('c'+i+j);
   if(ticks.includes('nac'+i+j)){
    text(tr('لا ينطبق'),x-3,y,11,true,gray,47);
    text(groups[i][j+1],x-56,y,13,false,gray,298);
    return
   }
   ctx.strokeStyle=yes?green:'#708194';ctx.lineWidth=1.2;const bx=en?827-x+6:x-19;ctx.strokeRect(bx,y-11,13,13);
   if(yes){ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(bx+2,y-5);ctx.lineTo(bx+6,y-1);ctx.lineTo(bx+12,y-10);ctx.stroke()}
   text(groups[i][j+1],x-26,y,13,false,navy,330)
 }
 header();let y=276;
 const services=selected.filter(i=>i!==8);
 services.forEach((i,n)=>{
  let x=R-(n%2)*374,top=y+Math.floor(n/2)*117;
  title(groups[i][0],x,top,359);
  for(let j=0;j<4;j++)item(i,j,x,top+45+20*j)
 });
 y+=Math.ceil(services.length/2)*117;
 title(groups[8][0],R,y,W);
 for(let j=0;j<6;j++)item(8,j,R-Math.floor(j/3)*374,y+48+22*(j%3));
 y+=119;
 function flow(label,value){
  let lines=[];font(14,false);
  for(let paragraph of (value||'—').split(/\r?\n/)){
   let line='';
   for(let word of paragraph.split(/\s+/)){
    if(ctx.measureText(line+' '+word).width>W-12&&line){lines.push(line);line=''}
    while(ctx.measureText(word).width>W-12){
     let part='';for(let ch of word){if(ctx.measureText(part+ch).width>W-12)break;part+=ch}
     lines.push(part);word=word.slice(part.length)
    }
    line+=(line?' ':'')+word
   }
   lines.push(line)
  }
  let first=true;
  while(lines.length){
   if(y+60>1090){finish();header();y=276}
   text(first?label:label+tr(' (تابع)'),R,y+15,14,true,navy);y+=38;first=false;
   while(lines.length&&y<=1090){text(lines.shift()||' ',R,y,14);y+=23}
   rect(M,y-13,W,1,edge);y+=3
  }
 }
 const issue=d.issue.replace(/\n{3,}/g,'\n\n'),advice=d.advice.replace(/\n{3,}/g,'\n\n');
 if(y+228>1100){finish();header();y=276}
 flow(hold?tr('سبب إيقاف التسليم'):tr('الخلل أو الملاحظة'),issue);flow(tr('الإجراء أو التوصية'),advice);
 if(y+93>1102){finish();header();y=276}
 y=Math.max(y+3,993);
 text(tr('اسم الفني'),R,y+18,14,true);text(d.tech,R,y+58,16,false,navy,351);
 text(tr('توقيع الفني'),R-374,y+18,14,true);ctx.drawImage(signature,en?R-297:M+52,y+20,245,73.5);finish();return pics
}
// Each PDF page contains the exact rendering shown in the preview.
function pdfBlob(pages){
 const bytes=[],offset=[0],enc=new TextEncoder();let len=0;
 function write(x){let a=typeof x==='string'?enc.encode(x):x;bytes.push(a);len+=a.length}
 function obj(n,s){offset[n]=len;write(n+' 0 obj\n'+s)}
 write('%PDF-1.4\n%âãÏÓ\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((s,i)=>(3+3*i)+' 0 R').join(' ')+'] >>\nendobj\n');
 pages.forEach((p,i)=>{
  const id=3+3*i,jpg=Uint8Array.from(atob(p.split(',')[1]),x=>x.charCodeAt(0));
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>\nendobj\n');
  obj(id+1,'<< /Type /XObject /Subtype /Image /Width 1654 /Height 2339 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');
  write(jpg);write('\nendstream\nendobj\n');
  const cmd='q\n595.28 0 0 841.89 0 0 cm\n/Im Do\nQ\n';
  obj(id+2,'<< /Length '+cmd.length+' >>\nstream\n'+cmd+'endstream\nendobj\n')
 });
 const start=len;write('xref\n0 '+offset.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offset.length;i++)write(String(offset[i]).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(bytes,{type:'application/pdf'})
}
