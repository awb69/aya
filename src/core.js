// Outils partagés entre la construction du site (Node) et le navigateur.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const HAR = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
export const bare = s => s.replace(HAR, '');
const MAP = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', 'œ': 'oe', 'æ': 'ae', 'ʿ': '', 'ʾ': '', '’': '', "'": '', 'ʼ': '', '-': ' ', '\u00a0': ' ' };
const one = c => c in MAP ? MAP[c] : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const norm = s => s.replace(HAR, '').replace(/[أإآٱىةؤئœæʿʾ’'ʼ\-\u00a0]/g, c => MAP[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Surligne q (déjà normalisé, mots séparés) dans un texte d'origine, voyelles comprises
export function hi(text, words) {
  if (!words || !words.length) return esc(text);
  let n = '', ix = []; const chars = [...text];
  chars.forEach((c, i) => { if (HAR.test(c)) { HAR.lastIndex = 0; return; } const o = one(c).replace(/[^\p{L}\p{N}]/gu, ' '); for (const k of o) { n += k; ix.push(i); } });
  const on = new Uint8Array(chars.length);
  for (const w of words) { if (!w) continue; let p = n.indexOf(w); while (p >= 0) { let a = ix[p], b = ix[p + w.length - 1]; while (b + 1 < chars.length && chars[b + 1].match(/[\u0610-\u061a\u064b-\u065f\u0670\u0640]/)) b++; for (let i = a; i <= b; i++) on[i] = 1; p = n.indexOf(w, p + 1); } }
  let o = '', m = 0; chars.forEach((c, i) => { if (on[i] !== m) { o += on[i] ? '<mark>' : '</mark>'; m = on[i]; } o += esc(c); }); return m ? o + '</mark>' : o;
}
export const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
export const frNum = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
export const pl = (n, s, p) => `${frNum(n)} ${n > 1 ? (p || s + 's') : s}`;
export const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// Aplatit un texte : unités (vers ou paragraphes) numérotées à partir de 1
export function units(T) { const u = [null]; let v = 0; T.s.forEach((s, si) => s[2].forEach(x => { const verse = Array.isArray(x); u.push({ s: si, x, verse, n: verse ? ++v : 0 }); })); return u; }
export const unitText = u => u.verse ? u.x.filter(Boolean).join(' … ') : u.x;
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n)); };
