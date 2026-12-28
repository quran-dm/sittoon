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
const famHtml = fs => {
  const rows = (Array.isArray(fs) ? fs : fs ? String(fs).split("\n") : []).map(r => (Array.isArray(r) ? r : String(r).split(/←|<-|،/)).map(x => String(x).trim()).filter(Boolean)).filter(r => r.length);
  return rows.length ? `<div class="fams">${rows.map(r => `<div>${r.map(esc).join(" ← ")}</div>`).join("")}</div>` : "";
};
const videoHtml = g => {
  if (g.videoUrl) {
    const m = String(g.videoUrl).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return m ? `<div class="vid"><iframe src="https://www.youtube.com/embed/${m[1]}" allowfullscreen loading="lazy" title="${esc(g.title || "فيديو")}"></iframe></div>`
             : `<div class="vid"><video controls preload="metadata" playsinline src="${esc(g.videoUrl)}#t=0.1"></video></div>`;
  }
  return g.videoId ? `<div class="vid"><video controls preload="metadata" playsinline data-v="${esc(g.id)}"></video></div>` : "";
};
const view = $("#view");
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3400); };
// أنماط اختصارات الأقسام تُحقن من هنا، فتظهر بشكلها الصحيح حتى لو كان ملف التنسيق عند الاستضافة قديماً
(() => {
  const s = document.createElement("style");
  s.textContent = `.quick{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.quick a{display:inline-block;padding:7px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.55);color:#fff;font-size:15px;font-weight:600;background:rgba(255,255,255,.08);text-decoration:none}
.quick a:hover{background:rgba(255,255,255,.22)}
@media(max-width:760px){.quick{justify-content:center;margin-top:16px}.quick a{font-size:14px;padding:6px 13px}}
@media(max-width:700px){.quick{display:grid;grid-template-columns:1fr 1fr;width:100%}.quick a{text-align:center}}
.docs{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.guide{display:block;background:#7cc4e0;color:#323366;border-radius:16px;padding:12px 22px;min-width:200px;text-align:center;text-decoration:none;opacity:1;margin:0;box-shadow:0 4px 14px rgba(20,20,60,.2);transition:transform .15s}
.guide:hover{transform:translateY(-2px)}
.guide b{display:block;font-size:17px;font-weight:700}
.guide small{display:block;font-size:13px;color:#323366;opacity:.8;margin-top:2px}
@media(max-width:760px){.docs{flex-direction:column}}
.gal{display:block;column-width:260px;column-gap:16px}
.gal figure{break-inside:avoid;-webkit-column-break-inside:avoid;margin:0 0 16px;display:block}
.gal figcaption .to{font-weight:600;color:#54507f}
.gal figcaption .fams{margin-top:8px;display:grid;gap:6px}.gal figcaption .fams div{background:rgba(124,196,224,.18);border-radius:10px;padding:6px 10px;font-size:14px;color:#323366}
.pdfbtn{display:inline-block;margin-top:8px;padding:6px 14px;border-radius:99px;background:#7cc4e0;color:#323366;font-weight:700;font-size:14px;text-decoration:none}
.vid{background:#000}.vid iframe,.vid video{display:block;width:100%;border:0}
.chbox{margin:18px 0 6px;max-width:640px}.hero .chbox p{margin:0;color:#fff;font-size:17px;line-height:1.9;text-wrap:balance;max-width:none;opacity:1}
.chrow{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.chb{display:inline-flex;align-items:center;justify-content:center;font:inherit;font-weight:800;font-size:17px;padding:12px 26px;border-radius:99px;text-decoration:none;background:#fff;color:#323366;border:2px solid #fff;transition:.2s}
.chb:hover{background:#e8f4fa}.chb.gh{background:transparent;color:#fff;border-color:rgba(255,255,255,.85)}.chb.gh:hover{background:rgba(255,255,255,.18)}
@media (max-width:560px){.chrow{flex-direction:column}.chb{width:100%}}
.chlink{color:#fff;font-weight:800;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px}.chlink:hover{opacity:.85}
@media (min-width:900px){.chbox{width:640px;max-width:none}}
.prog{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;max-width:640px}
.prog figure{margin:0;background:rgba(255,255,255,.95);color:#323366;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(50,51,102,.15)}
.prog .cover{display:block;text-decoration:none}
.prog .ph{min-height:220px;position:relative;background:linear-gradient(160deg,#dfe9f2,#f1f2f2)}
.prog .ph:has(img.ok){min-height:0}
.prog .ph span{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;opacity:.4}
.prog .ph img{display:block;width:100%;height:auto;opacity:0;transition:opacity .4s}.prog .ph img.ok{opacity:1}
.prog figcaption{padding:12px 16px 16px;line-height:1.8;text-align:center}
@media (max-width:420px){.prog{grid-template-columns:1fr}}
.regcard{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;background:#fff;color:#323366;border-radius:22px;padding:20px 26px;margin:22px 0;box-shadow:0 10px 34px rgba(0,0,0,.28);border:3px solid #7cc4e0}
.regcard h3{margin:0 0 4px;font-size:22px;color:#323366}.regcard p{margin:0;font-size:16px;opacity:.85}
.regbtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#323366;color:#fff;font:inherit;font-weight:800;font-size:19px;padding:15px 34px;border-radius:99px;text-decoration:none;box-shadow:0 0 0 0 rgba(124,196,224,.9);animation:regpulse 2.2s infinite}
.regbtn:hover{background:#54507f}
.regbtn.lt{background:#fff;color:#323366;margin-top:16px}.regbtn.lt:hover{background:#e8f4fa}
@keyframes regpulse{70%{box-shadow:0 0 0 14px rgba(124,196,224,0)}100%{box-shadow:0 0 0 0 rgba(124,196,224,0)}}
@media (prefers-reduced-motion:reduce){.regbtn{animation:none}}
@media (max-width:560px){.regcard{flex-direction:column;align-items:stretch;text-align:center}.regbtn{width:100%}}
.vid video{max-height:75vh;object-fit:contain}.vid iframe{aspect-ratio:16/9}
.gal.wide{column-width:420px}
.gal figure.duo .pair{display:grid;grid-template-columns:1fr 1fr;gap:2px;background:#0d0e2a}
.gal figure.duo .pair .ph{aspect-ratio:9/16;min-height:0;background:#e9eef4}
.gal figure.duo .pair .ph img{width:100%;height:100%;object-fit:contain}
.gal figure.duo .pair .vid{aspect-ratio:9/16}
.gal figure.duo .pair .vid video,.gal figure.duo .pair .vid iframe{width:100%;height:100%;max-height:none;aspect-ratio:auto;object-fit:contain}`;
  document.head.appendChild(s);
})();
const SECTIONS = ["live", "forum", "initiatives", "honor", "archive"];
let S = null; // الحالة المحمّلة

