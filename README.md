# ستون عاماً من النور — التشغيل

الموقع: `index.html` (للزوار) و`admin.html` (لوحة الإدارة). بدون Google Sheets — كل شي على Firebase المجاني.

## ١) إنشاء مشروع Firebase (مرة وحدة)
1. console.firebase.google.com ← Add project (اسم مثل sittoon، وعطّلي Analytics).
2. **Build ← Firestore Database ← Create database** (Production mode، المنطقة الأقرب).
3. **Build ← Authentication ← Get started ← Email/Password ← Enable**. ثم تبويب Users ← **Add user** وأضيفي بريد وكلمة مرور لكل مسؤولة.
4. **Firestore ← Rules**: الصقي محتوى `firestore.rules` وعدّلي البريد داخل `isAdmin()` إلى بريدك (أكثر من بريد تُفصل بفاصلة)، ثم Publish.
5. **Project settings ← Your apps ← Web (</>)** ← سجّلي التطبيق وانسخي `firebaseConfig`.
6. الصقي القيم (apiKey, authDomain, projectId, appId) في `js/config.js` داخل `FIREBASE`، وارفعي الملف المعدّل على GitHub.

## ٢) الاستضافة (GitHub Pages)
ارفعي محتويات المجلد لريبو `sittoon` ← Settings ← Pages ← main / root.
- الموقع: `https://quran-dm.github.io/sittoon/`
- لوحة الإدارة: `https://quran-dm.github.io/sittoon/admin.html`

## ٣) من لوحة الإدارة
- **البث والمسابقة:** موعد كل لقاء، رابط الزوم، رابط المسابقة، وفائزة اليوم. العدّ التنازلي في الموقع يتبع أقرب لقاء.
- **الملتقى:** موعد اليومين وعنوانهما ورابط الخريطة.
- **المبادرات:** المشاركات الواردة، اعتماد للنشر، تحميل بطاقة الرسالة، تصدير CSV للتقرير.
- **ضفاف الستين / سجل التكريم:** رفع صورة أو GIF لكل عنصر (حتى ~٧٠٠ كيلوبايت)، أو وضع مسار/رابط للملف.
  للـ GIF الكبيرة: ضعيها في مجلد `assets/gifs/` على GitHub واكتبي `assets/gifs/اسم.gif` في خانة الرابط.
- **الإعدادات:** روابط الزوم والمسابقة والتيليجرام والخريطة والبريد.

## ملاحظات
- المواعيد الافتراضية مبنية على جدول الدليل ويجب مراجعتها من اللوحة.
- المشاركات غير المعتمدة لا تظهر للزوار.
- بدون بيانات Firebase يعمل الموقع واللوحة بوضع تجربة داخل متصفحك فقط.
