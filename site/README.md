# ستون عاماً من النور — خطوات التشغيل

## ١) الباك إند (Google Sheets + Apps Script)
1. أنشئي Google Sheet جديد، ثم Extensions > Apps Script.
2. الصقي محتوى `apps-script/Code.gs`، وشغّلي الدالة `setup` مرة وحدة (وافقي على الصلاحيات). تنشئ التبويبات ومجلد الصور في Drive.
3. Deploy > New deployment > Web app: Execute as = Me، Who has access = Anyone. انسخي الرابط.
4. الصقي الرابط في `js/config.js` عند `API_URL`.

## ٢) الاستضافة (GitHub Pages)
1. أنشئي ريبو باسم `sittoon` وارفعي محتويات هذا المجلد.
2. Settings > Pages > Branch: main / root.
3. الرابط: `https://USERNAME.github.io/sittoon/`

## ٣) تعبئة المحتوى
- `config.js`: `ATTEND_URL` (فورم الحضور)، `ZOOM_URL`، تواريخ اليومين `DAYS[].date`، وروابط المسابقات `QUIZZES` (type: "link" لقوقل فورم).
- مسابقة مبنية داخل الموقع: عبّي تبويب «المسابقات» (اليوم، السؤال، ٤ خيارات، رقم الإجابة الصحيحة) وغيّري type إلى "built".
- تبويب «البث»: موعد ورابط زوم لكل يوم. «سجل التكريم» و«ضفاف الستين»: أضيفي صفوف مباشرة.
- المشاركات تتجمع في تبويب لكل مبادرة، والصور في مجلد Drive.

بدون `API_URL` الموقع يشتغل بوضع تجريبي (الإرسال وهمي).