/* ---------- أدوات العرض ---------- */
const when = x => `${x.day} ${x.hijri}`;
const range = x => { const e = new Date(Date.parse(x.at) + (x.minutes || 20) * 60000).toISOString(); return `${U.fmtTime(x.at)} – ${U.fmtTime(e)}`; };
const link = (href, label, cls = "btn") => href ? `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>` : "";

async function load() {
  const [settings, broadcasts, forum, gallery, honor] = await Promise.all([DB.settings(), DB.broadcasts(), DB.forum(), DB.gallery(), DB.honor()]);
  S = { settings, broadcasts, forum, gallery, honor };
}
function lazyMedia(root) {
  const items = { g: S.gallery, h: S.honor };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const [k, id] = e.target.dataset.m.split(":"); const it = items[k].find(i => i.id === id);
    DB.mediaSrc(it).then(src => { if (src) { e.target.src = src; e.target.classList.add("ok"); } });
  }), { rootMargin: "300px" });
  root.querySelectorAll("img[data-m]").forEach(i => io.observe(i));
}

/* ---------- الرئيسية ---------- */
function hero() {
  return `
<section class="hero" id="top-hero">
  <img class="rays" src="assets/img/el-halfrays-blue.png" alt="" aria-hidden="true">
  <div class="hero-in fade">
    <div>
      <span class="rule"></span>
      <h1>نفخر بستين عاماً<br>من النور</h1>
      <div class="live-box" id="liveBox"></div>
      <nav class="quick" aria-label="اختصارات"><a href="#/live">البث والمسابقة</a>
        <a href="#/forum">الملتقى</a>
        <a href="#/initiatives">المبادرات</a>
        <a href="#/archive">ضفاف الستين</a></nav>
      ${channelBox()}
      <div class="docs">
        <a class="guide" href="assets/sittoon-guide.pdf" target="_blank" rel="noopener"><b>الدليل الإرشادي</b><small>تفاصيل الفعاليات والجوائز</small></a>
        <a class="guide" href="assets/sittoon-sponsorship.pdf" target="_blank" rel="noopener"><b>ملف الرعاية</b><small>كوني شريكة في الحكاية</small></a>
      </div>
    </div>
    <img class="logo" src="assets/img/logo60-white.png" alt="شعار ستون عاماً من النور">
  </div>
</section>`;
}

