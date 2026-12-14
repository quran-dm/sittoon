/* بطاقة الرسالة القابلة للتحميل (تصميم بخلفية الهوية) */
(() => {
"use strict";
const W = 1080, H = 1528, PINK = "#e8b6b1";
const img = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

function wrap(ctx, text, maxW) {
  const lines = [];
  String(text).split(/\n+/).forEach((para, pi, arr) => {
    let line = "";
    para.trim().split(/\s+/).forEach(w => {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    lines.push(line);
    if (pi < arr.length - 1) lines.push("");
  });
  return lines;
}

async function make({ title, to, text, from }) {
  await Promise.all(["300 40px Bahij", "600 40px Bahij", "800 40px Bahij"].map(f => document.fonts.load(f, "أبت")));
  const [bg, logo, wsa] = await Promise.all([img("assets/img/bg-a4-dark.jpg"), img("assets/img/logo60-white.png"), img("assets/img/wsa-white.png")]);
  const m = document.createElement("canvas").getContext("2d");
  m.direction = "rtl";

  // قياسات الأقسام
  const ww = 330, wh = ww * wsa.height / wsa.width;
  const lw = 170, lh = lw * logo.height / logo.width;
  const base = 70 + wh;
  let y = base + 100;                       // سطر العنوان
  if (to) y += 78;
  const topEnd = y;
  const footH = (from ? 100 : 40) + lh + 70; // الاسم + شعار الستين + الهامش السفلي
  const maxW = W - 220, MINH = 980, MAXH = 1800, pad = 90;

  // الخط: نبدأ كبير ونصغّر فقط إذا طالت الرسالة جداً
  let size = 46, lines, lh2;
  for (; size >= 26; size -= 2) {
    m.font = `300 ${size}px Bahij`; lh2 = size * 1.85; lines = wrap(m, text, maxW);
    if (topEnd + pad + lines.length * lh2 + pad + footH <= MAXH) break;
  }
  const block = lines.length * lh2;
  const H = Math.round(Math.min(MAXH, Math.max(MINH, topEnd + pad + block + pad + footH)));

  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  // الخلفية: تغطية كاملة بدون تشويه
  const k = Math.max(W / bg.width, H / bg.height), bw = bg.width * k, bh = bg.height * k;
  x.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh);
  x.direction = "rtl"; x.textBaseline = "alphabetic";

  x.globalAlpha = .95; x.drawImage(wsa, (W - ww) / 2, 70, ww, wh); x.globalAlpha = 1;
  x.drawImage(logo, (W - lw) / 2, H - 70 - lh, lw, lh);

  x.textAlign = "center"; x.fillStyle = PINK; x.font = "800 58px Bahij";
  x.fillText(title, W / 2, base + 100);
  if (to) { x.fillStyle = "#fff"; x.font = "600 42px Bahij"; x.fillText("إلى معلمتي الغالية: " + to, W / 2, base + 178); }

  // الجسم: يتوسط المساحة بين الرأس والتذييل
  const top = topEnd + pad, bottom = H - footH - pad;
  x.fillStyle = "#fff"; x.font = `300 ${size}px Bahij`;
  const startY = top + Math.max(0, (bottom - top - block) / 2) + size;
  lines.forEach((l, i) => x.fillText(l, W / 2, startY + i * lh2));

  if (from) { x.fillStyle = PINK; x.font = "600 40px Bahij"; x.fillText(from, W / 2, H - 70 - lh - 50); }
  return c;
}

function download(canvas, name) {
  canvas.toBlob(b => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = (name || "بطاقة") + ".png";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/png");
}

window.Card = { make, download };
})();
