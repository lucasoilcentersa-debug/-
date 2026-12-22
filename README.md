# Auto Lube | فحص ما بعد الصيانة

## الفروع

يستخدم الفني رابط الفروع، ويختار الفرع في بيانات المركبة ثم يراجع البنود ويوقّع. يرسل زر «معاينة وإرسال التقرير» الفحص مباشرة إلى سجل الإدارة. بعد ظهور تأكيد الحفظ، يمكن تنزيل التقرير أو بدء فحص جديد. تظهر إعادة المحاولة إذا انقطع الاتصال. لا يتيح رابط الفروع استعراض السجلات المحفوظة.

## الإدارة

يفتح رابط الإدارة سجلات اليوم لكل الفروع مع إمكانية التصفية حسب الفرع والسنة والشهر واليوم والبحث برقم اللوحة وأمر العمل واسم الفني. اختر «الكل» في اليوم لعرض الشهر أو في الشهر لعرض السنة. يتحدّث العرض كل 30 ثانية أثناء فتح الصفحة. يمكن للإدارة فتح تقرير محدد وتنزيله باللغة العربية أو الإنجليزية.

## Deployment and data

The repository contains the web client, blank forms, Worker and synthetic tests. Never commit access links, runtime secrets, signatures or production records. The private R2 bucket uses the existing storage path `inspections/<branch>/YYYY/MM/DD/<id>.json`. The date is the selected inspection date. Displayed submission times use the Riyadh time zone. The PDF is rendered on demand from the saved data and signature.

Use Node.js 22 or later. Run `npm run build` then `npm test`. For local testing, `npm run dev` starts a loopback-only in-memory preview. Its two links use synthetic credentials and have no access to production. Deploy the built Worker at `dist/server/index.js` with the existing private R2 binding named `BUCKET`. A GitHub push alone does not trigger production deployment.

Configure `INSPECTION_LINKS` via runtime secret management as a JSON object containing two SHA-256 digests in lowercase hex, under `submit` and `office`. Use distinct random tokens generated from 24 bytes each, base64url-encoded to 32 characters without padding. Share the /branches URL with the submit token as its fragment only with staff. Share the /admin URL with the office token as its fragment only with management. The browser sends the credential to the API in a request header. Each operation is authorized independently on the server. Rotate the corresponding runtime digest and issue a new link if one is disclosed. Previous branch and management codes are no longer accepted.