function liveSection() {
  const q = C.QUIZ;
  return `
<section class="wrap" id="live">
  <h2 class="sec-title">نفخر بستين عاماً من النور</h2>
  <p class="lead">١٠ لقاءات بثّ مباشر عبر زوم، من الأحد إلى الخميس لمدة أسبوعين، كل لقاء من ٧:٠٠ إلى ٧:٢٠ مساءً، ولكل لقاء مسابقته وفائزته.</p>
  <div class="days">
    ${S.broadcasts.map(b => {
      const quiz = b.quizUrl || S.settings.quizUrl, zoom = b.zoomUrl || S.settings.zoomUrl;
      const end = Date.parse(b.at) + (b.minutes || 20) * 60000, past = Date.now() > end;
      return `<article class="day ${past ? "past" : ""}">
        <span class="no">${AR(b.n)}</span>
        <h3>اللقاء ${AR(b.n)}</h3>
        <p class="when">${esc(when(b))}</p><p class="time">${range(b)}</p>
        ${b.winner ? `<p class="win">🏆 فائزة المسابقة: <b>${esc(b.winner)}</b></p>` : ""}
        ${past ? `<span class="pill">انتهى</span>` : `<div class="row">${link(zoom, "الزوم", "btn sm")}${link(quiz, "المسابقة", "btn sm ghost")}</div>`}
      </article>`;
    }).join("")}
  </div>

  <h3 class="sub">مسابقة البث اليومي</h3>
  <div class="grid qgrid">
    ${q.prizes.map(([t, d]) => `<div class="card dark"><h3>${t}</h3><p>${d}</p></div>`).join("")}
    <div class="card"><h3>شروط الفوز</h3><ol>${q.conditions.map(c => `<li>${c}</li>`).join("")}</ol></div>
    <div class="card"><h3>آلية المسابقة</h3><ol>${q.steps.map(c => `<li>${c}</li>`).join("")}</ol></div>
  </div>
  <p class="note">${q.reward} ${S.settings.telegramUrl ? link(S.settings.telegramUrl, "قناة العضوية", "inl") : ""}</p>
</section>`;
}

