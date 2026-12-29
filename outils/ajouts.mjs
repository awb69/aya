// Lit les fichiers du dossier ajouts/ et les intègre au catalogue. Aucune base de données : un fichier texte par matn.
import fs from 'node:fs';
import { DISC, SCHOOL, FORM } from '../src/meta.js';
const HAR = /[\u064b-\u0652]/g;
export function integrer(C, textes) {
  if (!fs.existsSync('ajouts')) return C; const err = [], ids = new Set(C.m.map(e => e.id));
  for (const f of fs.readdirSync('ajouts').filter(f => f.endsWith('.txt') && !f.startsWith('_'))) {
    const [h, ...r] = fs.readFileSync('ajouts/' + f, 'utf8').replace(/^\ufeff/, '').replace(/\r/g, '').split(/^===\s*$/m), k = {}, bad = m => err.push(`${f} : ${m}`);
    for (const l of h.split('\n')) { const m = l.match(/^([a-z_]+)\s*:\s*(.*)$/); if (m) k[m[1]] = m[2].trim(); }
    for (const c of ['id', 'ar', 'fr', 'tr', 'discipline', 'forme', 'niveau', 'presentation']) if (!k[c]) bad(`le champ « ${c} » est vide`);
    if (k.id && !/^[a-z0-9-]+$/.test(k.id)) bad('« id » n’accepte que des lettres minuscules sans accent, des chiffres et des tirets'); if (ids.has(k.id)) bad(`l’identifiant « ${k.id} » existe déjà`);
    if (!DISC.some(d => d.id === k.discipline)) bad(`discipline inconnue. Choix : ${DISC.map(d => d.id).join(', ')}`); if (!FORM[k.forme]) bad(`forme inconnue. Choix : ${Object.keys(FORM).join(', ')}`); if (!/^[1-4]$/.test(k.niveau)) bad('« niveau » doit aller de 1 à 4'); if (k.ecole && !SCHOOL[k.ecole]) bad(`école inconnue. Choix : ${Object.keys(SCHOOL).join(', ')}`);
    let a = k.auteur; if (!a) { if (!k.auteur_ar || !k.auteur_fr) bad('indiquez « auteur », ou bien « auteur_ar » et « auteur_fr »'); a = 'a-' + k.id; const y = +k.auteur_h || null; C.a[a] = { ar: k.auteur_ar, fr: k.auteur_fr, h: y, note: k.auteur_note || '', ...(y && { ce: Math.floor(y * .970224 + 621.5774) }) }; } else if (!C.a[a]) bad(`auteur inconnu : « ${a} »`);
    ids.add(k.id); const e = { id: k.id, ar: k.ar, fr: k.fr, tr: k.tr, a, d: k.discipline, f: k.forme, l: +k.niveau, desc: k.presentation, com: [], add: k.ajout || undefined, ...(k.ecole && { s: k.ecole }), ...(+k.shamela && { sh: +k.shamela }) };
    const L = r.join('===').split('\n').map(l => l.trim()).filter(Boolean);
    if (L.length) {
      const s = []; let v = 0, p = 0, c = 0, d = 0; const sec = (t, n) => s.push([t, n, []]);
      for (const l of L) { const m = l.match(/^(#{1,2})\s+(.*)$/); if (m) { sec(m[2], m[1].length); continue; } if (!s.length) sec('', 1); const w = l.split(/\s*(?:\.\.\.|…|\*{3})\s*/), x = k.forme === 'nazm' && w.length === 2 ? [w[0], w[1]] : l; Array.isArray(x) ? v++ : p++; const t = [x].flat().join(''); c += t.replace(HAR, '').length; d += (t.match(HAR) || []).length; s.at(-1)[2].push(x); }
      if (!k.source) bad('« source » est obligatoire quand un texte est fourni'); if (/[a-z]{4,}/i.test(L.join(' ').replace(/^#+/gm, ''))) bad('le texte contient des mots en caractères latins');
      e.t = { v, p, c, sec: s.length, voc: d / c > .55 ? 2 : d / c > .2 ? 1 : 0 }; e.src = { kind: 'A', txt: k.source }; const fi = s.flatMap(q => q[2])[0]; e.inc = Array.isArray(fi) ? fi : [fi.slice(0, 120), '']; textes[k.id] = { id: k.id, src: e.src, s };
    }
    C.m.push(e);
  }
  if (err.length) { console.error('Construction arrêtée. À corriger :\n- ' + err.join('\n- ')); process.exit(1); } return C;
}
