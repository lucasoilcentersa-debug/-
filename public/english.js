const enGroups=[
["Engine oil and filter",
"Oil grade and quantity match vehicle specifications.",
"Drain plug, seal and filter are correctly fitted and tight.",
"Oil level is correct after running and settling.",
"No leaks at the plug or filter. Filler cap is secure."],
["Transmission fluid and filter",
"Fluid type and quantity match transmission specs.",
"Filter, seals and pan gasket fit correctly if replaced.",
"Pan and cooler lines are secure and dry after startup.",
"Level verified per spec at the required temperature."],
["Brake fluid",
"Fluid type and level are correct. Cap is secure.",
"Air is bled. Bleed screws are tight and leak-free.",
"Pedal stays firm under steady pressure.",
"Brakes respond normally in a controlled test."],
["Brake disc resurfacing",
"Each finished disc exceeds minimum thickness.",
"Finish, runout and thickness variation are within spec.",
"Pads and calipers are secure. Bolts are torqued to spec.",
"Pedal is firm. No vibration or unusual braking noise."],
["Coolant",
"Coolant type, concentration and clarity meet specs.",
"Level is correct at the specified temperature.",
"Hoses, clamps and cap are secure. No leaks.",
"Air is bled and engine temperature is stable."],
["Power steering fluid",
"Fluid type and level are correct at test temperature.",
"Reservoir cap and clamps are secure. No leaks.",
"No foaming or unusual pump noise.",
"Steering is smooth in both directions without binding."],
["Fuel injector cleaning",
"Original fuel lines and clips are secure.",
"Fuel pump fuse or relay is back in place.",
"No leaks at pressurized fittings or injectors.",
"Engine runs smoothly on the vehicle’s fuel supply."],
["Throttle body cleaning",
"Intake duct and clamps are secure. No air leaks.",
"Air hoses and sensor plugs are connected securely.",
"Throttle relearn completed if required.",
"Idle is stable and throttle response is normal."],
["Final checks for every vehicle",
"Work and materials match the work order.",
"Filters, covers and removed parts are back in place.",
"Wheel nuts torqued to spec if wheels were removed.",
"No leaks underneath or new dashboard warnings.",
"Tools and protective covers removed. Work area clean.",
"Customer briefed and service sticker updated if needed."]
];
const enShort=['Engine oil & filter','Transmission fluid & filter','Brake fluid','Brake disc resurfacing','Coolant','Power steering fluid','Injector cleaning','Throttle body cleaning'];
const translations={
'سجل الفروع':'Branch records','إغلاق':'Close','اختر الفرع والتاريخ، ثم أدخل رمز الفرع أو رمز الإدارة.':'Select a branch and date, then enter the branch or management code.',
'السنة':'Year','الشهر':'Month','اليوم':'Day','رمز الدخول':'Access code','عرض السجلات':'View records','رمز الفرع':'Branch code','حفظ في سجل الفرع':'Save to branch records',
'بحث باللوحة أو أمر العمل أو اسم الفني':'Search by plate, order or technician','بحث في السجلات':'Search records',
'بعد المعاينة، احفظ التقرير برمز الفرع قبل بدء فحص جديد.':'After previewing, use your branch code to save the report before starting a new inspection.',
'معاينة التقرير':'Preview report','إغلاق التقرير':'Close report',

'أوتو لوب | فحص ما بعد الصيانة':'Auto Lube | Post-service inspection',
'فحص ما بعد الصيانة':'Post-service inspection',
'نموذج PDF فارغ':'Blank PDF form',
'نموذج فارغ':'Blank form',
'فحص جديد':'New inspection',
'حدّد الخدمات المنفذة، ثم ضع علامة صح أمام كل بند تحققت منه.':'Select the services performed, then tick each item you have checked.',
'تقدّم الفحص':'Progress',
'بيانات المركبة':'Vehicle details',
'الفرع':'Branch','اختر الفرع':'Select a branch','جدة – المحمدية':'Jeddah – Al Mohammadiyah','جدة – النزهة':'Jeddah – Al Nuzhah','الرياض – خريص':'Riyadh – Khurais','الرياض – الوادي':'Riyadh – Al Wadi','الخبر':'Al Khobar','أبها':'Abha','مكة المكرمة':'Makkah','الطائف':'Taif','فرع آخر':'Other branch','اسم الفرع':'Branch name',
'رقم أمر العمل':'Work order number','رقم الأمر أو الفاتورة':'Order or invoice number','التاريخ':'Date','نوع المركبة والموديل':'Vehicle model and year','مثال، كامري 2024':'e.g. Camry 2024','رقم اللوحة':'Plate number','أ ب ج 1234':'ABC 1234','الممشى (كم)':'Odometer (km)',
'الخدمات المنفذة':'Services performed','لا ينطبق':'N/A',
'الملاحظات والتوصيات':'Findings and recommendations','الخلل أو الملاحظة':'Fault or observation','الإجراء أو التوصية':'Action or recommendation','صف الخلل ومكانه إن وجد':'Describe any fault and its location','ما الإجراء المتخذ أو الصيانة المقترحة؟':'Describe any action taken or service recommended',
'إيقاف التسليم لوجود خلل يمسّ السلامة':'Hold vehicle release due to a safety issue',
'أبلغ المسؤول وسجّل سبب الإيقاف في خانة الخلل. سيظهر الإيقاف في التقرير.':'Notify the supervisor and record the reason in the fault field. The report will show the hold.',
'اعتماد الفني':'Technician sign-off','اسم الفني':'Technician name','الاسم الكامل':'Full name',
'وقّع بإصبعك أو بالقلم داخل الإطار. يظهر التوقيع أسفل التقرير.':'Sign in the box with a finger or stylus. Your signature appears at the bottom of the report.',
'توقيع الفني':'Technician signature','مسح التوقيع':'Clear signature','ارسم توقيعك':'Draw your signature','وقّع هنا':'Sign here',
'تبقى المسودة في هذا التبويب. احفظ التقرير قبل بدء فحص جديد.':'This tab holds your draft. Save the report before starting a new inspection.',
'معاينة وحفظ PDF':'Preview and save PDF','بدء فحص جديد؟':'Start a new inspection?',
'ستُمسح بيانات المركبة وعلامات الفحص والتوقيع من هذا التبويب. تأكد من حفظ التقرير أولًا.':'This will clear the vehicle details, checks and signature from this tab. Save your report first.',
'بدء فحص جديد':'Start new inspection','رجوع':'Cancel','رجوع للتعديل':'Back to edit','حفظ PDF':'Save PDF',
'تعذّر الاحتفاظ بالمسودة. احفظ التقرير قبل مغادرة الصفحة.':'Draft storage is unavailable. Save the report before leaving.',
'التسليم موقوف':'Vehicle release on hold','اختر خدمة واحدة على الأقل':'Select at least one service','الفحص غير مكتمل • المتبقي ':'Checks remaining • ',
'اكتملت البنود بانتظار توقيع الفني واسمه':'Checks complete. Add the technician’s name and signature.','اكتمل الفحص والتوقيع':'Inspection complete and signed',
'اختر الخدمة التي نُفّذت على المركبة.':'Select a service performed on this vehicle.',
'أكمل البنود المتبقية أو سجّل إيقاف التسليم عند وجود خلل يمسّ السلامة.':'Complete the remaining checks or place a hold if there is a safety issue.',
'سجّل سبب إيقاف التسليم.':'Enter the reason for the hold.',
'اختر الفرع.':'Select a branch.','اكتب اسم الفرع.':'Enter the branch name.','حدّد تاريخ الفحص.':'Enter the inspection date.','أدخل اسم الفني.':'Enter the technician’s name.',
'أدخل رقم اللوحة أو رقم أمر العمل لتمييز التقرير.':'Enter a plate number or work order number to identify the report.',
'أضف توقيع الفني داخل الإطار.':'Add the technician’s signature in the box.',
'تعذّر إعداد الملف. أعد المحاولة بعد تحميل الصفحة.':'Could not create the PDF. Try again once the page has loaded.',
'تقرير فحص ما بعد الصيانة':'Post-service inspection report','التسليم موقوف • يلزم الرجوع للمسؤول':'Release on hold • Contact the supervisor','اكتمل الفحص':'Inspection complete','البنود المفحوصة  ':'Checked  ',' من ':' of ',' من 8':' of 8','بنود':'checks','بندًا':'checks','  •  لا ينطبق ':'  •  N/A ',
'أمر العمل':'Work order','المركبة':'Vehicle','أوتو لوب  |  فحص ما بعد الصيانة':'Auto Lube  |  Post-service inspection','صفحة ':'Page ',' (تابع)':' (continued)','سبب إيقاف التسليم':'Reason for hold'
};
let en=false;
try{en=localStorage.getItem('autolube-lang')==='en'}catch{}
function tr(key){return en ? translations[key]??key : key}
function setLanguage(){
 const root=document.documentElement;root.lang=en?'en':'ar';root.dir=en?'ltr':'rtl';
 const btn=$('language');btn.textContent=en?'العربية':'English';btn.lang=en?'ar':'en';
 document.title=tr('أوتو لوب | فحص ما بعد الصيانة');
 for(const update of switchText)update();
 const file=en?'AutoLube_Checklist_EN.pdf':'AutoLube_Checklist.pdf';
 const link=$('blank');link.href=window.localForms?.[file]||file;
 if(window.localForms)link.download=file;
 $('message').hidden=true;
 render()
}
const switchText=[];
function setupLanguage(){
 for(const opt of $('branch').options)opt.value=opt.value;
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  const key=node.nodeValue.trim();
  if(Object.prototype.hasOwnProperty.call(translations,key))switchText.push(()=>node.nodeValue=tr(key))
 }
 for(const node of document.querySelectorAll('[placeholder],[aria-label]')){
  for(const attr of ['placeholder','aria-label']){
    const key=node.getAttribute(attr);if(key)switchText.push(()=>node.setAttribute(attr,tr(key)))
  }
 }
 groups.forEach((g,i)=>{
  if(i<8){const label=$('choice'+i).lastChild;switchText.push(()=>label.nodeValue=en?enShort[i]:short[i])}
  const header=$('list'+i).querySelector('h2').lastChild;
  switchText.push(()=>header.nodeValue=en?enGroups[i][0]:g[0]);
  g.slice(1).forEach((s,j)=>{const label=$('c'+i+j).parentNode.lastChild;switchText.push(()=>label.nodeValue=en?enGroups[i][j+1]:s)})
 });
 $('language').onclick=()=>{en=!en;try{localStorage.setItem('autolube-lang',en?'en':'ar')}catch{}setLanguage()};
 setLanguage()
}
