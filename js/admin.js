(() => {
"use strict";
const C = window.CONFIG, { esc, AR } = window.U;
// تعديلات المحتوى تُطبَّق هنا حتى لا نحتاج تغيير config.js عند الجمعية
(() => {
  const K = window.CONFIG;
  const f = K.INITIATIVES.find(i => i.id === "friends");
  if (f && f.kind !== "form") Object.assign(f, {
    kind: "form",
    intro: "نستقبل من المؤسسات والجمعيات التهاني وشعورها الرقيق، تكتبونها هنا مباشرة وتصلنا فوراً، ويتم نشر ما أسعدونا به بعد المراجعة.",
    fields: [
      { k: "name", label: "الاسم", type: "text", req: 1 },
      { k: "who", label: "اسم الجهة", type: "text", req: 1 },
      { k: "text", label: "الرسالة", type: "area", req: 1 }
    ]
  });
  if (!K.GALLERY.some(g => g.id === "prog1")) K.GALLERY.push(
    { id: "prog1", order: 1001, group: "program", title: "برنامج اليوم الأول", text: "الجمعة ١٦ رجب ١٤٤٨هـ", mediaId: "", url: "" },
    { id: "prog2", order: 1002, group: "program", title: "برنامج اليوم الثاني", text: "السبت ١٧ رجب ١٤٤٨هـ", mediaId: "", url: "" });
  K.MEMBER_PROFILE = K.MEMBER_PROFILE || "https://drive.google.com/file/d/1ifW3N6R72Cmrr2otbFAeM5TI_h4ulSMf/view";
  K.MEMBER_JOIN = K.MEMBER_JOIN || "https://forms.gle/mBZq9eiM53qAxRpz9";
  K.CHANNEL_TEXT = K.CHANNEL_TEXT || "تابعونا عبر قناة العضوية لنشارككم الاحتفاء بـ«٦٠ عاماً من النور»؛ توثيقاً لإنجازات ستة عقودٍ في خدمة كتاب الله.";
})();
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); };
const TABS = [["live", "البث والمسابقة"], ["forum", "الملتقى"], ["subs", "المبادرات"], ["gallery", "ضفاف الستين"], ["honor", "سجل التكريم"], ["program", "برنامج الملتقى"], ["firstloc", "أولى المواقع"], ["waqf", "قصة وقف"], ["settings", "الإعدادات"]];
let tab = "live";

/* ---------- الدخول ---------- */
DB.auth.onChange(async u => {
  if (!u) return login();
  if (!(await DB.isAdmin())) { await DB.auth.logout(); login(); $("#err").textContent = `الحساب ${u.email || ""} غير مصرّح له بدخول لوحة الإدارة.`; return; }
  window.__user = u; shell();
});
$("#out").onclick = () => DB.auth.logout();

function login() {
  $("#out").hidden = true;
  app.innerHTML = `<div class="panel login" style="text-align:center"><h3>تسجيل الدخول</h3>
    <p class="cnt" style="margin-bottom:14px">ادخلي بحساب قوقل المصرّح له بالإدارة.</p>
    <p class="err" id="err" role="alert"></p>
    <button class="btn" id="gl">الدخول بحساب قوقل</button></div>`;
  $("#gl").onclick = async () => {
    try { await DB.auth.login(); }
    catch (x) { $("#err").textContent = x.code === "auth/popup-closed-by-user" ? "" : "تعذّر الدخول: " + (x.code || x.message); }
  };
}

