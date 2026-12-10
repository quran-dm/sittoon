/**
 * ستون عاماً من النور — Google Apps Script backend
 * انشريه: Deploy > New deployment > Web app
 *   Execute as: Me   |   Who has access: Anyone
 * شغّلي الدالة setup() مرة واحدة لإنشاء التبويبات ومجلد الصور.
 */

const INITIATIVES = {
  thanks: "شكراً تحفيظنا", friends: "لرفاق الدرب كلمة", cert: "شهادتي القديمة",
  moment: "أغلى لحظة", mushaf: "مصحفي الأول", firstloc: "أولى المواقع",
  waqf: "قصة وقف", teacher: "رسالة إلى معلمتي الأولى", ajyal: "أجيال في رحاب القرآن"
};
const SUB_HEAD = ["التاريخ", "الاسم", "النص", "رابط الصورة", "معتمد"];

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet_(name, head) {
  let s = ss_().getSheetByName(name);
  if (!s) { s = ss_().insertSheet(name); if (head) { s.appendRow(head); s.setFrozenRows(1); s.setRightToLeft(true); } }
  return s;
}

function setup() {
  Object.values(INITIATIVES).forEach(n => sheet_(n, SUB_HEAD));
  sheet_("المسابقات", ["اليوم", "السؤال", "الخيار ١", "الخيار ٢", "الخيار ٣", "الخيار ٤", "الإجابة الصحيحة (١-٤)"]);
  sheet_("إجابات المسابقة", ["التاريخ", "اليوم", "الاسم", "الدرجة", "من"]);
  sheet_("البث", ["اليوم", "الموعد (2026-01-01T19:00:00+03:00)", "رابط الزوم"]);
  sheet_("سجل التكريم", ["الاسم", "الفئة", "الحفل", "رابط الصورة"]);
  sheet_("ضفاف الستين", ["رابط الصورة المتحركة", "الوصف"]);
  folder_();
}

function folder_() {
  const p = PropertiesService.getScriptProperties();
  let id = p.getProperty("FOLDER");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder("ستون عاماً من النور - المشاركات");
  p.setProperty("FOLDER", f.getId());
  return f;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function rows_(name) {
  const s = ss_().getSheetByName(name);
  if (!s || s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).getValues();
}

/* ---------- قراءة ---------- */
function doGet() {
  const schedule = rows_("البث").map(r => ({ day: r[0], date: r[1], zoom: r[2] }));
  const questions = {};
  rows_("المسابقات").forEach(r => {
    (questions[r[0]] = questions[r[0]] || []).push({ q: r[1], options: [r[2], r[3], r[4], r[5]].filter(String) });
  });
  const quizzes = Object.keys(questions).map(d => ({ day: +d, type: "built" }));
  const honor = rows_("سجل التكريم").map(r => ({ name: r[0], category: r[1], ceremony: r[2], photo: r[3] }));
  const gifs = rows_("ضفاف الستين").map(r => ({ src: r[0], caption: r[1] }));
  return json_({ schedule, questions, quizzes, honor, gifs });
}

/* ---------- كتابة ---------- */
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.action === "submit") return json_(submit_(d));
    if (d.action === "quiz") return json_(quiz_(d));
    return json_({ ok: false, error: "bad action" });
  } catch (err) { return json_({ ok: false, error: String(err) }); }
  finally { lock.releaseLock(); }
}

function submit_(d) {
  const title = INITIATIVES[d.initiative];
  if (!title) return { ok: false, error: "unknown initiative" };
  const name = String(d.name || "").slice(0, 80), text = String(d.text || "").slice(0, 1500);
  if (!name || (!text && !d.image)) return { ok: false, error: "empty" };
  let link = "";
  if (d.image) {
    const m = /^data:(image\/\w+);base64,(.+)$/.exec(d.image);
    if (m) {
      const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], title + " - " + name + " - " + Date.now() + ".jpg");
      const f = folder_().createFile(blob);
      link = f.getUrl();
    }
  }
  sheet_(title, SUB_HEAD).appendRow([new Date(), name, text, link, false]);
  return { ok: true };
}

function quiz_(d) {
  const qs = rows_("المسابقات").filter(r => +r[0] === +d.day);
  let score = 0;
  qs.forEach((r, i) => { if (String(d.answers[i]) === String(+r[6] - 1)) score++; });
  sheet_("إجابات المسابقة", ["التاريخ", "اليوم", "الاسم", "الدرجة", "من"])
    .appendRow([new Date(), d.day, String(d.name).slice(0, 80), score, qs.length]);
  return { ok: true };
}