const reportCard = () => { const u = S.settings.reportUrl; return `<div class="regcard"><div><h3>التقرير الختامي للملتقى</h3><p>${u ? "اطّلعي على تقرير ملتقى «ستون عاماً من النور»." : "قريباً"}</p></div>${u ? `<a class="regbtn" href="${esc(u)}" target="_blank" rel="noopener">عرض التقرير</a>` : ""}</div>`; };
const channelBox = () => {
  const ch = S.settings.telegramUrl, pr = S.settings.memberProfileUrl || C.MEMBER_PROFILE, jn = S.settings.memberJoinUrl || C.MEMBER_JOIN;
  const a = (u, t, c = "") => u ? `<a class="chb ${c}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : "";
  return `<div class="chbox"><p>${esc(S.settings.channelText || C.CHANNEL_TEXT)}</p><div class="chrow">${a(ch, "قناة العضوية")}${a(pr, "ملف التعريف بالعضوية", "gh")}${a(jn, "الاشتراك في العضوية", "gh")}</div></div>`;
};
const forumEnded = f => { const t = Date.parse(f.at); return t > 0 && t + (f.minutes || 120) * 60000 < Date.now(); };
function forumSection() {
  return `
<section class="band" id="forum"><div class="wrap">
  <h2 class="sec-title">ملتقى ستون عاماً من النور</h2>
  <p class="lead">ملتقى حضوري يومي ${esc(S.forum.map(f => f.day).join(" و"))}، من ٧:٠٠ إلى ٩:٠٠ مساءً.</p>
  ${reportCard()}
  <div class="grid">
    ${S.forum.map(f => `<div class="card dark line"><span class="no">${AR(f.n)}</span><h3>${esc(f.title)}</h3>
      <p>${esc(when(f))} · ${range(f)}</p>${forumEnded(f) ? `<span class="pill">انتهى الملتقى بحمد الله</span>` : f.note ? `<span class="pill">${esc(f.note)}</span>` : ""}</div>`).join("")}
  </div>
  ${programBlock()}
</div></section>`;
}

function initSection() {
  return `
<section class="wrap" id="initiatives">
  <h2 class="sec-title">المبادرات</h2>
  <p class="lead">مبادرات تحمل الذكرى والوفاء، شاركينا فيها بكلمة أو صورة.</p>
  <div class="grid">
    ${C.INITIATIVES.map((x, i) => `<a class="card" href="#/i/${x.id}"><span class="no">${AR(i + 1)}</span><h3>${esc(x.title)}</h3><p>${esc(x.line)}</p>
      <span class="go">${x.kind === "form" ? "شاركي ←" : x.kind === "mail" ? "أرسلي ←" : "اعرفي أكثر ←"}</span></a>`).join("")}
  </div>
</section>`;
}

function honorSection() {
  const cats = [...new Set(S.honor.map(h => h.kind).filter(Boolean))];
  return `
<section class="wrap" id="honor" style="padding-top:56px">
  <h2 class="sec-title">سجل التكريم</h2>
  <p class="lead">أرشيف بصري لحفلات التكريم وتخريج الحافظات في بدايات الجمعية ويومنا الحاضر.</p>
  ${S.honor.length ? `
  ${cats.length > 1 ? `<div class="filters" id="cats"><button class="on" data-c="">الكل</button>${cats.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""}
  <div class="gal" id="honorList"></div>` : `<div class="empty">قريباً</div>`}
</section>`;
}
function programBlock() {
  const list = S.gallery.filter(g => g.group === "program");
  return `<div id="program" class="progblock"><h3 class="sub">برنامج ملتقى ستون عاماً من النور</h3>
  ${list.length ? `<div class="prog">${list.map(g => { const has = g.pdfId || g.pdfUrl, href = g.pdfUrl ? `href="${esc(g.pdfUrl)}"` : `href="#" data-pdf="${esc(g.id)}"`;
    const ph = `<div class="ph">${(g.mediaId || g.url) ? `<img data-m="g:${g.id}" alt="${esc(g.title)}">` : `<span>قريباً</span>`}</div>`;
    return `<figure>${has ? `<a class="cover" ${href} target="_blank" rel="noopener">${ph}</a>` : ph}<figcaption><b>${esc(g.title)}</b>${g.text ? `<br>${esc(g.text)}` : ""}${has ? `<br><a class="pdfbtn" ${href} target="_blank" rel="noopener">عرض البرنامج (PDF)</a>` : ""}</figcaption></figure>`; }).join("")}</div>` : `<div class="empty">قريباً</div>`}
</div>`;
}
function archiveSection() {
  return `
<section class="band" id="archive"><div class="wrap">
  <h2 class="sec-title">على ضفاف الستين</h2>
  <p class="lead">سلسلة منشورات ترسم لنا مسيرة امتدت ستين عاماً، وتوثّق الخطوات الأولى وجمالها.</p>
  <div class="gal">
    ${S.gallery.filter(g => !g.group).map(g => `<figure><div class="ph">${(g.mediaId || g.url) ? `<img data-m="g:${g.id}" alt="${esc(g.title)}">` : `<span>قريباً</span>`}</div><figcaption>${esc(g.title)}</figcaption></figure>`).join("")}
  </div>
</div></section>`;
}
function pdfLinks(box, list) {
  if (!box) return;
  box.querySelectorAll("a[data-pdf]").forEach(a => a.onclick = async e => {
    e.preventDefault(); const w = window.open("", "_blank");
    try {
      const h = list.find(x => x.id === a.dataset.pdf), src = await DB.mediaSrc({ mediaId: h.pdfId });
      const blob = await (await fetch(src)).blob(); const u = URL.createObjectURL(blob);
      if (w) w.location = u; else location.href = u;
    } catch (err) { if (w) w.close(); toast("تعذر فتح الملف"); }
  });
}
function drawHonor(cat = "") {
  const box = $("#honorList"); if (!box) return;
  box.innerHTML = S.honor.filter(h => !cat || h.kind === cat).map(h =>
    `<figure>${(h.mediaId || h.url) ? `<div class="ph"><img data-m="h:${h.id}" alt="${esc(h.title)}"></div>` : ""}
     <figcaption><b>${esc(h.title)}</b>${h.kind || h.year ? `<br><span class="muted">${esc([h.kind, h.year].filter(Boolean).join(" · "))}</span>` : ""}${h.text ? `<br>${esc(h.text)}` : ""}${(h.pdfId || h.pdfUrl) ? `<br><a class="pdfbtn" href="${h.pdfUrl ? esc(h.pdfUrl) : "#"}" ${h.pdfId && !h.pdfUrl ? `data-pdf="${esc(h.id)}"` : ""} target="_blank" rel="noopener">عرض القائمة (PDF)</a>` : ""}</figcaption></figure>`).join("");
  pdfLinks(box, S.honor);
  lazyMedia(box);
}

/* ---------- صندوق البث والعد التنازلي ---------- */
let timer;
function tickLive() {
  const box = $("#liveBox"); if (!box) return;
  const items = [...S.broadcasts.map(b => ({ ...b, type: "b" })), ...S.forum.map(f => ({ ...f, type: "f" }))]
    .filter(x => Date.parse(x.at)).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const now = Date.now();
  const cur = items.find(x => now >= Date.parse(x.at) && now < Date.parse(x.at) + (x.minutes || 20) * 60000);
  const nxt = cur || items.find(x => Date.parse(x.at) > now);
  if (!nxt) { box.innerHTML = `<p class="done">شكراً لكل من شاركنا فرحة ستين عاماً من النور.</p>`; return; }
  const isB = nxt.type === "b", zoom = nxt.zoomUrl || S.settings.zoomUrl, quiz = nxt.quizUrl || S.settings.quizUrl;
  const label = isB ? `اللقاء ${AR(nxt.n)} · ${when(nxt)} · ${range(nxt)}` : `${nxt.title} · ${when(nxt)} · ${range(nxt)}`;
  let html;
  if (cur) {
    html = `<p class="now"><i></i> ${isB ? "البث مباشر الآن" : "الملتقى مستمر الآن"}</p><p class="lbl">${label}</p>`;
  } else {
    let s = Math.floor((Date.parse(nxt.at) - now) / 1000);
    const u = [["يوم", 86400], ["ساعة", 3600], ["دقيقة", 60], ["ثانية", 1]].map(([n, k]) => { const v = Math.floor(s / k); s -= v * k; return `<div><b>${AR(String(v).padStart(2, "0"))}</b>${n}</div>`; });
    html = `<p class="lbl">${isB ? "البث القادم" : "الملتقى القادم"} — ${label}</p><div class="count">${u.join("")}</div>`;
  }
  const btns = isB ? `${link(zoom, "انضمي للبث على زوم", "btn sky")}${link(quiz, "المسابقة", "btn ghost lt")}` : `${link(S.settings.mapUrl, "موقع الملتقى", "btn sky")}`;
  // نحدّث الأزرار فقط عند تغيّر الحالة حتى لا يعاد رسمها كل ثانية
  const key = (cur ? "c" : "n") + nxt.id;
  if (box.dataset.key !== key) { box.dataset.key = key; box.innerHTML = `<div class="lv"></div><div class="row">${btns}</div>`; }
  $(".lv", box).innerHTML = html;
}

/* ---------- صفحة مبادرة ---------- */
function fieldHTML(f) {
  const r = f.req ? " required" : "", star = f.req ? " *" : "";
  if (f.type === "text") return `<label>${f.label}${star}<input type="text" name="${f.k}" maxlength="120"${r}></label>`;
  if (f.type === "area") return `<label>${f.label}${star}<textarea name="${f.k}" maxlength="1500"${r}></textarea></label>`;
  if (f.type === "select") return `<label>${f.label}<select name="${f.k}">${f.opts.map(o => `<option>${o}</option>`).join("")}</select></label>`;
  if (f.type === "image") return `<div class="lab">${f.label}${star}<span class="drop" data-k="${f.k}"><span>اضغطي لاختيار صورة</span></span><input type="file" accept="image/*" hidden data-file="${f.k}"></div>`;
  if (f.type === "families") return `<div class="lab">${f.label}${star}<div id="fam"></div><button type="button" class="btn sm ghost" id="addFam">+ إضافة عائلة</button></div>`;
  return "";
}
const famRow = n => `<div class="fam"><div class="fam-h"><b>العائلة ${n}</b><button type="button" class="fam-x" aria-label="حذف هذه العائلة">حذف ✕</button></div><div class="fam-g"><label>الجدة<input type="text" maxlength="80"></label><label>الأم<input type="text" maxlength="80"></label><label>الحفيدة<input type="text" maxlength="80"></label></div></div>`;

function initPage(id) {
  const x = C.INITIATIVES.find(i => i.id === id);
  if (!x) return `<div class="wrap"><div class="empty">الصفحة غير موجودة. <a class="crumb" href="#/">الرئيسية</a></div></div>`;
  let body = "";
  if (x.kind === "form") {
    body = `<form class="form" id="f" novalidate>${x.fields.map(fieldHTML).join("")}
      <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="check"><input type="checkbox" name="consent"> أوافق على نشر مشاركتي ضمن فعاليات الستين (اختياري).</label>
      <p class="err" id="err" role="alert"></p>
      <div class="row"><button class="btn" id="send" type="submit">إرسال المشاركة</button>
      ${x.card ? `<button class="btn ghost" id="dl" type="button">تحميل الرسالة كبطاقة</button>` : ""}</div></form>`;
  } else if (x.kind === "mail") {
    body = `<div class="card dark" style="max-width:640px"><h3>أرسلي كلمتكم مباشرة</h3><p>البريد: <b dir="ltr">${esc(S.settings.email)}</b></p>
      <div class="row"><a class="btn sky" href="mailto:${esc(S.settings.email)}?subject=${encodeURIComponent("لرفاق الدرب كلمة - ستون عاماً من النور")}">إرسال بريد</a></div></div>`;
  } else {
    const pics = S.gallery.filter(g => g.group === id);
    body = (pics.length ? `<div class="gal pics${pics.some(g => (g.mediaId || g.url) && (g.videoId || g.videoUrl)) ? " wide" : ""}">${pics.map(g => { const im = g.mediaId || g.url, vd = g.videoId || g.videoUrl, ph = `<div class="ph">${im ? `<img data-m="g:${g.id}" alt="${esc(g.title)}">` : `<span>قريباً</span>`}</div>`; return `<figure${im && vd ? ' class="duo"' : ""}>${im && vd ? `<div class="pair">${ph}${videoHtml(g)}</div>` : (im || !vd ? ph : "") + videoHtml(g)}<figcaption>${g.title ? `<b>${esc(g.title)}</b>` : ""}${g.text ? `<br>${esc(g.text)}` : ""}</figcaption></figure>`; }).join("")}</div>` : `<div class="empty">قريباً</div>`)
      + `<div style="height:28px"></div><div class="card dark" style="max-width:640px"><h3>تابعونا</h3><p>${esc(S.settings.socialNote || "")}</p>
      <div class="row">${link(S.settings.telegramUrl, "قناة تيليجرام", "btn sky")}</div></div>`;
  }
  return `<div class="wrap fade"><a class="crumb" href="#/initiatives">→ المبادرات</a>
    <h2 class="sec-title">${esc(x.title)}</h2><p class="lead">${esc(x.intro)}</p>
    <p class="impact"><b>الأثر المأمول:</b> ${esc(x.impact)}</p>${body}
    <div id="wall"></div></div>`;
}

function initAfter(id) {
  const x = C.INITIATIVES.find(i => i.id === id); if (!x) return;
  if (x.kind === "follow") lazyMedia(view);
  if (x.kind === "follow") view.querySelectorAll("video[data-v]").forEach(v => { const g = S.gallery.find(i => i.id === v.dataset.v); if (g) DB.mediaSrc({ mediaId: g.videoId }).then(src => { if (src) v.src = src; }); });
  // مشاركات معتمدة للنشر
  if (x.kind === "form") DB.approved(id).then(list => {
    if (!list.length) return;
    $("#wall").innerHTML = `<h3 class="sub">من مشاركاتكم</h3><div class="gal">${list.map(s => `<figure>${s.image ? `<div class="ph"><img class="ok" src="${s.image}" alt=""></div>` : ""}<figcaption><b>${esc(s.name || "")}</b>${id === "friends" && s.who ? `<br><span class="to">${esc(s.who)}</span>` : ""}${s.to ? `<br><span class="to">إلى: ${esc(s.to)}</span>` : ""}${s.text ? `<br>${esc(s.text)}` : ""}${famHtml(s.families)}</figcaption></figure>`).join("")}</div>`;
  }).catch(() => {});
  if (x.kind !== "form") return;
  const f = $("#f"), imgs = {}; let fams = 0;
  const renum = () => $("#fam").querySelectorAll(".fam").forEach((r, i) => r.querySelector(".fam-h b").textContent = "العائلة " + (i + 1));
  const addFam = () => { $("#fam").insertAdjacentHTML("beforeend", famRow($("#fam").children.length + 1)); fams++; };
  if ($("#fam")) {
    addFam(); $("#addFam").onclick = addFam;
    $("#fam").addEventListener("click", e => {
      const b = e.target.closest(".fam-x"); if (!b) return;
      b.closest(".fam").remove();
      if (!$("#fam").children.length) addFam(); else renum();
    });
  }
  f.querySelectorAll(".drop").forEach(d => {
    const inp = f.querySelector(`[data-file="${d.dataset.k}"]`);
    d.onclick = () => inp.click();
    inp.onchange = async () => {
      if (!inp.files[0]) return;
      try { imgs[d.dataset.k] = await U.shrink(inp.files[0]); d.innerHTML = `<img src="${imgs[d.dataset.k]}" alt="معاينة">`; }
      catch (e) { $("#err").textContent = e.message; }
    };
  });
  const collect = () => {
    const d = {};
    x.fields.forEach(fl => {
      if (fl.type === "image") d[fl.k] = imgs[fl.k] || "";
      else if (fl.type === "families") d.families = [...f.querySelectorAll(".fam")].map(r => [...r.querySelectorAll("input")].map(i => i.value.trim())).filter(r => r.some(Boolean));
      else d[fl.k] = (f.elements[fl.k].value || "").trim();
    });
    return d;
  };
  const missing = d => x.fields.find(fl => fl.req && (fl.type === "families" ? !d.families.length : !d[fl.k]));
  const makeCard = async d => Card.make({ title: x.cardTitle, to: d.to, text: d.text, from: d.name });
  if ($("#dl")) $("#dl").onclick = async () => {
    const d = collect(), err = $("#err"); err.textContent = "";
    if (!d.text) return err.textContent = "اكتبي رسالتك أولاً.";
    Card.download(await makeCard(d), x.cardTitle);
  };
  f.onsubmit = async e => {
    e.preventDefault(); const err = $("#err"); err.textContent = "";
    if (f.website.value) return;
    const d = collect(), m = missing(d);
    d.consent = !!f.consent.checked;
    if (m) return err.textContent = `فضلاً عبّي: ${m.label}`;
    const b = $("#send"); b.disabled = true; b.textContent = "جارٍ الإرسال…";
    try {
      await DB.submit(id, d);
      let cardHTML = "";
      if (x.card) { const cv = await makeCard(d); window.__card = cv; cardHTML = `<img class="cardprev" src="${cv.toDataURL("image/jpeg", .85)}" alt="بطاقة رسالتك"><button class="btn sky" id="dl2">تحميل البطاقة</button>`; }
      view.innerHTML = `<div class="wrap fade"><div class="thanks"><h2>شكراً${d.name ? " " + esc(d.name) : ""} 🤍</h2><p>وصلتنا مشاركتك، جزاكِ الله خيراً.</p>${cardHTML}<a class="btn ghost" href="#/initiatives">العودة للمبادرات</a></div></div>`;
      if (x.card) $("#dl2").onclick = () => Card.download(window.__card, x.cardTitle);
      scrollTo(0, 0);
    } catch (ex) { err.textContent = "تعذّر الإرسال، حاولي مرة أخرى."; b.disabled = false; b.textContent = "إرسال المشاركة"; }
  };
}

/* ---------- التوجيه ---------- */
let rendered = false, lockTimer;
const adminUser = () => new Promise(res => { let d = 0; const t = setTimeout(() => { if (!d) { d = 1; res(null); } }, 4000); DB.auth.onChange(u => { if (!d) { d = 1; clearTimeout(t); res(u); } }); });
function lockPage() {
  document.body.classList.add("locked"); clearInterval(timer);
  const at = Date.parse(S.settings.launchAt || "");
  view.innerHTML = `<section class="hero soon"><img class="rays" src="assets/img/el-halfrays-blue.png" alt="" aria-hidden="true">
    <div class="soon-in fade"><img class="logo" src="assets/img/logo60-white.png" alt="ستون عاماً من النور">
    <h1>${esc(S.settings.lockText || "قريباً")}</h1><div id="soonCount"></div></div></section>`;
  clearInterval(lockTimer);
  const tick = () => {
    const el = $("#soonCount"); if (!el) return clearInterval(lockTimer);
    let s = Math.floor((at - Date.now()) / 1000);
    if (!at || s <= 0) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="count">${[["يوم", 86400], ["ساعة", 3600], ["دقيقة", 60], ["ثانية", 1]].map(([n, k]) => { const v = Math.floor(s / k); s -= v * k; return `<div><b>${AR(String(v).padStart(2, "0"))}</b>${n}</div>`; }).join("")}</div>`;
  };
  tick(); lockTimer = setInterval(tick, 1000);
}
async function route() {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const key = parts[0] || "";
  document.querySelectorAll(".nav a").forEach(l => l.classList.toggle("on", l.getAttribute("href") === "#/" + key));
  if (!S) { view.innerHTML = `<div class="wrap"><div class="empty">…</div></div>`; await load(); { const u = S.settings.locked ? await adminUser() : null; S.admin = u ? await DB.isAdmin() : false; } }
  if (S.settings.locked) {
    if (!S.admin) { rendered = false; return lockPage(); }
    if (!$("#prevBar")) document.body.insertAdjacentHTML("afterbegin", `<div id="prevBar" class="prevbar">الموقع مغلق للزوار حالياً — أنتِ تشاهدينه كمسؤولة. <a href="admin.html">لوحة الإدارة</a></div>`);
  }
  if (key === "i") {
    rendered = false; clearInterval(timer);
    view.innerHTML = initPage(parts[1]); initAfter(parts[1]); scrollTo(0, 0); return;
  }
  if (!rendered) {
    view.innerHTML = hero() + liveSection() + forumSection() + initSection() + honorSection() + archiveSection();
    rendered = true; drawHonor(); lazyMedia(view); pdfLinks($("#program"), S.gallery);
    const cats = $("#cats"); if (cats) cats.onclick = e => { const c = e.target.dataset.c; if (c === undefined) return; [...cats.children].forEach(b => b.classList.toggle("on", b === e.target)); drawHonor(c); };
    tickLive(); clearInterval(timer); timer = setInterval(tickLive, 1000);
  }
  const t = SECTIONS.includes(key) ? document.getElementById(key) : null;
  if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); else scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();
})();
