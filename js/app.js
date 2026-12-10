(() => {
"use strict";
const C = window.CONFIG, $ = (s, r = document) => r.querySelector(s);
const view = $("#view");
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const AR = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 3200); };

/* ---------- البيانات ---------- */
const DEMO = {
  schedule: C.DAYS.map(d => ({ day: d.id, date: d.date, zoom: C.ZOOM_URL })),
  quizzes: C.QUIZZES, questions: {}, honor: [], approved: {}, gifs: C.GIFS
};
let cache = null;
async function getData() {
  if (cache) return cache;
  if (!C.API_URL) return (cache = DEMO);
  try {
    const r = await fetch(C.API_URL + "?action=data");
    const d = await r.json();
    cache = { ...DEMO, ...d, gifs: [...(C.GIFS || []), ...(d.gifs || [])] };
  } catch (e) { cache = DEMO; }
  return cache;
}
async function post(payload) {
  if (!C.API_URL) { await new Promise(r => setTimeout(r, 700)); return { ok: true, demo: true }; }
  const r = await fetch(C.API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
  return r.json();
}
function shrink(file, max = 1400, q = .82) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", q));
    };
    img.onerror = () => rej(new Error("تعذّر قراءة الصورة"));
    img.src = url;
  });
}

/* ---------- الصفحات ---------- */
const pages = {};

pages.home = () => `
<section class="hero">
  <img class="rays" src="assets/img/el-halfrays-blue.png" alt="" aria-hidden="true">
  <img class="spark" src="assets/img/el-blur-star.png" alt="" aria-hidden="true">
  <div class="hero-in fade">
    <div><span class="rule"></span><h1>ستون عاماً<br>من النور</h1>
      <p>منذ ١٣٨٨هـ والجمعية تحمل نور القرآن الكريم إلى أبناء المنطقة الشرقية وبناتها.</p></div>
    <img class="logo" src="assets/img/logo60-white.png" alt="شعار ستون عاماً من النور">
  </div>
</section>
<div class="wrap">
  <h2 class="sec-title">فعاليات الستين</h2>
  <div class="grid">
    ${[["forum", "١", "ملتقى ستون عاماً", "يومان لتكريم من حملوا النور."],
       ["initiatives", "٢", "المبادرات التفاعلية", "شاركينا ذكرياتك بكلمة أو صورة."],
       ["live", "٣", "نفخر ستين عاماً من النور", "البث المباشر ورابط الزوم."],
       ["quiz", "٤", "مسابقة ستون عاماً من النور", "مسابقة لكل يوم من أيام الملتقى."]]
      .map(([h, n, t, d], i) => `<a class="card ${i % 3 === 0 ? "dark" : ""} fade" href="#/${h}"><span class="no">${n}</span><h3>${t}</h3><p>${d}</p><span class="go">ادخلي ←</span></a>`).join("")}
  </div>
</div>`;

pages.forum = () => `
<div class="wrap fade">
  <h2 class="sec-title">ملتقى ستون عاماً</h2>
  <p class="lead">ملتقى يجمع أسرة الجمعية على مدى يومين، نُكرّم فيهما من كان لهم الأثر في مسيرة ستين عاماً.</p>
  <div class="grid">
    ${C.DAYS.map(d => `<div class="card dark"><span class="no">${AR(d.id)}</span><h3>${esc(d.title)}</h3><p>${esc(d.subtitle)}</p>
      ${d.date ? `<p class="pill">${esc(new Date(d.date).toLocaleDateString("ar-SA", { dateStyle: "full" }))}</p>` : `<p class="pill">الموعد قريباً</p>`}</div>`).join("")}
  </div>
  <div style="margin-top:34px;display:flex;gap:12px;flex-wrap:wrap">
    ${C.ATTEND_URL ? `<a class="btn sky" href="${esc(C.ATTEND_URL)}" target="_blank" rel="noopener">تسجيل الحضور</a>` : `<span class="btn ghost" aria-disabled="true">رابط تسجيل الحضور قريباً</span>`}
    <a class="btn ghost" href="#/honor">سجل التكريم</a>
  </div>
</div>`;

