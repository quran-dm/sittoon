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
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.drawImage(bg, 0, 0, W, H);
  x.direction = "rtl"; x.textBaseline = "alphabetic";

  // شعار الجهة في الأعلى ثم شعار الستين تحته
  const ww = 330, wh = ww * wsa.height / wsa.width;
  x.globalAlpha = .95; x.drawImage(wsa, (W - ww) / 2, 70, ww, wh); x.globalAlpha = 1;
  const base = 70 + wh;
  // شعار الستين في أسفل البطاقة (الفوتر)
  const lw = 170, lh = lw * logo.height / logo.width;
  x.drawImage(logo, (W - lw) / 2, H - 70 - lh, lw, lh);

  x.textAlign = "center"; x.fillStyle = PINK; x.font = "800 58px Bahij";
  x.fillText(title, W / 2, base + 100);

  let y = base + 100;
  if (to) { x.fillStyle = "#fff"; x.font = "600 42px Bahij"; y += 78; x.fillText("إلى معلمتي الغالية: " + to, W / 2, y); }

  // الجسم: نصغّر الخط حتى يتسع
  const top = y + 70, bottom = H - 70 - lh - 190, maxW = W - 220;
  let size = 46, lines, lh2;
  for (; size >= 26; size -= 2) {
    x.font = `300 ${size}px Bahij`; lh2 = size * 1.85; lines = wrap(x, text, maxW);
    if (lines.length * lh2 <= bottom - top) break;
  }
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `300 ${size}px Bahij`;
  const block = lines.length * lh2, startY = top + Math.max(0, (bottom - top - block) / 2) + size;
  lines.forEach((l, i) => x.fillText(l, W / 2, startY + i * lh2));

  if (from) { x.fillStyle = PINK; x.font = "600 40px Bahij"; x.fillText(from, W / 2, H - 70 - lh - 60); }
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
