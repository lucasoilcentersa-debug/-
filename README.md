# Auto Lube | فحص ما بعد الصيانة

نموذج عربي وإنجليزي لتوثيق فحص المركبة وتوقيع الفني، مع أرشيف مستقل لكل فرع. اختر الفرع وأدخل بيانات المركبة وحدد الخدمات. راجع البنود ووقّع، ثم اختر «معاينة التقرير» وأدخل رمز الفرع واضغط «حفظ في سجل الفرع». يظهر تأكيد الحفظ قبل تنزيل ملف PDF.

في «سجل الفروع» حدّد الفرع والسنة والشهر واليوم. اختر «الكل» في اليوم لتغطية شهر كامل، أو «الكل» في الشهر لتغطية السنة. يمكن البحث باللوحة وأمر العمل واسم الفني. استخدم رمز الفرع المخصص له أو رمز الإدارة.

## Source and storage

The public repository contains the bilingual interface, blank forms, server code and synthetic tests. Keep real inspection data, signature files, access codes and production configuration outside Git. A server-side Worker stores each signed inspection in a private R2 bucket under `inspections/<branch>/YYYY/MM/DD/<id>.json` using the selected inspection date. The UI displays save times in Riyadh time. Original typed notes and signature strokes are retained. The PDF is rendered on demand in the selected interface language.

## Local testing

Use Node.js 22 or later. Run `npm run build`, then `npm test`. Run `npm run dev` for an isolated in-memory preview on localhost. Only synthetic data belongs in the preview. It has no access to production records. Its test fixtures are excluded from the built Worker.

## Deployment

Deploy the built `dist/server/index.js` as a Worker with an R2 binding named `BUCKET`. Keep public bucket access disabled. Supply `ARCHIVE_KEYS` via runtime secret management. It is a JSON mapping from each branch slug and `admin` to the SHA-256 digest in lowercase hex of a unique, randomly generated 16-character uppercase code (A–Z and 2–9), excluding formatting hyphens. The slugs are defined in `worker/index.js`. The admin code covers all listed branches and the "other" option. Rotate compromised codes in the runtime secret and redeploy. Do not use the development server in production.

Updating this repository does not automatically deploy a new version. The hosted form requires its Worker and storage binding. A static page alone cannot provide shared records.