pages.initiatives = () => `
<div class="wrap fade">
  <h2 class="sec-title">المبادرات التفاعلية</h2>
  <p class="lead">اختاري مبادرة وشاركينا بكلمة أو صورة، وتُجمع مشاركاتك ضمن تقرير الملتقى.</p>
  <div class="grid">
    ${C.INITIATIVES.map((x, i) => `<a class="card" href="#/i/${x.id}"><span class="no">${AR(i + 1)}</span><h3>${esc(x.title)}</h3><p>${esc(x.hint)}</p><span class="go">شاركي ←</span></a>`).join("")}
    <a class="card dark" href="#/banks"><span class="no">${AR(10)}</span><h3>على ضفاف الستين</h3><p>معرض متحرك من لحظات الجمعية.</p><span class="go">تصفّحي ←</span></a>
    <a class="card dark" href="#/honor"><span class="no">${AR(11)}</span><h3>سجل التكريم</h3><p>أسماء المكرَّمات وحفلات التخريج.</p><span class="go">تصفّحي ←</span></a>
  </div>
</div>`;

pages.initiative = id => {
  const x = C.INITIATIVES.find(i => i.id === id);
  if (!x) return pages.notfound();
  return `
<div class="wrap fade">
  <a class="crumb" href="#/initiatives">→ المبادرات التفاعلية</a>
  <h2 class="sec-title">${esc(x.title)}</h2>
  <p class="lead">${esc(x.hint)}</p>
  <form class="form" id="f" novalidate>
    <label>الاسم<input type="text" name="name" autocomplete="name" required maxlength="80"></label>
    <label>كلمتك (اختياري)<textarea name="text" maxlength="1500" placeholder="اكتبي هنا…"></textarea></label>
    <label>صورة (اختياري)
      <span class="drop" id="drop"><span>اضغطي لاختيار صورة</span><input type="file" id="file" accept="image/*" hidden></span>
    </label>
    <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="check"><input type="checkbox" name="consent" required> أوافق على استخدام مشاركتي في تقرير الملتقى وفعاليات الستين.</label>
    <p class="err" id="err" role="alert"></p>
    <button class="btn" id="send" type="submit">إرسال المشاركة</button>
  </form>
</div>`;
};
pages.initiative.after = id => {
  let img = "";
  const file = $("#file"), drop = $("#drop");
  drop.onclick = () => file.click();
  file.onchange = async () => {
    if (!file.files[0]) return;
    try { img = await shrink(file.files[0]); drop.innerHTML = `<img src="${img}" alt="معاينة الصورة المختارة">`; }
    catch (e) { $("#err").textContent = e.message; }
  };
  $("#f").onsubmit = async e => {
    e.preventDefault();
    const f = e.target, err = $("#err"); err.textContent = "";
    if (f.website.value) return;
    const name = f.name.value.trim(), text = f.text.value.trim();
    if (!name) return err.textContent = "فضلاً اكتبي اسمك.";
    if (!text && !img) return err.textContent = "أضيفي كلمة أو صورة على الأقل.";
    if (!f.consent.checked) return err.textContent = "نحتاج موافقتك على استخدام المشاركة.";
    const b = $("#send"); b.disabled = true; b.textContent = "جارٍ الإرسال…";
    try {
      const r = await post({ action: "submit", initiative: id, name, text, image: img });
      if (!r.ok) throw new Error(r.error || "تعذّر الإرسال");
      view.innerHTML = `<div class="wrap fade"><div class="card dark" style="max-width:560px"><h3>شكراً ${esc(name)}</h3><p>وصلتنا مشاركتك، جزاكِ الله خيراً.</p><a class="btn sky" href="#/initiatives" style="align-self:start">العودة للمبادرات</a></div></div>`;
    } catch (x) { err.textContent = "تعذّر الإرسال، حاولي مرة أخرى."; b.disabled = false; b.textContent = "إرسال المشاركة"; }
  };
};

