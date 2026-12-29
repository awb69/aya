import { esc, bare, norm, hi, arNum, frNum, pl, units, unitText, dayKey, addDays } from './core.js';
import { DISC, LEVEL } from './meta.js';
import * as V from './views.js';
import Tel from 'natif';
/* global __ART__ */
// ART : adresses en « # » (version Claude et application). Tel : fonctions du téléphone, null ailleurs.
const ART = __ART__, me = document.currentScript, ROOT = new URL(ART ? './' : '../', me.src).href, DATA = ROOT + 'data/';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = (p, u) => ART ? '#' + (p ? p.replace('/', '-') : 'accueil') + (u ? '-v' + u : '') : ROOT + (p ? p + '/' : '') + (u ? '#v' + u : '');
/* ---------- Enregistrement ---------- */
const KEY = 'khizana', EMPTY = () => ({ v: 1, t: 0, fav: {}, read: {}, marks: {}, notes: {}, decks: {}, days: {}, quiz: {}, pref: {}, gone: {} });
const mem = { get() { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }, set(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true } catch { return false } } };
let st = Object.assign(EMPTY(), mem.get() || {}), cloud = null, tm = 0;
function save(quiet) { st.t = Date.now(); mem.set(st); if (Tel) { Tel.ecrire(st); rappels(); } if (cloud) { clearTimeout(tm); tm = setTimeout(push, 1500); } }
let busy = false, again = false;
async function push() { if (busy) { again = true; return; } busy = true; try { await cloud.set(JSON.parse(JSON.stringify(st))); } catch (e) { note('L’enregistrement en ligne a échoué. Votre progression reste sur cet appareil.'); } busy = false; if (again) { again = false; push(); } }
// Fusion de deux progressions : l'entrée la plus récente l'emporte, les suppressions sont mémorisées dans « gone »
function merge(a, b) {
  const o = EMPTY(), g = o.gone; for (const s of [a, b]) for (const [k, t] of Object.entries(s.gone || {})) g[k] = Math.max(g[k] || 0, t);
  const pick = (k, tf) => { for (const s of [a, b]) for (const [i, v] of Object.entries(s[k] || {})) { const t = tf(v); if ((g[k + ':' + i] || 0) >= t) continue; if (!(i in o[k]) || tf(o[k][i]) < t) o[k][i] = v; } };
  pick('fav', v => v); pick('read', v => v.t || 0); pick('notes', v => v.t || 0); pick('quiz', v => v.t || 0); pick('decks', v => v.t || 0);
  for (const s of [a, b]) for (const [i, m] of Object.entries(s.marks || {})) for (const [u, k] of Object.entries(m)) if ((g[`marks:${i}:${u}`] || 0) < k.t) (o.marks[i] ||= {})[u] = k;
  for (const s of [a, b]) for (const [d, k] of Object.entries(s.days || {})) { const c = o.days[d] ||= {}; for (const q of ['u', 'b', 'q']) c[q] = Math.max(c[q] || 0, k[q] || 0); }
  o.pref = (a.t || 0) > (b.t || 0) ? { ...b.pref, ...a.pref } : { ...a.pref, ...b.pref }; o.t = Math.max(a.t || 0, b.t || 0); return o;
}
const drop = k => { st.gone[k] = Date.now(); };
const day = (k, n = 1) => { const d = st.days[dayKey()] ||= {}; d[k] = (d[k] || 0) + n; };
let C, x, dl = null, mcp = null;
const PAS = 40; let shown = PAS; const setx = () => { x = V.mk(C, H, st, ART && !Tel); x.app = !!Tel; x.n = shown; };
async function online() {
  if (!ART || !window.claude?.use) return;
  claude.use('sample').then(s => ask = s, () => ask = null).then(() => { if (!ask && RD?.sel) select(RD.sel); });
  claude.use('downloads').then(d => dl = d, () => 0); claude.use('mcp').then(m => mcp = m, () => 0);
  try {
    const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !u) return offline(); const id = await u.id(); if (!id) return offline();
    trDoc = k => db.doc(`data/users/${id}/trad-${k}`); const ref = db.doc(`data/users/${id}/progression`), s = await ref.get(); if (s.metadata?.fromCache && !s.exists) return offline();
    const old = st.t; if (s.exists) { st = merge(st, JSON.parse(JSON.stringify(s.data()))); mem.set(st); setx(); applyPref(); if (['', 'etude', 'parcours'].includes(cur.split('/')[0])) render(); }
    cloud = ref; if (old) save(); } catch { offline(); }
}
const offline = () => { const e = $('#svst'); if (e) e.textContent = 'L’enregistrement en ligne n’est pas disponible ici. Exportez votre progression pour la conserver.'; noCloud = true; }; let noCloud = false;
/* ---------- Messages ---------- */
let nt; function note(t, label, fn) { const n = $('#note-live'); n.textContent = t; n.classList.toggle('act', !!fn); if (fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { n.classList.remove('on'); fn(); }; n.append(b); } n.classList.add('on'); clearTimeout(nt); nt = setTimeout(() => n.classList.remove('on'), fn ? 7000 : 3200); }
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let k = false; try { k = document.execCommand('copy') } catch { } a.remove(); if (!k) return note('La copie est bloquée par le navigateur.'); } note(ok); }
/* ---------- Préférences ---------- */
function applyPref() {
  const p = st.pref, r = document.documentElement; if (p.theme) r.dataset.theme = p.theme; r.style.setProperty('--ts', p.size || 1); r.dataset.font = p.font || 'amiri'; r.dataset.cols = p.cols || '2';
  $$('[data-do=font]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (p.font || 'amiri'))); $$('[data-do=tash]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (p.tash ?? '1'))); $$('[data-do=cols]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (p.cols || '2'))); const o = $('#szo'); if (o) o.textContent = Math.round((p.size || 1) * 100) + ' %';
}
const isDark = () => document.documentElement.dataset.theme !== 'light';
/* ---------- Données ---------- */
const cache = {}; const getT = id => cache[id] ||= fetch(`${DATA}t/${id}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete cache[id]; throw e; });
/* ---------- Traduction d'un vers ---------- */
// Trois sources, dans l'ordre : la traduction livrée avec le site (data/fr), celle déjà demandée par le lecteur, puis Claude (version Claude seulement)
let ask = ART && window.claude?.use ? undefined : null, trDoc = null; const TR = 'khizana-tr', fr = {}, mine = {}, tmr = {};
const getF = id => fr[id] ||= fetch(`${DATA}fr/${id}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete fr[id]; throw e; });
const canTr = e => !!e?.t?.voc && (!!e.tf || ask !== null), local = () => { try { return JSON.parse(localStorage.getItem(TR)) || {}; } catch { return {}; } };
async function getM(id) { const o = mine[id] ||= { ...local()[id] }; if (trDoc && !o._) try { const s = await trDoc(id).get(); if (s.exists) for (const [u, t] of Object.entries(s.data().v || {})) o[u] ||= t; if (!s.metadata?.fromCache) Object.defineProperty(o, '_', { value: 1 }); } catch { } return o; }
async function keepTr(id, u, t) {
  const o = await getM(id); o[u] = t; try { const a = local(); (a[id] ||= {})[u] = t; localStorage.setItem(TR, JSON.stringify(a)); } catch { }
  clearTimeout(tmr[id]); tmr[id] = setTimeout(async () => { const p = await getM(id); if (trDoc && p._) trDoc(id).set({ v: { ...p } }).catch(() => 0); }, 900);
}
async function demander(id, u) {
  const s = ask ?? await Promise.race([claude.use('sample'), new Promise(r => setTimeout(r, 15000, null))]).catch(() => null); if (!s) throw { code: 'absent' };
  const e = x.by[id], a = x.A(e.a), T = await getT(id), U = units(T), k = U[u], near = [-2, -1, 1, 2].map(d => [d, U[u + d]]).filter(q => q[1] && q[1].s === k.s), q = L => L.map(([d, v]) => unitText(v).slice(0, 400)).join('\n') || '(aucun)';
  const r = await s(`Tu traduis en français un passage d'un texte islamique classique, pour un lecteur francophone qui l'étudie.

Livre : ${e.ar} (${e.tr}), de ${a.fr}, ${V.died(a)}. Discipline : ${x.D(e.d).fr}.${T.s[k.s][0] ? `\nChapitre : ${T.s[k.s][0]}` : ''}

Ce qui précède (contexte, à ne pas traduire) :
${q(near.filter(n => n[0] < 0))}

Ce qui suit (contexte, à ne pas traduire) :
${q(near.filter(n => n[0] > 0))}

${k.verse ? 'Vers' : 'Passage'} à traduire :
${unitText(k)}

Consignes :
- Traduis tout le passage, fidèlement, en français simple et correct. N'ajoute ni explication, ni avis, ni référence.
- Appuie-toi sur les voyelles du texte pour l'analyse grammaticale.
- Mets entre crochets [ ] les mots nécessaires au sens qui ne sont pas dans l'arabe.
- Pour un terme technique, donne l'équivalent français suivi du terme arabe translittéré entre parenthèses.
- Écris « Allāh » et garde ﷺ. Pour un verset, traduis le sens et mets-le entre guillemets.
- Si des lettres servent de code (lecteurs du Coran, dates, listes de lettres), garde-les telles quelles et ne devine pas leur valeur.
- Si le sens reste incertain, termine par [sens incertain].
Réponds seulement par la traduction, sur un seul paragraphe, sans guillemets autour ni mise en forme.`, { modelTier: 'complex' });
  const t = (r.text || '').replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim(); if (!t || r.truncated) throw { code: 'vide' }; return t;
}
const MOTIF = { not_granted: 'Claude n’a pas reçu l’autorisation de traduire.', rate_limited: 'Trop de demandes pour le moment. Réessayez dans quelques minutes.' };
async function traduire(u) {
  const me = RD, id = me.id, e = x.by[id]; if (me.tr[u]?.w) return; me.tr[u] = { w: 1 }; poser(me, u); let k;
  try { let t = e.tf ? await getF(id).then(L => L[u], () => '') : ''; if (!t) t = (await getM(id))[u]; if (!t) { if (ask === null) throw { code: 'reseau' }; t = await demander(id, u); keepTr(id, u, t); } k = { t }; } catch (q) { k = { e: MOTIF[q?.code] || 'La traduction n’a pas pu être faite. Vérifiez la connexion.' }; }
  me.tr[u] = k; poser(me, u); if (me === RD && me.sel === u) select(u);
}
function poser(me, u, calme) {
  if (me !== RD) return; const v = $('#v' + u), k = me.tr[u]; let d = $('#tr' + u); if (!v) return; if (!k) { d?.remove(); return; }
  if (!d) { d = document.createElement('div'); d.id = 'tr' + u; d.lang = 'fr'; d.dir = 'ltr'; d.setAttribute('aria-live', 'polite'); v.after(d); } d.className = 'tr' + (k.w ? ' w' : '') + (calme ? ' c' : '');
  d.innerHTML = k.w ? '<p>Traduction en cours…</p>' : k.e ? `<p>${esc(k.e)}</p><button data-do="tr-re" data-u="${u}">Réessayer</button>` : `<p>${esc(k.t).replace(/« /g, '«\u00a0').replace(/ ([»;:!?])/g, '\u00a0$1').replace(/\[[^\]]*\]/g, m => `<i>${m}</i>`)}</p><small>Traduction de Claude, non relue par un spécialiste</small>`;
  if (!calme) { wake(v); const b = d.getBoundingClientRect().bottom, m = innerHeight - ($('#sel').hidden ? 20 : $('#sel').offsetHeight + 28); if (b > m) scrollBy({ top: Math.min(b - m, v.getBoundingClientRect().top - 140), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
}
/* ---------- Routage ---------- */
let cur = null, unit = 0, lf = {}, stop = [];
function parse() {
  if (ART) { const h = decodeURIComponent(location.hash.slice(1)); if (!h || h === 'accueil') return ['', 0]; const m = h.match(/^(lire|matn|discipline|auteur|revision|quiz)-(.+?)(?:-v(\d+))?$/); return m ? [m[1] + '/' + m[2], +m[3] || 0] : [h, 0]; }
  const p = decodeURIComponent(location.href.split(/[?#]/)[0]).slice(ROOT.length).replace(/index\.html$/, '').replace(/\/$/, ''), m = location.hash.match(/^#v(\d+)$/); return [p, m ? +m[1] : 0];
}
// Chaque entrée d'historique garde sa position, le lien suivi et le nombre de lignes affichées
const POS = (() => { try { return JSON.parse(sessionStorage.khizanaPos) || {}; } catch { return {}; } })(), kid = () => history.state?.k || location.href; let key = kid(), link = null, back = null;
const hold = () => { if (!back) POS[key] = { ...POS[key], y: scrollY, n: shown }; };
try { history.scrollRestoration = 'manual'; } catch { }
addEventListener('scroll', () => { if (key === kid()) hold(); }, { passive: true }); addEventListener('pagehide', () => { try { sessionStorage.khizanaPos = JSON.stringify(POS); } catch { } });
function go(href, rep) { if (!rep) { hold(); POS[key].r = $$('.rl ul').map(u => u.scrollLeft); if (link?.isConnected && link.closest('main')) Object.assign(POS[key], { h: link.href, t: link.getBoundingClientRect().top }); } link = null; const k = rep ? kid() : Date.now(); history[rep ? 'replaceState' : 'pushState']({ k }, '', href); if (!rep) pas++; key = k; nav(); }
function pop() { key = kid(); back = POS[key] || {}; nav(); }
function land(p) { // au retour, on revient à la même hauteur et le lien suivi reprend le focus
  const b = back; if (!b || cur !== p) { back = null; return; } let e = null; const t0 = performance.now(), me = aim = {};
  const fix = () => { if (aim !== me || cur !== p) { back = null; return; } if (e?.isConnected) { const d = e.getBoundingClientRect().top - b.t; if (Math.abs(d) > 1) scrollTo(0, scrollY + d); } if (performance.now() - t0 < 400) requestAnimationFrame(fix); else { back = null; hold(); } };
  if (b.r) $$('.rl ul').forEach((u, i) => { if (b.r[i]) u.scrollLeft = b.r[i]; }); scrollTo(0, b.y || 0);
  // le même livre peut figurer dans plusieurs rangées : on prend le lien visible le plus proche de l'ancienne hauteur
  const L = b.h ? $$('main a').filter(q => q.href === b.h && q.getClientRects().length).map(q => [Math.abs(q.getBoundingClientRect().top - b.t), q]).sort((m, n) => m[0] - n[0]) : []; if (L.length) e = L[0][1]; e?.focus({ preventScroll: true }); fix();
}
function nav(first) {
  const [p, u] = parse(); if (p === cur && !first) { back = null; if (u) jump(u); return; } cur = p; unit = u; shown = back?.n || PAS; if (x) x.n = shown;
  if (!ART && p === 'bibliotheque') lf = Object.fromEntries(new URLSearchParams(location.search)); render(first); if (back && p.split('/')[0] !== 'lire') return land(p); back = null; if (!first || !u) scrollTo(0, 0); if (!first) $('#contenu')?.focus({ preventScroll: true });
}
function render(first) {
  stop.forEach(f => f()); stop = []; document.body.classList.remove('focus', 'hid', 'nav-on'); const [p] = cur.split('/'); document.title = V.title(x, cur); document.body.dataset.p = p || 'accueil';
  if (!(first && document.body.dataset.pre === '1' && (ART ? !p : ['', 'lire', 'disciplines', 'auteurs', 'auteur', 'a-propos', 'recherche'].includes(p)) && $('#contenu'))) $('#app').innerHTML = V.shell(x, V.view(x, cur, lf), cur); else $('.bas').outerHTML = V.bas(x, cur); applyPref(); (WIRE[p] || (() => 0))(cur.split('/')[1]); rails();
}
/* ---------- Actions ---------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const unes = k => { const L = $$('.unes .une'); L.forEach((e, i) => e.hidden = i !== k); const n = $('#une-n'); if (n) n.textContent = `${k + 1} sur ${L.length}`; };
// Flèches des rangées : visibles seulement quand il reste des livres de ce côté
const fl = u => { const [p, , n] = u.parentNode.children, m = u.scrollWidth - u.clientWidth; p.hidden = u.scrollLeft < 8; n.hidden = u.scrollLeft > m - 8; };
const rails = () => $$('.rl ul').forEach(fl);
// Frise : les siècles visibles s'allument dans l'histogramme
const sie = () => { const u = $('.frise ul'); if (!u) return; const r = u.getBoundingClientRect(); $$('.si', u).forEach(e => { const q = e.getBoundingClientRect(), b = $(`.fz [data-v="${e.id.slice(2)}"]`); q.left < r.right - 80 && q.right > r.left + 80 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); };
 addEventListener('scroll', e => { if (e.target.parentNode?.classList?.contains('rl')) { fl(e.target); sie(); } }, { capture: true, passive: true }); addEventListener('resize', () => rails());
// Redessine la liste concernée et garde le focus sur la carte voisine
function vueLect(L, i) { const p = cur.split('/')[0]; if (p === '') reprendre(); else { const y = scrollY; render(); scrollTo(0, y); } if (i >= 0) { const q = $(p === '' ? '#resume ul' : '#lect'); (q?.children[Math.min(i, q.children.length - 1)]?.querySelector('a') || $('#contenu')).focus({ preventScroll: true }); } }
function reprendre() {
  const R = Object.entries(st.read).filter(r => x.by[r[0]]?.t && !r[1].done).sort((a, b) => b[1].t - a[1].t).slice(0, 12), du = V.due(st).length;
  $('#resume').innerHTML = R.length || du ? V.rail(x, 'reprendre', 'Reprendre la lecture', (du ? `<li class="rp due"><a href="${H('revision')}"><span class="rp-t"><b>${pl(du, 'bloc')} à réviser</b><small>Prévu${du > 1 ? 's' : ''} pour aujourd’hui</small></span></a></li>` : '') + R.map(r => V.reprise(x, x.by[r[0]])).join('')) : ''; rails();
}
const place = (u, e) => e.offsetLeft + parseFloat(getComputedStyle(e).paddingLeft) - parseFloat(getComputedStyle(u).paddingLeft);
const DO = {
  search: openSearch, menu(b) { const o = document.body.classList.toggle('nav-on'); b.setAttribute('aria-expanded', o); },
  theme() { st.pref.theme = isDark() ? 'light' : 'dark'; save(); applyPref(); },
  fav(b) { const i = b.dataset.id; if (st.fav[i]) { delete st.fav[i]; drop('fav:' + i); } else st.fav[i] = Date.now(); save(); $$(`[data-do=fav][data-id="${i}"]`).forEach(k => { k.classList.toggle('on', !!st.fav[i]); k.setAttribute('aria-pressed', !!st.fav[i]); }); note(st.fav[i] ? 'Ajouté aux favoris' : 'Retiré des favoris'); },
  done(b) { const i = b.dataset.id, on = b.type === 'checkbox' ? b.checked : true, r = st.read[i] ||= { u: 1, m: 0, c: 0 }; r.done = on ? Date.now() : 0; r.t = Date.now(); save(); note(on ? 'Texte marqué comme étudié' : 'Marque retirée'); if (b.type !== 'checkbox') b.textContent = 'Texte étudié'; },
  cite(b) { copy(V.cite(x, x.by[b.dataset.id]), 'Référence copiée'); }, learn(b) { deckOpen(b.dataset.id); }, live(b) { live(b.dataset.id); },
  reset() { lf = {}; x.n = shown = PAS; if (!ART) history.replaceState(history.state, '', H('bibliotheque')); render(); $('#contenu').focus({ preventScroll: true }); },
  siecle(b) { const u = $('.frise ul'), e = $('#s-' + b.dataset.v); u.scrollTo({ left: place(u, e), behavior: calm() ? 'auto' : 'smooth' }); },
  // Retire un livre des lectures en cours ; le bouton « Annuler » rétablit la position
  unread(b) {
    const id = b.dataset.id, old = st.read[id]; if (!old) return; const L = b.closest('ul'), i = [...L.children].indexOf(b.closest('li')); delete st.read[id]; drop('read:' + id); save(); vueLect(L, i);
    note(`${x.by[id].tr} retiré des lectures en cours`, 'Annuler', () => { delete st.gone['read:' + id]; st.read[id] = { ...old, t: Date.now() }; save(); vueLect(); note('Lecture rétablie'); });
  },
  slide(b) { const u = b.parentNode.querySelector('ul'); u.scrollBy({ left: b.dataset.v * u.clientWidth * .82, behavior: calm() ? 'auto' : 'smooth' }); },
  une(b) { const L = $$('.unes .une'), k = (L.findIndex(e => !e.hidden) + +b.dataset.v + L.length) % L.length; unes(k); },
  view(b) { st.pref.view = b.dataset.v; save(); render(); $(`.vw [data-v=${b.dataset.v}]`).focus(); },
  chip(b) { const s = $('#f-' + b.dataset.k); s.value = s.value === b.dataset.v ? '' : b.dataset.v; s.dispatchEvent(new Event('input', { bubbles: true })); },
  more(b) { const a = x.n, [L, w] = V.filt(x, lf); x.n = shown = a + PAS; $('#rows').insertAdjacentHTML('beforeend', V.rows(x, L, w, lf, a)); $('#mr').innerHTML = V.more(x, L); $('#rows').children[a]?.querySelector('a')?.focus({ preventScroll: true }); hold(); },
  jump(b) { $('#' + b.dataset.v).scrollIntoView({ behavior: 'smooth' }); },
  undeck(b) { const i = b.dataset.id; if (b.dataset.ok) { delete st.decks[i]; drop('decks:' + i); save(); render(); } else { b.dataset.ok = 1; b.textContent = 'Confirmer le retrait'; } },
  unmark(b) { const { id, u } = b.dataset; delete st.marks[id][u]; if (!Object.keys(st.marks[id]).length) delete st.marks[id]; drop(`marks:${id}:${u}`); save(); render(); },
  async export() { const t = JSON.stringify(st), f = `aya-${dayKey()}.json`; if (Tel) { try { await Tel.exporter(f, t); } catch { copy(t, 'Progression copiée. Collez-la dans un fichier pour la conserver.'); } return; } if (ART) { if (!dl) return copy(t, 'Progression copiée. Collez-la dans un fichier pour la conserver.'); try { await dl.save({ filename: f, data: t }); note('Fichier proposé au téléchargement'); } catch { note('Le téléchargement a été annulé'); } return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = f; a.click(); note('Progression exportée'); },
  import(b) { const t = $('#imp'); if (t.hidden) { t.hidden = false; t.focus(); b.textContent = 'Importer ce contenu'; return; } try { const j = JSON.parse(t.value); if (!j || typeof j.read !== 'object') throw 0; st = merge(st, Object.assign(EMPTY(), j)); setx(); save(); render(); note('Progression importée'); } catch { note('Ce contenu n’est pas un export valide'); } },
  wipe(b) { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer : tout effacer définitivement'; return; } const p = st.pref; st = EMPTY(); st.pref = p; setx(); save(); render(); note('Progression effacée'); },
  quiz(b) { quizRun(b.dataset.id); }, 'quiz-pick'() { const v = $('#qs').value; go(H('quiz/' + v)); },
  // lecteur
  toc(b) { const o = document.body.classList.toggle(innerWidth > 1100 ? 'toc-off' : 'toc-on'); b.setAttribute('aria-expanded', innerWidth > 1100 ? !o : o); }, goto(b) { document.body.classList.remove('toc-on'); b.dataset.u ? jump(+b.dataset.u, true) : ($('#s' + b.dataset.s) || rdAll(+b.dataset.s))?.scrollIntoView(); },
  aa(b) { tog('#aa', b); }, find(b) { if (tog('#find', b)) $('#fq').focus(); }, hide(b) { const o = document.body.classList.toggle('hid'); b.setAttribute('aria-pressed', o); $$('.txt .on').forEach(k => k.classList.remove('on')); note(o ? 'La suite est masquée. Touchez un passage pour le découvrir.' : 'Texte affiché en entier'); },
  retour() { reculer(); }, focus() { const o = document.body.classList.toggle('focus'); if (Tel) { Tel.plein(o); if (o) note('Le bouton « Plein écran », en haut, ramène l’affichage normal'); return; } if (o) { document.documentElement.requestFullscreen?.().catch(() => 0); note('Touche Échap pour revenir'); } else if (document.fullscreenElement) document.exitFullscreen(); },
  size(b) { st.pref.size = Math.min(2, Math.max(.7, Math.round(((st.pref.size || 1) + .1 * b.dataset.v) * 10) / 10)); keep(applyPref); save(); }, font(b) { st.pref.font = b.dataset.v; keep(applyPref); save(); }, cols(b) { st.pref.cols = b.dataset.v; keep(applyPref); save(); },
  tash(b) { st.pref.tash = b.dataset.v; save(); applyPref(); const u = topUnit(); RD.draw(); jump(u); },
  'sel-copy': () => { const u = RD.U.u[RD.sel]; copy(unitText(u), 'Texte copié'); }, 'sel-ref': () => { const u = RD.U.u[RD.sel], e = x.by[RD.id]; copy(`${unitText(u)}\n${V.cite(x, e)}${u.verse ? `، البيت ${arNum(u.n)}` : ''}`, 'Texte et référence copiés'); },
  'sel-link': () => Tel ? Tel.partager(x.by[RD.id].tr, `${unitText(RD.U.u[RD.sel])}\n${V.cite(x, x.by[RD.id])}`, Tel.adresse('lire/' + RD.id, RD.sel)) : copy(ART ? location.href.split('#')[0] + H('lire/' + RD.id, RD.sel) : H('lire/' + RD.id, RD.sel), 'Lien copié'), 'sel-mark': () => { const m = st.marks[RD.id] ||= {}, u = RD.sel; if (m[u]) { delete m[u]; drop(`marks:${RD.id}:${u}`); if (!Object.keys(m).length) delete st.marks[RD.id]; } else m[u] = { t: Date.now(), x: unitText(RD.U.u[u]).split(' ').slice(0, 8).join(' ') }; save(); $('#v' + u)?.classList.toggle('mk', !!st.marks[RD.id]?.[u]); select(u); note(st.marks[RD.id]?.[u] ? 'Marque-page posé' : 'Marque-page retiré'); },
  'sel-tr': () => { const u = RD.sel; if (RD.tr[u] && !RD.tr[u].w) { delete RD.tr[u]; poser(RD, u); select(u); } else traduire(u); }, 'tr-re': b => traduire(+b.dataset.u),
  'sel-learn': () => { deckOpen(RD.id, RD.sel); }, 'sel-x': () => select(0)
};
const tog = (s, b) => { const e = $(s), o = e.hidden; $$('.pop').forEach(p => p.hidden = true); $$('.rb [aria-expanded]').forEach(k => k.setAttribute('aria-expanded', false)); e.hidden = !o; b?.setAttribute('aria-expanded', o); return o; };
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-do]'); if (b) { if (b.tagName !== 'INPUT') ev.preventDefault(); const f = DO[b.dataset.do]; if (f) f(b, ev); return; }
  const a = ev.target.closest('a[href]'); if (Tel && a && /^https?:/.test(a.getAttribute('href'))) { ev.preventDefault(); Tel.ouvrir(a.href); return; } if (a && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && a.target !== '_blank') {
    const h = a.getAttribute('href'); if (a.dataset.q) gq = a.dataset.q; if (a.dataset.lf) lf = Object.fromEntries(new URLSearchParams(a.dataset.lf));
    if (a.classList.contains('n')) { ev.preventDefault(); return select(+a.closest('[data-u]').dataset.u); }
    if (h === '#contenu') { ev.preventDefault(); $('#contenu').focus(); return; }
    if (ART ? h.startsWith('#') : a.href.startsWith(ROOT) && !/\.\w+$/.test(a.pathname)) { ev.preventDefault(); closeDlg(); link = a; { const c = a.querySelector('.cv') || a.closest('.une')?.querySelector('.cv'), m = a.getAttribute('href').match(/matn[-/]([a-z0-9-]+)/); if (c && m) { const r = c.getBoundingClientRect(); pris = { id: m[1], x: r.left, y: r.top, w: r.width }; } else pris = null; } go(ART ? h : a.href); return; }
  }
  const q = ev.target.closest('.txt .tr'); if (q) { if (!getSelection().toString()) select(+q.id.slice(2)); return; }
  const u = ev.target.closest('.txt [data-u]'); if (u && !getSelection().toString()) { if (document.body.classList.contains('hid')) u.classList.toggle('on'); else select(+u.dataset.u === RD?.sel ? 0 : +u.dataset.u); return; }
  if (!ev.target.closest('.pop')) $$('.pop').forEach(p => p.hidden = true); if (document.body.classList.contains('nav-on') && !ev.target.closest('.top')) document.body.classList.remove('nav-on');
});
addEventListener('popstate', pop); if (ART) addEventListener('hashchange', () => { if (parse()[0] !== cur) pop(); else nav(); });
addEventListener('keydown', ev => {
  const t = /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName); if ((ev.key === 'k' && (ev.ctrlKey || ev.metaKey)) || (ev.key === '/' && !t)) { ev.preventDefault(); openSearch(); }
  if (ev.key === 'Escape') { document.body.classList.remove('focus', 'toc-on', 'nav-on'); $$('.pop').forEach(p => p.hidden = true); if (RD) select(0); }
  if (!t && RD && ev.target.id === 'txt') { const go = u => { if (!RD.U.u[u]) return; RD.upto(RD.U.u[u].s); select(u); wake($('#v' + u))?.scrollIntoView({ block: 'center' }); }; if (ev.key === 'Enter') { ev.preventDefault(); go(RD.sel || topUnit() || 1); } else if (RD.sel && ev.key === 't' && canTr(x.by[RD.id])) DO['sel-tr'](); else if (RD.sel && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) { ev.preventDefault(); go(RD.sel + (ev.key === 'ArrowDown' ? 1 : -1)); } }
  if (!t && document.body.classList.contains('focus') && (ev.key === '+' || ev.key === '-')) DO.size({ dataset: { v: ev.key === '+' ? 1 : -1 } });
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('focus'); });
/* ---------- Recherche instantanée ---------- */
let gq = '';
function openSearch() {
  let d = $('#dlg'); if (!d) { d = document.createElement('dialog'); d.id = 'dlg'; d.setAttribute('aria-label', 'Recherche'); d.innerHTML = `<form method="dialog"><label class="lq">${V.ic('search')}<span class="vh">Rechercher</span><input id="sq" type="search" dir="auto" placeholder="Titre, auteur, discipline ou texte" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="sr"></label><button class="tb" aria-label="Fermer">${V.ic('x')}</button></form><ul id="sr" role="listbox"></ul>`; document.body.append(d);
    const q = $('#sq'); let k = 0; q.addEventListener('input', () => { k = 0; list(); }); d.addEventListener('click', e => { if (e.target === d) d.close(); });
    q.addEventListener('keydown', e => { const L = $$('#sr a'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; mark(); } else if (e.key === 'Enter') { e.preventDefault(); L[k]?.click(); } });
    const mark = () => $$('#sr a').forEach((a, i) => { a.classList.toggle('on', i === k); a.setAttribute('aria-selected', i === k); if (i === k) a.scrollIntoView({ block: 'nearest' }); });
    const list = () => { const v = q.value.trim(), w = norm(v).split(' ').filter(Boolean); let h = '';
      if (!w.length) { const R = Object.entries(st.read).sort((a, b) => b[1].t - a[1].t).slice(0, 4).map(r => x.by[r[0]]).filter(Boolean), L = R.length ? R : ['tuhfat-atfal', 'arbaun-nawawi', 'alfiyya-ibn-malik', 'ajurrumiyya'].map(i => x.by[i]); h = `<li class="sh">${R.length ? 'Récemment ouverts' : 'Suggestions'}</li>` + L.map(e => item(e)).join(''); }
      else { const L = V.filt(x, { q: v })[0].slice(0, 7), A = Object.entries(C.a).filter(([, a]) => w.every(k => (norm(a.fr) + ' ' + norm(a.ar)).includes(k))).slice(0, 3), D = DISC.filter(d => w.every(k => (norm(d.fr) + ' ' + norm(d.ar)).includes(k))).slice(0, 2);
        h = L.map(e => item(e, w)).join('') + (A.length ? '<li class="sh">Auteurs</li>' + A.map(([k, a]) => `<li><a role="option" href="${H('auteur/' + k)}"><span><b>${hi(a.fr, w)}</b><small>${V.died(a)}</small></span><span class="ar" lang="ar" dir="rtl">${hi(a.ar, w)}</span></a></li>`).join('') : '') + (D.length ? '<li class="sh">Disciplines</li>' + D.map(d => `<li><a role="option" href="${H('discipline/' + d.id)}"><span><b>${hi(d.fr, w)}</b></span><span class="ar" lang="ar" dir="rtl">${hi(d.ar, w)}</span></a></li>`).join('') : '') + (/[\u0621-\u064a]/.test(v) ? `<li class="sh">Dans les textes</li><li><a role="option" data-q="${esc(v)}" href="${H('recherche')}"><span><b>Chercher « ${esc(v)} » dans le contenu</b></span></a></li>` : L.length + A.length + D.length ? '' : (N => N.length ? '<li class="sh">Aucun titre exact. Titres proches :</li>' + N.map(e => item(e)).join('') : '<li class="sh">Aucun résultat. Pour chercher dans le contenu des textes, écrivez en arabe.</li>')(V.near(x, v))); }
      $('#sr').innerHTML = h; mark(); }; d._list = list; }
  if (!d.open) d.showModal(); const q = $('#sq'); q.select(); d._list(); q.focus();
}
const item = (e, w) => `<li><a role="option" href="${H((e.t ? 'lire/' : 'matn/') + e.id)}"><span><b>${hi(e.tr, w)}</b><small>${hi(x.A(e.a).fr, w)}, ${LEVEL[e.l].toLowerCase()}</small></span><span class="ar" lang="ar" dir="rtl">${hi(e.ar, w)}</span></a></li>`;
const closeDlg = () => $('#dlg')?.open && $('#dlg').close();
/* ---------- Pages ---------- */
let pris = null; // couverture touchée et sa place à l'écran
function ouvrir(id) {
  const f = pris; pris = null; if (!f || f.id !== id || calm()) return; queueMicrotask(() => {
    const B = $('.liv-b') || $('.liv.seul .cv'), co = $('.co'), t = $('.fh .une-t'); if (!B?.animate) return; const r = B.getBoundingClientRect(), k = f.w / r.width, e = 'cubic-bezier(.25,.75,.25,1)';
    B.animate([{ transform: `translate(${f.x - r.left}px,${f.y - r.top}px) scale(${k})` }, { transform: 'none' }], { duration: 430, easing: e });
    if (co) co.animate([{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(153deg)' }], { duration: 620, delay: 300, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'backwards' });
    t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 140, fill: 'backwards' });
  });
}
const WIRE = {
  ''() { unes(V.jour()); reprendre(); },
  auteurs() { const u = $('.frise ul'); if (!back?.r) u.scrollLeft = place(u, $('#s-7')); sie(); },
  bibliotheque() {
    const f = $('#lf'); let t; const chips = () => $$('.chip').forEach(b => b.setAttribute('aria-pressed', (lf[b.dataset.k] || '') === b.dataset.v));
    const up = () => { lf = Object.fromEntries([...new FormData(f)].filter(k => k[1])); x.n = shown = PAS; const [L, w] = V.filt(x, lf), n = Object.keys(lf).filter(k => k !== 'o').length; $('#rows').innerHTML = V.rows(x, L, w, lf); $('#mr').innerHTML = V.more(x, L); $('#cnt').innerHTML = V.count(L, n); chips(); const s = $('#f-o').options[0]; s.textContent = w.length ? 'Pertinence' : 'Titre, A à Z'; if (!ART) history.replaceState(history.state, '', H('bibliotheque') + (Object.keys(lf).length ? '?' + new URLSearchParams(lf) : '')); };
    f.addEventListener('input', () => { clearTimeout(t); t = setTimeout(up, 60); }); f.addEventListener('submit', e => { e.preventDefault(); up(); });
  },
  matn(id) { ouvrir(id); const n = $('#note'); if (n) n.addEventListener('input', () => { st.notes[id] = { x: n.value, t: Date.now() }; if (!n.value) { delete st.notes[id]; drop('notes:' + id); } save(); }); },
  lire: id => openReader(id), revision: id => sessionRun(id), quiz: id => id && quizRun(id),
  etude() { if (noCloud) offline(); },
  recherche() { const f = $('#gs'); f.addEventListener('submit', e => { e.preventDefault(); full($('#gq').value, $('#gd').value); }); if (gq) { $('#gq').value = gq; gq = ''; full($('#gq').value, ''); } else $('#gq').focus({ preventScroll: true }); }
};
/* ---------- Recherche plein texte ---------- */
let run = 0; async function full(q, d) {
  const w = norm(q).split(' ').filter(Boolean), ph = w.join(' '), g = $('#gst'), r = $('#gr'), me = ++run; if (ph.length < 2) { g.textContent = 'Écrivez au moins deux lettres.'; return; }
  const L = C.m.filter(e => e.t && (!d || e.d === d)).sort((a, b) => a.t.c - b.t.c); r.innerHTML = ''; $('.gb').hidden = false; let n = 0, k = 0, fail = 0; stop.push(() => run++);
  const one = async e => { let T; try { T = await getT(e.id); } catch { fail++; return; } if (me !== run) return; const U = T._n ||= units(T).map(u => u && norm(unitText(u))), u = units(T), hit = []; U.forEach((s, i) => { if (s && (s.includes(ph) || (w.length > 1 && w.every(k => s.includes(k))))) hit.push([s.includes(ph) ? 0 : 1, i]); }); if (!hit.length) return; n += hit.length; hit.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const ex = hit.some(h => !h[0]);
    const sec = document.createElement('section'); sec.className = 'gh1'; sec.dataset.s = ex ? 0 : 1; sec.innerHTML = `<h2><a href="${H('matn/' + e.id)}">${esc(e.tr)}</a><small>${pl(hit.length, 'passage')}</small></h2><ol>${hit.slice(0, 4).map(([p, i]) => res(e, u[i], i, p ? w : [ph])).join('')}</ol>${hit.length > 4 ? `<button class="lk">Afficher les ${hit.length - 4} autres</button>` : ''}`; const b = $('button', sec); if (b) b.onclick = () => { $('ol', sec).insertAdjacentHTML('beforeend', hit.slice(4, 204).map(([p, i]) => res(e, u[i], i, p ? w : [ph])).join('')); b.remove(); }; const nx = ex ? $$('.gh1', r).find(s => s.dataset.s === '1') : null; nx ? nx.before(sec) : r.append(sec); };
  const res = (e, u, i, w) => { let t = unitText(u); if (t.length > 420) { const s = norm(t.slice(0, 50)), p = Math.max(0, Math.floor(t.length * (norm(t).indexOf(w[0]) / Math.max(1, norm(t).length))) - 150); t = (p ? '… ' : '') + t.slice(p ? t.indexOf(' ', p) + 1 : 0, p + 360) + ' …'; } return `<li><a href="${H('lire/' + e.id, i)}" class="ar" lang="ar" dir="rtl">${hi(t, w)}</a></li>`; };
  const q2 = [...L]; await Promise.all([0, 1, 2, 3].map(async () => { while (q2.length && me === run) { await one(q2.shift()); if (me !== run) return; k++; $('#gbar').style.width = 100 * k / L.length + '%'; g.textContent = `${pl(n, 'passage trouvé', 'passages trouvés')}, ${k} textes parcourus sur ${L.length}`; await new Promise(r => setTimeout(r)); } }));
  if (me === run) { $('.gb').hidden = true; g.textContent = n ? `${pl(n, 'passage trouvé', 'passages trouvés')} dans ${pl($$('.gh1', r).length, 'texte')}${fail ? `. ${fail} textes n’ont pas pu être chargés` : ''}` : `Aucun passage trouvé dans ${L.length} textes. Essayez un mot de moins, ou sans l’article.`; }
}
/* ---------- Lecteur ---------- */
let RD = null; const strip = () => (st.pref.tash ?? '1') === '0' ? bare : null;
async function openReader(id) {
  if (Tel) { Tel.eveille(true); stop.push(() => { Tel.eveille(false); if (document.body.classList.contains('focus')) { document.body.classList.remove('focus'); Tel.plein(false); } }); }
  RD = null; const e = x.by[id]; if (!e?.t) return; let T; const target = unit || (st.read[id]?.u > 1 && !st.read[id].done ? st.read[id].u : 0), asked = unit;
  try { T = await getT(id); } catch { $('#body').innerHTML = '<p class="load" dir="ltr">Le texte n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.</p>'; return; } if (cur !== 'lire/' + id) return;
  const U = V.index(T), N = U.u.length - 1, R = st.read[id] ||= { u: 1, m: 0, c: 0 }; R.c = (R.c || 0) + 1; R.t = Date.now(); save(); $('#toc ol').innerHTML = V.toc(T, U);
  const me = RD = { id, T, U, N, sel: 0, drawn: 0, tr: {}, draw() { $('#body').innerHTML = ''; me.drawn = 0; me.more(6); me.fill(); }, more(n) { const b = Math.min(T.s.length, me.drawn + n); if (b > me.drawn) { $('#body').insertAdjacentHTML('beforeend', V.sections(T, U, me.drawn, b, strip())); me.drawn = b; marks(); for (const u in me.tr) if (!$('#tr' + u)) poser(me, u, 1); } }, upto(s) { if (s >= me.drawn) me.more(s + 1 - me.drawn); }, fill() { if (me !== RD || me.drawn >= T.s.length) return; (window.requestIdleCallback || setTimeout)(() => { if (me === RD) { me.more(8); me.fill(); } }); } };
  const marks = () => Object.keys(st.marks[id] || {}).forEach(u => $('#v' + u)?.classList.add('mk')); me.draw(); applyPref(); if (e.tf) getF(id).catch(() => 0);
  if (target) { jump(target); if (!asked) note('Reprise à l’endroit de votre dernière lecture'); }
  let last = R.u, seen = new Set(), t = 0; const on = () => { if (t) return; t = setTimeout(() => { t = 0; if (me !== RD) return; const u = topUnit(true); if (!u) return; const m = u.b; $('#bar').style.width = 100 * m / N + '%'; let n = 0; for (let i = u.a; i <= m; i++) if (!seen.has(i)) { seen.add(i); n++; } if (n) day('u', Math.min(n, 30)); R.u = u.a; R.m = Math.max(R.m || 0, m); R.t = Date.now(); const k = $(`#toc button[data-s="${U.u[u.a].s}"]`); if (k && !k.classList.contains('on')) { $$('#toc .on').forEach(q => q.classList.remove('on')); k.classList.add('on'); if (innerWidth > 1100) { const c = $('#toc'); c.scrollTop = k.offsetTop - c.clientHeight / 3; } } save(); }, 350); };
  addEventListener('scroll', on, { passive: true }); stop.push(() => { removeEventListener('scroll', on); RD = null; }); setTimeout(on, 1200);
  const q = $('#fq'); let ft; q.addEventListener('input', () => { clearTimeout(ft); ft = setTimeout(() => { let w = norm(q.value); const F = $('#fl'); if (w.length < 2) { F.innerHTML = ''; $('#fc').textContent = ''; return; } const N = T._n ||= U.u.map(u => u && norm(unitText(u))), get = k => N.map((s, i) => s && s.includes(k) ? i : 0).filter(Boolean); let h = get(w), art = ''; if (!h.length && /^ال.{3}/.test(w)) { h = get(w.slice(2)); if (h.length) { w = w.slice(2); art = ', sans tenir compte de l’article'; } } $('#fc').textContent = pl(h.length, 'passage') + art; F.innerHTML = h.slice(0, 150).map(i => { const u = U.u[i]; let s = unitText(u); if (s.length > 160) { const p = Math.max(0, Math.floor(s.length * N[i].indexOf(w) / N[i].length) - 60); s = '… ' + s.slice(p, p + 150) + ' …'; } return `<li><button data-do="goto" data-u="${i}" class="ar" lang="ar" dir="rtl">${hi(s, [w])}</button></li>`; }).join(''); }, 120); });
}
const rdAll = s => { RD?.upto(s); return $('#s' + s); };
let aim = 0; const letGo = () => { aim = 0; }; for (const k of ['wheel', 'touchmove', 'keydown', 'mousedown']) addEventListener(k, letGo, { passive: true });
// Vise un passage et corrige la position tant que les polices et les sections voisines se mettent en place
// Un chapitre hors écran n'est pas mesuré par le navigateur : on l'affiche avant de viser un vers qu'il contient
const wake = e => { const s = e?.closest('.sec'); if (s) s.style.contentVisibility = 'visible'; return e; };
function jump(u, fl) {
  if (!RD) return; const k = RD.U.u[u]; if (!k) return; RD.upto(k.s); const e = wake($('#v' + u)); if (!e) return; const me = aim = {}, t0 = performance.now(), top = () => Math.min(180, innerHeight * .25);
  const fix = () => { if (aim !== me || !e.isConnected) return; const d = e.getBoundingClientRect().top - top(); if (Math.abs(d) > 3) scrollTo(0, scrollY + d); if (performance.now() - t0 < 1800) requestAnimationFrame(fix); }; fix();
  if (fl || unit === u) { e.classList.add('hl'); setTimeout(() => e.classList.remove('hl'), 2600); } unit = 0;
}
function topUnit(r) { const y0 = 130; let a = 0, b = 0; for (const s of $$('.sec')) { const q = s.getBoundingClientRect(); if (q.bottom < y0) continue; if (q.top > innerHeight) break; for (const v of $$('[data-u]', s)) { const c = v.getBoundingClientRect(); if (c.bottom < y0) continue; if (c.top > innerHeight - 40) break; a ||= +v.dataset.u; b = +v.dataset.u; } } return r ? (a ? { a, b } : null) : a; }
const keep = f => { const u = scrollY > 60 ? topUnit() : 0; f(); if (u && RD) jump(u); };
function select(u) {
  const s = $('#sel'); if (!s || !RD) return; $$('.txt .sl').forEach(e => e.classList.remove('sl')); RD.sel = u; if (!u) { s.hidden = true; return; } const k = RD.U.u[u], m = st.marks[RD.id]?.[u]; $('#v' + u)?.classList.add('sl');
  const o = RD.tr[u], duo = (l, c) => `<span class="lg">${l}</span><span class="ct">${c}</span>`;
  s.innerHTML = `<b>${k.verse ? 'Vers ' + k.n : 'Passage ' + u}</b>${canTr(x.by[RD.id]) ? `<button class="go" data-do="sel-tr" aria-expanded="${!!o}">${V.ic('lang')}<span>${o && !o.w ? 'Masquer' : 'Traduire'}</span></button>` : ''}<button data-do="sel-copy">${V.ic('copy')}<span>Copier</span></button><button data-do="sel-ref">${V.ic('quote')}${duo('Avec référence', 'Référence')}</button><button data-do="sel-mark" aria-pressed="${!!m}">${V.ic('mark')}<span>${m ? 'Retirer' : 'Marquer'}</span></button><button data-do="sel-link">${Tel ? V.ic('part') + '<span>Partager</span>' : V.ic('link') + '<span>Lien</span>'}</button><button data-do="sel-learn">${V.ic('loop')}${duo('Mémoriser d’ici', 'Mémoriser')}</button><button data-do="sel-x" aria-label="Fermer">${V.ic('x')}</button>`; s.hidden = false;
}
/* ---------- Mémorisation : blocs et révision espacée ---------- */
const GAP = [0, 1, 3, 7, 16, 35, 80];
function blocks(T, size, from = 1) { const u = units(T), o = []; let c = [], w = 0; for (let i = from; i < u.length; i++) { const k = u[i], n = k.verse ? 1 : unitText(k).split(' ').length / 12; if (c.length && (w + n > size + .5 || u[c[0]].s !== k.s && w > size * .5)) { o.push(c); c = []; w = 0; } c.push(i); w += n; } if (c.length) o.push(c); return o; }
function deckOpen(id, from) {
  const e = x.by[id]; if (!e?.t) return; const old = st.decks[id]; if (old && !from) return go(H('revision/' + id)); let d = $('#dk'); d?.remove(); d = document.createElement('dialog'); d.id = 'dk'; d.innerHTML = `<form method="dialog"><h2>Mémoriser ${esc(e.tr)}</h2><p>${from ? `À partir du passage choisi. ${old ? 'La mémorisation déjà commencée sur ce texte sera remplacée.' : ''}` : 'Le texte est découpé en blocs. Vous apprenez un bloc, puis il revient à intervalles croissants.'}</p><fieldset><legend>Taille d’un bloc</legend>${[[3, 'Court', e.t.v ? '3 vers' : 'environ 35 mots'], [5, 'Moyen', e.t.v ? '5 vers' : 'environ 60 mots'], [10, 'Long', e.t.v ? '10 vers' : 'environ 120 mots']].map(([v, l, t]) => `<label><input type="radio" name="k" value="${v}"${v === 5 ? ' checked' : ''}><b>${l}</b><span>${t}</span></label>`).join('')}</fieldset><p class="db"><button class="btn" value="ok">Commencer</button><button class="btn lt" value="">Annuler</button></p></form>`; document.body.append(d);
  d.addEventListener('close', async () => { if (d.returnValue !== 'ok') return; const k = +d.querySelector('[name=k]:checked').value; let T; try { T = await getT(id); } catch { return note('Le texte n’a pas pu être chargé'); } st.decks[id] = { k, f: from || 1, n: blocks(T, k, from || 1).length, c: {}, t: Date.now() }; save(); go(H('revision/' + id)); }); d.showModal();
}
async function sessionRun(id) {
  const box = $('#ses'), all = V.due(st).filter(k => x.by[k.id] && (!id || k.id === id)).sort((a, b) => a.c.d < b.c.d ? -1 : 1), Q = all; let i = 0, ok = 0;
  if (id && !st.decks[id]) { box.innerHTML = x.by[id]?.t ? `<p>Ce texte n’est pas encore dans votre programme.</p><p><button class="btn" data-do="learn" data-id="${id}">Mémoriser ce texte</button></p>` : V.notFound(x); return; }
  const T = async k => { const t = await getT(k), d = st.decks[k]; return [t, units(t), blocks(t, d.k, d.f)]; };
  const nextNew = async k => { const [, , B] = await T(k), d = st.decks[k]; for (let b = 0; b < B.length; b++) if (!d.c[b]) return b; return -1; };
  const show = async (k, b, isNew) => {
    let t, u, B; try { [t, u, B] = await T(k); } catch { box.innerHTML = '<p>Le texte n’a pas pu être chargé. Vérifiez la connexion.</p>'; return; } const ids = B[b] || [], e = x.by[k], s = t.s[u[ids[0]]?.s]?.[0], pv = ids[0] > 1 ? u[ids[0] - 1] : null; let mode = isNew ? 0 : 1;
    const draw = () => { box.innerHTML = `<p class="sh">${isNew ? 'Nouveau bloc' : `Révision ${i + 1} sur ${Q.length}`}. ${esc(e.tr)}, bloc ${b + 1} sur ${B.length}${s ? `, <span class="ar" lang="ar" dir="rtl">${esc(s)}</span>` : ''}</p>${pv && mode ? `<p class="pv ar" lang="ar" dir="rtl">${esc(unitText(pv))}</p>` : ''}<div class="blk m${mode}" lang="ar" dir="rtl">${ids.map(q => u[q].verse ? `<p class="v"><span class="h">${esc(u[q].x[0])}</span> <span class="h">${esc(u[q].x[1])}</span></p>` : `<p class="p">${mode === 1 ? cue(unitText(u[q])) : `<span>${esc(unitText(u[q]))}</span>`}</p>`).join('')}</div><p class="tip">${mode === 0 ? 'Lisez à voix haute plusieurs fois, puis masquez.' : mode === 1 ? 'Récitez à partir des premiers mots. Touchez une ligne pour la vérifier.' : 'Récitez sans aucun indice, puis affichez.'}</p><p class="sb">${mode === 0 ? '' : '<button class="btn lt" data-m="0">Afficher</button>'}${mode !== 1 ? '<button class="btn lt" data-m="1">Avec indices</button>' : ''}${mode !== 2 ? '<button class="btn lt" data-m="2">Tout masquer</button>' : ''}</p><p class="gr"><button data-g="0"><b>À revoir</b><small>dès aujourd’hui</small></button><button data-g="1"><b>Hésitant</b><small>demain</small></button><button data-g="2"><b>Su</b><small>${wh(st.decks[k].c[b])}</small></button></p>`; };
    const cue = s => { const w = s.split(' '); return `<span>${esc(w.slice(0, 3).join(' '))}</span> <span class="vl">${esc(w.slice(3).join(' '))}</span>`; };
    const wh = c => { const g = GAP[Math.min(6, (c?.b || 0) + 1)]; return g === 1 ? 'demain' : `dans ${g} jours`; };
    box.onclick = ev => { const m = ev.target.closest('[data-m]'), g = ev.target.closest('[data-g]'), l = ev.target.closest('.blk p'); if (m) { mode = +m.dataset.m; draw(); } else if (g) { const v = +g.dataset.g, d = st.decks[k], c = d.c[b] || { b: 0 }, today = dayKey(); c.b = v === 2 ? Math.min(6, c.b + 1) : v === 1 ? Math.max(1, c.b) : 0; c.d = v === 2 ? addDays(today, GAP[c.b]) : v === 1 ? addDays(today, 1) : today; c.t = Date.now(); d.c[b] = c; d.t = Date.now(); day('b'); save(); if (v === 0) Q.push({ id: k, b, c }); else ok++; if (!isNew) i++; step(); } else if (l) l.classList.toggle('on'); };
    draw();
  };
  const step = async () => { if (i < Q.length) return show(Q[i].id, Q[i].b); const L = id ? [id] : Object.keys(st.decks).filter(k => x.by[k]); let nb = ''; for (const k of L.slice(0, 6)) { const b = await nextNew(k).catch(() => -1); if (b >= 0) nb += `<button class="btn${nb ? ' lt' : ''}" data-n="${k}" data-b="${b}">Apprendre le bloc ${b + 1}${id ? '' : ' de ' + esc(x.by[k].tr)}</button>`; } const nd = Object.values(st.decks).flatMap(d => Object.values(d.c)).map(c => c.d).filter(d => d > dayKey()).sort()[0];
    box.innerHTML = `<div class="ok"><h2>${ok ? 'Séance terminée' : 'Rien à réviser pour le moment'}</h2><p>${ok ? `${pl(ok, 'bloc validé', 'blocs validés')}. ` : ''}${nd ? `Prochaine révision le ${new Date(nd + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}.` : L.length ? 'Apprenez un premier bloc : sa révision sera planifiée.' : 'Ajoutez un texte à votre programme depuis sa fiche.'}</p><p class="act">${nb || (L.length ? '' : `<a class="btn" href="${H('parcours')}">Choisir un texte</a>`)}<a class="btn lt" href="${H('etude')}">Mon étude</a></p></div>`; box.onclick = ev => { const n = ev.target.closest('[data-n]'); if (n) show(n.dataset.n, +n.dataset.b, true); }; };
  if (id && !Q.length && !Object.keys(st.decks[id].c).length) return show(id, 0, true); step();
}
/* ---------- Quiz ---------- */
const rnd = n => Math.floor(Math.random() * n), pickN = (L, n) => { const o = [], s = [...L]; while (o.length < n && s.length) o.push(s.splice(rnd(s.length), 1)[0]); return o; }, mix = L => pickN(L, L.length);
const A = s => `<span class="ar" lang="ar" dir="rtl">${esc(s)}</span>`;
async function questions(id) {
  const out = []; if (!id) { const pool = C.m, au = Object.entries(C.a);
    for (const e of pickN(pool, 10)) { const k = rnd(3), a = x.A(e.a); if (k === 0) { const o = pickN(au.filter(([q]) => q !== e.a), 3).map(q => q[1].fr); out.push({ q: 'Qui est l’auteur de ce texte ?', s: A(e.ar), a: a.fr, o, x: `${e.tr}, ${V.died(a)}` }); } else if (k === 1) { const o = pickN(DISC.filter(d => d.id !== e.d), 3).map(d => d.fr); out.push({ q: 'À quelle discipline appartient ce texte ?', s: A(e.ar), a: x.D(e.d).fr, o, x: `${e.tr} : ${e.fr}` }); } else { const o = pickN(pool.filter(q => q.a !== e.a), 3).map(q => q.tr); out.push({ q: `Lequel de ces textes est de ${a.fr} ?`, s: '', a: e.tr, o, x: `${e.ar}`, xa: 1 }); } } return out; }
  const T = await getT(id), u = units(T), V1 = u.map((k, i) => k?.verse && k.x[1] ? i : 0).filter(Boolean), P1 = u.map((k, i) => k && !k.verse && unitText(k).split(' ').length >= 8 && unitText(k).length < 420 ? i : 0).filter(Boolean), secs = T.s.map((s, i) => [bare(s[0]).trim(), i, s[0]]).filter(s => s[0].length > 5 && !/^§/.test(s[0]) && T.s[s[1]][2].length > 1), uq = [...new Map(secs.map(s => [s[0], s])).values()];
  const key = s => norm(s).slice(-2);
  const mk = { fin() { const i = V1[rnd(V1.length)], v = u[i], near = V1.filter(k => k !== i && norm(u[k].x[1]) !== norm(v.x[1])), same = near.filter(k => key(u[k].x[1]) === key(v.x[1])), o = pickN(same.length > 5 ? same : near, 3).map(k => u[k].x[1]); return o.length < 3 ? null : { k: 'f' + i, q: 'Complétez le vers', s: A(v.x[0] + ' …'), a: v.x[1], o, ar: 1, u: i }; },
    next() { const i = V1[rnd(V1.length - 1)], v = u[i + 1]; if (!v?.verse || v.s !== u[i].s) return null; const o = pickN(V1.filter(k => Math.abs(k - i) > 1), 3).map(k => u[k].x[0]); return o.length < 3 ? null : { k: 'n' + i, q: 'Quel vers vient juste après ?', s: A(unitText(u[i])), a: v.x[0], o, ar: 1, u: i }; },
    sec() { if (uq.length < 5) return null; const s = uq[rnd(uq.length)], I = u.map((k, i) => k?.s === s[1] ? i : 0).filter(Boolean), i = I[rnd(I.length)]; let t = unitText(u[i]); if (t.length > 260) t = t.slice(0, t.lastIndexOf(' ', 240)) + ' …'; return { k: 's' + i, q: 'Dans quel chapitre se trouve ce passage ?', s: A(t), a: s[2], o: pickN(uq.filter(q => q[0] !== s[0]), 3).map(q => q[2]), ar: 1, u: i }; },
    trou() { if (!P1.length) return null; const i = P1[rnd(P1.length)], w = unitText(u[i]).split(' '), c = w.map((k, j) => j > 1 && /^[\u0621-\u0652\u0670]{4,}$/.test(k) && bare(k).length >= 4 ? j : -1).filter(j => j >= 0); if (!c.length) return null; const j = c[rnd(c.length)], a = w[j], pool = [...new Set(pickN(P1, 30).flatMap(k => unitText(u[k]).split(' ')).filter(k => /^[\u0621-\u0652\u0670]{4,}$/.test(k) && Math.abs(bare(k).length - bare(a).length) < 2 && norm(k) !== norm(a) && !w.some(z => norm(z) === norm(k))))]; if (pool.length < 3) return null; w[j] = '……'; return { k: 't' + i, q: 'Quel mot manque ?', s: A(w.join(' ')), a, o: pickN(pool, 3), ar: 1, u: i }; } };
  const kinds = V1.length > 8 ? ['fin', 'fin', 'next', 'sec'] : ['trou', 'trou', 'sec'], seen = new Set(); for (let g = 0; g < 300 && out.length < 10; g++) { const q = mk[kinds[rnd(kinds.length)]](); if (q && !seen.has(q.k)) { seen.add(q.k); out.push(q); } } return out;
}
async function quizRun(id) {
  const b = $('#qb'); let Q; try { Q = await questions(id); } catch { b.innerHTML = '<p>Le texte n’a pas pu être chargé. Vérifiez la connexion.</p>'; return; } if (Q.length < 4) { b.innerHTML = '<p>Ce texte est trop court ou trop peu structuré pour en tirer des questions fiables.</p>'; return; } $('.qpick')?.setAttribute('hidden', ''); let i = 0, ok = 0; const miss = [];
  const draw = () => { const q = Q[i]; b.innerHTML = `<div class="qq"><p class="qn"><span class="pg"><i style="width:${100 * i / Q.length}%"></i></span>Question ${i + 1} sur ${Q.length}</p><h2>${esc(q.q)}</h2>${q.s ? `<div class="qs">${q.s}</div>` : ''}<div class="qo${q.ar ? ' ra' : ''}">${mix([q.a, ...q.o]).map(o => `<button data-v="${esc(o)}">${q.ar ? A(o) : esc(o)}</button>`).join('')}</div><div class="qx" role="status"></div></div>`; $$('.qo button', b).forEach(k => k.onclick = () => ans(k)); };
  const ans = k => { const q = Q[i], good = k.dataset.v === q.a; if (good) ok++; else miss.push(q); $$('.qo button', b).forEach(o => { o.disabled = true; if (o.dataset.v === q.a) o.classList.add('ok'); else if (o === k) o.classList.add('no'); }); day('q'); $('.qx', b).innerHTML = `<p><b>${good ? 'Exact.' : 'Ce n’était pas celle-ci.'}</b> ${q.x ? (q.xa ? A(q.x) : esc(q.x) + '.') : `<a href="${H('lire/' + id, q.u)}">Voir le passage dans le texte</a>`}</p><button class="btn">${i + 1 < Q.length ? 'Question suivante' : 'Voir le résultat'}</button>`; const n = $('.qx button', b); n.onclick = () => { i++; i < Q.length ? draw() : end(); }; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); };
  const end = () => { const k = id || '_', o = st.quiz[k]; st.quiz[k] = { best: Math.max(o?.best || 0, ok), n: (o?.n || 0) + 1, t: Date.now() }; save(); b.innerHTML = `<div class="ok"><h2>${ok} sur ${Q.length}</h2><p>${ok === Q.length ? 'Sans faute.' : ok > Q.length / 2 ? 'Encore quelques passages à consolider.' : 'Relisez le texte, puis recommencez.'} Votre meilleur résultat : ${st.quiz[k].best} sur 10, en ${pl(st.quiz[k].n, 'essai')}.</p>${id && miss.length ? `<h3>À revoir</h3><ul class="mk">${miss.map(q => `<li><a href="${H('lire/' + id, q.u)}">${q.s}</a></li>`).join('')}</ul>` : ''}<p class="act"><button class="btn" data-do="quiz" data-id="${id || ''}">Dix autres questions</button>${id ? `<a class="btn lt" href="${H('lire/' + id)}">Relire le texte</a>` : `<a class="btn lt" href="${H('bibliotheque')}">Bibliothèque</a>`}</p></div>`; };
  draw();
}
/* ---------- Lecture en direct par le connecteur Shamela du lecteur (version Claude) ---------- */
async function live(id, page) {
  const e = x.by[id], b = e.sh; let d = $('#lv'); if (!d) { d = document.createElement('dialog'); d.id = 'lv'; d.className = 'live'; document.body.append(d); d.addEventListener('close', () => d.remove()); } if (!d.open) d.showModal();
  const head = `<header><div><b>${esc(e.tr)}</b><small>Shamela, livre ${b}. Les notes de l’éditeur ne sont pas affichées.</small></div><button class="tb" aria-label="Fermer">${V.ic('x')}</button></header>`; const paint = h => { d.innerHTML = head + h; $('header button', d).onclick = () => d.close(); };
  paint('<p class="load">Lecture dans Shamela…</p>'); mcp ||= await Promise.race([claude.use('mcp'), new Promise(r => setTimeout(r, 15000, null))]).catch(() => null);
  if (!mcp) return paint(`<p>Le connecteur Shamela n’est pas disponible dans cette vue.</p><p><a class="btn" href="${V.shUrl(b)}" target="_blank" rel="noopener">Ouvrir dans Shamela</a></p>`);
  try { const p = page || 1, r = await mcp.callTool('Shamela', 'shamela_read', { book_id: b, page_id: p, count: 6, response_format: 'json', keep_html: true }); let j = r.payload ?? r.content?.find?.(c => c.type === 'text')?.text; if (typeof j === 'string') j = JSON.parse(j); const L = j.pages || [];
    paint(`<div class="lvb" lang="ar" dir="rtl">${L.map(k => `<section><p class="lp">${esc(k.printed_page ? 'ص ' + k.printed_page : '')}</p>${String(k.body || '').replace(/<span[^>]*title[^>]*>([\s\S]*?)<\/span>/g, '\n\u0001$1\n').replace(/<[^>]+>/g, '').split(/[\r\n]+/).filter(s => s.trim()).map(s => s.startsWith('\u0001') ? `<h3>${esc(s.slice(1))}</h3>` : `<p>${esc(s)}</p>`).join('')}</section>`).join('') || '<p>لا نص</p>'}</div><footer>${p > 1 ? `<button class="btn lt" data-p="${Math.max(1, p - 6)}">Pages précédentes</button>` : ''}${j.has_more ? `<button class="btn" data-p="${j.next_start_page_id || p + 6}">Pages suivantes</button>` : ''}</footer>`); $$('[data-p]', d).forEach(k => k.onclick = () => live(id, +k.dataset.p)); $('.lvb', d).scrollTop = 0; }
  catch (er) { paint(`<p>${er?.code === 'server_not_connected' ? 'Le connecteur Shamela n’est pas relié à votre compte Claude.' : 'Shamela n’a pas répondu. Réessayez dans un instant.'}</p><p><button class="btn" id="lr">Réessayer</button> <a class="btn lt" href="${V.shUrl(b)}" target="_blank" rel="noopener">Ouvrir dans Shamela</a></p>`); $('#lr').onclick = () => live(id, page); }
}
/* ---------- Application : retour, rappels, liens ---------- */
// Referme ce qui est ouvert, sinon revient d'une page. Rend « false » quand on est déjà à l'accueil.
function reculer() {
  const d = $('dialog[open]'), p = $$('.pop').find(e => !e.hidden), B = document.body.classList;
  if (d) { d.close(); return true; } if (p) { p.hidden = true; $$('.rb [aria-expanded]').forEach(k => k.setAttribute('aria-expanded', false)); return true; }
  if (B.contains('toc-on') || B.contains('nav-on')) { B.remove('toc-on', 'nav-on'); return true; } if (B.contains('focus')) { DO.focus(); return true; } if (RD?.sel) { select(0); return true; }
  if (!cur) return false; if (history.state?.k && pas > 0) { pas--; history.back(); } else go(H(''), true); return true;
}
let pas = 0;
// Un rappel par jour à l'heure choisie, pour les deux semaines à venir, les jours où des blocs sont à revoir
function rappels() {
  Tel.rappels(() => {
    const h = st.pref.rap; if (!h || !x) return []; const [H1, M1] = h.split(':').map(Number), L = [];
    for (let i = 0; i < 14; i++) { const q = new Date(); q.setDate(q.getDate() + i); q.setHours(H1, M1, 0, 0); if (q <= new Date()) continue; const D = V.due(st, dayKey(q)).filter(k => x.by[k.id]); if (!D.length) continue; const T = [...new Set(D.map(k => k.id))], n = T.length - 1; L.push({ quand: q, texte: `${pl(D.length, 'bloc')} à réviser : ${x.by[T[0]].tr}${n ? ` et ${pl(n, 'autre texte', 'autres textes')}` : ''}` }); }
    return L;
  });
}
if (Tel) {
  DO.rappel = async b => { if (st.pref.rap) { delete st.pref.rap; st.pref.rap = ''; } else { if (!await Tel.autoriser()) return note('Autorisez d’abord les notifications d’Āya dans les réglages du téléphone'); st.pref.rap = $('#rap-h')?.value || '18:30'; } save(); render(); $('[data-do=rappel]')?.focus(); note(st.pref.rap ? 'Rappel activé' : 'Rappel désactivé'); };
  document.addEventListener('change', ev => { if (ev.target.id === 'rap-h' && st.pref.rap && ev.target.value) { st.pref.rap = ev.target.value; save(); note('Heure du rappel modifiée'); } });
}
/* ---------- Démarrage ---------- */
(async () => {
  try { C = await (window.__cat || fetch(DATA + 'catalog.json').then(r => r.json())); } catch { $('#app').insertAdjacentHTML('afterbegin', '<p class="fatal">Le catalogue n’a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.</p>'); return; }
  if (!ART && window.top !== window) document.documentElement.dataset.framed = '';
  if (Tel) { const s = await Tel.lire(); if (s) { st = merge(st, s); mem.set(st); } }
  setx(); document.body.insertAdjacentHTML('beforeend', '<div id="note-live" role="status" aria-live="polite"></div>'); if (['reload', 'back_forward'].includes(performance.getEntriesByType?.('navigation')[0]?.type)) back = POS[key] || null; nav(true); online();
  if (Tel) { Tel.brancher({ retour: reculer, aller: p => { closeDlg(); go(H(p)); }, reveil: () => { rappels(); if (['', 'etude', 'revision'].includes(cur)) $('.bas').outerHTML = V.bas(x, cur); } }); requestAnimationFrame(() => requestAnimationFrame(Tel.pret)); rappels(); }
  if (!ART && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT }).catch(() => 0);
})();