function shell() {
  $("#out").hidden = false;
  app.innerHTML = `${DB.mode === "demo" ? `<div class="demo">وضع التجربة: ما تتغير إلا بهذا المتصفح، وما يظهر للزوار. يشتغل الربط الحقيقي بعد إضافة بيانات Firebase في config.js.</div>` : ""}
    <div class="panel" id="siteState"></div>
    <p class="cnt" style="margin-bottom:8px">مسجلة الدخول: <b dir="ltr">${esc(window.__user.email || "")}</b></p>
    <nav class="tabs" id="tabs">${TABS.map(([k, t]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${t}</button>`).join("")}</nav><div id="body"></div>`;
  $("#tabs").onclick = e => { const t = e.target.dataset.t; if (!t) return; tab = t; [...$("#tabs").children].forEach(b => b.classList.toggle("on", b.dataset.t === t)); render(); };
  siteState(); render();
}
async function siteState() {
  const box = $("#siteState"), s = await DB.settings();
  box.innerHTML = `<div class="row" style="justify-content:space-between"><div><h3 style="margin:0">حالة الموقع: <span class="badge ${s.locked ? "" : "ok"}">${s.locked ? "مغلق للزوار" : "مفتوح للجميع"}</span></h3>
    <p class="cnt">${s.locked ? "الزوار يشاهدون صفحة «قريباً»، وأنتِ تشاهدين الموقع كاملاً وأنتِ مسجلة الدخول." : "الموقع ظاهر للجميع."}</p></div>
    <button class="btn ${s.locked ? "sky" : ""}" id="lockBtn">${s.locked ? "فتح الموقع" : "إغلاق الموقع"}</button></div>
    <div class="fg" style="margin-top:12px">${inp("lockText", "نص صفحة الإغلاق", s.lockText || "قريباً")}
    <label>موعد الافتتاح (عدّاد تنازلي، اختياري)<input type="datetime-local" name="launchAt" value="${U.toLocalInput(s.launchAt)}"></label></div>
    <div class="bar">${btn("حفظ نص الإغلاق والموعد", "ghost")}</div>`;
  const save = async locked => { const v = vals(box); await DB.saveSettings({ lockText: v.lockText, launchAt: U.fromLocalInput(v.launchAt), ...(locked === undefined ? {} : { locked }) }); };
  $("#lockBtn").onclick = guard(async () => {
    if (!s.locked && !confirm("إغلاق الموقع؟ الزوار بيشوفون صفحة «قريباً» فقط.")) return;
    await save(!s.locked); toast(s.locked ? "تم فتح الموقع" : "تم إغلاق الموقع"); siteState();
  });
  $(".bar .btn", box).onclick = guard(async () => { await save(); toast("تم الحفظ"); });
}
async function render() {
  const b = $("#body"); b.innerHTML = `<div class="empty">…</div>`;
  try { await ({ live, forum, subs, gallery, honor, program, firstloc, waqf, settings }[tab])(b); }
  catch (e) { b.innerHTML = `<div class="empty">تعذّر تحميل البيانات: ${esc(e.message)}</div>`; }
}

/* ---------- مساعدات ---------- */
const inp = (n, label, v = "", extra = "") => `<label>${label}<input name="${n}" value="${esc(v)}" ${extra}></label>`;
const vals = root => Object.fromEntries([...root.querySelectorAll("[name]")].map(i => [i.name, i.value.trim()]));
const btn = (label, cls = "") => `<button class="btn sm ${cls}" type="button">${label}</button>`;
const guard = fn => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message || "تعذّر الحفظ"); } };

/* ---------- البث والمسابقة ---------- */
async function live(b) {
  const [set, list] = await Promise.all([DB.settings(), DB.broadcasts()]);
  b.innerHTML = `
  <div class="panel" id="dflt"><h3>الروابط الافتراضية لكل اللقاءات</h3>
    <div class="fg">${inp("zoomUrl", "رابط الزوم", set.zoomUrl, 'dir="ltr"')}${inp("quizUrl", "رابط المسابقة (Google Form)", set.quizUrl, 'dir="ltr"')}</div>
    <div class="bar">${btn("حفظ الروابط")}<span class="cnt">يمكن تخصيص رابط لقاء معيّن أدناه، وإلا يُستخدم الافتراضي.</span></div></div>
  <h3 style="margin:22px 0 10px">اللقاءات اليومية</h3>
  <p class="cnt" style="margin-bottom:10px">العدّ التنازلي في واجهة الموقع يتبع أقرب لقاء قادم بحسب «الموعد» هنا (بتوقيت الرياض).</p>
  ${list.map(x => `<div class="panel" data-id="${x.id}"><h3>اللقاء ${AR(x.n)}</h3><div class="fg">
    ${inp("day", "اليوم", x.day)}${inp("hijri", "التاريخ الهجري (نص)", x.hijri)}
    <label>الموعد<input type="datetime-local" name="at" value="${U.toLocalInput(x.at)}"></label>
    ${inp("minutes", "المدة (دقيقة)", x.minutes, 'type="number" min="5" max="240"')}
    ${inp("zoomUrl", "رابط زوم خاص (اختياري)", x.zoomUrl, 'dir="ltr"')}${inp("quizUrl", "رابط مسابقة خاص (اختياري)", x.quizUrl, 'dir="ltr"')}
    ${inp("winner", "فائزة المسابقة (تظهر في الموقع)", x.winner)}</div></div>`).join("")}
  <div class="bar" style="position:sticky;bottom:12px">${btn("حفظ كل اللقاءات")}</div>`;
  const [saveD, saveAll] = b.querySelectorAll(".bar .btn");
  saveD.onclick = guard(async () => { await DB.saveSettings({ zoomUrl: vals($("#dflt")).zoomUrl, quizUrl: vals($("#dflt")).quizUrl }); toast("تم حفظ الروابط"); });
  saveAll.onclick = guard(async () => {
    for (const p of b.querySelectorAll(".panel[data-id]")) {
      const v = vals(p); await DB.saveBroadcast(p.dataset.id, { ...v, at: U.fromLocalInput(v.at), minutes: +v.minutes || 20 });
    }
    toast("تم حفظ اللقاءات");
  });
}

/* ---------- الملتقى ---------- */
async function forum(b) {
  const [set, list] = await Promise.all([DB.settings(), DB.forum()]);
  b.innerHTML = `${list.map(x => `<div class="panel" data-id="${x.id}"><h3>اليوم ${AR(x.n)}</h3><div class="fg">
    ${inp("title", "العنوان", x.title)}${inp("note", "ملاحظة قصيرة", x.note)}
    ${inp("day", "اليوم", x.day)}${inp("hijri", "التاريخ الهجري (نص)", x.hijri)}
    <label>الموعد<input type="datetime-local" name="at" value="${U.toLocalInput(x.at)}"></label>
    ${inp("minutes", "المدة (دقيقة)", x.minutes, 'type="number" min="10" max="600"')}</div></div>`).join("")}
  <div class="panel" id="map"><h3>موقع الملتقى والتسجيل العام</h3><div class="fg">${inp("mapUrl", "رابط الخريطة", set.mapUrl, 'dir="ltr"')}${inp("registerUrl", "رابط نموذج التسجيل العام (للإدارة فقط)", set.registerUrl, 'dir="ltr"')}</div></div>
  <div class="panel" id="content"><h3>التقرير وعبارة قناة العضوية</h3><div class="fg">${inp("reportUrl", "رابط تقرير الملتقى (PDF أو صفحة، مثل assets/forum-report.pdf)", set.reportUrl, 'dir="ltr"')}
    ${inp("memberProfileUrl", "رابط ملف التعريف بالعضوية", set.memberProfileUrl || C.MEMBER_PROFILE, 'dir="ltr"')}${inp("memberJoinUrl", "رابط الاشتراك في العضوية", set.memberJoinUrl || C.MEMBER_JOIN, 'dir="ltr"')}
    <label class="wide">عبارة قناة العضوية (الصفحة الرئيسية)<textarea name="channelText" rows="3">${esc(set.channelText || C.CHANNEL_TEXT)}</textarea></label></div></div>
  <div class="panel" id="adminLinks"><h3>الفورمات وردودها (للإدارة فقط)</h3><div class="fg">
    ${inp("responsesUrl", "ردود التسجيل العام (Google Sheets)", set.responsesUrl, 'dir="ltr"')}
    ${inp("invite1Url", "فورم المدعوات — اليوم الأول", set.invite1Url, 'dir="ltr"')}${inp("invite1ResponsesUrl", "ردود المدعوات — اليوم الأول (Google Sheets)", set.invite1ResponsesUrl, 'dir="ltr"')}
    ${inp("invite2Url", "فورم المدعوات — اليوم الثاني", set.invite2Url, 'dir="ltr"')}${inp("invite2ResponsesUrl", "ردود المدعوات — اليوم الثاني (Google Sheets)", set.invite2ResponsesUrl, 'dir="ltr"')}</div>
    <div class="row" id="lnkRow" style="margin-top:14px"></div></div>
  <div class="bar">${btn("حفظ")}</div>`;
  const LNK = [["registerUrl", "فورم التسجيل العام", "ghost"], ["responsesUrl", "ردود التسجيل العام", "sky"], ["invite1Url", "فورم المدعوات — اليوم الأول", "ghost"], ["invite1ResponsesUrl", "ردود المدعوات — اليوم الأول", "sky"], ["invite2Url", "فورم المدعوات — اليوم الثاني", "ghost"], ["invite2ResponsesUrl", "ردود المدعوات — اليوم الثاني", "sky"]];
  const drawLinks = () => {
    const v = { ...vals($("#map")), ...vals($("#adminLinks")) };
    $("#lnkRow").innerHTML = LNK.filter(x => /^https?:\/\//i.test(v[x[0]] || "")).map(x => `<a class="btn ${x[2]}" href="${esc(v[x[0]])}" target="_blank" rel="noopener">${x[1]}</a>`).join("") || `<span class="muted">الصقي الروابط وتظهر أزرارها هنا مباشرة.</span>`;
  };
  b.querySelectorAll("#map input, #adminLinks input").forEach(i => i.addEventListener("input", drawLinks));
  drawLinks();
  $(".bar .btn", b).onclick = guard(async () => {
    for (const p of b.querySelectorAll(".panel[data-id]")) { const v = vals(p); await DB.saveForum(p.dataset.id, { ...v, at: U.fromLocalInput(v.at), minutes: +v.minutes || 120 }); }
    await DB.saveSettings({ ...vals($("#map")), ...vals($("#adminLinks")), ...vals($("#content")) }); toast("تم الحفظ");
  });
}

/* ---------- المشاركات ---------- */
const FORMS = C.INITIATIVES.filter(i => i.kind === "form");
let curInit = FORMS[0].id;
async function subs(b) {
  const all = await DB.subs();
  const cnt = id => all.filter(s => s.initiative === id).length;
  b.innerHTML = `<div class="panel"><div class="fg"><label>المبادرة<select id="sel">${FORMS.map(f => `<option value="${f.id}" ${f.id === curInit ? "selected" : ""}>${esc(f.title)} (${AR(cnt(f.id))})</option>`).join("")}</select></label></div>
    <div class="bar">${btn("تصدير CSV (للتقرير)", "ghost")}<span class="cnt">«اعتماد للنشر» يعرض المشاركة في صفحة المبادرة بالموقع.</span></div></div><div id="list"></div>`;
  const x = () => C.INITIATIVES.find(i => i.id === curInit);
  const editing = new Set();
  const editor = (s, def) => `<div class="edit">${def.fields.filter(f => f.type !== "image").map(f => f.type === "families"
    ? `<label class="kv"><b>${f.label} (كل عائلة في سطر، افصلي بين الجدة والأم والحفيدة بـ ←)</b><textarea data-f="families" rows="4">${esc((s.families || []).map(r => r.join(" ← ")).join("\n"))}</textarea></label>`
    : f.type === "area" ? `<label class="kv"><b>${f.label}</b><textarea data-f="${f.k}" rows="6">${esc(s[f.k] || "")}</textarea></label>`
    : `<label class="kv"><b>${f.label}</b><input data-f="${f.k}" type="text" value="${esc(s[f.k] || "")}"></label>`).join("")}</div>`;
  const draw = () => {
    const mine = all.filter(s => s.initiative === curInit), def = x();
    $("#list").innerHTML = mine.length ? mine.map(s => `<div class="panel sub-card" data-id="${s.id}">
      <div class="row"><span class="badge ${s.approved ? "ok" : ""}">${s.approved ? "معتمدة للنشر" : "غير معتمدة"}</span><span class="badge ${s.consent ? "ok" : ""}" style="${s.consent ? "" : "background:#fbe3df;color:#a63a2f"}">${s.consent ? "وافقت على النشر" : "لم توافق على النشر"}</span><span class="cnt">${new Date(s.createdAt).toLocaleString("ar-SA", { timeZone: "Asia/Riyadh" })}</span></div>
      ${editing.has(s.id) ? def.fields.filter(f => f.type === "image").map(f => s[f.k] ? `<img class="big" src="${s[f.k]}" alt="">` : "").join("") + editor(s, def) : def.fields.map(f => f.type === "image" ? (s[f.k] ? `<img class="big" src="${s[f.k]}" alt="">` : "")
        : f.type === "families" ? `<div class="kv"><b>${f.label}:</b><br>${(s.families || []).map(r => esc(r.filter(Boolean).join(" ← "))).join("<br>")}</div>`
        : s[f.k] ? `<div class="kv"><b>${f.label}:</b> ${esc(s[f.k]).replace(/\n/g, "<br>")}</div>` : "").join("")}
      <div class="row">${editing.has(s.id)
        ? `<button class="btn sm" type="button" data-a="save">حفظ التعديل</button><button class="btn sm ghost" type="button" data-a="cancel">إلغاء</button>`
        : `<button class="btn sm ghost" type="button" data-a="edit">تعديل</button>` + btn(s.approved ? "إلغاء الاعتماد" : "اعتماد للنشر", s.approved ? "ghost" : "") + (def.card ? btn("تحميل البطاقة", "ghost") : "") + btn("حذف", "ghost danger")}</div></div>`).join("")
      : `<div class="empty">لا توجد مشاركات بعد.</div>`;
  };
  draw();
  $("#sel").onchange = e => { curInit = e.target.value; draw(); };
  $("#list").onclick = guard(async e => {
    const bt = e.target.closest(".btn"); if (!bt) return;
    const p = bt.closest("[data-id]"), s = all.find(i => i.id === p.dataset.id), def = x();
    const act = bt.dataset.a;
    if (act === "edit") { editing.add(s.id); return draw(); }
    if (act === "cancel") { editing.delete(s.id); return draw(); }
    if (act === "save") {
      if (!DB.updateSub) return alert("ميزة حفظ التعديل غير مفعّلة بعد في قاعدة البيانات (updateSub).");
      const patch = {};
      p.querySelectorAll("[data-f]").forEach(el => {
        const k = el.dataset.f, v = el.value.trim();
        patch[k] = k === "families" ? v.split("\n").map(l => l.split(/←|,|،/).map(t => t.trim())).filter(r => r.some(Boolean)) : v;
      });
      await DB.updateSub(s.id, patch); Object.assign(s, patch); editing.delete(s.id); return draw();
    }
    if (bt.textContent.includes("اعتماد")) { if (!s.approved && !s.consent && !confirm("صاحبة المشاركة لم توافق على النشر. هل تريدين اعتمادها للنشر؟")) return; s.approved = !s.approved; await DB.setApproved(s.id, s.approved); draw(); }
    else if (bt.textContent.includes("البطاقة")) Card.download(await Card.make({ title: def.cardTitle, to: s.to, text: s.text, from: s.name }), `${def.cardTitle} - ${s.name || ""}`);
    else if (bt.textContent.includes("حذف") && confirm("حذف هذه المشاركة نهائياً؟")) { await DB.delSub(s.id); all.splice(all.indexOf(s), 1); draw(); }
  });
  $(".bar .btn", b).onclick = () => {
    const def = x(), mine = all.filter(s => s.initiative === curInit);
    const cols = def.fields.map(f => f.label), q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = mine.map(s => [new Date(s.createdAt).toLocaleString("ar-SA", { timeZone: "Asia/Riyadh" }), ...def.fields.map(f =>
      f.type === "image" ? (s[f.k] ? "(صورة مرفقة)" : "") : f.type === "families" ? (s.families || []).map(r => r.join(" ← ")).join(" | ") : s[f.k]), s.approved ? "نعم" : "لا"]);
    const csv = "﻿" + [["التاريخ", ...cols, "معتمدة"], ...rows].map(r => r.map(q).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = `${def.title}.csv`; a.click();
  };
}

/* ---------- المعرض والأرشيف (عناصر بصور/GIF) ---------- */
function mediaPanels(coll, items, extra, defaultIds, add, group, pdf, video) {
  return async b => {
    const render1 = (it, i) => `<div class="panel" data-id="${it.id || ""}" data-media="${it.mediaId || ""}" data-pdf="${it.pdfId || ""}" data-video="${it.videoId || ""}"><h3>${esc(it.title || "عنصر جديد")}</h3><div class="fg">
      ${inp("title", "العنوان", it.title)}${extra.map(([k, l, ta]) => ta ? `<label class="wide">${l}<textarea name="${k}">${esc(it[k] || "")}</textarea></label>` : inp(k, l, it[k])).join("")}
      ${inp("url", "رابط الصورة/GIF (اختياري، مثل assets/gifs/1.gif)", it.url, 'dir="ltr"')}
      <label>رفع صورة أو GIF<input type="file" accept="image/*" data-up></label>
      ${pdf ? `${inp("pdfUrl", "رابط ملف PDF (اختياري، مثل assets/honor-2026.pdf)", it.pdfUrl, 'dir="ltr"')}<label>رفع ملف PDF (أسماء الخريجات مثلاً — حتى ٧٠٠ ك.ب)<input type="file" accept="application/pdf" data-pdf></label><div class="wide muted pdfnote">${it.pdfId ? "يوجد ملف PDF مرفوع حالياً" : ""}</div>` : ""}
      ${video ? `${inp("videoUrl", "رابط فيديو (يوتيوب أو ملف mp4)", it.videoUrl, 'dir="ltr"')}<label>رفع فيديو قصير (حتى ٧٠٠ ك.ب)<input type="file" accept="video/*" data-video></label><div class="wide muted vidnote">${it.videoId ? "يوجد فيديو مرفوع حالياً" : ""}</div>` : ""}
      <div class="wide"><img class="prev" alt="" hidden></div></div>
      <div class="bar">${btn("حفظ")}${btn("حذف", "ghost danger")}</div></div>`;
    b.innerHTML = `<div id="items">${items.map(render1).join("")}</div>${add ? `<div class="bar" id="addBar">${btn("+ إضافة عنصر", "sky")}</div>` : ""}`;
    const wire = p => {
      const img = $(".prev", p), file = $("[data-up]", p); p._pending = null;
      const item = items.find(i => i.id === p.dataset.id);
      if (item) DB.mediaSrc(item).then(s => { if (s) { img.src = s; img.hidden = false; } });
      const vf = $("[data-video]", p); p._video = null;
      if (vf) vf.onchange = guard(async () => {
        const f = vf.files[0]; if (!f) return;
        if (f.size > 700 * 1024) { vf.value = ""; throw new Error("حجم الفيديو كبير (الحد ٧٠٠ كيلوبايت). استخدمي رابط يوتيوب أو ملف mp4 مرفوع على GitHub في خانة الرابط."); }
        p._video = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
        $(".vidnote", p).textContent = "جاهز للرفع عند الحفظ: " + f.name;
      });
      const pf = $("[data-pdf]", p); p._pdf = null;
      if (pf) pf.onchange = guard(async () => {
        const f = pf.files[0]; if (!f) return;
        if (f.size > 700 * 1024) { pf.value = ""; throw new Error("حجم الـPDF كبير (الحد ٧٠٠ كيلوبايت). ارفعيه على GitHub داخل assets وضعي رابطه في خانة الرابط."); }
        p._pdf = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
        $(".pdfnote", p).textContent = "جاهز للرفع عند الحفظ: " + f.name;
      });
      file.onchange = guard(async () => { if (!file.files[0]) return; p._pending = await U.shrink(file.files[0], 1000, .72); img.src = p._pending; img.hidden = false; });
      $(".btn", p).onclick = guard(async () => {
        const v = vals(p), data = { ...v }; delete data[""];
        let mediaId = p.dataset.media;
        if (p._pending) { const old = mediaId; mediaId = await DB.saveMedia(p._pending); if (old) DB.raw.del("media", old).catch(() => {}); data.url = ""; $("[name=url]", p).value = ""; }
        if (p._video) { const oldV = p.dataset.video; const vid = await DB.saveMedia(p._video); if (oldV) DB.raw.del("media", oldV).catch(() => {}); data.videoId = vid; p.dataset.video = vid; p._video = null; $(".vidnote", p).textContent = "يوجد فيديو مرفوع حالياً"; }
        else if (p.dataset.video) data.videoId = p.dataset.video;
        if (p._pdf) { const oldP = p.dataset.pdf; const pid = await DB.saveMedia(p._pdf); if (oldP) DB.raw.del("media", oldP).catch(() => {}); data.pdfId = pid; p.dataset.pdf = pid; p._pdf = null; $(".pdfnote", p).textContent = "يوجد ملف PDF مرفوع حالياً"; }
        else if (p.dataset.pdf) data.pdfId = p.dataset.pdf;
        data.mediaId = mediaId; p.dataset.media = mediaId; p._pending = null;
        if (group) data.group = group;
        if (!p.dataset.id) data.order = (items.length + 1) * 10;
        const id = await DB.saveItem(coll, p.dataset.id || null, data);
        if (!p.dataset.id) { p.dataset.id = id; items.push({ id, ...data }); }
        $("h3", p).textContent = data.title || "عنصر"; toast("تم الحفظ");
      });
      $$(p, ".btn")[1].onclick = guard(async () => {
        if (!confirm("حذف هذا العنصر؟")) return;
        if (p.dataset.id) { defaultIds.includes(p.dataset.id) ? await DB.hideDefault(coll, p.dataset.id) : await DB.delItem(coll, p.dataset.id); }
        p.remove();
      });
    };
    const $$ = (r, s) => [...r.querySelectorAll(s)];
    $$(b, ".panel").forEach(wire);
    if (add) $("#addBar .btn", b).onclick = () => {
      const t = document.createElement("div"); t.innerHTML = render1({}); const p = t.firstElementChild;
      $("#items", b).appendChild(p); wire(p); p.scrollIntoView({ behavior: "smooth", block: "center" });
    };
  };
}
async function gallery(b) { await mediaPanels("gallery", (await DB.gallery()).filter(g => !g.group), [], C.GALLERY.map(g => g.id), true)(b); }
const pics = g => async b => {
  await mediaPanels("gallery", (await DB.gallery()).filter(x => x.group === g), [["text", "العبارة تحت الصورة", 1]], [], true, g, false, g === "waqf")(b);
};
const firstloc = pics("firstloc"), waqf = pics("waqf");
async function program(b) {
  await mediaPanels("gallery", (await DB.gallery()).filter(x => x.group === "program"), [["text", "التاريخ تحت الغلاف"]], C.GALLERY.filter(g => g.group === "program").map(g => g.id), true, "program", true)(b);
  b.insertAdjacentHTML("afterbegin", `<p class="muted" style="margin:0 0 14px">غلاف كل يوم (صورة) + ملف البرنامج (PDF). عند الضغط على الغلاف يفتح الـPDF في الموقع. للملفات الكبيرة ارفعيها على GitHub داخل assets وضعي رابطها.</p>`);
}
async function honor(b) { await mediaPanels("honor", await DB.honor(), [["kind", "الفئة / الحفل (مثل: حفل تخريج)"], ["year", "السنة"], ["text", "وصف قصير", 1]], [], true, undefined, true)(b); }

/* ---------- الإعدادات ---------- */
async function settings(b) {
  const s = await DB.settings();
  b.innerHTML = `<div class="panel"><h3>روابط ومعلومات الموقع</h3><div class="fg">
    ${inp("zoomUrl", "رابط الزوم الافتراضي", s.zoomUrl, 'dir="ltr"')}${inp("quizUrl", "رابط المسابقة الافتراضي", s.quizUrl, 'dir="ltr"')}
    ${inp("telegramUrl", "قناة العضوية (تيليجرام)", s.telegramUrl, 'dir="ltr"')}${inp("mapUrl", "رابط خريطة الملتقى", s.mapUrl, 'dir="ltr"')}
    ${inp("email", "بريد رفاق الدرب", s.email, 'dir="ltr"')}${inp("socialNote", "نص «تابعونا» (للمبادرات التعريفية)", s.socialNote)}</div>
    <div class="bar">${btn("حفظ")}</div></div>`;
  $(".bar .btn", b).onclick = guard(async () => { await DB.saveSettings(vals(b)); toast("تم الحفظ"); });
}
})();