pages.banks = async () => {
  const d = await getData();
  return `<div class="wrap fade"><a class="crumb" href="#/initiatives">→ المبادرات التفاعلية</a>
  <h2 class="sec-title">على ضفاف الستين</h2>
  ${d.gifs.length ? `<div class="masonry">${d.gifs.map(g => `<figure><img loading="lazy" src="${esc(g.src)}" alt="${esc(g.caption || "")}">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`).join("")}</div>`
    : `<div class="empty">ستُعرض هنا الصور المتحركة قريباً.</div>`}</div>`;
};

pages.honor = async () => {
  const d = await getData();
  const cats = [...new Set(d.honor.map(h => h.category).filter(Boolean))];
  return `<div class="wrap fade"><a class="crumb" href="#/initiatives">→ المبادرات التفاعلية</a>
  <h2 class="sec-title">سجل التكريم</h2>
  <p class="lead">أسماء من كرّمتهم الجمعية في ملتقى الستين وحفلات التخريج.</p>
  ${d.honor.length ? `<input class="search" id="q" type="search" placeholder="ابحثي بالاسم…" aria-label="بحث">
  <div class="filters" id="cats"><button class="on" data-c="">الكل</button>${cats.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>
  <div class="masonry" id="list"></div>` : `<div class="empty">سيُنشر سجل التكريم هنا بعد الحفل.</div>`}</div>`;
};
pages.honor.after = async () => {
  const d = await getData(); if (!d.honor.length) return;
  let cat = "", q = "";
  const draw = () => $("#list").innerHTML = d.honor.filter(h => (!cat || h.category === cat) && (!q || String(h.name).includes(q)))
    .map(h => `<div class="entry">${h.photo ? `<img src="${esc(h.photo)}" alt="" style="border-radius:12px;margin-bottom:10px">` : ""}<b>${esc(h.name)}</b><br>${esc(h.category || "")}${h.ceremony ? ` · ${esc(h.ceremony)}` : ""}</div>`).join("") || `<div class="empty">لا نتائج.</div>`;
  $("#q").oninput = e => { q = e.target.value.trim(); draw(); };
  $("#cats").onclick = e => { if (e.target.dataset.c === undefined) return; cat = e.target.dataset.c; [...$("#cats").children].forEach(b => b.classList.toggle("on", b === e.target)); draw(); };
  draw();
};

pages.live = async () => {
  const d = await getData();
  return `<div class="band"><div class="wrap fade" style="color:#fff">
  <h2 class="sec-title">نفخر ستين عاماً من النور</h2>
  <p class="lead">بثّ مباشر لكل يوم من أيام الملتقى، ولكل بثّ مسابقته.</p>
  <div class="grid">${C.DAYS.map(x => {
    const s = d.schedule.find(s => +s.day === x.id) || {};
    return `<div class="card dark" style="border:1px solid rgba(255,255,255,.18)"><span class="pill" style="align-self:start">${esc(x.title)}</span><h3>${esc(x.subtitle)}</h3>
      <div class="count" data-date="${esc(s.date || x.date || "")}"></div>
      ${(s.zoom || C.ZOOM_URL) ? `<a class="btn sky" href="${esc(s.zoom || C.ZOOM_URL)}" target="_blank" rel="noopener">انضمي للبث</a>` : `<span class="muted">رابط البث قريباً</span>`}
      <a class="btn ghost" style="color:#fff;border-color:#fff" href="#/quiz/${x.id}">مسابقة اليوم</a></div>`;
  }).join("")}</div></div></div>`;
};
let timer;
pages.live.after = () => {
  const els = [...document.querySelectorAll(".count")];
  const tick = () => els.forEach(el => {
    const t = Date.parse(el.dataset.date); if (!t) return el.innerHTML = `<span class="muted">سيُعلن الموعد قريباً</span>`;
    let s = Math.max(0, Math.floor((t - Date.now()) / 1000));
    const u = [["يوم", 86400], ["ساعة", 3600], ["دقيقة", 60]].map(([n, k]) => { const v = Math.floor(s / k); s -= v * k; return `<div><b>${AR(v)}</b>${n}</div>`; });
    el.innerHTML = u.join("");
  });
  tick(); clearInterval(timer); timer = setInterval(tick, 30000);
};

pages.quiz = async day => {
  const d = await getData();
  if (!day) return `<div class="wrap fade"><h2 class="sec-title">مسابقة ستون عاماً من النور</h2><div class="grid">${C.DAYS.map(x =>
    `<a class="card dark" href="#/quiz/${x.id}"><span class="no">${AR(x.id)}</span><h3>مسابقة ${esc(x.title)}</h3><p>${esc(x.subtitle)}</p><span class="go">ابدئي ←</span></a>`).join("")}</div></div>`;
  const z = (d.quizzes || []).find(q => +q.day === +day) || {};
  const qs = (d.questions || {})[day] || [];
  const head = `<div class="wrap fade"><a class="crumb" href="#/quiz">→ المسابقة</a><h2 class="sec-title">مسابقة اليوم ${AR(day)}</h2>`;
  if (z.type === "link" && z.url) return `${head}<p class="lead">المسابقة عبر نموذج خارجي.</p><a class="btn sky" href="${esc(z.url)}" target="_blank" rel="noopener">افتحي المسابقة</a></div>`;
  if (z.type === "built" && qs.length) return `${head}<form class="form" id="qf" style="max-width:760px">
    <label>الاسم<input type="text" name="name" required maxlength="80"></label>
    ${qs.map((q, i) => `<div class="q"><h3>${AR(i + 1)}. ${esc(q.q)}</h3>${q.options.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join("")}</div>`).join("")}
    <p class="err" id="err" role="alert"></p><button class="btn" type="submit">إرسال الإجابات</button></form></div>`;
  return `${head}<div class="empty">ستُفتح مسابقة هذا اليوم عند بدء البث.</div></div>`;
};
pages.quiz.after = day => {
  const f = $("#qf"); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault(); const name = f.name.value.trim(), err = $("#err");
    const qs = ((cache.questions || {})[day] || []);
    const answers = qs.map((_, i) => (f.querySelector(`input[name=q${i}]:checked`) || {}).value ?? "");
    if (!name) return err.textContent = "فضلاً اكتبي اسمك.";
    if (answers.includes("")) return err.textContent = "أجيبي عن كل الأسئلة.";
    try { const r = await post({ action: "quiz", day, name, answers }); if (!r.ok) throw 0; f.outerHTML = `<div class="card dark"><h3>تم الإرسال</h3><p>بالتوفيق ${esc(name)}!</p></div>`; }
    catch (x) { err.textContent = "تعذّر الإرسال، حاولي مرة أخرى."; }
  };
};

pages.notfound = () => `<div class="wrap"><div class="empty">الصفحة غير موجودة. <a href="#/" class="crumb">الرئيسية</a></div></div>`;

/* ---------- التوجيه ---------- */
async function route() {
  const [, p = "", a] = location.hash.replace(/^#\/?/, "/" ).split("/");
  const key = { "": "home", i: "initiative" }[p] || p;
  document.querySelectorAll(".nav a").forEach(l => l.classList.toggle("on", l.getAttribute("href") === "#/" + p));
  const page = pages[key] || pages.notfound;
  view.innerHTML = `<div class="wrap"><div class="empty">…</div></div>`;
  view.innerHTML = await page(a);
  if (page.after) page.after(a);
  scrollTo(0, 0); view.focus({ preventScroll: true });
}
addEventListener("hashchange", route);
route();
})();
