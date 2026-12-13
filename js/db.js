/* طبقة البيانات: Firebase (الإنتاج) أو تخزين المتصفح (وضع التجربة) */
(() => {
"use strict";
const C = window.CONFIG;
const useFB = !!(C.FIREBASE && C.FIREBASE.projectId && window.firebase);

/* ---------- أدوات مشتركة ---------- */
const U = {
  esc: s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])),
  AR: n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]),
  readFile: f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); }),
  // تصغير الصورة في المتصفح (JPEG). الـ GIF لا يُصغّر حتى لا تتوقف حركته.
  async shrink(file, max = 1200, q = .74) {
    if (file.type === "image/gif") return U.readFile(file);
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("تعذّر قراءة الصورة")); i.src = url; });
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", q);
    } finally { URL.revokeObjectURL(url); }
  },
  // وقت بتوقيت الرياض
  toLocalInput: iso => iso ? iso.slice(0, 16) : "",
  fromLocalInput: v => v ? v + ":00+03:00" : "",
  fmtTime: iso => { try { return new Date(iso).toLocaleTimeString("ar-SA", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Riyadh" }); } catch (e) { return ""; } }
};
window.U = U;

/* ---------- المحوّل ---------- */
let I;
if (useFB) {
  firebase.initializeApp(C.FIREBASE);
  const fs = firebase.firestore(), au = firebase.auth();
  const col = n => fs.collection(n);
  I = {
    mode: "firebase",
    async list(c, filters = []) { let q = col(c); filters.forEach(([f, o, v]) => q = q.where(f, o, v)); const s = await q.get(); return s.docs.map(d => ({ id: d.id, ...d.data() })); },
    async get(c, id) { const d = await col(c).doc(id).get(); return d.exists ? { id: d.id, ...d.data() } : null; },
    async set(c, id, data) { await col(c).doc(id).set(data, { merge: true }); },
    async add(c, data) { return (await col(c).add(data)).id; },
    async del(c, id) { await col(c).doc(id).delete(); },
    auth: {
      onChange: cb => au.onAuthStateChanged(cb),
      login: () => au.signInWithPopup(new firebase.auth.GoogleAuthProvider()),
      logout: () => au.signOut()
    }
  };
} else {
  const KEY = "sittoon_demo_v1";
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { throw new Error("امتلأ تخزين وضع التجربة"); } };
  const rid = () => Math.random().toString(36).slice(2, 11);
  I = {
    mode: "demo",
    async list(c, filters = []) {
      return Object.entries(mem[c] || {}).map(([id, d]) => ({ id, ...d }))
        .filter(d => filters.every(([f, o, v]) => o === "==" ? d[f] === v : true));
    },
    async get(c, id) { const d = (mem[c] || {})[id]; return d ? { id, ...d } : null; },
    async set(c, id, data) { (mem[c] = mem[c] || {})[id] = { ...(mem[c][id] || {}), ...data }; save(); },
    async add(c, data) { const id = rid(); await I.set(c, id, data); return id; },
    async del(c, id) { if (mem[c]) delete mem[c][id]; save(); },
    auth: { onChange: cb => setTimeout(() => cb({ email: "وضع التجربة" }), 0), login: async () => {}, logout: async () => {} }
  };
}

/* ---------- واجهة عليا ---------- */
const byN = (a, b) => (a.n ?? a.order ?? 0) - (b.n ?? b.order ?? 0);
async function merged(coll, defaults) {
  const stored = await I.list(coll).catch(() => []);
  const map = new Map(stored.map(s => [s.id, s]));
  const out = defaults.map(d => ({ ...d, ...(map.get(d.id) || {}) }));
  const ids = new Set(defaults.map(d => d.id));
  stored.forEach(s => { if (!ids.has(s.id)) out.push(s); });
  return out.filter(x => !x.deleted).sort(byN);
}
const mediaCache = new Map();

window.DB = {
  mode: I.mode, auth: I.auth, raw: I,
  // هل الحساب الحالي مصرّح له؟ القواعد وحدها تقرر (قراءة adminCheck مسموحة للمسؤولات فقط)
  async isAdmin() { try { await I.get("adminCheck", "ping"); return true; } catch (e) { return false; } },
  async settings() { return { ...C.SETTINGS, ...(await I.get("settings", "main").catch(() => null) || {}) }; },
  saveSettings: s => I.set("settings", "main", s),
  broadcasts: () => merged("broadcasts", C.BROADCASTS),
  saveBroadcast: (id, d) => I.set("broadcasts", id, d),
  forum: () => merged("forum", C.FORUM),
  saveForum: (id, d) => I.set("forum", id, d),
  gallery: () => merged("gallery", C.GALLERY),
  honor: () => merged("honor", []),
  saveItem: (coll, id, d) => id ? I.set(coll, id, d).then(() => id) : I.add(coll, d),
  delItem: (coll, id) => I.del(coll, id),
  hideDefault: (coll, id) => I.set(coll, id, { deleted: true }),

  async saveMedia(dataUrl) {
    if (dataUrl.length > 980000) throw new Error("حجم الملف كبير (الحد حوالي ٧٠٠ كيلوبايت). صغّريه أو استخدمي خانة الرابط.");
    return I.add("media", { data: dataUrl, createdAt: Date.now() });
  },
  async mediaSrc(item) {
    if (item.url) return item.url;
    if (!item.mediaId) return "";
    if (!mediaCache.has(item.mediaId)) mediaCache.set(item.mediaId, I.get("media", item.mediaId).then(m => m ? m.data : "").catch(() => ""));
    return mediaCache.get(item.mediaId);
  },

  submit(initiative, data) {
    return I.add("submissions", { initiative, ...data, approved: false, createdAt: Date.now() });
  },
  subs: initiative => I.list("submissions", initiative ? [["initiative", "==", initiative]] : []).then(a => a.sort((x, y) => y.createdAt - x.createdAt)),
  approved: initiative => I.list("submissions", [["approved", "==", true], ["initiative", "==", initiative]]).then(a => a.sort((x, y) => y.createdAt - x.createdAt)),
  setApproved: (id, v) => I.set("submissions", id, { approved: !!v }),
  delSub: id => I.del("submissions", id)
};
})();
