import {readFileSync as read,mkdirSync,writeFileSync as write,existsSync,copyFileSync} from "node:fs";
const files={};
const formats={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',ttf:'font/ttf',pdf:'application/pdf',jpeg:'image/jpeg',txt:'text/plain'};
for (const name of ['admin.html','admin.js','shared.js','index.html','app.js','english.js','archive.js','data.js','report.js','style.css','header.jpeg','NotoSansArabic-Regular.ttf','NotoSansArabic-Bold.ttf','font-license.txt','AutoLube_Checklist.pdf','AutoLube_Checklist_EN.pdf']){
 files['/'+name]=[formats[name.split('.').pop()],read('public/'+name).toString('base64')];
}
mkdirSync('dist/server',{recursive:true});
if(existsSync('.openai/hosting.json')){mkdirSync('dist/.openai',{recursive:true});copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')}
write('dist/server/index.js','const assets='+JSON.stringify(files)+';\n'+read('worker/index.js','utf8'));
