{
'use strict';
const R = window.RECURSOS;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAMPOS = ['Lenguajes', 'Saberes y pensamiento científico', 'Ética, naturaleza y sociedades', 'De lo humano y lo comunitario'];
const METOD = ['Aprendizaje basado en proyectos comunitarios', 'Indagación con enfoque STEAM', 'Aprendizaje basado en problemas', 'Aprendizaje servicio'];
const LIBN = { A: 'Proyectos de Aula', E: 'Proyectos Escolares', C: 'Proyectos Comunitarios' };
const ESCN = { A: 'Aula', E: 'Escuela', C: 'Comunidad' };
const EJES = ['Inclusión', 'Pensamiento crítico', 'Interculturalidad crítica', 'Igualdad de género', 'Vida saludable', 'Apropiación de las culturas a través de la lectura y la escritura', 'Artes y experiencias estéticas'];
const EJC = ['Inclusión', 'Pensamiento crítico', 'Interculturalidad', 'Igualdad de género', 'Vida saludable', 'Lectura y escritura', 'Artes'];
const JOR = [{ n: 'Regular', r: '8:00 a 12:30' }, { n: 'Ampliada', r: '8:00 a 14:30' }, { n: 'Tiempo completo', r: '8:00 a 16:00' }];
const NIV = ['Requiere apoyo', 'En proceso', 'Logrado', 'Destacado'];
const nivEq = (k, g) => { let v = [6, 7.5, 9, 10]; try { v = calCfg(g || G()).niv || v; } catch (e) { } return k + (k === 1 ? ' punto' : ' puntos') + ' = ' + v[k]; };
const NIVD = ['Aún no lo logra; necesita acompañamiento cercano.', 'Lo logra con ayuda del docente o de sus compañeros.', 'Lo logra por sí mismo.', 'Lo logra con autonomía y ayuda a otros a lograrlo.'];
const VAL = ['Sin revisar', 'Validada', 'Corregida', 'Descartada'];
const PRIN = ['inicio', 'planeacion', 'calendario', 'grupo', 'calificaciones'];
const VIEWS = [['inicio', 'Inicio'], ['proyectos', 'Proyectos'], ['programa', 'Programa Sintético'], ['calendario', 'Calendario'], ['planeacion', 'Planeación'], ['grupo', 'Grupo y alumnos'], ['dua', 'Ajustes DUA'], ['evaluacion', 'Evaluación'], ['calificaciones', 'Calificaciones'], ['analitico', 'Programa analítico'], ['recursos', 'Técnicas y organizadores'], ['colectivo', 'Colectivo'], ['libros', 'Otros libros'], ['respaldo', 'Respaldo'], ['ayuda', 'Ayuda'], ['autoria', 'Autoría']];
const grado = g => g + '.º';
const fase = g => g <= 2 ? 3 : g <= 4 ? 4 : 5;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
const uidGen = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let CAT, P = [], PI = {}, CONT = [], PDAK = {};
const TX = {};
let cur = 'inicio';
const UI = { f: { g: 0, l: '', c: '', e: '', q: '', conf: '' }, prog: { f: 0, c: '', cob: '', q: '' }, plan: { q: null, pid: null }, eva: { pid: null }, rec: { tipo: 't', mom: '', fam: '', q: '', fav: 0 }, lib: null, bib: { pid: null }, col: { g: 0 } };

/* ---------- almacenamiento: este equipo + cuenta ---------- */
const LS = 'planea-nem:';
const ST = {};
const lsSet = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { } };
function loadLocal() {
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(LS)) ST[k.slice(LS.length)] = JSON.parse(localStorage.getItem(k)); } } catch (e) { }
}
let db = null, uid = null, user = null, dl = null;
const timers = new Map(), busy = new Set();
function put(k, v) { v._t = Date.now(); ST[k] = v; lsSet(k, v); queueRemote(k); }
function queueRemote(k) { if (!db) return; clearTimeout(timers.get(k)); timers.set(k, setTimeout(() => pushRemote(k), 1500)); }
async function pushRemote(k) {
  if (busy.has(k)) { queueRemote(k); return; }
  busy.add(k);
  try {
    const ref = db.collection('data/users/' + uid).doc(k);
    if (ST[k] && !ST[k]._del) await ref.set(JSON.parse(JSON.stringify(ST[k]))); else await ref.delete();
    setSync('Guardado en tu cuenta · ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }));
  } catch (e) { setSync('Sin conexión: guardado en este equipo'); queueRemoteLater(k); }
  finally { busy.delete(k); }
}
function queueRemoteLater(k) { clearTimeout(timers.get(k)); timers.set(k, setTimeout(() => pushRemote(k), 30000)); }
function delKey(k) { const v = { _del: 1 }; put(k, v); delete ST[k]; try { localStorage.removeItem(LS + k); } catch (e) { } }
function setSync(t) { const s = $('#sync'); if (s) s.textContent = t; }
const core = () => ST.core || (ST.core = { grupos: [], activo: null, cal: null, val: {}, biblio: [], vinc: {}, acuerdos: [], analitico: {} });
const saveCore = () => put('core', core());
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);

async function initCaps() {
  const c = window.claude;
  if (!c || !c.use) { setSync('Guardado solo en este equipo'); return; }
  try { [dl, user, db] = await Promise.all([c.use('downloads'), c.use('user'), c.use('db')]); } catch (e) { }
  uid = user ? await user.id() : null;
  if (!db || !uid) { db = null; setSync('Guardado solo en este equipo'); return; }
  try {
    const snap = await withTimeout(db.collection('data/users/' + uid).get(), 10000);
    const seen = new Set();
    snap.docs.forEach(d => {
      const v = JSON.parse(JSON.stringify(d.data() || {})); seen.add(d.id);
      const l = ST[d.id];
      if (!l || (v._t || 0) > (l._t || 0)) { ST[d.id] = v; lsSet(d.id, v); } else if ((l._t || 0) > (v._t || 0)) queueRemote(d.id);
    });
    Object.keys(ST).forEach(k => { if (!seen.has(k)) queueRemote(k); });
    setSync('Guardado en tu cuenta');
    ensureGrupo(); render();
  } catch (e) { setSync('Sin conexión: guardado en este equipo'); }
  startShared();
}

/* ---------- datos compartidos del colectivo ---------- */
const SH = { planes: [], validaciones: {}, acuerdos: [], biblioteca: [], vinculos: {}, analitico: {} };
let shared = false;
function startShared() {
  if (!db || shared) return; shared = true;
  const sub = (name, fn) => db.collection(name).onSnapshot(s => { fn(s.docs.map(d => Object.assign({ id: d.id }, JSON.parse(JSON.stringify(d.data() || {}))))); softRender(); }, () => { });
  sub('planes', a => SH.planes = a);
  sub('validaciones', a => { SH.validaciones = {}; a.forEach(x => SH.validaciones[x.id] = x); });
  sub('acuerdos', a => SH.acuerdos = a.sort((x, y) => (y.t || 0) - (x.t || 0)));
  sub('vinculos', a => { SH.vinculos = {}; a.forEach(x => SH.vinculos[x.id] = x); });
  sub('analitico', a => { SH.analitico = {}; a.forEach(x => SH.analitico[x.id] = x); });
}
const sh = name => db ? SH[name] : (name === 'validaciones' ? core().val : name === 'vinculos' ? core().vinc : name === 'biblioteca' ? core().biblio : name === 'acuerdos' ? core().acuerdos : name === 'analitico' ? core().analitico : []);
async function shSet(name, id, obj) {
  obj.t = Date.now(); if (uid) obj.por = uid;
  if (db) { try { await db.collection(name).doc(id).set(obj); toast('Guardado para el colectivo.'); } catch (e) { toast('No se pudo guardar en el colectivo. Revisa tu conexión o tu permiso de edición.'); } return; }
  const c = core();
  if (name === 'biblioteca' || name === 'acuerdos') { const L = c[name === 'biblioteca' ? 'biblio' : 'acuerdos']; const i = L.findIndex(x => x.id === id); obj.id = id; if (i >= 0) L[i] = obj; else L.push(obj); }
  else c[name === 'validaciones' ? 'val' : name === 'vinculos' ? 'vinc' : name][id] = Object.assign({ id }, obj);
  saveCore(); toast('Guardado en este equipo.');
}
async function shDel(name, id) {
  if (db) { try { await db.collection(name).doc(id).delete(); } catch (e) { toast('No se pudo borrar.'); } return; }
  const c = core(); const key = name === 'biblioteca' ? 'biblio' : 'acuerdos';
  c[key] = c[key].filter(x => x.id !== id); saveCore();
}
async function fillNames() {
  const els = $$('[data-uid]'); if (!els.length) return;
  const ids = [...new Set(els.map(e => e.dataset.uid))];
  let ps = {};
  if (user) { try { ps = await user.profiles(ids); } catch (e) { } }
  els.forEach(e => { e.textContent = (ps[e.dataset.uid] && ps[e.dataset.uid].name) || (e.dataset.uid === uid ? 'Tú' : 'Docente del colectivo'); });
}

/* ---------- catálogo ---------- */
async function getJSON(url, label) {
  const r = await fetch(url); if (!r.ok) throw new Error(url);
  if (!r.body || !label) return r.json();
  const rd = r.body.getReader(); const ch = []; let n = 0;
  for (; ;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; const l = $('#load'); if (l) l.textContent = label + ' ' + (n / 1048576).toFixed(1) + ' MB recibidos…'; }
  const all = new Uint8Array(n); let o = 0; ch.forEach(c => { all.set(c, o); o += c.length; });
  return JSON.parse(new TextDecoder().decode(all));
}
async function loadCat() { return window.__CAT || getJSON('data/catalogo.json', 'Cargando el catálogo de proyectos:'); }
async function textos(g) {
  if (TX[g]) return TX[g];
  if (window.__TX && window.__TX[g]) return TX[g] = window.__TX[g];
  return TX[g] = await getJSON('data/textos-' + g + '.json');
}
function indexCat() {
  P = CAT.proyectos; CONT = CAT.contenidos;
  P.forEach(p => PI[p.id] = p);
  CAT.pda.forEach(x => { (PDAK[x.k] = PDAK[x.k] || {}); (PDAK[x.k][x.gr] = PDAK[x.k][x.gr] || []).push(x.t); });
}
const pdaDe = (k, g) => (k == null || !PDAK[k]) ? [] : (PDAK[k][g] || []);
const libroNum = p => LIBN[p.l] + ', n.º ' + p.n;

/* ---------- grupos ---------- */
function newGrupo(gr = 3, jor = 0) { return { id: uidGen('g'), nombre: 'Grupo de ' + grado(gr), grado: gr, jor, horas: null, reserva: 10, alumnos: [], diag: { grupo: '', comunidad: '' }, asig: {}, ses: {}, dua: [] }; }
function ensureGrupo() {
  const c = core();
  if (!c.grupos.length) { const g = newGrupo(); c.grupos.push(g); c.activo = g.id; saveCore(); }
  if (!c.grupos.find(g => g.id === c.activo)) c.activo = c.grupos[0].id;
  if (!c.cal) { c.cal = JSON.parse(JSON.stringify(R.calendario2026)); saveCore(); }
}
const G = () => { const c = core(); return c.grupos.find(g => g.id === c.activo) || c.grupos[0]; };
const planKey = (g, pid) => 'pl_' + g.id + '_' + pid;

/* ---------- calendario ---------- */
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fmt = d => d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
let QC = null, QK = '';
function quincenas() {
  const cal = core().cal; const k = JSON.stringify(cal);
  if (QC && QK === k) return QC;
  const no = new Set();
  (cal.noLab || []).forEach(x => { const [a, b] = String(x).trim().split(':'); if (!/^\d{4}-\d\d-\d\d$/.test(a)) return; const d = pd(a), e = pd(b && /^\d{4}-\d\d-\d\d$/.test(b) ? b : a); for (; d <= e; d.setDate(d.getDate() + 1)) no.add(iso(d)); });
  const dias = [];
  if (/^\d{4}-\d\d-\d\d$/.test(cal.inicio) && /^\d{4}-\d\d-\d\d$/.test(cal.fin)) for (let d = pd(cal.inicio), e = pd(cal.fin); d <= e && dias.length < 400; d.setDate(d.getDate() + 1)) { const w = d.getDay(); if (w && w < 6 && !no.has(iso(d))) dias.push(new Date(d)); }
  const qs = [];
  if (cal.periodo === 'cal') { let cur = null; dias.forEach(d => { const k = d.getFullYear() + '-' + d.getMonth() + '-' + (d.getDate() <= 15 ? 0 : 1); if (!cur || cur.k !== k) { cur = { k, ds: [] }; qs.push(cur); } cur.ds.push(d); }); qs.forEach((x, i) => { qs[i] = { i, dias: x.ds, ini: x.ds[0], fin: x.ds[x.ds.length - 1] }; }); }
  else for (let i = 0; i < dias.length; i += 10) { const ds = dias.slice(i, i + 10); qs.push({ i: qs.length, dias: ds, ini: ds[0], fin: ds[ds.length - 1] }); }
  QC = qs; QK = k; return qs;
}
function qHoy() { const qs = quincenas(); const t = iso(new Date()); const q = qs.find(q => iso(q.fin) >= t); return q ? q.i : Math.max(0, qs.length - 1); }
const qLabel = q => q ? 'Quincena ' + (q.i + 1) + ' · ' + fmt(q.ini) + ' a ' + fmt(q.fin) : 'Sin quincena';
const ESP = ['Recreo', 'Inglés', 'Educación Física', 'Biblioteca', 'Lectura (20 min)', 'Artes', 'Comida', 'Lectura y escritura', 'Otra actividad'];
const CAB = ['Lenguajes', 'Saberes', 'Ética', 'De lo humano'];
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
function horPlant(j) {
  const row = (i, f, d) => ({ i, f, d: typeof d === 'string' ? Array(5).fill(d) : d.map(String) });
  const base = [row('08:00', '09:00', [0, 0, 0, 0, 0]), row('09:00', '10:00', [1, 1, 1, 1, 2]), row('10:00', '10:30', 'Recreo'), row('10:30', '11:30', [2, 2, 3, 3, 3])];
  if (+j === 0) return base.concat([row('11:30', '12:30', ['Educación Física', '3', 'Educación Física', 'Artes', 'Artes'])]);
  /* Ampliada: recreo de 11:00 a 11:30 y salida a las 14:30; Inglés y Educación Física, 5 h a la semana cada una. */
  if (+j === 1) return [row('08:00', '09:00', [0, 0, 0, 0, 0]), row('09:00', '10:00', [1, 1, 1, 1, 2]), row('10:00', '11:00', [2, 2, 3, 3, 0]), row('11:00', '11:30', 'Recreo'), row('11:30', '12:30', 'Inglés'), row('12:30', '13:30', 'Educación Física'), row('13:30', '14:30', [1, 3, 2, 3, 2])];
  return base.concat([row('11:30', '12:30', 'Inglés'), row('12:30', '13:30', [0, 1, 2, 3, 0]), row('13:30', '14:30', 'Comida'), row('14:30', '15:30', 'Educación Física'), row('15:30', '16:00', 'Otra actividad')]);
}
const hor = g => { if (!g.hor) g.hor = { filas: horPlant(g.jor) }; else if (!g.hor.rec) { g.hor.filas.forEach(f => f.d = f.d.map(v => v === 'Receso' ? 'Recreo' : v)); g.hor.rec = 1; } return g.hor; };
const minDe = s => { const [h, m] = String(s || '').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const durF = f => Math.max(0, minDe(f.f) - minDe(f.i));
const hm = m => (m % 60 ? (Math.floor(m / 60) ? Math.floor(m / 60) + ' h ' : '') + (m % 60) + ' min' : (m / 60) + ' h');
function horRes(g) {
  const r = { n: [0, 0, 0, 0], min: [0, 0, 0, 0], dia: [[], [], [], [], []], esp: {} };
  hor(g).filas.forEach(f => f.d.forEach((v, di) => { if (/^[0-3]$/.test(v)) { const c = +v; r.n[c]++; r.min[c] += durF(f); r.dia[di].push(c); } else if (v) r.esp[v] = (r.esp[v] || 0) + durF(f); }));
  return r;
}
const durC = (g, c) => { const r = horRes(g); return r.n[c] ? Math.round(r.min[c] / r.n[c]) : 60; };
/* p.ses = sesiones estimadas por jornada [regular 60 min, ampliada 75 min, tiempo completo 90 min]; se convierten a la duración real de los bloques del horario. */
const sesBase = (p, g) => { const j = Math.max(0, Math.min(2, +g.jor || 0)); return Math.max(4, Math.min(TOPE_SES, Math.round(p.ses[j] * [60, 75, 90][j] / Math.max(30, durC(g, p.c))))); };
const TOPE_SES = 10; /* ningún proyecto pasa de 10 sesiones, para dejar tiempo a los demás campos */
const sesP = (p, g) => Math.min(TOPE_SES, (g.ses && g.ses[p.id]) || sesBase(p, g));
function ordenGrado(gr) {
  const ps = P.filter(p => p.g === gr); const by = {};
  ps.forEach(p => (by[p.l] = by[p.l] || []).push(p));
  Object.values(by).forEach(L => L.sort((a, b) => a.n - b.n).forEach((p, i) => p._fr = i / L.length));
  return ps;
}
function ordenC(g, c) {
  const ps = ordenGrado(g.grado).filter(p => p.c === c).sort((a, b) => a._fr - b._fr || a.l.localeCompare(b.l));
  const o = ((g.orden || {})[c] || []).filter(id => PI[id] && PI[id].g === g.grado && PI[id].c === c);
  return o.concat(ps.map(p => p.id).filter(id => !o.includes(id)));
}
let CR = null, CRK = '';
function crono(g) {
  const k = JSON.stringify([g.id, g.grado, g.jor, g.hor, g.orden, g.excl, g.ses, g.reserva, core().cal]);
  if (CR && CRK === k) return CR;
  const qs = quincenas(), H = horRes(g), res = (g.reserva ?? 10) / 100;
  const T = {}, Q = qs.map(() => [[], [], [], []]), cap = qs.map(() => [0, 0, 0, 0]), resv = qs.map(() => [0, 0, 0, 0]), libre = qs.map(() => [0, 0, 0, 0]);
  const fila = [0, 1, 2, 3].map(c => ordenC(g, c).filter(id => !(g.excl || {})[id]));
  const st = [0, 1, 2, 3].map(() => ({ i: 0, k: 0 }));
  qs.forEach(q => {
    for (let c = 0; c < 4; c++) {
      const bl = []; q.dias.forEach(d => { const wd = d.getDay() - 1; (H.dia[wd] || []).forEach(cc => { if (cc === c) bl.push(d); }); });
      cap[q.i][c] = bl.length; const nr = Math.round(bl.length * res); resv[q.i][c] = nr;
      bl.slice(0, bl.length - nr).forEach(d => {
        const s = st[c]; const pid = fila[c][s.i]; if (!pid) { libre[q.i][c]++; return; }
        const n = sesP(PI[pid], g); s.k++; (T[pid] = T[pid] || []).push({ d: iso(d), q: q.i, k: s.k });
        let it = Q[q.i][c].find(x => x.pid === pid); if (!it) { it = { pid, a: s.k, b: s.k, n, c }; Q[q.i][c].push(it); } it.b = s.k;
        if (s.k >= n) { s.i++; s.k = 0; }
      });
    }
  });
  const fuera = [0, 1, 2, 3].flatMap(c => fila[c].filter(id => !T[id] || T[id].length < sesP(PI[id], g)));
  g.asig = {}; Object.entries(T).forEach(([pid, a]) => g.asig[pid] = a[0].q);
  CR = { T, Q, cap, resv, libre, fuera, fila }; CRK = k; return CR;
}
const activos = (g, qi) => { const C = crono(g); return (C.Q[qi] || []).flat(); };
const capQ = (q, g) => { const C = crono(g); return [0, 1, 2, 3].reduce((a, c) => a + C.cap[q.i][c] - C.resv[q.i][c], 0); };
function usoQ(g) { const C = crono(g), u = {}; C.Q.forEach((cs, i) => u[i] = cs.reduce((a, L) => a + L.reduce((s, x) => s + x.b - x.a + 1, 0), 0)); return u; }
const fechaS = (g, pid, k) => { const t = (crono(g).T[pid] || [])[k - 1]; return t ? pd(t.d) : null; };
const fmtL = d => d ? d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) : 'sin fecha en el ciclo';
const rango = x => x.a === x.b ? 'sesión ' + x.a + ' de ' + x.n : 'sesiones ' + x.a + ' a ' + x.b + ' de ' + x.n;

/* ---------- sesiones por momento ---------- */
function reparto(p, S) {
  let ms = p.m.map((m, i) => Object.assign({ i }, m)).filter(m => m.n !== 'Presentación');
  if (!ms.length) ms = [{ i: 0, n: 'Proyecto', p: p.pi, w: 100 }];
  const W = ms.map(m => Math.max(m.w, 30)); const tot = W.reduce((a, b) => a + b, 0); const out = [];
  if (S >= ms.length) {
    const extra = S - ms.length; const raw = W.map(w => extra * w / tot); const cnt = raw.map(Math.floor);
    let left = extra - cnt.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { cnt[i]++; left--; } });
    ms.forEach((m, i) => { const k = cnt[i] + 1; for (let j = 0; j < k; j++) out.push({ ms: [m], parte: j, de: k }); });
  } else {
    const gr = Array.from({ length: S }, () => []); let g = 0, acc = 0;
    ms.forEach((m, i) => {
      const ideal = Math.floor((acc + W[i] / 2) / tot * S);
      if (gr[g].length && ideal > g) g = Math.min(g + 1, S - 1);
      if (gr[g].length && (ms.length - i) <= (S - 1 - g)) g++;
      gr[g].push(m); acc += W[i];
    });
    gr.filter(x => x.length).forEach(x => out.push({ ms: x, parte: 0, de: 1 }));
  }
  return out;
}
const ALT = window.ALTERNATIVAS;
const ALTT = {}; ALT.tipos.forEach(t => ALTT[t[0]] = t[1]);
const SITN = {}; ALT.situaciones.forEach(x => SITN[x[0]] = x[1]);
const esNum = t => /^\d+\s*[.)]/.test(t);
const esDocente = r => /^(la maestra|el maestro|el docente|la docente|su maestra|su maestro|tu maestra|tu maestro)\b/i.test(r);
const esConsigna = t => { if (!esNum(t)) return false; const r = t.replace(/^\d+\s*[.)]\s*/, '').trim(); if (r.split(/\s+/).filter(w => /[a-záéíóúñ]/i.test(w)).length < 4) return false; return !esDocente(r); };
function tiposDe(main, block) {
  const f = x => { const n = norm(x); return ALT.tipos.filter(t => t[2].test(n)).map(t => t[0]); };
  let a = f(main); if (a[0] === 'dialogo' && /lo siguiente|se indica|siguientes pasos|lo que se pide|:\s*$/.test(main)) a = f(block);
  a = a.filter(x => x !== 'dialogo'); return a.length ? a.slice(0, 2) : ['dialogo'];
}
function consignas(pars) {
  const out = [];
  pars.forEach(([pg, t], i) => { if (!esConsigna(t)) return; let b = t; for (let j = i + 1; j < pars.length && !esConsigna(pars[j][1]) && !(esNum(pars[j][1]) && esDocente(pars[j][1].replace(/^\d+\s*[.)]\s*/, ''))) && !/^(Nota del adaptador|Secciones de apoyo|Consulta |\[?Inicia descripci)/i.test(pars[j][1]) && b.length < 700; j++) b += (/:\s*$/.test(b) || /^[a-z]\)|^[-•]/.test(pars[j][1]) ? '\n' : ' ') + pars[j][1]; out.push({ pg, t, b, ti: tiposDe(t, b) }); });
  return out;
}
const frC = (g, c) => (g.cond || []).includes(c) ? +((g.condF || {})[c] || 1) : 0;
const FRN = ['', 'ocasional', 'frecuente', 'permanente'];
const condTxt = g => [(g.cond || []).length ? 'Condiciones del aula: ' + g.cond.filter(c => SITN[c]).map(c => SITN[c] + ' (' + FRN[frC(g, c)] + ')').join('; ') + '.' : '', g.condOtra ? 'Otra condición del grupo: ' + g.condOtra : ''].filter(Boolean).join('\n');
const condG = g => (g.cond && g.cond.length) ? g.cond : ALT.situaciones.map(x => x[0]);
function alternativas(ti, conds) {
  return conds.map(c => { const k = ti.find(t => ALT.alt[t] && ALT.alt[t][c]); return [c, k ? ALT.alt[k][c] : ALT.general[c]]; });
}
function altHTML(ti, g) {
  return '<p class="small"><b>Evidencia de aprendizaje:</b> ' + esc(ALT.evidencia[ti[0]] || '') + '</p><table class="stack"><thead><tr><th>Si en tu aula…</th><th>Alternativa</th></tr></thead><tbody>' + alternativas(ti, condG(g)).map(([c, t]) => '<tr><td>' + esc(SITN[c]) + '</td><td>' + esc(t) + '</td></tr>').join('') + '</tbody></table>';
}
function presentacion(p, secs) {
  if (!secs || !secs[0] || secs[0][0] !== 'Presentación') return '';
  const nt = norm(p.t);
  return secs[0][1].map(x => x[1]).filter(t => !/^(campo formativo|ejes? articuladores?|autor|autora|autores|autoras|nota del adaptador)/i.test(t.trim()) && !nt.includes(norm(t)) && t.length > 50).slice(0, 2).join(' ');
}
const recorta = (t, n) => t.length > n ? t.slice(0, n - 3) + '…' : t;
function poolDe(m, secs) {
  const sec = secs && secs[m.i]; if (!sec) return [];
  const pars = sec[1]; const items = consignas(pars);
  const base = items.length ? items : pars.filter(x => x[1].length > 40).slice(0, 6).map(([pg, t]) => ({ pg, t, b: t, ti: tiposDe(t, t) }));
  return base.map(x => [x.pg, recorta(/:\s*$/.test(x.t) || x.b.length < 260 ? x.b : x.t, 520), x.ti]);
}
function altTxt(ti, c) { const k = ti.find(t => ALT.alt[t] && ALT.alt[t][c]); return k ? ALT.alt[k][c] : ALT.general[c]; }
function componer(s, ultima) {
  const L = []; if (s.intro) L.push(s.intro); (s.pre || []).forEach(x => L.push(x));
  (s.pick || []).forEach(j => { const c = s.pool[j]; if (!c) return; L.push(c[1] + ' (p. ' + c[0] + ')'); const a = (s.alt || {})[j]; const vis = new Set(); [a].concat((s.perm || []).filter(k => k !== a)).forEach(k => { if (!k || !SITN[k]) return; const tx = altTxt(c[2], k); if (vis.has(tx)) return; vis.add(tx); L.push('   Alternativa (' + SITN[k].toLowerCase() + '): ' + tx); }); });
  (s.post || []).forEach(x => L.push(x)); if (s.extra) L.push(s.extra);
  s.act = L.join('\n'); s.cons = (s.pick || []).map(j => s.pool[j]).filter(Boolean);
  const pg = s.cons.map(c => c[0]).filter(Number.isFinite); if (pg.length) { const a = Math.min(...pg), b = Math.max(...pg); s.pag = a === b ? 'p. ' + a : 'pp. ' + a + ' a ' + b; }
  if (!s.evaEd) s.eva = [...new Set(s.cons.map(c => c[2][0]))].map(t => ALT.evidencia[t]).filter(Boolean).slice(0, 3).join('\n') + (ultima ? '\nRúbrica del proyecto.' : '');
  return s;
}
function migrar(s) { if (!s.pool) { s.pool = s.cons || []; s.pick = s.pool.map((_, j) => j); s.alt = {}; s.extra = ''; s.intro = ''; s.viejo = 1; } return s; }
const topeSes = (g, p) => Math.max(2, Math.round(Math.max(30, durC(g, p.c)) / 15));
function generarPlan(p, g, tx) {
  const S = sesP(p, g); const rs = reparto(p, S); const secs = tx && tx[p.id];
  const pres = presentacion(p, secs);
  return rs.map((r, si) => {
    let pool = [], pick = [], pags = [];
    r.ms.forEach(m => {
      const b = poolDe(m, secs); const off = pool.length; pool = pool.concat(b);
      const n = b.length, a = Math.floor(r.parte * n / r.de), e = Math.max(a + 1, Math.floor((r.parte + 1) * n / r.de));
      for (let j = a; j < Math.min(e, n); j++) pick.push(off + j);
      if (!n) pags.push(m.p);
    });
    const red = Math.max([0, 0, 1, 2][frC(g, 'tiempo')], [0, 0, 0, 1][frC(g, 'num')], [0, 0, 0, 1][frC(g, 'socio')]);
    const tope = Math.max(1, topeSes(g, p) - red); if (pick.length > tope) { const k = pick.length; pick = Array.from({ length: tope }, (_, z) => pick[Math.floor(z * k / tope)]); }
    const nom = r.ms.map(m => m.n).join(' · ') + (r.de > 1 ? ' (' + (r.parte + 1) + ' de ' + r.de + ')' : '');
    const s = { mom: nom, pag: pags.length ? 'p. ' + Math.min(...pags) : '', intro: si === 0 && pres ? 'Presentar el proyecto: ' + recorta(pres, 300) : '', pool, pick, alt: {}, extra: '',
      rec: 'Libro ' + LIBN[p.l] + ' ' + grado(p.g) + '; cuaderno; ' + (si === rs.length - 1 ? 'materiales para el producto final.' : 'materiales que indica el libro.'), tec: '', eva: '', dua: [], no: false, motivo: '' };
    const pre = [], post = [];
    if (si > 0 && Math.max(frC(g, 'aus'), frC(g, 'ingr')) >= 2) pre.push('Al inicio (5 min): recuperar con el cartel del proyecto lo trabajado en la sesión anterior, para quien faltó o acaba de incorporarse.');
    if (frC(g, 'socio') >= 2) pre.push('Al inicio (3 min): rutina de calma y recordatorio del acuerdo de convivencia de la sesión.');
    if (frC(g, 'lng') >= 2) pre.push('Al inicio: presentar con imágenes las palabras clave de la sesión, en español y en la lengua del grupo.');
    if (frC(g, 'tiempo') >= 2) post.push('Cierre (5 min): anotar en el cartel del proyecto hasta dónde se llegó; lo pendiente se retoma al inicio de la siguiente sesión.');
    if (frC(g, 'eval') >= 2) post.push('Cierre: registrar la evidencia de un tercio del grupo, rotando por sesión.');
    s.pre = pre; s.post = post; s.perm = (g.cond || []).filter(c => frC(g, c) === 3);
    const perm = (g.cond || []).filter(c => frC(g, c) === 3);
    if (perm.length) pick.forEach(j => { const c = pool[j]; if (!c) return; const k = perm.find(x => c[2].some(t => ALT.alt[t] && ALT.alt[t][x])) || perm[0]; s.alt[j] = k; });
    return componer(s, si === rs.length - 1);
  });
}
function criterios(p) {
  const a = pdaDe(p.ct, p.g), b = pdaDe(p.ct2, p.g);
  const L = [a[0], a[1] || b[0]].filter(Boolean);
  while (L.length < 2) L.push('Usa lo aprendido para resolver la situación que plantea el proyecto.');
  return [L[0], L[1], 'Participa en la elaboración del producto del proyecto y lo presenta a la comunidad.', 'Trabaja en comunidad: escucha, aporta ideas y respeta los acuerdos asamblearios.', 'Reflexiona sobre lo aprendido y lo relaciona con ' + (p.ej[0] ? 'el eje ' + p.ej[0].toLowerCase() : 'su vida diaria') + '.'];
}
function getPlan(g, pid) { return ST[planKey(g, pid)]; }
function ensurePlanRub(g, p) {
  let pl = getPlan(g, p.id);
  if (!pl) { pl = { pid: p.id, gid: g.id, ses: null, rub: null }; }
  if (!pl.rub) pl.rub = { crit: criterios(p), val: {}, obs: {} };
  return pl;
}

/* ---------- Word (.docx) sin conexión ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files, type) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const [name, str] of files) {
    const nb = enc.encode(name), data = enc.encode(str), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true);
    parts.push(new Uint8Array(h.buffer), nb, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + data.length;
  }
  const cs = cen.reduce((a, b) => a + b.length, 0); const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
const X = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const W = {
  run(t, o = {}) { return '<w:r><w:rPr>' + (o.b ? '<w:b/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/><w:szCs w:val="' + o.sz + '"/>' : '') + '</w:rPr>' + String(t ?? '').split('\n').map((l, i) => (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + X(l) + '</w:t>').join('') + '</w:r>'; },
  p(t, o = {}) { const rs = Array.isArray(t) ? t.map(x => typeof x === 'string' ? W.run(x) : W.run(x.t, x)).join('') : W.run(t, o); return '<w:p><w:pPr>' + (o.h ? '<w:pStyle w:val="Heading' + o.h + '"/>' : '') + '<w:spacing w:after="' + (o.after ?? 120) + '"/></w:pPr>' + rs + '</w:p>'; },
  table(rows, o = {}) {
    const tw = o.land ? 14000 : 9900; const n = rows[0].length; const ws = (o.w || Array(n).fill(1)); const sw = ws.reduce((a, b) => a + b, 0);
    const bd = '<w:top w:val="single" w:sz="8" w:color="000000"/><w:left w:val="single" w:sz="8" w:color="000000"/><w:bottom w:val="single" w:sz="8" w:color="000000"/><w:right w:val="single" w:sz="8" w:color="000000"/><w:insideH w:val="single" w:sz="8" w:color="000000"/><w:insideV w:val="single" w:sz="8" w:color="000000"/>';
    return '<w:tbl><w:tblPr><w:tblW w:w="' + tw + '" w:type="dxa"/><w:tblBorders>' + bd + '</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + ws.map(w => '<w:gridCol w:w="' + Math.round(tw * w / sw) + '"/>').join('') + '</w:tblGrid>' +
      rows.map((r, ri) => { const hd = (o.head !== false && ri === 0); return '<w:tr>' + (hd ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + r.map((c, ci) => '<w:tc><w:tcPr><w:tcW w:w="' + Math.round(tw * ws[ci] / sw) + '" w:type="dxa"/>' + (hd || (o.first && ci === 0) || (o.shade && o.shade.includes(ri)) ? '<w:shd w:val="clear" w:color="auto" w:fill="FFB703"/>' : '') + '</w:tcPr>' + W.p(c, { b: hd || (o.first && ci === 0) || (o.shade && o.shade.includes(ri)), after: 40 }) + '</w:tc>').join('') + '</w:tr>'; }).join('') + '</w:tbl>' + W.p('', { after: 60 });
  },
  pb() { return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; },
  doc(body, land) {
    const sect = land ? '<w:sectPr><w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr>' : '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1000" w:right="1100" w:bottom="1000" w:left="1100" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr>';
    const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const st = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + ns + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="es-MX"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="120" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr></w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style></w:styles>';
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['word/styles.xml', st],
      ['word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + ns + '><w:body>' + body + sect + '</w:body></w:document>']]);
  }
};
/* ---------- Excel (.xlsx) con el formato de planeación quincenal ---------- */
const XLc = n => { let s = ''; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
const XST = { base: 0, tit: 1, etq: 2, etqG: 3, txt: 4, txtC: 5, sub: 6, th: 7, mom: 8, nota: 9, firma: 10, c0: 11, c1: 12, c2: 13, c3: 14 };
function Hoja(name, cols, land = true) {
  const H = { name: name.slice(0, 31), cols, land, rows: [], merges: [], breaks: [] };
  H.fila = (cells, o = {}) => {
    const r = H.rows.length; const out = []; let col = 0, lines = 1;
    cells.forEach(c => {
      if (c == null) { col++; return; }
      const [v, st, span = 1] = c; const w = cols.slice(col, col + span).reduce((a, b) => a + b, 0);
      out.push([col, v, st, span]);
      if (span > 1) H.merges.push(XLc(col) + (r + 1) + ':' + XLc(col + span - 1) + (r + 1));
      const cpl = Math.max(4, Math.floor(w * 1.05)); const n = String(v ?? '').split('\n').reduce((a, l) => a + Math.max(1, Math.ceil(l.length / cpl)), 0);
      lines = Math.max(lines, n); col += span;
    });
    H.rows.push({ c: out, h: o.h || Math.min(409, Math.max(o.min || 20, lines * 17.5 + 5)) });
    return H;
  };
  H.vacia = (h = 10) => { H.rows.push({ c: [], h }); return H; };
  H.salto = () => { H.breaks.push(H.rows.length); return H; };
  return H;
}
function hojaXML(H) {
  const rows = H.rows.map((r, ri) => {
    const cells = [];
    r.c.forEach(([col, v, st, span]) => {
      for (let k = 0; k < span; k++) {
        const ref = XLc(col + k) + (ri + 1);
        cells.push(k === 0 && v != null && v !== '' ? (/^-?\d+(\.\d+)?$/.test(String(v)) ? '<c r="' + ref + '" s="' + st + '"><v>' + v + '</v></c>' : '<c r="' + ref + '" s="' + st + '" t="inlineStr"><is><t xml:space="preserve">' + X(v) + '</t></is></c>') : '<c r="' + ref + '" s="' + st + '"/>');
      }
    });
    return '<row r="' + (ri + 1) + '" ht="' + r.h.toFixed(1) + '" customHeight="1">' + cells.join('') + '</row>';
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" zoomScale="90"/></sheetViews><sheetFormatPr defaultRowHeight="20"/>' +
    '<cols>' + H.cols.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols><sheetData>' + rows + '</sheetData>' +
    (H.merges.length ? '<mergeCells count="' + H.merges.length + '">' + H.merges.map(m => '<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>' : '') +
    '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="1" orientation="' + (H.land ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/>' +
    (H.breaks.length ? '<rowBreaks count="' + H.breaks.length + '" manualBreakCount="' + H.breaks.length + '">' + H.breaks.map(b => '<brk id="' + b + '" max="16383" man="1"/>').join('') + '</rowBreaks>' : '') + '</worksheet>';
}
function xlsx(hojas) {
  const f = (b, c, i) => '<font>' + (b ? '<b/>' : '') + (i ? '<i/>' : '') + '<sz val="14"/><color rgb="' + c + '"/><name val="Arial"/><family val="2"/></font>';
  const fill = c => '<fill><patternFill patternType="solid"><fgColor rgb="FF' + c + '"/><bgColor indexed="64"/></patternFill></fill>';
  const al = (h, v = 'center') => '<alignment horizontal="' + h + '" vertical="' + v + '" wrapText="1"/>';
  const xf = (font, fl, bd, a) => '<xf numFmtId="0" fontId="' + font + '" fillId="' + fl + '" borderId="' + bd + '" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + a + '</xf>';
  const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="5">' + f(0, 'FF000000') + f(1, 'FF000000') + f(1, 'FFFFFFFF') + f(0, 'FF404040', 1) + f(1, 'FF0F3D44') + '</fonts>' +
    '<fills count="11"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' + ['FFB703', '1F2937', '3B1FA8', 'C2410C', '0062CC', 'D10F58', '0062CC', '077A52', '7E22CE'].map(fill).join('') + '</fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="15">' +
    xf(0, 0, 0, al('general', 'top')) + xf(2, 4, 1, al('center')) + xf(1, 2, 1, al('center')) + xf(2, 3, 1, al('center')) + xf(0, 0, 1, al('left', 'top')) + xf(0, 0, 1, al('center')) + xf(2, 5, 1, al('left')) + xf(2, 6, 1, al('center')) + xf(1, 0, 1, al('center')) + xf(3, 0, 0, al('left', 'top')) + xf(1, 0, 0, al('center', 'bottom')) +
    [7, 8, 9, 10].map(k => xf(2, k, 1, al('center'))).join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  const files = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + hojas.map((h, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>' + hojas.map((h, i) => '<sheet name="' + X(h.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + hojas.map((h, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (hojas.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', styles]
  ].concat(hojas.map((h, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', hojaXML(h)]));
  return zip(files, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
const cicloTxt = () => { const c = core().cal; return (c.inicio || '').slice(0, 4) + '-' + (c.fin || '').slice(0, 4); };
const duaPP = id => { for (const pr of R.dua) for (const pa of pr.pautas) for (const e of pa.e) if (e[0] === id) return [pr.p.split(' (')[0] + ' · ' + pa.n, e[1]]; return ['', id]; };
const inic = n => String(n || '').trim().split(/\s+/).map(w => w[0] ? w[0].toUpperCase() + '.' : '').join('');
function sesQ(g, p, pl, qi) { const T = crono(g).T[p.id] || []; return (pl.ses || []).map((s, i) => [s, i, T[i]]).filter(x => x[2] && x[2].q === qi); }
function libroQuincena(g, qi) {
  const q = quincenas()[qi], act = activos(g, qi); const S = XST;
  const tit = (H, t, n) => H.fila([[t, S.tit, n]], { min: 30 });
  /* Planeaciones */
  const HP = Hoja('Planeaciones', [20, 26, 62, 42, 38]);
  act.forEach((x, k) => {
    const p = PI[x.pid], pl = getPlan(g, p.id); const ss = sesQ(g, p, pl, qi);
    const d0 = ss.length ? pd(ss[0][2].d) : q.ini, d1 = ss.length ? pd(ss[ss.length - 1][2].d) : q.fin;
    if (k) HP.salto();
    tit(HP, 'PLANEACIÓN DIDÁCTICA · QUINCENA ' + (qi + 1) + ' (' + fmt(q.ini) + ' a ' + fmt(q.fin) + ')', 5);
    const par = (a, b, st) => HP.fila([[a, S.etq], [b, st || S.txt, 4]]);
    { const nd = new Set(ss.map(z => z[2].d)).size, tot = new Set((crono(g).T[p.id] || []).map(z => z.d)).size; par('Temporalidad', 'Del ' + fmtL(d0) + ' al ' + fmtL(d1) + (nd ? ' (' + nd + ' días de clase)' : '') + ' · ' + rango(x) + (tot && tot <= 7 ? ' · proyecto sencillo' : '')); }
    par('Grado, grupo y fase', grado(g.grado) + ' · ' + g.nombre + ' · Fase ' + fase(g.grado) + ' · Ciclo escolar ' + cicloTxt());
    par('Libro de texto', LIBN[p.l] + ', ' + grado(p.g) + ' · Escenario: ' + ESCN[p.l]);
    par('Proyecto', p.t, S.mom);
    par('Páginas', 'pp. ' + p.pi + ' a ' + p.pf);
    if (p.det) par('Tema o problema que aborda', p.det);
    if (p.ent) par('Entregable', p.ent);
    HP.fila([['Campo formativo', S.etq], [CAMPOS[p.c], S['c' + p.c], 2], ['Metodología: ' + METOD[p.c], S.txtC, 2]]);
    par('Ejes articuladores', p.ej.join(' · '));
    par('Contenido', p.ct != null ? CONT[p.ct].t : 'Sin relación registrada');
    par('Procesos de desarrollo de aprendizaje', pdaDe(p.ct, p.g).map(t => '• ' + t).join('\n') || '—');
    par('Nuestros saberes y otros libros', [p.nsd ? 'Nuestros saberes (según el documento de referencia): ' + p.nsd : '', relTxt(p)].filter(Boolean).join('\n') || '—');
    { const cs = condTxt(g); if (g.diag.grupo || g.diag.comunidad || cs) par('Diagnóstico', [g.diag.grupo && 'Del grupo: ' + g.diag.grupo, g.diag.comunidad && 'De la comunidad: ' + g.diag.comunidad, cs].filter(Boolean).join('\n')); }
    HP.fila([['Desarrollo de la metodología: ' + METOD[p.c].toLowerCase(), S.sub, 5]], { min: 26 });
    HP.fila([['Sesión', S.etqG], ['Fase y momento', S.etqG], ['Avance o secuencia didáctica', S.etqG], ['Sugerencias de interacción', S.etqG], ['Evaluación formativa', S.etqG]]);
    ss.forEach(([s, i, t]) => {
      const tec = s.tec ? (R.tecnicas.find(z => z[0] === s.tec) || [s.tec, ''])[0] : '';
      const sug = [tec && 'Técnica: ' + tec, ...(s.dua || []).map(d => 'Ajuste DUA: ' + duaPP(d)[1])].filter(Boolean).join('\n') || 'Trabajo en comunidad de aula según indica el libro.';
      HP.fila([['Sesión ' + (i + 1) + ' de ' + pl.ses.length + '\n' + fmtL(pd(t.d)), S.mom], [s.mom + (s.pag ? '\n' + s.pag : ''), S.txtC], [s.act || '—', S.txt], [sug, S.txt], [s.eva || '—', S.txt]]);
    });
    if (!ss.length) HP.fila([['Este proyecto no tiene sesiones en esta quincena.', S.txt, 5]]);
    HP.fila([['Materiales y recursos', S.etqG, 2], [[...new Set(ss.map(z => z[0].rec).filter(Boolean))].join('\n') || '—', S.txt, 3]]);
    HP.fila([['Evaluación formativa', S.etqG, 2], ['Rúbrica del proyecto en la hoja «Rúbricas».', S.txt, 3]]);
    HP.fila([['Observaciones', S.etqG, 2], ['', S.txt, 3]], { h: 60 });
    HP.vacia(40);
    HP.fila([['______________________________\nDocente frente a grupo', S.firma, 2], null, ['______________________________\nVo. Bo. Director(a) de la escuela', S.firma, 2]], { h: 44 });
  });
  /* Ajustes DUA */
  const HD = Hoja('Ajustes DUA', [9, 30, 44, 38, 54]);
  const cnt = {}; g.alumnos.forEach(a => (a.bar || []).forEach(b => (cnt[b] = cnt[b] || []).push(a)));
  tit(HD, 'AJUSTES DUA · QUINCENA ' + (qi + 1) + ' · ' + g.nombre, 5);
  HD.fila([['Pautas DUA 3.0 (CAST, 2024). Las barreras del grupo y los ajustes individuales valen para todos los proyectos de la quincena.', S.txt, 5]]);
  {
    HD.fila([['1. Barreras para el aprendizaje y la participación (BAP) en el grupo', S.sub, 5]]);
    HD.fila([['#', S.th], ['Barrera en el contexto', S.th], ['Alumnos', S.th], ['Principio · pauta', S.th], ['Estrategias sugeridas', S.th]]);
    const bs = Object.keys(cnt);
    if (!bs.length) HD.fila([['Sin barreras registradas. Regístralas por alumno en la app (Grupo y alumnos).', S.txt, 5]]);
    bs.forEach((b, i) => { const B = R.barreras.find(z => z[0] === b) || [b, b, []]; const es = B[2].map(duaPP); HD.fila([[String(i + 1), S.txtC], [B[1], S.txt], [cnt[b].map(a => inic(a.n)).join(', ') + ' (' + cnt[b].length + ')', S.txt], [[...new Set(es.map(e => e[0]))].join('\n'), S.txt], [es.map(e => '• ' + e[1]).join('\n'), S.txt]]); });
    HD.fila([['2. Ajustes razonables individuales (solo si el diseño para todo el grupo no basta)', S.sub, 5]]);
    HD.fila([['#', S.th], ['Iniciales', S.th], ['Barrera en el contexto', S.th], ['Ajuste razonable acordado', S.th], ['Acordado con · seguimiento y fecha de revisión', S.th]]);
    const al = g.alumnos.filter(a => (a.bar || []).length);
    if (!al.length) for (let i = 0; i < 3; i++) HD.fila([[String(i + 1), S.txtC], ['', S.txt], ['', S.txt], ['', S.txt], ['', S.txt]], { h: 34 });
    al.forEach((a, i) => HD.fila([[String(i + 1), S.txtC], [inic(a.n), S.txtC], [a.bar.map(b => (R.barreras.find(z => z[0] === b) || [, b])[1]).join('\n'), S.txt], [[...new Set(a.bar.flatMap(b => (R.barreras.find(z => z[0] === b) || [, , []])[2]))].map(e => '• ' + duaPP(e)[1]).join('\n'), S.txt], [a.nota || '', S.txt]]));
  }
  act.forEach((x, k) => {
    const p = PI[x.pid], pl = getPlan(g, p.id); const ss = sesQ(g, p, pl, qi);
    HD.vacia ? HD.vacia() : 0;
    HD.fila([[p.t + ' · ' + CAMPOS[p.c] + ' · ' + rango(x), S.sub, 5]]);
    HD.fila([['Secuencia didáctica con ajustes DUA (el ajuste se integra a la actividad)', S.txt, 5]]);
    HD.fila([['Sesión', S.th], ['Momento / fase', S.th], ['Actividad planeada', S.th], ['Principio · pauta', S.th], ['Ajuste que aparece en la planeación', S.th]]);
    ss.forEach(([s, i]) => { const ds = (s.dua || []).map(duaPP); HD.fila([[String(i + 1), S.txtC], [s.mom, S.txt], [recorta((s.cons && s.cons[0] ? s.cons[0][1] : s.act || ''), 260), S.txt], [ds.map(d => d[0]).join('\n') || '—', S.txt], [ds.map(d => '• ' + d[1]).join('\n') || 'Sin ajuste marcado en esta sesión.', S.txt]]); });
    HD.fila([['Formas de evidencia que aceptarás (acción y expresión)', S.txt, 5]]);
    const ev = [...new Set(ss.flatMap(([s]) => (s.cons || []).map(c => ALT.evidencia[c[2][0]])).filter(Boolean))];
    HD.fila([[ev.map(e => '• ' + e).join('\n') || '—', S.txt, 5]]);
  });
  /* Calendario */
  const HC = Hoja('Calendario', [16, 24, 30, 30, 30, 30, 30]);
  const C = crono(g), qs = quincenas(), Hr = horRes(g);
  tit(HC, 'CALENDARIO DE PROYECTOS · ' + g.nombre + ' · ' + grado(g.grado) + ' · Ciclo ' + cicloTxt(), 7);
  HC.fila([['Horario semanal', S.sub, 7]]);
  HC.fila([['Hora', S.th], ...DIAS.map(d => [d, S.th]), ['', null]].slice(0, 6));
  hor(g).filas.forEach(f => HC.fila([[f.i + ' a ' + f.f, S.txtC], ...f.d.map(v => /^[0-3]$/.test(v) ? [CAMPOS[+v], S['c' + v]] : [v || '—', S.txtC])]));
  HC.fila([['Bloques de proyecto por semana: ' + [0, 1, 2, 3].map(c => CAB[c] + ' ' + Hr.n[c]).join(' · ') + (Object.keys(Hr.esp).length ? '. Fuera de proyectos: ' + Object.entries(Hr.esp).map(([k2, m]) => k2 + ' ' + hm(m)).join(' · ') : '') + '. Reserva por quincena: ' + (g.reserva ?? 10) + ' %.', S.nota, 7]]);
  HC.vacia(14);
  HC.fila([['Quincena', S.th], ['Fechas', S.th], ...CAMPOS.map((c, i) => [c, S['c' + i]]), ['Días de clase', S.th]].slice(0, 7));
  qs.forEach(qq => HC.fila([['Q' + (qq.i + 1) + (qq.i === qi ? '\n(esta)' : ''), qq.i === qi ? S.etq : S.txtC], [fmt(qq.ini) + ' a ' + fmt(qq.fin), S.txtC], ...[0, 1, 2, 3].map(c => [C.Q[qq.i][c].map(z => PI[z.pid].t + ' (' + rango(z) + ')').join('\n') || '—', S.txt]), [String(qq.dias.length), S.txtC]]));
  if (C.fuera.length) HC.fila([['No alcanzan a terminarse en el ciclo: ' + C.fuera.map(id => PI[id].t).join('; ') + '.', S.nota, 7]]);
  /* Rúbricas */
  const HR = Hoja('Rúbricas', [8, 34, 17, 17, 17, 17, 17, 40]);
  const HI = Hoja('Rúbricas para imprimir', [44, 30, 30, 30, 30], false);
  act.forEach((x, k) => {
    const p = PI[x.pid], pl = ensurePlanRub(g, p); const rb = pl.rub;
    if (k) { HR.salto(); HI.salto(); }
    tit(HR, 'RÚBRICA · ' + p.t, 8);
    HR.fila([['Campo formativo: ' + CAMPOS[p.c], S.etq, 3], ['Periodo: quincena ' + (qi + 1) + ' (' + fmt(q.ini) + ' a ' + fmt(q.fin) + ')', S.txtC, 3], ['Fase ' + fase(g.grado) + ' · ' + grado(g.grado), S.txtC, 2]]);
    rb.crit.forEach((c, j) => HR.fila([['C' + (j + 1), S.mom], [c, S.txt, 7]]));
    HR.fila([['N/P', S.th], ['Nombre del alumno', S.th], ...rb.crit.map((c, j) => ['C' + (j + 1), S.th]), ['Observación', S.th]]);
    if (!g.alumnos.length) HR.fila([['Lista vacía: registra a tus alumnos en la app (Grupo y alumnos) para que aparezcan sus nombres.', S.nota, 8]]);
    const al = g.alumnos.length ? g.alumnos : Array.from({ length: 30 }, (_, i) => ({ id: '_' + i, n: '' }));
    al.forEach((a, i) => HR.fila([[String(i + 1), S.txtC], [a.n, S.txt], ...rb.crit.map((c, j) => { const v = (rb.val[a.id] || [])[j]; return [v ? NIV[v - 1] : '', S.txtC]; }), [rb.obs[a.id] || '', S.txt]], { min: 24 }));
    HR.fila([['Niveles: ' + NIV.map((n, i) => n + ' (' + nivEq(i, g) + ')').join(' · ') + '. La equivalencia se cambia en Calificaciones.', S.nota, 8]]);
    tit(HI, 'Rúbrica del proyecto «' + p.t + '» · ' + grado(g.grado) + ' · ' + g.nombre, 5);
    HI.fila([['Indicador', S.th], ...NIV.slice().reverse().map((n, i) => [n + ' (' + (3 - i) + ' puntos)', S.th])]);
    rb.crit.forEach(c => HI.fila([[c, S.txt], ...NIVD.slice().reverse().map(d => [d, S.txt])]));
  });
  return xlsx([HP, HD, HC, HR, HI]);
}
async function prepararQuincena(g, qi) {
  const act = activos(g, qi); const falta = act.filter(x => !(getPlan(g, x.pid) && getPlan(g, x.pid).ses));
  if (falta.length) { let t = null; try { t = await textos(g.grado); } catch (e) { } falta.forEach(x => { const p = PI[x.pid]; const k = planKey(g, p.id); const pl = ST[k] || { pid: p.id, gid: g.id }; pl.ses = generarPlan(p, g, t); if (!pl.rub) pl.rub = { crit: criterios(p), val: {}, obs: {} }; put(k, pl); }); }
  return falta.length;
}

function salida(name, body, land) { return UI.pdf && window.pdfDesdeWord ? guardar(name.replace(/\.docx$/, '.pdf'), pdfDesdeWord(body, land, 'Nexo Curricular · ' + AUTOR)) : guardar(name, W.doc(body, land)); }
async function guardar(name, blob) {
  if (typeof blob === 'string') blob = new Blob([blob], { type: 'application/json' });
  if (dl) {
    try { await dl.save({ filename: name, data: blob }); toast('Archivo listo: ' + name); }
    catch (e) { if (e && e.code === 'declined') return; toast('No se pudo guardar el archivo (' + ((e && e.code) || 'error') + ').'); }
    return;
  }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000); toast('Archivo listo: ' + name); }
  catch (e) { toast('Este navegador no permitió guardar el archivo.'); }
}
const fname = s => norm(s).replace(/ /g, '-').slice(0, 60);
function datosProyecto(p, g) {
  const q = quincenas()[g.asig[p.id]];
  const pd1 = pdaDe(p.ct, p.g);
  return [['Dato', 'Contenido'], ['Grupo', g.nombre + ' · ' + grado(g.grado)], ['Quincena', qLabel(q)], ['Proyecto', p.t], ['Libro y páginas', LIBN[p.l] + ' ' + grado(p.g) + ', proyecto ' + p.n + ', pp. ' + p.pi + ' a ' + p.pf],
    ['Escenario', ESCN[p.l]], ['Campo formativo', CAMPOS[p.c]], ['Metodología', METOD[p.c]], ['Ejes articuladores', p.ej.join(', ')],
    ['Contenido del Programa Sintético', p.ct != null ? CONT[p.ct].t + ' (relación ' + String(p.cf).toLowerCase() + ')' : 'Sin relación registrada'],
    ['PDA de ' + grado(p.g), pd1.length ? pd1.map(t => '• ' + t).join('\n') : 'Sin PDA registrado'], ['Sesiones', sesP(p, g) + ' de ' + durC(g, p.c) + ' minutos']];
}
function docPlanBody(p, g, pl, only) {
  let b = W.p('Planeación del proyecto «' + p.t + '»', { h: 1 }) + W.table(datosProyecto(p, g).concat(p.det ? [['Tema o problema que aborda', p.det]] : [], p.ent ? [['Entregable', p.ent]] : [], p.nsd ? [['Nuestros saberes (documento de referencia)', p.nsd]] : [], relDe(p).length ? [['Nuestros saberes y otros libros', relTxt(p)]] : []), { land: true, w: [1, 3], first: true });
  if (g.diag.grupo || g.diag.comunidad || condTxt(g)) b += W.p('Diagnóstico', { h: 2 }) + (g.diag.grupo ? W.p([{ t: 'Del grupo: ', b: 1 }, g.diag.grupo]) : '') + (g.diag.comunidad ? W.p([{ t: 'De la comunidad: ', b: 1 }, g.diag.comunidad]) : '') + condTxt(g).split('\n').filter(Boolean).map(x => W.p(x)).join('');
  b += W.p('Secuencia de sesiones', { h: 2 });
  const dn = id => duaPP(id)[1]; const T = crono(g).T[p.id] || []; const n = (pl.ses || []).length;
  const idx = (pl.ses || []).map((_, i) => i).filter(i => !only || only.includes(i));
  b += W.table([['Sesión', 'Momento y páginas', 'Actividades', 'Recursos y técnica', 'Evaluación', 'Ajustes DUA']].concat(idx.map(i => { const s = pl.ses[i]; return [(i + 1) + ' de ' + n + (T[i] ? '\n' + fmtL(pd(T[i].d)) : ''), s.mom + (s.pag ? '\n' + s.pag : ''), s.act, s.rec + (s.tec ? '\nTécnica: ' + s.tec : ''), s.eva, (s.dua || []).map(d => '• ' + dn(d)).join('\n')]; })), { land: true, w: [1, 1.6, 4, 1.8, 1.8, 1.8] });
  const cg = g.cond || [];
  const elegidas = idx.some(i => Object.keys(pl.ses[i].alt || {}).length);
  const rowsA = [];
  if (!elegidas) idx.forEach(i => (pl.ses[i].cons || []).forEach(c => alternativas(c[2], cg).forEach(([k, t], j) => rowsA.push([j ? '' : String(i + 1), j ? '' : c[1] + ' (p. ' + c[0] + ')', SITN[k], t]))));
  if (!elegidas) b += W.p('Alternativas para las actividades del libro', { h: 2 }) + (!cg.length ? W.p('Marque en la app las condiciones de su aula (Grupo y alumnos) o elija una alternativa en cada actividad para incluirlas aquí.') : rowsA.length ? W.table([['Sesión', 'Actividad del libro', 'Si en el aula…', 'Alternativa']].concat(rowsA), { land: true, w: [0.8, 3.5, 2, 3.5] }) : W.p('Vuelva a generar la propuesta para incluir las alternativas.'));
  if (pl.rub) b += docRubBody(p, pl, false);
  b += W.p('Fuente: SEP, Libros de Texto Gratuitos, ' + LIBN[p.l] + ' ' + grado(p.g) + ', pp. ' + p.pi + ' a ' + p.pf + '; Programa Sintético de la Fase ' + p.f + '.', { sz: 28 });
  return b;
}
function docRubBody(p, pl, h1) {
  return W.p((h1 ? 'Rúbrica del proyecto «' + p.t + '»' : 'Rúbrica del proyecto'), { h: h1 ? 1 : 2 }) + W.table([['Criterio'].concat(NIV.map((n, k) => n + ' (' + nivEq(k) + ')').reverse())].concat(pl.rub.crit.map(c => [c].concat(NIVD.slice().reverse()))), { land: true, w: [3, 1.5, 1.5, 1.5, 1.5] });
}

/* ---------- interfaz ---------- */
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 3500); }
const chipC = c => '<span class="chip c' + c + '">' + esc(CAMPOS[c]) + '</span>';
const opt = (v, t, sel) => '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(t) + '</option>';
const sel = (attrs, opts, v) => '<select ' + attrs + '>' + opts.map(o => opt(o[0], o[1], v)).join('') + '</select>';
const GRADOS = [1, 2, 3, 4, 5, 6].map(g => [g, grado(g)]);
const JORS = JOR.map((j, i) => [i, j.n + ' (' + j.r + ')']);
function renderTabs() {
  { const lk = v => '<a href="#' + v[0] + '" class="' + (v[0] === cur ? 'on' : '') + '"' + (v[0] === cur ? ' aria-current="page"' : '') + '>' + esc(v[1]) + '</a>'; const mas = VIEWS.filter(v => !PRIN.includes(v[0])); const enMas = mas.find(v => v[0] === cur);
    $('#tabs').innerHTML = PRIN.map(id => lk(VIEWS.find(v => v[0] === id))).join('') + '<details class="mas"><summary class="' + (enMas ? 'on' : '') + '">' + (enMas ? 'Más: ' + esc(enMas[1]) : 'Más') + '</summary><div class="menu">' + mas.map(lk).join('') + '</div></details>'; }
  const c = core(); $('#gsel').innerHTML = c.grupos.map(g => opt(g.id, g.nombre.includes(grado(g.grado)) ? g.nombre : g.nombre + ' (' + grado(g.grado) + ')', c.activo)).join('');
  document.documentElement.style.setProperty('--hh', $('header.top').offsetHeight + 'px');
  const on = $('#tabs a.on'), tb = $('#tabs'); if (on) tb.scrollLeft = Math.max(0, on.offsetLeft - tb.clientWidth / 2 + on.offsetWidth / 2);
}
function preguntar(tit, txt, bots) {
  return new Promise(ok => { const d = $('#dlg'); $('#dlgc').innerHTML = '<h2>' + esc(tit) + '</h2><p>' + esc(txt) + '</p><div class="row">' + bots.map((b, i) => '<button class="' + (i ? 'sec' : '') + '" data-q="' + i + '">' + esc(b) + '</button>').join('') + '</div>';
    const fin = i => { d.removeEventListener('close', cer); try { d.close(); } catch (e) { d.removeAttribute('open'); } ok(i); };
    const cer = () => { if (d.open) return; d.removeEventListener('close', cer); ok(-1); }; d.addEventListener('close', cer);
    $('#dlgc').querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); fin(+b.dataset.q); }));
    try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } });
}
let RT = null;
function render() {
  if (!CAT) return;
  if (render.defer) { clearTimeout(RT); RT = setTimeout(() => { render.defer = 0; render(); }, 0); return; }
  const a = document.activeElement; let key = null, rng = null;
  if (a && a.closest && a.closest('#main') && a !== document.body) { const at = [...a.attributes].find(x => (/^data-/.test(x.name) && x.name !== 'data-l') || x.name === 'id'); if (at) key = [at.name, at.value]; try { if (a.selectionStart != null) rng = [a.selectionStart, a.selectionEnd]; } catch (e) { } }
  const y = window.scrollY;
  crono(G()); renderTabs(); const m = $('#main'); m.innerHTML = (V[cur] || V.inicio)() + pie(); fillNames();
  if (key) { const n = m.querySelector('[' + key[0] + '="' + (window.CSS && CSS.escape ? CSS.escape(key[1]) : key[1]) + '"]'); if (n) { try { n.focus({ preventScroll: true }); if (rng) n.setSelectionRange(rng[0], rng[1]); } catch (e) { } window.scrollTo(0, y); } }
}
function softRender() { const a = document.activeElement; if (a && a.closest && a.closest('main,dialog') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; if (['colectivo', 'programa'].includes(cur)) render(); }
function route() { const v = (location.hash || '#inicio').slice(1); cur = VIEWS.some(x => x[0] === v) ? v : 'inicio'; render(); window.scrollTo(0, 0); }

const V = {};
const planRev = (g, pid, qi) => { const pl = getPlan(g, pid); if (!pl || !pl.ses) return 0; const ss = sesQ(g, PI[pid], pl, qi); return ss.length && ss.every(([x]) => x.rev) ? 2 : 1; };
V.inicio = () => {
  const g = G(), qs = quincenas(), qh = qHoy(), q = qs[qh], u = usoQ(g);
  const ps = P.filter(p => p.g === g.grado); const C = crono(g); const enQ = q ? activos(g, qh) : [];
  const fin = ps.length - C.fuera.filter(id => PI[id].g === g.grado).length - Object.keys(g.excl || {}).length;
  let h = '<h1>Tu quincena</h1>' + (q ? '<section class="card hero"><h2>' + esc(qLabel(q)) + '</h2><p>' + esc(g.nombre) + ' · ' + grado(g.grado) + ' · jornada ' + esc(JOR[g.jor].n.toLowerCase()) + ' · ' + enQ.length + ' proyectos en esta quincena</p>' +
    '<button class="grande" data-a="xlsQ" data-q="' + qh + '">Descargar mi planeación de esta quincena (Excel)</button><div class="row"><button class="sec" data-a="docQ" data-q="' + qh + '">En Word</button><button class="sec" data-pdf="1" data-a="docQ" data-q="' + qh + '">En PDF</button></div>' +
    '<p class="small muted">La app arma las sesiones con las actividades de los libros. Revisarlas es opcional.</p></section>' : '<p class="note warn">Revisa las fechas del ciclo en Calendario.</p>');
  if (q && enQ.length) h += '<section class="card"><h2>Proyectos de esta quincena</h2>' + meter(u[qh] || 0, capQ(q, g)) + '<table class="stack"><thead><tr><th>Proyecto</th><th>Campo</th><th>Sesiones</th><th>Estado</th><th></th></tr></thead><tbody>' + enQ.map(x => { const p = PI[x.pid]; const st = planRev(g, p.id, qh); return '<tr><td><a href="#" data-a="ficha" data-id="' + p.id + '">' + esc(p.t) + '</a></td><td>' + chipC(p.c) + '</td><td>' + rango(x) + '</td><td>' + ['Se arma al descargar', 'Lista para descargar', '<b>Revisada por ti</b>'][st] + '</td><td><button class="sm sec" data-a="irPlan" data-id="' + p.id + '" data-q="' + qh + '">Revisar</button></td></tr>'; }).join('') + '</tbody></table></section>';
  else if (q) h += '<p>Aún no hay proyectos en esta quincena. Revisa tu horario y el orden de los proyectos en <a href="#calendario">Calendario</a>.</p>';
  h += '<details class="card"><summary><b>Cifras del ciclo</b></summary><table class="compacto"><tbody><tr><td>Proyectos de ' + grado(g.grado) + ' en los tres libros</td><td class="n">' + ps.length + '</td></tr><tr><td>Proyectos que se terminan en el ciclo con tu horario</td><td class="n">' + fin + '</td></tr><tr><td>Sesiones disponibles en ' + qs.length + ' quincenas (' + (g.reserva ?? 10) + ' % de reserva)</td><td class="n">' + qs.reduce((a, q) => a + capQ(q, g), 0) + '</td></tr></tbody></table><p class="small">Grado, jornada y nombre del grupo se cambian en <a href="#grupo">Grupo y alumnos</a>. ¿Primera vez? Lee la <a href="#ayuda">Ayuda</a>.</p></details>';
  return h;
};
const meter = (u, c) => '<div class="row" style="align-items:center"><div class="meter" style="flex:1 1 200px" role="img" aria-label="' + u + ' de ' + c + ' sesiones"><i class="' + (u > c ? 'over' : '') + '" style="width:' + Math.min(100, c ? u / c * 100 : 0) + '%"></i></div><span class="small"><b>' + u + '</b> de ' + c + ' sesiones' + (u > c ? ' · se pasa por ' + (u - c) : ' · libres ' + (c - u)) + '</span></div>';

V.proyectos = () => {
  const g = G(); const f = UI.f; if (!f.g) f.g = g.grado;
  const qn = norm(f.q);
  const L = P.filter(p => (!+f.g || p.g === +f.g) && (!f.l || p.l === f.l) && (f.c === '' || p.c === +f.c) && (!f.e || p.ej.includes(f.e)) && (!f.conf || p.cf === f.conf) && (!qn || norm(p.t + ' ' + (p.ct != null ? CONT[p.ct].t : '') + ' ' + (f.txt && TX[p.g] && TX[p.g][p.id] ? TX[p.g][p.id].map(s => s[1].map(x => x[1]).join(' ')).join(' ') : '')).includes(qn)));
  return '<h1>Buscador de los ' + P.length + ' proyectos</h1><div class="row panel">' +
    '<label>Grado' + sel('data-in="f.g"', [[0, 'Todos']].concat(GRADOS), f.g) + '</label>' +
    '<label>Libro' + sel('data-in="f.l"', [['', 'Todos'], ['A', 'Proyectos de Aula'], ['E', 'Proyectos Escolares'], ['C', 'Proyectos Comunitarios']], f.l) + '</label>' +
    '<label>Campo formativo' + sel('data-in="f.c"', [['', 'Todos']].concat(CAMPOS.map((c, i) => [i, c])), f.c) + '</label>' +
    '<label>Eje articulador' + sel('data-in="f.e"', [['', 'Todos']].concat(EJES.map(e => [e, e])), f.e) + '</label>' +
    '<label>Confianza de la relación' + sel('data-in="f.conf"', [['', 'Todas'], ['Alta', 'Alta'], ['Media', 'Media'], ['Baja', 'Baja']], f.conf) + '</label>' +
    '<label style="flex:1 1 220px">Palabra<input type="search" data-in="f.q" value="' + esc(f.q) + '" placeholder="título o contenido"></label>' +
    '<label class="checks" style="flex-direction:row"><input type="checkbox" data-in="f.txt"' + (f.txt ? ' checked' : '') + '> Buscar también en el texto del libro</label></div>' +
    '<p><b>' + L.length + '</b> proyectos. Sesiones calculadas con el horario de ' + esc(g.nombre) + '.</p><div class="scroll"><table class="stack"><thead><tr><th>Grado</th><th>Proyecto</th><th>Campo</th><th>Libro</th><th class="n">Páginas</th><th class="n">Sesiones</th><th>Ejes</th><th>Relación</th></tr></thead><tbody>' +
    L.slice(0, 300).map(p => '<tr class="click bc' + p.c + '" data-a="ficha" data-id="' + p.id + '"><td>' + grado(p.g) + '</td><td><a href="#" data-a="ficha" data-id="' + p.id + '">' + esc(p.t) + '</a></td><td>' + esc(CAMPOS[p.c]) + '</td><td>' + esc(LIBN[p.l].replace('Proyectos ', '')) + ' ' + p.n + '</td><td class="n">' + p.pi + '–' + p.pf + '</td><td class="n">' + sesP(p, g) + '</td><td>' + p.ej.map(e => esc(EJC[EJES.indexOf(e)] || e)).join(', ') + '</td><td class="conf-' + esc(p.cf) + '">' + esc(p.cf || '') + '</td></tr>').join('') +
    '</tbody></table></div>' + (L.length > 300 ? '<p class="muted">Se muestran 300; usa los filtros para acotar.</p>' : '');
};

function ficha(pid) {
  const p = PI[pid], g = G(); if (!p) return;
  const qs = quincenas(); const val = sh('validaciones')[pid] || {};
  const rs = reparto(p, sesP(p, g));
  const pd1 = pdaDe(p.ct, p.g), pd2 = pdaDe(p.ct2, p.g);
  const opts = CONT.map((c, i) => [i, c]).filter(([, c]) => c.f === p.f && c.c === p.c).map(([i, c]) => [i, c.t]);
  $('#dlgc').innerHTML = '<button class="sec close" data-a="cerrar">Cerrar</button><p class="small muted">' + grado(p.g) + ' · ' + esc(libroNum(p)) + ' · pp. ' + p.pi + ' a ' + p.pf + '</p><h2>' + esc(p.t) + '</h2>' +
    '<p>' + chipC(p.c) + ' <span class="chip">' + esc(ESCN[p.l]) + '</span> <span class="chip">Fase ' + p.f + '</span></p><p><b>Metodología:</b> ' + esc(METOD[p.c]) + '<br><b>Ejes articuladores:</b> ' + esc(p.ej.join(', ')) + (p.ejI ? '<br><span class="small"><b>Ojo:</b> el libro impreso marca «' + esc(p.ejI.join(', ')) + '» (' + esc(p.ejN) + '). Usa el que mejor responda a tu programa analítico.</span>' : '') + (p.au ? '<br><span class="small muted">Autoría según el libro: ' + esc(p.au) + '</span>' : '') + '</p>' +
    (() => { const t = crono(g).T[p.id] || []; return '<p><b>Con el horario de ' + esc(g.nombre) + ':</b> ' + sesP(p, g) + ' sesiones de ' + durC(g, p.c) + ' minutos. ' + ((g.excl || {})[p.id] ? 'Omitido.' : t.length ? 'Del ' + fmtL(pd(t[0].d)) + ' al ' + fmtL(pd(t[t.length - 1].d)) + (t.length < sesP(p, g) ? ' (solo caben ' + t.length + ' sesiones).' : '.') : 'No cabe en el ciclo con el orden actual.') + '</p>'; })() + relHTML(p) +
    '<div class="row panel" style="margin-top:12px"><label class="checks" style="flex-direction:row"><input type="checkbox" id="fx"' + ((g.excl || {})[p.id] ? '' : ' checked') + '> Trabajar este proyecto</label><label>Sesiones para este grupo<input id="fs" type="number" min="4" max="10" value="' + sesP(p, g) + '" style="width:8em"></label><button data-a="ubicar" data-id="' + p.id + '">Guardar</button><button class="sec" data-a="irPlan" data-id="' + p.id + '">Planear sesiones</button><button class="sec" data-a="familias" data-id="' + p.id + '">Hoja para familias (Word)</button><button data-pdf="1" class="sec" data-a="familias" data-id="' + p.id + '">PDF</button></div>' +
    (p.det || p.ent ? '<p>' + (p.det ? '<b>Tema o problema que aborda:</b> ' + esc(p.det) + '<br>' : '') + (p.ent ? '<b>Entregable:</b> ' + esc(p.ent) : '') + (p.nsd ? '<br><b>Nuestros saberes:</b> ' + esc(p.nsd) : '') + ' <span class="small muted">(según «Posibilidades de uso de los LTG»)</span></p>' : '') +
    '<h3>Relación con el Programa Sintético</h3>' + (p.ct != null ? '<p><b>Contenido más relacionado:</b> ' + esc(CONT[p.ct].t) + ' <span class="chip conf-' + esc(p.cf) + '">Confianza ' + esc(String(p.cf).toLowerCase()) + '</span>' + (p.val === 'doc' ? ' <span class="chip conf-Alta">Confirmada por el documento de referencia</span>' : '') + '</p>' : '') + (p.vd && p.val !== 'doc' ? '<p class="small"><b>El documento «Posibilidades de uso de los LTG» (Fase ' + p.f + ') lo vincula con:</b> ' + p.vd.map(i => esc(CONT[i].t)).join('; ') + '. Revísalo y, si coincide, registra el contenido correcto en la validación.</p>' : '') +
    (pd1.length ? '<p><b>PDA de ' + grado(p.g) + ':</b></p><ul>' + pd1.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '') +
    (p.ct2 != null ? '<details><summary>Segunda opción posible: ' + esc(CONT[p.ct2].t) + '</summary><ul>' + pd2.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></details>' : '') +
    '<div class="panel"><b>Validación del colectivo</b> <span class="small muted">' + (val.estado ? esc(val.estado) + (val.por ? ' · por <span data-uid="' + esc(val.por) + '"></span>' : '') + (val.t ? ' · ' + new Date(val.t).toLocaleDateString('es-MX') : '') : 'Sin revisar') + '</span><div class="row"><label>Estado' + sel('id="ve"', VAL.map(v => [v, v]), val.estado || 'Sin revisar') + '</label><label style="flex:1 1 260px">Contenido correcto' + sel('id="vc"', [['', 'El mismo']].concat(opts), val.ct ?? '') + '</label></div><label class="small">Nota<textarea id="vn" style="min-height:60px">' + esc(val.nota || '') + '</textarea></label><button class="sec" data-a="validar" data-id="' + p.id + '">Guardar validación</button></div>' +
    '<h3>Momentos y sesiones propuestas (' + sesP(p, g) + ')</h3><table class="stack"><thead><tr><th class="n">Sesión</th><th>Momento</th><th class="n">Página</th></tr></thead><tbody>' + rs.map((r, i) => '<tr><td class="n">' + (i + 1) + '</td><td>' + esc(r.ms.map(m => m.n).join(' · ') + (r.de > 1 ? ' (' + (r.parte + 1) + ' de ' + r.de + ')' : '')) + '</td><td class="n">' + r.ms[0].p + '</td></tr>').join('') + '</tbody></table>' +
    '<h3>Texto del libro</h3><div id="ftx" class="book"><button class="sec" data-a="verTexto" data-id="' + p.id + '">Mostrar el texto por momentos</button></div>';
  const d = $('#dlg'); if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } }
  fillNames();
}

const MOMS = [
  ['Identificamos', 'Recuperamos', 'Planificamos', 'Nos acercamos', 'Integramos y difundimos', 'Consideramos y avanzamos'],
  ['Saberes de nuestra comunidad', 'Indagamos', 'Comprendemos', 'Socializamos y aplicamos', 'Reflexionamos el camino andado', 'Acuerdos'],
  ['Presentamos', 'Recolectamos', 'Formulamos el problema', 'Organizamos la experiencia', 'Vivimos la experiencia', 'Valoramos la experiencia'],
  ['Punto de partida', 'Lo que sé y lo que quiero saber', 'Organicemos las actividades', 'Creatividad en marcha', 'Compartimos', 'Valoramos y celebramos']];
function secAuto(c, gr) {
  const pda = pdaDe(c.i, gr); const t = c.t.replace(/\.$/, ''); const m = MOMS[c.c]; const lb = ((c.lb || {})[gr] || []).map(r => LIBK[r[0]] + ' «' + r[1] + '», p. ' + r[2]);
  const p1 = pda[0] || 'el propósito del contenido', p2 = pda[1] || p1, p3 = pda[2] || p2;
  return [m[0] + ': plantear al grupo una situación cercana relacionada con «' + t + '» y recoger lo que ya saben (lluvia de ideas, dibujo o pregunta detonadora).',
    m[1] + ': ' + (lb.length ? 'consultar ' + lb.join(' y ') + ' y ' : '') + 'registrar en el cuaderno lo que descubren.',
    m[2] + ': acordar en asamblea qué van a hacer y qué producto mostrarán, a partir de este PDA: ' + p1,
    m[3] + ': actividad práctica en equipos con materiales del aula, enfocada en: ' + p2,
    m[4] + ': presentar el producto al grupo o a otra comunidad del aula y recibir comentarios; evidencia ligada a: ' + p3,
    m[5] + ': reflexionar qué aprendieron, qué cambiarían y escribir los acuerdos asamblearios.'];
}
V.programa = () => {
  const g = G(), f = UI.prog; if (!f.f) f.f = fase(g.grado);
  const qn = norm(f.q);
  const L = CONT.map((c, i) => Object.assign({ i }, c)).filter(c => c.f === +f.f && (f.c === '' || c.c === +f.c) && (!f.cob || c.cob === f.cob) && (!qn || norm(c.t).includes(qn)));
  const gs = [(f.f - 3) * 2 + 1, (f.f - 3) * 2 + 2];
  const cobs = [...new Set(CONT.map(c => c.cob))];
  const prop = t => R.propuestas.find(x => norm(t).startsWith(norm(x.m).split(' ').slice(0, 3).join(' ')));
  return '<h1>Contenidos y PDA del Programa Sintético</h1><p>Cada contenido muestra los proyectos de los libros que lo trabajan y sus Procesos de Desarrollo de Aprendizaje por grado. Las relaciones débiles y los contenidos sin proyecto tienen propuestas para el codiseño.</p><div class="row panel">' +
    '<label>Fase' + sel('data-in="prog.f"', [[3, 'Fase 3 (1.º y 2.º)'], [4, 'Fase 4 (3.º y 4.º)'], [5, 'Fase 5 (5.º y 6.º)']], f.f) + '</label>' +
    '<label>Campo formativo' + sel('data-in="prog.c"', [['', 'Todos']].concat(CAMPOS.map((c, i) => [i, c])), f.c) + '</label>' +
    '<label>Cobertura' + sel('data-in="prog.cob"', [['', 'Todas']].concat(cobs.map(c => [c, c])), f.cob) + '</label>' +
    '<label style="flex:1 1 220px">Palabra<input type="search" data-in="prog.q" value="' + esc(f.q) + '"></label></div><p><b>' + L.length + '</b> contenidos.</p>' +
    L.map(c => {
      const pr = prop(c.t);
      return '<section class="card bc' + c.c + '"><p class="small">' + chipC(c.c) + ' <span class="chip ' + (/Sin|débil/.test(c.cob) ? 'conf-Baja' : '') + '">' + esc(c.cob) + '</span></p><h3>' + esc(c.t) + '</h3>' + (c.nota ? '<p class="small muted">' + esc(c.nota) + '</p>' : '') +
        (c.pr.length ? '<p><b>Proyectos:</b> ' + c.pr.map(id => '<a href="#" data-a="ficha" data-id="' + id + '">' + esc(PI[id].t) + '</a> <span class="small muted">(' + grado(PI[id].g) + ', ' + esc(LIBN[PI[id].l].replace('Proyectos ', '')) + ')</span>').join('; ') + '</p>' : '<p><b>Sin proyecto en los libros.</b></p>') +
        ((c.prd || []).length ? '<p class="small"><b>Según el documento de referencia también lo trabajan:</b> ' + c.prd.map(id => '<a href="#" data-a="ficha" data-id="' + id + '">' + esc(PI[id].t) + '</a> (' + grado(PI[id].g) + ')').join('; ') + '</p>' : '') +
        (c.lb && Object.keys(c.lb).length ? '<p class="small"><b>Páginas de apoyo:</b> ' + Object.entries(c.lb).map(([gr, L3]) => grado(+gr) + ': ' + L3.map(r => esc(LIBK[r[0]]) + ' «' + esc(r[1]) + '», p. ' + r[2]).join('; ')).join(' · ') + '</p>' : '') +
        gs.map(gr => { const L2 = pdaDe(c.i, gr); return L2.length ? '<details><summary>PDA de ' + grado(gr) + ' (' + L2.length + ')</summary><ul>' + L2.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></details>' : ''; }).join('') +
        (pr ? '<details open><summary>Secuencia propuesta (' + esc(pr.g) + ', ' + esc(METOD[pr.c].toLowerCase()) + ')</summary><ol>' + pr.s.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol></details>' : !c.pr.length || /débil|Parcial|Sin/.test(c.cob) ? gs.map(gr => '<details><summary>Secuencia sugerida para ' + grado(gr) + ' (' + esc(METOD[c.c].toLowerCase()) + ', armada con reglas fijas)</summary><ol>' + secAuto(c, gr).map(s => '<li>' + esc(s) + '</li>').join('') + '</ol></details>').join('') : '') + '</section>';
    }).join('');
};

V.calendario = () => {
  const g = G(), c = core(), cal = c.cal, qs = quincenas(), C = crono(g), H = horRes(g), qh = qHoy();
  const dias = qs.reduce((a, q) => a + q.dias.length, 0);
  const totB = H.n.reduce((a, b) => a + b, 0);
  const vals = [...new Set(hor(g).filas.flatMap(f => f.d))].filter(v => v && !/^[0-3]$/.test(v) && !ESP.includes(v));
  const opts = [['', '—'], ['0', 'Lenguajes'], ['1', 'Saberes'], ['2', 'Ética'], ['3', 'Humano']].concat(ESP.concat(vals).map(e => [e, e]));
  let h = '<h1>Horario y calendario de ' + esc(g.nombre) + '</h1>' +
    '<table class="compacto"><tbody><tr><td>Días de clase en ' + qs.length + ' quincenas</td><td class="n"><b>' + dias + '</b></td></tr><tr><td>Bloques de proyecto por semana</td><td class="n"><b>' + totB + '</b> (' + hm(H.min.reduce((a, b) => a + b, 0)) + ')</td></tr>' +
    [0, 1, 2, 3].map(i => '<tr><td>Bloques de ' + esc(CAMPOS[i]) + '</td><td class="n"><b>' + H.n[i] + '</b> (' + hm(H.min[i]) + ')</td></tr>').join('') +
    '<tr><td>Proyectos que no alcanzan a terminarse en el ciclo</td><td class="n"><b>' + C.fuera.length + '</b></td></tr></tbody></table>' +
    '<section class="card"><h2>Horario semanal</h2><p class="small muted">Cada bloque de un campo formativo avanza una sesión del proyecto en curso de ese campo. Cuando un proyecto termina, el siguiente del mismo campo empieza en el bloque que sigue. Marca también Inglés, Educación Física, recreo y otras actividades fijas, para ver las horas reales que quedan para proyectos.</p>' +
    '<div class="scroll"><table class="horario"><thead><tr><th>Hora</th>' + DIAS.map(d => '<th>' + d + '</th>').join('') + '<th></th></tr></thead><tbody>' +
    hor(g).filas.map((f, ri) => '<tr><td class="hr"><input type="time" data-hr="' + ri + '.i" value="' + esc(f.i) + '" aria-label="Inicio"> <input type="time" data-hr="' + ri + '.f" value="' + esc(f.f) + '" aria-label="Fin"></td>' +
      f.d.map((v, di) => '<td class="' + (/^[0-3]$/.test(v) ? 'hc' + v : 'hesp') + '">' + sel('data-hc="' + ri + '.' + di + '" aria-label="' + DIAS[di] + ' ' + esc(f.i) + '"', opts, v) + '</td>').join('') +
      '<td><button class="del sm" data-a="horQuitar" data-i="' + ri + '" aria-label="Quitar fila">Quitar</button></td></tr>').join('') + '</tbody></table></div>' +
    '<p class="small muted">Biblioteca es opcional: solo agrégala si tu escuela la tiene. Puedes darla como 1 hora de clase o como 1 hora de clase más 20 minutos de lectura.</p>' +
    '<div class="row"><button class="sec" data-a="horAgregar">Agregar una fila</button><button class="sec" data-a="horBiblio">Agregar Biblioteca (opcional)</button>' + JOR.map((j, i) => '<button class="sec" data-a="horTipo" data-j="' + i + '">Horario tipo: ' + esc(j.n.toLowerCase()) + '</button>').join('') +
    '<label>Otra actividad<input id="horOtra" placeholder="p. ej. Danza" style="width:10em"></label><button class="sec" data-a="horOtra">Agregar a la lista</button></div>' +
    (Object.keys(H.esp).length ? '<p class="small">Fuera de proyectos: ' + Object.entries(H.esp).map(([k, m]) => esc(k) + ' ' + hm(m)).join(' · ') + ' por semana.</p>' : '') +
    '<div class="row"><label>Reserva por quincena (%)<input type="number" min="0" max="40" data-in="g.reserva" value="' + (g.reserva ?? 10) + '" style="width:6em"></label><span class="small muted" style="align-self:center">Los últimos bloques de cada quincena quedan libres para evaluación, reforzamiento y contingencias.</span></div></section>';
  h += '<h2>Quincenas</h2><div class="qgrid">' + qs.map(q => '<div class="q' + (q.i === qh ? ' now' : '') + '"><div><h3>Quincena ' + (q.i + 1) + '</h3><span class="small">' + fmt(q.ini) + ' a ' + fmt(q.fin) + '<br>' + q.dias.length + ' días</span><br><button class="sm sec" data-a="irQ" data-q="' + q.i + '">Planear</button></div><div>' +
    [0, 1, 2, 3].map(ci => { const L = C.Q[q.i][ci]; return '<div class="qc bc' + ci + '"><b class="small">' + CAB[ci] + '</b> <span class="small muted">' + C.cap[q.i][ci] + ' bloques' + (C.resv[q.i][ci] ? ', ' + C.resv[q.i][ci] + ' de reserva' : '') + (C.libre[q.i][ci] ? ', ' + C.libre[q.i][ci] + ' libres' : '') + '</span><br>' +
      (L.length ? L.map(x => '<a href="#" data-a="ficha" data-id="' + x.pid + '">' + esc(PI[x.pid].t) + '</a> <span class="small">(' + rango(x) + ')</span>').join('<br>') : '<span class="small muted">Sin proyecto</span>') + '</div>'; }).join('') + '</div></div>').join('') + '</div>';
  h += '<h2 style="margin-top:20px">Orden de los proyectos por campo formativo</h2><p class="small muted">Cambia el orden, ajusta las sesiones de cada proyecto u omite los que no trabajarás. Las fechas se recalculan solas.</p>' +
    [0, 1, 2, 3].map(ci => { const ord = ordenC(g, ci); return '<details class="card bc' + ci + '"' + (ci === (UI.ordC ?? 0) ? ' open' : '') + '><summary><b>' + esc(CAMPOS[ci]) + '</b> · ' + ord.filter(id => !(g.excl || {})[id]).length + ' proyectos · ' + H.n[ci] + ' bloques por semana</summary><div class="scroll"><table class="compacto"><thead><tr><th class="n">#</th><th>Proyecto</th><th class="n">Ses.</th><th>Fechas</th><th>Orden</th><th>Trabajar</th></tr></thead><tbody>' +
      ord.map((id, i) => { const p = PI[id], t = C.T[id] || [], ex = (g.excl || {})[id], n = sesP(p, g); return '<tr' + (ex ? ' class="muted"' : '') + '><td class="n">' + (i + 1) + '</td><td><a href="#" data-a="ficha" data-id="' + id + '">' + esc(p.t) + '</a><br><span class="small muted">' + esc(LIBN[p.l]) + ', pp. ' + p.pi + ' a ' + p.pf + '</span></td><td class="n"><input type="number" min="4" max="10" data-ns="' + id + '" value="' + n + '" style="width:4.2em" aria-label="Sesiones"></td><td>' +
        (ex ? 'Omitido' : t.length ? fmt(pd(t[0].d)) + ' a ' + fmt(pd(t[t.length - 1].d)) + (t.length < n ? ' <b class="conf-Baja">' + t.length + ' de ' + n + ' sesiones caben</b>' : '') : '<b class="conf-Baja">No cabe en el ciclo</b>') + '</td><td><button class="sm sec" data-a="ordMover" data-id="' + id + '" data-d="-1" aria-label="Subir"' + (i ? '' : ' disabled') + '>↑</button> <button class="sm sec" data-a="ordMover" data-id="' + id + '" data-d="1" aria-label="Bajar"' + (i < ord.length - 1 ? '' : ' disabled') + '>↓</button></td><td><input type="checkbox" data-ex="' + id + '"' + (ex ? '' : ' checked') + ' aria-label="Trabajar este proyecto"></td></tr>'; }).join('') + '</tbody></table></div></details>'; }).join('');
  h += guiaPrioridad(g, C);
  h += '<section class="card"><h2>Periodo de planeación</h2><label>Cómo se dividen las planeaciones' + sel('data-in="cal.periodo"', [['', 'Bloques de 10 días de clase (cada proyecto con sus propias fechas)'], ['cal', 'Fechas del calendario: del 1 al 15 y del 16 a fin de mes']], cal.periodo || '') + '</label><p class="small muted">Con bloques de 10 días, los proyectos largos se planean en bloques de 10 días y los sencillos solo en los días que ocupan (casi siempre de 5 a 7); cada planeación lleva las fechas del proyecto. Usa las fechas del calendario solo si tu Dirección las pide. Al cambiarlo se renumeran las quincenas; tus planeaciones y el orden de los proyectos se conservan.</p></section>';
  h += '<details style="margin-top:20px"><summary>Fechas del ciclo escolar</summary><div class="row"><label>Inicio de clases<input type="date" data-in="cal.inicio" value="' + esc(cal.inicio) + '"></label><label>Fin de clases<input type="date" data-in="cal.fin" value="' + esc(cal.fin) + '"></label></div>' +
    '<div class="row"><label>Fin del primer trimestre<input type="date" data-in="cal.trim0" value="' + esc(trimCortes()[0]) + '"></label><label>Fin del segundo trimestre<input type="date" data-in="cal.trim1" value="' + esc(trimCortes()[1]) + '"></label></div>' + '<label class="small">Días sin clase (uno por línea; un periodo como 2026-12-21:2027-01-06)<textarea data-in="cal.noLab" style="min-height:160px">' + esc((cal.noLab || []).join('\n')) + '</textarea></label><button class="sec" data-a="calSEP">Usar el calendario SEP 2026-2027</button>' +
    '<p class="small muted">El calendario SEP 2026-2027 (publicado en el DOF el 15 de julio de 2026) trae 185 días de clase: del 31 de agosto de 2026 al 9 de julio de 2027. Ya descuenta las 8 sesiones ordinarias de CTE, los 9 días de suspensión oficial, las vacaciones de invierno (21 de diciembre a 6 de enero) y de primavera (22 de marzo a 2 de abril) y los 3 días de registro de calificaciones. Si tu entidad hace ajustes, edítalos aquí. La SEP no fija horas por campo formativo; el horario de arriba las define.</p></details>';
  return h;
};

function guiaPrioridad(g, C) {
  const ps = P.filter(p => p.g === g.grado); const ex = g.excl || {}; const act = ps.filter(p => !ex[p.id]);
  const falta = act.filter(p => C.fuera.includes(p.id) || (C.T[p.id] || []).length < sesP(p, g));
  const comp = p => act.filter(x => x.id !== p.id && x.ct != null && x.ct === p.ct);
  const val = sh('validaciones');
  const nivel = p => { const otros = comp(p); const ct = (val[p.id] && val[p.id].ct !== '' && val[p.id].ct != null) ? +val[p.id].ct : p.ct; if (ct == null) return [2, 'Revisar: sin contenido relacionado']; if (!act.some(x => x.id !== p.id && x.ct === ct)) return [0, 'Conservar: es el único proyecto de ' + grado(g.grado) + ' que trabaja «' + (CONT[ct].t.length > 90 ? CONT[ct].t.slice(0, 88).replace(/\s+\S*$/, '') + '…' : CONT[ct].t) + '»']; return [1, 'Puede acortarse u omitirse: su contenido también lo trabaja ' + otros.map(x => '«' + x.t + '»').join(', ')]; };
  const omitibles = act.filter(p => !falta.includes(p) && nivel(p)[0] === 1);
  let h = '<details class="card" style="margin-top:20px"' + (falta.length || g.ajLog ? ' open' : '') + '><summary><b>Guía para decidir qué priorizar</b> · ' + (falta.length ? falta.length + ' proyectos no caben completos' : 'todos los proyectos caben') + '</summary>' +
    '<p class="small">Reglas: 1) conserva los proyectos que son el único camino a un contenido del Programa Sintético; 2) acorta (menos sesiones) u omite los que repiten un contenido que otro proyecto ya trabaja; 3) si dos proyectos repiten contenido, conserva el que tenga relación de confianza alta o validada por tu colectivo; 4) reparte lo que omitas entre campos, para no dejar uno sin avance; 5) anota en tu programa analítico cómo cubrirás los PDA del proyecto omitido.</p>';
  if (falta.length) h += '<h3>Lo que no cabe completo</h3><div class="scroll"><table class="compacto"><thead><tr><th>Proyecto</th><th>Campo</th><th>Sugerencia</th></tr></thead><tbody>' + falta.map(p => { const n = nivel(p); return '<tr><td><a href="#" data-a="ficha" data-id="' + p.id + '">' + esc(p.t) + '</a></td><td>' + esc(CAB[p.c]) + '</td><td>' + esc(n[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  if (falta.length && omitibles.length) h += '<h3>Proyectos que podrías acortar u omitir para hacer espacio</h3><div class="scroll"><table class="compacto"><thead><tr><th>Proyecto</th><th>Campo</th><th class="n">Ses.</th><th>Por qué</th><th></th></tr></thead><tbody>' + omitibles.map(p => '<tr><td><a href="#" data-a="ficha" data-id="' + p.id + '">' + esc(p.t) + '</a></td><td>' + esc(CAB[p.c]) + '</td><td class="n">' + sesP(p, g) + '</td><td>' + esc(nivel(p)[1].replace(/^Puede acortarse u omitirse: /, '')) + '</td><td><button class="sm sec" data-a="omitirP" data-id="' + p.id + '">Omitir</button></td></tr>').join('') + '</tbody></table></div>';
  h += '<div class="panel" style="margin-top:12px"><p class="small">La app puede aplicar estas reglas por ti: acorta primero y omite después solo proyectos cuyo contenido ya trabaja otro proyecto, y nunca toca los que ya empezaron. Nada cambia hasta que pulses el botón, y puedes deshacerlo.</p><div class="row"><button data-a="ajustarAuto"' + (falta.length ? '' : ' disabled') + '>Ajustar automáticamente</button>' + (g.ajPrev ? '<button class="sec" data-a="ajustarDeshacer">Deshacer el ajuste</button>' : '') + '</div>' +
    (g.ajLog && g.ajLog.length ? '<h3>Último ajuste automático (revísalo)</h3><ul>' + g.ajLog.map(x => '<li><a href="#" data-a="ficha" data-id="' + x[0] + '">' + esc(PI[x[0]] ? PI[x[0]].t : x[0]) + '</a>: ' + esc(x[1]) + '</li>').join('') + '</ul>' : g.ajLog ? '<p class="small">El último ajuste no encontró cambios posibles con estas reglas.</p>' : '') + '</div>';
  return h + '</details>';
}
function ajusteAuto(g) {
  const hoy = iso(new Date()), val = sh('validaciones'), log = [];
  g.ses = g.ses || {}; g.excl = g.excl || {};
  const ps = P.filter(p => p.g === g.grado);
  const act = () => ps.filter(p => !g.excl[p.id]);
  const ctDe = p => (val[p.id] && val[p.id].ct !== '' && val[p.id].ct != null) ? +val[p.id].ct : p.ct;
  const repetido = p => { const ct = ctDe(p); return ct != null && act().some(x => x.id !== p.id && ctDe(x) === ct); };
  const libre = p => { const t = crono(g).T[p.id] || []; return !t.length || t[0].d > hoy; };
  const noCabe = p => { const C = crono(g); return C.fuera.includes(p.id) || (C.T[p.id] || []).length < sesP(p, g); };
  for (let c = 0; c < 4; c++) {
    const cands = () => act().filter(p => p.c === c && libre(p) && repetido(p));
    const necesita = () => act().filter(p => p.c === c && noCabe(p) && !repetido(p));
    let guard = 0;
    if (necesita().length) cands().forEach(p => { const n = sesP(p, g), m = Math.max(4, Math.round(n * 0.75)); if (m < n && necesita().length) { g.ses[p.id] = m; log.push([p.id, 'acortado de ' + n + ' a ' + m + ' sesiones']); } });
    while (necesita().length && guard++ < 40) { const cs = cands().sort((a, b) => sesP(b, g) - sesP(a, g)); if (!cs.length) break; const p = cs[0]; g.excl[p.id] = 1; delete g.ses[p.id]; for (let i = log.length - 1; i >= 0; i--) if (log[i][0] === p.id) log.splice(i, 1); log.push([p.id, 'omitido (su contenido lo trabaja otro proyecto)']); }
    act().filter(p => p.c === c && noCabe(p) && repetido(p) && libre(p)).forEach(p => { if (!repetido(p)) return; g.excl[p.id] = 1; delete g.ses[p.id]; for (let i = log.length - 1; i >= 0; i--) if (log[i][0] === p.id) log.splice(i, 1); log.push([p.id, 'omitido porque no cabe y su contenido lo trabaja otro proyecto']); });
  }
  return log;
}
V.planeacion = () => {
  const g = G(), qs = quincenas(); const u = UI.plan; if (u.q == null) u.q = qHoy();
  const act = activos(g, +u.q);
  if (!u.pid || !PI[u.pid] || !act.some(x => x.pid === u.pid)) u.pid = act[0] ? act[0].pid : (u.pid && PI[u.pid] && PI[u.pid].g === g.grado ? u.pid : null);
  const p = u.pid && PI[u.pid]; const pl = p && getPlan(g, p.id); const it = p && act.find(x => x.pid === p.id);
  let h = '<h1>Planeación quincenal</h1><div class="row panel"><label>Quincena' + sel('data-in="plan.q"', qs.map(q => [q.i, qLabel(q)]), u.q) + '</label>' +
    (act.length ? '<label style="flex:1 1 320px">Proyecto' + sel('data-in="plan.pid"', act.map(x => [x.pid, CAB[x.c] + ' · ' + PI[x.pid].t + ' (' + rango(x) + ')']), u.pid) + '</label>' : '') +
    (act.length ? '<button data-a="xlsQ">Descargar la quincena en Excel</button><button class="sec" data-a="docQ">Descargar la quincena en Word</button><button data-pdf="1" class="sec" data-a="docQ">PDF</button>' : '') + '</div>';
  if (!act.length && !p) return h + '<p class="note">No hay proyectos en esta quincena. Revisa el horario y el orden de proyectos en <a href="#calendario">Calendario</a>.</p>';
  if (!p) return h;
  h += '<section class="card bc' + p.c + '"><h2>' + esc(p.t) + '</h2><p>' + chipC(p.c) + ' ' + esc(libroNum(p)) + ', pp. ' + p.pi + ' a ' + p.pf + ' · ' + esc(METOD[p.c]) + '</p>' + (it ? '<p><b>En esta quincena:</b> ' + rango(it) + '.</p>' : '<p class="note warn">Este proyecto no tiene sesiones en esta quincena.</p>') + '<p><b>Ejes:</b> ' + esc(p.ej.join(', ')) + '<br><b>Contenido:</b> ' + (p.ct != null ? esc(CONT[p.ct].t) : '—') + '</p>' +
    (pdaDe(p.ct, p.g).length ? '<details><summary>PDA de ' + grado(p.g) + '</summary><ul>' + pdaDe(p.ct, p.g).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></details>' : '') + relHTML(p) +
    '<div class="row"><label>Sesiones del proyecto<input type="number" min="4" max="10" id="nses" value="' + sesP(p, g) + '" style="width:6em"></label><button data-a="generar" data-id="' + p.id + '">' + (pl && pl.ses ? 'Volver a generar la propuesta' : 'Generar la propuesta de sesiones') + '</button>' + (pl && pl.ses ? '<button class="sec" data-a="docPlan" data-id="' + p.id + '">Proyecto completo en Word</button><button data-pdf="1" class="sec" data-a="docPlan" data-id="' + p.id + '">PDF</button>' : '') + '</div>' +
    (pl && pl.ses ? (pl.ses.length !== sesP(p, g) ? '<p class="note warn">La propuesta tiene ' + pl.ses.length + ' sesiones y el proyecto ahora tiene ' + sesP(p, g) + '. Vuelve a generarla para que coincidan.</p>' : '<p class="small muted">Al volver a generar se reemplazan las sesiones y lo que elegiste.</p>') : '<p class="small muted">La propuesta reparte las sesiones entre los momentos de la metodología según su extensión en el libro. En cada sesión eliges qué actividades del libro harás y, si hace falta, la alternativa para tu aula.</p>') + '</section>';
  if (!pl || !pl.ses) return h;
  const conds = condG(g);
  h += '<div class="row" style="align-items:center"><label class="checks" style="flex-direction:row"><input type="checkbox" data-in="plan.all"' + (u.all ? ' checked' : '') + '> Mostrar todas las sesiones del proyecto</label><span class="small muted">Alternativas para: ' + ((g.cond && g.cond.length) ? g.cond.map(c => esc(SITN[c])).join('; ') : 'todas las situaciones') + ' (<a href="#grupo">cambiar</a>)</span></div>';
  const dn = {}; R.dua.forEach(pr => pr.pautas.forEach(pa => pa.e.forEach(e => dn[e[0]] = e[1])));
  const sug = [...new Set(g.alumnos.flatMap(a => (a.bar || []).flatMap(b => (R.barreras.find(x => x[0] === b) || [, , []])[2])))];
  const duaOpts = [...new Set((g.dua || []).concat(sug))];
  const n = pl.ses.length;
  if (n > sesP(p, g)) h += '<p class="note warn">Esta propuesta tiene ' + n + ' sesiones, más que el tope de ' + sesP(p, g) + '. Pulsa «Volver a generar la propuesta» para repartir las actividades del libro en ' + sesP(p, g) + ' sesiones.</p>';
  h += '<div class="row panel"><label>Aplicar a todas las actividades elegidas del proyecto' + sel('id="altTodo"', [['', 'Como indica el libro (quitar alternativas)']].concat(conds.map(k => [k, 'Alternativa si ' + SITN[k].toLowerCase()])), '') + '</label><button class="sec" data-a="altTodo">Aplicar</button><button class="sec" data-a="sesTodas">' + (pl.ses.every((_, i) => (UI.plan.op || {})[p.id + '.' + i]) ? 'Plegar todas' : 'Abrir todas') + '</button></div>';
  h += pl.ses.map((s, i) => {
    migrar(s); const t = (crono(g).T[p.id] || [])[i];
    if (!u.all && !(t && t.q === +u.q)) return '';
    const picked = new Set(s.pick || []);
    const item = j => { const c = s.pool[j]; const on = picked.has(j); const a = (s.alt || {})[j] || '';
      return '<div class="actv' + (on ? ' on' : '') + '"><label class="checks" style="flex-direction:row;align-items:flex-start"><input type="checkbox" data-pk="' + i + '.' + j + '"' + (on ? ' checked' : '') + '> <span><span class="small muted">p. ' + c[0] + ' · ' + c[2].map(x => esc(ALTT[x])).join(' y ') + '</span><br>' + esc(c[1]) + '</span></label>' +
        (on ? (s.perm || []).filter(k => k !== a && SITN[k]).map(k => '<p class="alt small"><b>También (' + esc(SITN[k].toLowerCase()) + ', permanente):</b> ' + esc(altTxt(c[2], k)) + '</p>').join('') : '') + (on ? (g.cond || []).filter(k => frC(g, k) === 2 && k !== a).map(k => '<p class="alt small"><b>Sugerencia (' + esc(SITN[k].toLowerCase()) + ', frecuente):</b> ' + esc(altTxt(c[2], k)) + '</p>').join('') : '') + (on && !a && !(UI.plan.ad || {})[i + '.' + j] ? '<button class="sm sec" data-a="adaptar" data-k="' + i + '.' + j + '">Adaptar</button>' : '') + (on && (a || (UI.plan.ad || {})[i + '.' + j]) ? '<label class="small" style="display:block;margin-top:6px">Cómo hacerla' + sel('data-pa="' + i + '.' + j + '"', [['', 'Como indica el libro']].concat(conds.map(k => [k, 'Alternativa si ' + SITN[k].toLowerCase()])), a) + '</label>' + (a ? '<p class="alt">' + esc(altTxt(c[2], a)) + '</p>' : '') : '') + '</div>'; };
    const on = (s.pool || []).map((_, j) => j).filter(j => picked.has(j)), off = (s.pool || []).map((_, j) => j).filter(j => !picked.has(j));
    const ab = (UI.plan.op || {})[p.id + '.' + i];
    return '<details class="ses"' + (ab ? ' open' : '') + '><summary data-a="sesTog" data-k="' + p.id + '.' + i + '"><b>Sesión ' + (i + 1) + ' de ' + n + '</b> · ' + esc(t ? fmtL(pd(t.d)) : 'sin fecha en el ciclo') + ' · ' + esc(s.mom) + ' · ' + on.length + ' actividades' + (s.pag ? ' · ' + esc(s.pag) : '') + (s.rev ? ' · <span class="ok">revisada</span>' : '') + '</summary>' +
      (s.viejo ? '<p class="small muted">Esta sesión se generó con una versión anterior. Vuelve a generar la propuesta para elegir actividades del libro.</p>' : '') +
      (s.intro ? '<p><b>Inicio:</b> ' + esc(s.intro) + '</p>' : '') +
      '<fieldset><legend>Actividades del libro elegidas (' + on.length + ')</legend>' + (on.length > topeSes(g, p) ? '<p class="note warn small">Son ' + on.length + ' actividades para ' + durC(g, p.c) + ' minutos. Lo recomendable es hasta ' + topeSes(g, p) + ' (unos 15 minutos cada una); desmarca las que pasarán a otra sesión.</p>' : '') + (on.length ? on.map(item).join('') : '<p class="small muted">Ninguna elegida.</p>') +
      (off.length ? '<details><summary>Otras actividades del mismo momento (' + off.length + ')</summary>' + off.map(item).join('') + '</details>' : '') + '</fieldset>' +
      '<div class="grid2"><label class="small">Actividades propias o notas<textarea data-sin="' + i + '.extra" style="min-height:70px">' + esc(s.extra || '') + '</textarea></label><div><label class="small">Recursos y materiales<textarea data-sin="' + i + '.rec" style="min-height:60px">' + esc(s.rec) + '</textarea></label><label class="small">Técnica didáctica' + sel('data-sin="' + i + '.tec"', [['', '—']].concat(R.tecnicas.map(t => [t[0], t[0] + ' (' + t[1].toLowerCase() + ')'])), s.tec) + '</label><label class="small">Evaluación formativa<textarea data-sin="' + i + '.eva" style="min-height:60px">' + esc(s.eva) + '</textarea></label></div></div>' +
      (duaOpts.length ? '<details><summary>Ajustes DUA de la sesión (' + (s.dua || []).length + ')</summary><div class="checks">' + duaOpts.map(d => '<label><input type="checkbox" data-sdua="' + i + '" value="' + d + '"' + ((s.dua || []).includes(d) ? ' checked' : '') + '> ' + esc(dn[d]) + '</label>').join('') + '</div></details>' : '<p class="small muted">Elige estrategias en <a href="#dua">Ajustes DUA</a> para agregarlas aquí.</p>') +
      '<div class="row"><label class="checks" style="flex-direction:row"><input type="checkbox" data-sin="' + i + '.rev"' + (s.rev ? ' checked' : '') + '> Marcar esta sesión como revisada</label></div>' +
      '</details>';
  }).join('');
  return h;
};

V.grupo = () => {
  const g = G(), c = core();
  return '<h1>Grupo y alumnos</h1><div class="row panel"><label>Nombre<input data-in="g.nombre" value="' + esc(g.nombre) + '"></label><label>Grado' + sel('data-in="g.grado"', GRADOS, g.grado) + '</label><label>Jornada' + sel('data-in="g.jor"', JORS, g.jor) + '</label><button class="sec" data-a="nuevoGrupo">Agregar otro grupo</button>' + (c.grupos.length > 1 ? '<button class="del" data-a="borrarGrupo">Borrar este grupo</button>' : '') + '</div>' +
    '<h2>Condiciones previsibles de tu aula</h2><p class="small muted">Marca las que vives con este grupo y qué tan seguido pasan. <b>Ocasional:</b> la alternativa queda a la mano con el botón «Adaptar». <b>Frecuente:</b> la alternativa aparece como sugerencia debajo de cada actividad y se agregan rutinas de inicio o cierre. <b>Permanente:</b> la alternativa se aplica sola a cada actividad y, si la condición afecta el tiempo, se proponen menos actividades por sesión. Se aplica al generar o volver a generar la propuesta. Si no marcas ninguna, se muestran todas.</p>' +
    ALT.categorias.map(([ck, cn, cd]) => '<fieldset class="cond"><legend>' + esc(cn) + '</legend><p class="small muted">' + esc(cd) + '</p><div class="checks grid2">' + ALT.situaciones.filter(x => x[3] === ck).map(x => { const on = (g.cond || []).includes(x[0]); return '<div><label><input type="checkbox" data-cond value="' + x[0] + '"' + (on ? ' checked' : '') + '> <span>' + esc(x[1]) + '<br><span class="small muted">' + esc(x[2]) + '</span></span></label>' + (on ? '<label class="small frec">Frecuencia' + sel('data-condf="' + x[0] + '"', ALT.frecuencias, String((g.condF || {})[x[0]] || 1)) + '</label>' : '') + '</div>'; }).join('') + '</div></fieldset>').join('') +
    '<label class="small" style="display:block;margin-top:10px"><b>Otra condición de mi grupo</b> · Describe una situación que no aparece arriba. Se agrega al diagnóstico de cada planeación que descargues.<textarea data-in="g.condOtra" style="min-height:60px">' + esc(g.condOtra || '') + '</textarea></label>' +
    '<h2>Diagnóstico</h2><p class="small muted">Se escribe una vez y aparece en cada planeación que descargues.</p><div class="grid2"><label class="small">Del grupo: intereses, necesidades, saberes y forma de trabajo<textarea data-in="g.diag.grupo">' + esc(g.diag.grupo) + '</textarea></label><label class="small">De la comunidad: problemáticas, recursos, familias y entorno<textarea data-in="g.diag.comunidad">' + esc(g.diag.comunidad) + '</textarea></label></div>' +
    '<h2>Alumnos (' + g.alumnos.length + ')</h2><p class="small muted">Puedes usar una clave en lugar del nombre. Los datos se guardan solo en tu equipo y en tu cuenta. Las barreras describen lo que en el aula impide aprender o participar (la forma de presentar, el espacio, el tiempo), no a la niña o el niño.</p>' +
    '<div class="row"><label style="flex:1 1 300px">Agregar alumnos (uno por línea)<textarea id="nuevos" style="min-height:70px"></textarea></label><button data-a="agregarAlumnos">Agregar</button></div>' +
    (g.alumnos.length ? '<table class="stack" style="margin-top:12px"><thead><tr><th>Nombre o clave</th><th>H o M</th><th>Barreras en el contexto del aula</th><th>Notas</th><th></th></tr></thead><tbody>' + g.alumnos.map((a, i) => '<tr><td><input data-al="' + i + '.n" value="' + esc(a.n) + '" aria-label="Nombre o clave"></td><td>' + sel('data-al="' + i + '.sx" aria-label="Hombre o mujer (opcional)"', [['', '—'], ['H', 'H'], ['M', 'M']], a.sx || '') + '</td><td><details><summary>' + ((a.bar || []).length ? (a.bar || []).map(b => esc((R.barreras.find(x => x[0] === b) || [, b])[1])).join('; ') : 'Ninguna registrada') + '</summary><div class="checks">' + R.barreras.map(b => '<label><input type="checkbox" data-abar="' + i + '" value="' + b[0] + '"' + ((a.bar || []).includes(b[0]) ? ' checked' : '') + '> ' + esc(b[1]) + '</label>').join('') + '</div></details></td><td><textarea data-al="' + i + '.nota" style="min-height:44px" aria-label="Notas">' + esc(a.nota || '') + '</textarea><details class="small"><summary>Condición o diagnóstico (opcional y privado)</summary><input data-al="' + i + '.cond" value="' + esc(a.cond || '') + '" aria-label="Condición o diagnóstico" style="width:100%"><span class="muted">No aparece en ninguna descarga.</span></details></td><td><button class="del sm" data-a="borrarAlumno" data-i="' + i + '">Quitar</button></td></tr>').join('') + '</tbody></table>' : '');
};

V.dua = () => {
  const g = G(); const cnt = {}; g.alumnos.forEach(a => (a.bar || []).forEach(b => cnt[b] = (cnt[b] || 0) + 1));
  const sug = {}; Object.keys(cnt).forEach(b => ((R.barreras.find(x => x[0] === b) || [, , []])[2]).forEach(e => sug[e] = (sug[e] || 0) + cnt[b]));
  return '<h1>Ajustes razonables con el Diseño Universal para el Aprendizaje</h1><p>Elige las estrategias que usarás con el grupo. Aparecerán en cada sesión de la planeación para marcarlas donde apliquen. Las pautas siguen la versión 3.0 de CAST (2024).</p>' +
    '<div class="row"><button class="sec" data-a="docDUA">Descargar ajustes DUA (Word)</button><button data-pdf="1" class="sec" data-a="docDUA">PDF</button></div>' +
    (Object.keys(cnt).length ? '<section class="card"><h2>Barreras registradas en el grupo</h2><ul>' + Object.entries(cnt).map(([b, n]) => '<li>' + esc((R.barreras.find(x => x[0] === b) || [, b])[1]) + ': <b>' + n + '</b> alumno' + (n > 1 ? 's' : '') + '</li>').join('') + '</ul><p class="small muted">Las estrategias sugeridas por estas barreras llevan la marca «sugerida».</p></section>' : '<p class="note">Registra barreras por alumno en <a href="#grupo">Grupo y alumnos</a> para recibir sugerencias.</p>') +
    R.dua.map(pr => '<section class="card"><h2>' + esc(pr.p) + '</h2><div class="grid3">' + pr.pautas.map(pa => '<div><h3>' + esc(pa.n) + '</h3><div class="checks">' + pa.e.map(e => '<label><input type="checkbox" data-gdua value="' + e[0] + '"' + ((g.dua || []).includes(e[0]) ? ' checked' : '') + '> <span>' + esc(e[1]) + (sug[e[0]] ? ' <b class="conf-Media">sugerida</b>' : '') + '</span></label>').join('') + '</div></div>').join('') + '</div></section>').join('') +
    (g.alumnos.some(a => (a.bar || []).length) ? '<h2>Por alumno</h2><table class="stack"><thead><tr><th>Alumno</th><th>Barreras</th><th>Estrategias sugeridas</th></tr></thead><tbody>' + g.alumnos.filter(a => (a.bar || []).length).map(a => { const es = [...new Set(a.bar.flatMap(b => (R.barreras.find(x => x[0] === b) || [, , []])[2]))]; return '<tr><td>' + esc(a.n) + '</td><td>' + a.bar.map(b => esc((R.barreras.find(x => x[0] === b) || [, b])[1])).join('; ') + '</td><td>' + es.map(e => esc(duaTxt(e))).join('<br>') + '</td></tr>'; }).join('') + '</tbody></table>' : '');
};
function duaTxt(id) { for (const pr of R.dua) for (const pa of pr.pautas) for (const e of pa.e) if (e[0] === id) return e[1]; return id; }

V.evaluacion = () => {
  const g = G(); const ps = P.filter(p => p.g === g.grado).sort((a, b) => (g.asig[a.id] ?? 99) - (g.asig[b.id] ?? 99));
  const u = UI.eva; if (!u.pid || !PI[u.pid] || PI[u.pid].g !== g.grado) u.pid = (ps.find(p => g.asig[p.id] === qHoy()) || ps[0]).id;
  const p = PI[u.pid]; const pl = ensurePlanRub(g, p); const rb = pl.rub;
  let h = '<h1>Evaluación formativa con rúbrica</h1><div class="row panel"><label style="flex:1 1 360px">Proyecto' + sel('data-in="eva.pid"', ps.map(x => [x.id, (g.asig[x.id] != null ? 'Q' + (g.asig[x.id] + 1) + ' · ' : '') + x.t]), u.pid) + '</label><button class="sec" data-a="docRub">Rúbrica (Word)</button><button data-pdf="1" class="sec" data-a="docRub">PDF</button><button class="sec" data-a="docTarjetas">Tarjetas por alumno (Word)</button><button data-pdf="1" class="sec" data-a="docTarjetas">PDF</button></div>' +
    '<h2>Criterios</h2><p class="small muted">Los dos primeros vienen de los PDA del contenido relacionado; el resto evalúa producto, trabajo en comunidad y reflexión. Edítalos si lo necesitas.</p>' +
    '<div class="grid2">' + rb.crit.map((c, i) => '<label class="small">Criterio ' + (i + 1) + '<textarea data-rc="' + i + '" style="min-height:52px">' + esc(c) + '</textarea></label>').join('') + '</div>' + '<button class="sec" data-a="regenCrit">Restablecer criterios</button>' +
    '<h2 style="margin-top:18px">Niveles</h2><table><thead><tr>' + NIV.map((n, k) => '<th>' + n + '<br><span class="small">' + nivEq(k, g) + '</span></th>').reverse().join('') + '</tr></thead><tbody><tr>' + NIVD.slice().reverse().map(d => '<td>' + d + '</td>').join('') + '</tr></tbody></table>';
  if (!g.alumnos.length) return h + '<p class="note">Agrega alumnos en <a href="#grupo">Grupo y alumnos</a> para registrar su valoración.</p>';
  h += '<h2 style="margin-top:18px">Registro por alumno</h2><div class="scroll"><table class="stack evatab"><thead><tr><th>Alumno</th>' + rb.crit.map((c, i) => '<th>C' + (i + 1) + '</th>').join('') + '<th>Observación</th><th>Evidencias</th></tr></thead><tbody>' +
    g.alumnos.map(a => { a.id = a.id || uidGen('a'); const v = rb.val[a.id] || []; const nf = FOT.filter(f => f.gid === g.id && f.pid === p.id && f.aid === a.id).length; return '<tr><td>' + esc(a.n) + '</td>' + rb.crit.map((c, i) => '<td>' + sel('data-rv="' + a.id + '.' + i + '" aria-label="Criterio ' + (i + 1) + '"', [['', '—']].concat(NIV.map((n, k) => [k + 1, n])), v[i] || '') + '</td>').join('') + '<td><input data-ro="' + a.id + '" value="' + esc(rb.obs[a.id] || '') + '" aria-label="Observación"></td><td><label class="fotobtn">📷 ' + (nf ? nf + ' · ' : '') + 'Agregar<input type="file" accept="image/*" capture="environment" multiple data-foto="' + p.id + '.' + a.id + '" hidden></label></td></tr>'; }).join('') + '</tbody></table></div>' + (() => { const fs = FOT.filter(f => f.gid === g.id && f.pid === p.id); if (!fs.length) return '<p class="small muted">Las fotos de evidencia se guardan en este equipo y dentro del respaldo. Se reducen a 1280 px para no llenar la memoria.</p>'; const an = {}; g.alumnos.forEach(a => an[a.id] = a.n); return '<h2>Evidencias fotográficas (' + fs.length + ')</h2><div class="galeria">' + fs.map(f => '<figure><img src="' + f.data + '" alt="Evidencia de ' + esc(an[f.aid] || '') + '" loading="lazy"><figcaption><b>' + esc(an[f.aid] || 'Alumno') + '</b> · ' + esc(f.fecha) + '<input data-fnota="' + f.id + '" value="' + esc(f.nota || '') + '" placeholder="Nota" aria-label="Nota de la foto"><button class="del sm" data-a="borrarFoto" data-id="' + f.id + '">Quitar</button></figcaption></figure>').join('') + '</div>'; })();
  const dist = rb.crit.map((c, i) => { const d = [0, 0, 0, 0]; g.alumnos.forEach(a => { const x = (rb.val[a.id] || [])[i]; if (x) d[x - 1]++; }); return d; });
  h += '<h2>Resumen del grupo</h2><table class="stack"><thead><tr><th>Criterio</th>' + NIV.map(n => '<th class="n">' + n + '</th>').join('') + '</tr></thead><tbody>' + dist.map((d, i) => '<tr><td>C' + (i + 1) + '. ' + esc(rb.crit[i].slice(0, 90)) + (rb.crit[i].length > 90 ? '…' : '') + '</td>' + d.map(x => '<td class="n">' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  return h;
};

const recFav = () => core().recFav || (core().recFav = {});
const recPropios = () => core().recPropios || (core().recPropios = []);
const MOMR = ['Inicio', 'Desarrollo', 'Cierre', 'Todo el proyecto'];
const FUENTE_LUNA = 'Catálogo de técnicas didácticas y organizadores gráficos (investigación de ChatGPT «Luna», 2026), adaptado para Nexo Curricular.';
function recLista(u) {
  const q = norm(u.q || ''), fav = recFav();
  const pro = recPropios().filter(x => x.t === u.tipo).map(x => u.tipo === 't' ? [x.n, x.m, x.p, 'propio'] : [x.n, x.p, 'propio']);
  let L = (u.tipo === 't' ? R.tecnicas : R.organizadores).concat(pro);
  if (u.tipo === 't' && u.mom) L = L.filter(x => u.mom === 'Todo el proyecto' ? /todo/i.test(x[1]) : new RegExp(u.mom, 'i').test(x[1]) || /todo/i.test(x[1]));
  const fk = u.tipo === 't' ? 3 : 2;
  if (u.fam) L = L.filter(x => x[fk] === u.fam);
  if (u.fav) L = L.filter(x => fav[x[0]]);
  if (q) L = L.filter(x => norm(x.join(' ')).includes(q));
  return L;
}
function recFicha(x, tipo, g) {
  const fav = recFav()[x[0]];
  const propio = (tipo === 't' ? x[3] : x[2]) === 'propio';
  const fam = tipo === 't' ? R.famT.find(f => f[0] === x[3]) : R.famO.find(f => f[0] === x[2]);
  const conds = (g.cond || []).filter(c => R.adCond[c]);
  const ads = [...new Set(conds.map(c => R.adCond[c]))];
  let b = '<details class="rec"><summary><b>' + esc(x[0]) + '</b>' + (fav ? ' <span class="ok">★ favorito</span>' : '') + ' <span class="small muted">· ' + esc(tipo === 't' ? x[1] : (fam ? fam[1] : 'Recurso propio')) + '</span></summary><div class="fic">';
  if (tipo === 't') {
    b += '<p><b>Propósito:</b> ' + esc(fam ? fam[2] : 'Recurso propio del docente.') + '</p><p><b>Momento:</b> ' + esc(x[1]) + '</p><p><b>Cómo se aplica:</b> ' + esc(x[2]) + '</p>';
    if (fam) b += '<p><b>Evidencia posible:</b> ' + esc(fam[3]) + '</p><p><b>Organizadores que la complementan:</b> ' + fam[4].map(esc).join(', ') + '.</p>';
    if (x[3] === 'ind') b += '<p><b>Investigación local:</b> ' + esc(R.adInv) + '</p>';
  } else {
    b += '<p><b>Para qué sirve:</b> ' + esc(x[1]) + '</p>' + (fam ? '<p><b>Propósito:</b> ' + esc(fam[1]) + '.</p>' : '');
    if (window.FIGURAS && FIGURAS[x[0]]) b += '<figure><img src="' + FIGURAS[x[0]] + '" alt="Ejemplo de ' + esc(x[0].toLowerCase()) + '" loading="lazy" style="max-width:100%;height:auto;border:2px solid var(--line);border-radius:6px"><figcaption class="small muted">Ejemplo de estructura. Recreación didáctica original del catálogo; no es una plantilla oficial de la SEP.</figcaption></figure>';
  }
  b += ads.length ? '<p><b>Adecuaciones según las condiciones de tu grupo:</b></p><ul>' + ads.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul>' : '<p class="small muted">Marca las condiciones de tu aula en Grupo y alumnos para ver aquí adecuaciones sugeridas.</p>';
  b += '<p class="small muted">' + (propio ? 'Recurso propio del docente.' : 'Fuente: ' + esc(FUENTE_LUNA)) + '</p>';
  b += '<div class="row"><button class="sm sec" data-a="recFav" data-n="' + esc(x[0]) + '">' + (fav ? 'Quitar de favoritos' : 'Guardar en favoritos') + '</button>' + (propio ? '<button class="sm del" data-a="recBorrar" data-n="' + esc(x[0]) + '">Borrar</button>' : '') + '</div></div></details>';
  return b;
}
V.recursos = () => {
  const g = G(); const u = UI.rec || (UI.rec = { tipo: 't', mom: '', fam: '', q: '', fav: 0 });
  const fams = u.tipo === 't' ? R.famT : R.famO;
  let h = '<h1>Técnicas y organizadores</h1><p class="small muted">La app sugiere; tú decides. Cada recurso abre una ficha con su propósito, cómo se aplica y adecuaciones según las condiciones de tu grupo. Ninguna técnica es la correcta para todo: elige según el PDA, el propósito y tu grupo.</p>' +
    '<div class="row panel"><label>Tipo de recurso' + sel('data-in="rec.tipo"', [['t', 'Técnicas didácticas (' + R.tecnicas.length + ')'], ['o', 'Organizadores gráficos (' + R.organizadores.length + ')']], u.tipo) + '</label>' +
    (u.tipo === 't' ? '<label>Momento' + sel('data-in="rec.mom"', [['', 'Todos']].concat(MOMR.map(m => [m, m])), u.mom) + '</label>' : '') +
    '<label>Propósito' + sel('data-in="rec.fam"', [['', 'Todos']].concat(fams.map(f => [f[0], f[1]])), u.fam) + '</label>' +
    '<label style="flex:1 1 240px">Buscar<input type="search" data-in="rec.q" value="' + esc(u.q || '') + '" placeholder="Nombre, palabra clave o propósito"></label>' +
    '<label class="checks" style="flex-direction:row;align-self:flex-end"><input type="checkbox" data-in="rec.fav"' + (u.fav ? ' checked' : '') + '> Solo favoritos</label></div>';
  const L = recLista(u);
  const fk = u.tipo === 't' ? 3 : 2;
  const grupos = fams.map(f => [f, L.filter(x => x[fk] === f[0])]).concat([[[ 'propio', 'Recursos propios' ], L.filter(x => x[fk] === 'propio')]]).filter(([, xs]) => xs.length);
  h += grupos.length ? grupos.map(([f, xs]) => '<section class="card"><h2>' + esc(f[1]) + ' <span class="small muted">(' + xs.length + ')</span></h2>' + xs.map(x => recFicha(x, u.tipo, g)).join('') + '</section>').join('') : '<p class="note">No hay recursos con esos filtros.</p>';
  h += '<details class="card"><summary><b>Agregar un recurso propio</b></summary><div class="grid2"><label class="small">Nombre<input id="rpN"></label><label class="small">Tipo' + sel('id="rpT"', [['t', 'Técnica didáctica'], ['o', 'Organizador gráfico']], u.tipo) + '</label><label class="small">Momento (técnicas)' + sel('id="rpM"', MOMR.map(m => [m, m]), 'Desarrollo') + '</label><label class="small">Cómo se aplica o para qué sirve<textarea id="rpP"></textarea></label></div><button data-a="recAgregar">Agregar</button></details>';
  h += '<details class="card"><summary><b>Distinción entre tipos de recursos</b></summary><p>Técnicas didácticas: cómo se organiza la actividad. Organizadores gráficos: cómo se representa la información. Estrategias e instrumentos de evaluación: cómo se recoge e interpreta la evidencia. Productos y evidencias: lo que el alumnado elabora o demuestra. Una actividad puede usar recursos de varios tipos, pero cada uno conserva su función.</p></details>';
  return h;
};

const REF_LUNA = [
  'American Psychological Association. (s. f.). <i>APA Style help</i>. https://apastyle.apa.org/apa-style-help',
  'Black, P., y Wiliam, D. (2009). Developing the theory of formative assessment. <i>Educational Assessment, Evaluation and Accountability, 21</i>, 5–31. https://doi.org/10.1007/s11092-008-9068-5',
  'CAST. (2024). <i>CAST Universal Design for Learning Guidelines version 3.0</i>. https://udlguidelines.cast.org/',
  'Hattie, J., y Timperley, H. (2007). The power of feedback. <i>Review of Educational Research, 77</i>(1), 81–112. https://doi.org/10.3102/003465430298487',
  'Institute of Education Sciences. (2022). <i>Teaching academic content and literacy to English learners in elementary and middle school: Instructional tips based on the educator’s practice guide</i>. U.S. Department of Education, National Center for Education Evaluation and Regional Assistance. https://ies.ed.gov/ncee/wwc/Docs/ReferenceResources/WWC_ELs_tips_2022.pdf',
  'Johnson, D. W., y Johnson, R. T. (2009). An educational psychology success story: Social interdependence theory and cooperative learning. <i>Educational Researcher, 38</i>(5), 365–379. https://doi.org/10.3102/0013189X09339057',
  'Novak, J. D., y Cañas, A. J. (2008). <i>The theory underlying concept maps and how to construct and use them</i> (Rev. 01-2008). Florida Institute for Human and Machine Cognition. https://cmap.ihmc.us/Publications/ResearchPapers/TheoryUnderlyingConceptMapsHQ.pdf',
  'Ponce, H. R., Mayer, R. E., y Méndez, E. E. (2025). Learner-generated and instructor-provided graphic organizers as aids to learning from text: A meta-analysis. <i>Educational Psychology Review, 37</i>(4), Artículo 107. https://eric.ed.gov/?id=EJ1496202',
  'Secretaría de Educación Pública. (2024a). <i>Plan de estudio para la educación preescolar, primaria y secundaria 2022</i> (2.ª ed.). Dirección General de Materiales Educativos. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/07/Plan-de-Estudios-Educacion-Basica_digital-2024.pdf',
  'Secretaría de Educación Pública. (2024b). <i>Programa de estudio para la educación primaria: Programa sintético de la Fase 3</i>. Dirección General de Desarrollo Curricular. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_3.pdf',
  'Secretaría de Educación Pública. (2024c). <i>Programa de estudio para la educación primaria: Programa sintético de la Fase 4</i>. Dirección General de Desarrollo Curricular. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_4.pdf',
  'Secretaría de Educación Pública. (2024d). <i>Programa de estudio para la educación primaria: Programa sintético de la Fase 5</i>. Dirección General de Desarrollo Curricular. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_5.pdf'
];
const REF_NEXO = [
  'CAST. (2024). <i>CAST Universal Design for Learning Guidelines version 3.0</i>. https://udlguidelines.cast.org/',
  '<i>Posibilidades de uso de los Libros de Texto Gratuitos (LTG): Fase 3</i> [Documento de orientación]. (s. f.).',
  '<i>Posibilidades de uso de los Libros de Texto Gratuitos (LTG): Fase 4</i> [Documento de orientación]. (s. f.).',
  '<i>Posibilidades de uso de los Libros de Texto Gratuitos (LTG): Fase 5</i> [Documento de orientación]. (s. f.).',
  'Secretaría de Educación Pública. (2023). <i>Libros de Texto Gratuitos de educación primaria, 1.º a 6.º grado: Proyectos de Aula, Proyectos Escolares y Proyectos Comunitarios</i> (1.ª ed., ciclo escolar 2023-2024). Dirección General de Materiales Educativos. https://libros.conaliteg.gob.mx/',
  'Secretaría de Educación Pública. (2023). <i>Libros de Texto Gratuitos de educación primaria: Nuestros saberes, Múltiples lenguajes y Trazos</i> (1.ª ed.). Dirección General de Materiales Educativos. https://libros.conaliteg.gob.mx/',
  'Secretaría de Educación Pública. (2023). <i>Libros de Texto Gratuitos en formato accesible</i> [Versiones adaptadas consultadas para la transcripción]. https://conocetuslibros.sep.gob.mx/',
  'Secretaría de Educación Pública. (2024a). <i>Plan de estudio para la educación preescolar, primaria y secundaria 2022</i> (2.ª ed.). Dirección General de Materiales Educativos. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/07/Plan-de-Estudios-Educacion-Basica_digital-2024.pdf',
  'Secretaría de Educación Pública. (2024b). <i>Programa de estudio para la educación primaria: Programa sintético de la Fase 3</i>. Dirección General de Desarrollo Curricular. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_3.pdf',
  'Secretaría de Educación Pública. (2024c). <i>Programa de estudio para la educación primaria: Programa sintético de la Fase 4</i>. Dirección General de Desarrollo Curricular. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_4.pdf',
  'Secretaría de Educación Pública. (2024d). <i>Programa de estudio para la educación primaria: Programa sintético de la Fase 5</i>. Dirección General de Desarrollo Curricular. https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_5.pdf',
  'Secretaría de Educación Pública. (2026, 15 de julio). Acuerdo número 07/07/26 por el que se establecen los calendarios escolares para el ciclo lectivo 2026-2027, aplicables en toda la República para la educación preescolar, primaria, secundaria, normal y demás para la formación de maestras y maestros de educación básica. <i>Diario Oficial de la Federación</i>. https://sidof.segob.gob.mx/notas/5793645'
];
const refLi = L => '<ol class="refs">' + L.map(r => '<li>' + r.replace(/(https?:\/\/\S+?)(?=\.?$|\s)/g, u => '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>') + '</li>').join('') + '</ol>';
V.autoria = () => '<h1>Autoría y créditos</h1>' +
  '<section class="card"><h2>Créditos</h2><table class="compacto"><tbody>' +
  '<tr><td><b>Diseño pedagógico y autoría</b></td><td>' + esc(AUTOR) + '</td></tr>' +
  '<tr><td><b>Desarrollo del software</b></td><td>Claude (Anthropic), en colaboración con el autor, a partir de sus indicaciones y decisiones pedagógicas.</td></tr>' +
  '<tr><td><b>Aportes de investigación</b></td><td>ChatGPT «Luna» (OpenAI): catálogo de técnicas didácticas y organizadores gráficos, con criterios de pertinencia, inclusión y evaluación formativa (diciembre de 2026), consultado y revisado por el autor.</td></tr>' +
  '<tr><td><b>Fuentes oficiales</b></td><td>Secretaría de Educación Pública: Libros de Texto Gratuitos, Plan de estudio 2022, Programas sintéticos de las Fases 3, 4 y 5 y calendario escolar 2026-2027.</td></tr></tbody></table>' +
  '<p class="small muted">La app no usa inteligencia artificial al funcionar: las actividades salen solo de los libros y las alternativas, de reglas fijas que se pueden revisar. La IA se usó para investigar y para programar, siempre con la revisión del autor.</p></section>' +
  '<section class="card"><h2>Aportes de la investigación de ChatGPT «Luna»</h2><p>Documento: <i>Nexo Curricular. Catálogo de técnicas didácticas y organizadores gráficos: propuesta de mejora funcional, pedagógica y documental</i> (7 de diciembre de 2026). Lo que se incorporó a la app:</p><ul>' +
  '<li>Catálogo de ' + R.tecnicas.length + ' técnicas didácticas en 6 familias por función pedagógica (activación, comprensión, colaboración, indagación, argumentación y evaluación formativa), con momento y aplicación didáctica.</li>' +
  '<li>Catálogo de ' + R.organizadores.length + ' organizadores gráficos en 6 familias por operación cognitiva, con 8 figuras de ejemplo (recreaciones didácticas originales, no plantillas oficiales).</li>' +
  '<li>Selector con filtros por tipo, momento y propósito, búsqueda, favoritos, recursos propios y una ficha por recurso.</li>' +
  '<li>Adecuaciones según las condiciones del grupo (pocos materiales, ritmos distintos, tiempo reducido, participación oral limitada) y criterios para la investigación local.</li>' +
  '<li>Principios de uso: distinguir técnicas, organizadores, instrumentos de evaluación y productos; la evaluación es parte de la planeación; la app sugiere y el docente decide; no etiquetar al alumnado.</li></ul>' +
  '<h3>Referencias del catálogo (APA, 7.ª edición)</h3>' + refLi(REF_LUNA) + '</section>' +
  '<section class="card"><h2>Lo que construimos el autor y Claude</h2><p>Nexo Curricular se construyó por etapas, en diciembre de 2026, a partir de las decisiones pedagógicas del autor:</p><ol>' +
  '<li><b>Catálogo de proyectos.</b> Los ' + P.length + ' proyectos de los libros Proyectos de Aula, Proyectos Escolares y Proyectos Comunitarios de 1.º a 6.º, con su texto por página, campo formativo, ejes articuladores y momentos de su metodología.</li>' +
  '<li><b>Programa Sintético.</b> ' + CONT.length + ' contenidos con sus PDA por grado, extraídos de los programas de las Fases 3, 4 y 5, y su relación con cada proyecto. Las relaciones de las Fases 3, 4 y 5 se cotejaron con los documentos «Posibilidades de uso de los LTG».</li>' +
  '<li><b>Otros libros.</b> Páginas relacionadas de Nuestros saberes, Múltiples lenguajes y Trazos para cada proyecto y contenido.</li>' +
  '<li><b>Calendario y horario.</b> Calendario escolar 2026-2027 de 185 días, horario semanal por bloques y cronograma que da fecha a cada sesión. Cada proyecto tiene de 4 a 10 sesiones, para dejar tiempo a los proyectos de otros campos.</li>' +
  '<li><b>Planeación quincenal.</b> Sesiones con las consignas del libro, alternativas por reglas según 16 condiciones del aula en 5 categorías y su frecuencia, y descarga en Excel, Word y PDF con letra Arial.</li>' +
  '<li><b>Inclusión.</b> Ajustes con las Pautas DUA 3.0 y barreras descritas en términos del contexto del aula, sin diagnósticos médicos.</li>' +
  '<li><b>Evaluación.</b> Rúbrica de cuatro niveles por proyecto con su equivalencia (0 = 6, 1 = 7.5, 2 = 9, 3 = 10), fotos de evidencia y calificaciones por trimestre.</li>' +
  '<li><b>Programa analítico del grupo.</b> Lectura de la realidad y contextualización por mes y trimestre, en Word o PDF.</li>' +
  '<li><b>Técnicas y organizadores.</b> El catálogo de la investigación de ChatGPT «Luna», con fichas y adecuaciones.</li>' +
  '<li><b>Funcionamiento.</b> App instalable que funciona sin internet, programa portátil para Windows 7 a 11, respaldo y envío entre equipos.</li></ol>' +
  '<h3>Decisiones de diseño</h3><ul><li>Sin inteligencia artificial dentro de la app: todo sale de los libros y de reglas fijas.</li><li>Genérica para cualquier docente: no guarda datos de ninguna escuela.</li><li>Letra Arial de 14 puntos o más y colores firmes.</li><li>La app sugiere y el docente decide; todo se puede editar.</li></ul>' +
  '<h3>Referencias (APA, 7.ª edición)</h3>' + refLi(REF_NEXO) + '</section>';

V.colectivo = () => {
  const g = G(); const u = UI.col; if (!u.g) u.g = g.grado; const gr = +u.g;
  const planes = sh('planes'); const mine = { id: 'local', por: uid, grupo: g.nombre, grado: g.grado, asig: g.asig, t: Date.now() };
  const all = db ? planes.slice() : [mine];
  if (db && !planes.some(x => x.por === uid && x.gid === g.id)) all.push(Object.assign({ pend: 1 }, mine));
  const delG = all.filter(x => +x.grado === gr);
  const cnt = {}; delG.forEach(x => Object.keys(x.asig || {}).forEach(pid => { const p = PI[pid]; if (p && p.ct != null) cnt[p.ct] = (cnt[p.ct] || 0) + 1; }));
  const ejes = {}; delG.forEach(x => Object.keys(x.asig || {}).forEach(pid => { const p = PI[pid]; if (p) p.ej.forEach(e => ejes[e] = (ejes[e] || 0) + 1); }));
  const cs = CONT.map((c, i) => Object.assign({ i }, c)).filter(c => c.f === fase(gr));
  const val = sh('validaciones'); const baja = P.filter(p => p.g === gr && p.cf === 'Baja');
  const acu = sh('acuerdos'); const an = sh('analitico')['f' + fase(gr)] || {};
  return '<h1>Programa Analítico y codiseño del colectivo</h1>' + (db ? '<p>Lo que compartes aquí lo ven los docentes con acceso a esta app. Los datos de tus alumnos nunca se comparten.</p>' : '<p class="note">Estás usando la app sin cuenta: lo del colectivo se guarda solo en este equipo. Ábrela en claude.ai para compartir con otros docentes.</p>') +
    '<div class="row panel"><label>Grado' + sel('data-in="col.g"', GRADOS, gr) + '</label><button data-a="compartir">Compartir mi calendario de ' + esc(g.nombre) + '</button><button class="sec" data-a="docAnalitico">Programa Analítico de la Fase ' + fase(gr) + ' (Word)</button><button data-pdf="1" class="sec" data-a="docAnalitico">PDF</button></div>' +
    '<h2>Planeaciones compartidas de ' + grado(gr) + '</h2>' + (delG.length ? '<table class="stack"><thead><tr><th>Docente</th><th>Grupo</th><th class="n">Proyectos ubicados</th><th>Actualizado</th></tr></thead><tbody>' + delG.map(x => '<tr><td>' + (x.por ? '<span data-uid="' + esc(x.por) + '"></span>' : 'Tú') + '</td><td>' + esc(x.grupo) + (x.pend ? ' <span class="small muted">(sin compartir)</span>' : '') + '</td><td class="n">' + Object.keys(x.asig || {}).length + '</td><td>' + new Date(x.t || 0).toLocaleDateString('es-MX') + '</td></tr>').join('') + '</tbody></table>' : '<p>Aún nadie comparte planeaciones de este grado.</p>') +
    '<h2>Cobertura de ejes articuladores en lo planeado</h2><table class="stack"><thead><tr><th>Eje</th><th class="n">Proyectos planeados</th></tr></thead><tbody>' + EJES.map(e => '<tr><td>' + esc(e) + '</td><td class="n">' + (ejes[e] || 0) + '</td></tr>').join('') + '</tbody></table>' +
    '<h2 style="margin-top:18px">Cobertura de contenidos de la Fase ' + fase(gr) + '</h2><div class="scroll"><table class="stack"><thead><tr><th>Campo</th><th>Contenido</th><th>En los libros</th><th class="n">Planeados</th></tr></thead><tbody>' + cs.map(c => '<tr><td>' + chipC(c.c) + '</td><td>' + esc(c.t) + '</td><td>' + esc(c.cob) + '</td><td class="n' + (cnt[c.i] ? '' : ' conf-Baja') + '">' + (cnt[c.i] || 0) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<h2 style="margin-top:18px">Relaciones de confianza baja por validar en ' + grado(gr) + ' (' + baja.filter(p => !val[p.id] || val[p.id].estado === 'Sin revisar').length + ' de ' + baja.length + ' pendientes)</h2><table class="stack"><thead><tr><th>Proyecto</th><th>Contenido propuesto</th><th>Estado</th></tr></thead><tbody>' + baja.map(p => '<tr><td><a href="#" data-a="ficha" data-id="' + p.id + '">' + esc(p.t) + '</a></td><td>' + esc(p.ct != null ? CONT[p.ct].t : '') + '</td><td>' + esc((val[p.id] && val[p.id].estado) || 'Sin revisar') + '</td></tr>').join('') + '</tbody></table>' +
    '<h2 style="margin-top:18px">Lectura de la realidad y problemáticas de la Fase ' + fase(gr) + '</h2><div class="grid2"><label class="small">Lectura de la realidad de la escuela y la comunidad<textarea id="anl">' + esc(an.lectura || '') + '</textarea></label><label class="small">Problemáticas priorizadas por el colectivo<textarea id="anp">' + esc(an.problematicas || '') + '</textarea></label></div><button class="sec" data-a="guardarAnalitico">Guardar</button>' +
    '<h2 style="margin-top:18px">Acuerdos de codiseño</h2><div class="panel"><div class="row"><label style="flex:1 1 300px">Contenido o problemática<input id="acT"></label><label>Grados<input id="acG" value="' + grado(gr) + '" style="width:8em"></label><label>Fecha<input type="date" id="acF" value="' + iso(new Date()) + '"></label></div><label class="small">Decisión del colectivo<textarea id="acD" style="min-height:60px"></textarea></label><button data-a="acuerdo">Agregar acuerdo</button></div>' +
    (acu.length ? '<table class="stack"><thead><tr><th>Fecha</th><th>Contenido o problemática</th><th>Grados</th><th>Decisión</th><th></th></tr></thead><tbody>' + acu.map(a => '<tr><td>' + esc(a.fecha) + '</td><td>' + esc(a.tema) + '</td><td>' + esc(a.grados) + '</td><td>' + esc(a.decision) + '</td><td><button class="del sm" data-a="borrarAcuerdo" data-id="' + esc(a.id) + '">Quitar</button></td></tr>').join('') + '</tbody></table>' : '<p>Sin acuerdos registrados.</p>');
};

const STOP = new Set('para como sobre entre desde hasta donde cuando porque todos todas nuestra nuestro nuestros nuestras este esta estos estas otros otras ellos ellas libro libros proyecto proyectos'.split(' '));
const words = s => new Set(norm(s).split(' ').filter(w => w.length > 3 && !STOP.has(w)));
V.ayuda = () => '<h1>Ayuda rápida</h1><ol>' + [
  ['Grupo y alumnos', 'Crea tu grupo, elige el grado y la jornada, agrega a tus alumnos y marca las condiciones de tu aula. Con eso la app propone alternativas a las actividades del libro.'],
  ['Calendario', 'Ajusta el horario semanal: cada bloque de un campo formativo avanza una sesión de su proyecto. Revisa la «Guía para decidir qué priorizar» si algún proyecto no cabe.'],
  ['Planeación', 'Elige la quincena y el proyecto. En cada sesión marca la actividad del libro que harás y, si la necesitas, una alternativa. Descarga en Excel, Word o PDF.'],
  ['Evaluación', 'Registra la rúbrica de cada alumno y agrega fotos como evidencia.'],
  ['Calificaciones', 'Las rúbricas y tus criterios forman la calificación de cada campo por trimestre. Descárgala en Excel.'],
  ['Programa analítico', 'Revisa el trimestre: la app avisa qué proyectos faltan por planear y lo descarga en Word o PDF.'],
  ['Respaldo', 'Descarga un respaldo cada semana. Para pasar tu trabajo a otro equipo usa «Enviar a otro equipo» y «Recibir de otro equipo».']
].map(x => '<li><b><a href="#' + norm(x[0]).split(' ')[0].replace('programa', 'analitico') + '">' + x[0] + '</a>.</b> ' + x[1] + '</li>').join('') + '</ol><p class="small muted">Todo funciona sin internet. Ninguna parte de la app usa inteligencia artificial: las actividades salen de los libros y las alternativas de reglas fijas.</p>';
V.respaldo = () => '<h1>Respaldo y datos</h1><p>Estado: <b>' + esc($('#sync').textContent) + '</b>.</p>' + (db ? '<p>Tu trabajo se guarda en tu cuenta y también en este equipo, así que sigues trabajando aunque se vaya la señal: al volver la conexión se sincroniza.</p>' : '<p>Tu trabajo se guarda en este navegador. Descarga un respaldo con frecuencia y cárgalo en otro equipo si cambias de computadora.</p>') +
  '<div class="row"><button data-a="respaldo">Descargar respaldo completo</button><label class="sec" style="display:inline-flex;align-items:center;gap:8px;border:2px solid var(--pri);border-radius:6px;padding:8px 14px;color:var(--pri);font-weight:bold;cursor:pointer;min-height:44px">Cargar un respaldo<input type="file" accept=".json,application/json" id="imp" style="display:none"></label></div>' +
  '<section class="card"><h2>Pasar tu trabajo entre el celular y la computadora</h2><ol><li>En el equipo donde trabajaste, pulsa <b>Enviar a otro equipo</b>. En el celular se abre el menú para compartir (WhatsApp, correo, Drive, Bluetooth o compartir con dispositivos cercanos); en la computadora se descarga el archivo.</li><li>En el otro equipo, pulsa <b>Recibir de otro equipo</b> y elige ese archivo. La app conserva lo más reciente de cada equipo, así que no se pierde lo que hiciste en ninguno de los dos.</li></ol>' + (db ? '<p class="small muted">En esta versión en línea, si entras con tu cuenta en los dos equipos, tu trabajo ya se sincroniza solo.</p>' : '') + '<div class="row"><button data-a="enviarEquipo">Enviar a otro equipo</button><label class="sec" style="display:inline-flex;align-items:center;gap:8px;border:2px solid var(--pri);border-radius:6px;padding:8px 14px;color:var(--pri);font-weight:bold;cursor:pointer;min-height:44px">Recibir de otro equipo<input type="file" accept=".json,application/json" id="impU" style="display:none"></label></div></section>' +
  '<p class="small muted">El respaldo es un archivo .json con todo lo capturado: grupos, horario, planeaciones, rúbricas, calificaciones, programa analítico y las fotos de evidencia. Al cargarlo en otro equipo, en el navegador o en el programa de Windows, se recupera todo.</p><h2 style="margin-top:20px">Fuentes y supuestos</h2><ul><li>SEP. Libros de Texto Gratuitos de 1.º a 6.º: Proyectos de Aula, Proyectos Escolares y Proyectos Comunitarios (427 proyectos). El texto se muestra para uso educativo, con libro y página.</li><li>SEP. Programas Sintéticos de las Fases 3, 4 y 5 (247 contenidos y sus PDA por grado).</li><li>SEP. Calendario escolar 2026-2027 de educación básica (185 días).</li><li>CAST (2024). Pautas del Diseño Universal para el Aprendizaje 3.0.</li><li>Documento «Posibilidades de uso de los Libros de Texto Gratuitos. Fase 3»: se usa para confirmar relaciones de 1.º y 2.º.</li></ul>' +
  '<p>Sesiones por proyecto: el catálogo estima cuánto tiempo pide cada proyecto (mitad por sus páginas y mitad por sus palabras, comparadas con el promedio del grado, y un poco más si es comunitario) para cada jornada. La app convierte ese tiempo en sesiones con la duración de los bloques de tu horario para ese campo formativo, entre 4 y 10 sesiones como tope (entre más sesiones tiene un proyecto, menos tiempo queda para los de otros campos), y tú puedes ajustar cada proyecto dentro de ese rango. La relación proyecto-contenido es una estimación con confianza alta, media o baja, que el colectivo valida en la app.</p><p class="small muted">Versión del catálogo: ' + esc(CAT.v) + '.</p>';

/* ---------- acciones ---------- */
const LIBK = { NS: 'Nuestros saberes', ML: 'Múltiples lenguajes', TP: 'Trazos y palabras', TN: 'Trazos y números' };
const LB = {};
async function libros(g) { if (LB[g]) return LB[g]; if (window.__LIB && window.__LIB[g]) return LB[g] = window.__LIB[g]; return LB[g] = await getJSON('data/libros-' + g + '.json', 'Cargando los libros de ' + grado(g) + ':'); }
const relDe = p => (CAT.rel && CAT.rel[p.id]) || [];
const relTxt = p => relDe(p).map(r => LIBK[r[0]] + ': «' + r[1] + '», p. ' + r[2]).join('\n');
const relHTML = p => { const r = relDe(p); return r.length ? '<details><summary>Páginas relacionadas de los otros libros (' + r.length + ')</summary><ul>' + r.map(x => '<li><a href="#libros" data-a="irLibro" data-g="' + p.g + '" data-b="' + x[0] + '" data-p="' + x[2] + '">' + esc(LIBK[x[0]]) + ': «' + esc(x[1]) + '», p. ' + x[2] + '</a></li>').join('') + '</ul><p class="small muted">Sugeridas por las palabras que el proyecto y cada tema comparten. Revísalas antes de usarlas.</p></details>' : ''; };
V.libros = () => {
  const g = G(); const u = UI.lib || (UI.lib = { g: g.grado, b: '', p: null, q: '' });
  const lst = (CAT.libros && CAT.libros[u.g]) || [];
  if (!lst.some(x => x[0] === u.b)) u.b = lst[0] ? lst[0][0] : '';
  let h = '<h1>Nuestros saberes, Múltiples lenguajes y Trazos</h1><div class="row panel"><label>Grado' + sel('data-in="lib.g"', GRADOS, u.g) + '</label><label style="flex:1 1 300px">Libro' + sel('data-in="lib.b"', lst.map(x => [x[0], x[1]]), u.b) + '</label><label style="flex:1 1 220px">Buscar en el libro<input type="search" data-in="lib.q" value="' + esc(u.q) + '"></label></div>' +
    (+u.g === 1 ? '<p class="small muted">Falta en los archivos Trazos y números de 1.º.</p>' : '');
  const books = LB[u.g];
  if (!books) { libros(+u.g).then(() => { if (cur === 'libros') render(); }).catch(() => toast('No se pudieron cargar los libros.')); return h + '<p>Cargando…</p>'; }
  const b = books.find(x => x.id === u.b); if (!b) return h;
  const qn = norm(u.q);
  if (qn) { const hits = b.pg.map((pg, i) => [i, pg]).filter(([, pg]) => norm(pg[1].join(' ')).includes(qn)).slice(0, 60);
    return h + '<p><b>' + hits.length + '</b> páginas con «' + esc(u.q) + '».</p><ul>' + hits.map(([i, pg]) => { const t = pg[1].join(' '); const k = norm(t).indexOf(qn); return '<li><a href="#" data-a="libPag" data-i="' + i + '">' + esc(pg[0]) + '</a>: ' + esc(t.slice(Math.max(0, k - 60), k + 120)) + '…</li>'; }).join('') + '</ul>'; }
  const pi = u.p != null ? u.p : null;
  h += '<div class="grid2"><section class="card"><h2>Índice</h2>' + (b.idx.length ? '<ul class="idx">' + b.idx.map(e => '<li><a href="#" data-a="libIr" data-p="' + e[2] + '">' + (e[0] ? '<b>(' + e[0] + ')</b> ' : '') + esc(e[1]) + '</a> <span class="small muted">p. ' + e[2] + '</span></li>').join('') + '</ul>' : '<p class="small muted">Este libro no trae índice en la transcripción; usa la búsqueda o recorre las páginas.</p>') + '</section>';
  const i = pi == null ? 0 : pi; const pg = b.pg[i];
  h += '<section class="card book"><div class="row"><button class="sm sec" data-a="libPag" data-i="' + Math.max(0, i - 1) + '"' + (i ? '' : ' disabled') + '>← Anterior</button><b style="align-self:center">' + esc(pg[0]) + '</b><button class="sm sec" data-a="libPag" data-i="' + Math.min(b.pg.length - 1, i + 1) + '"' + (i < b.pg.length - 1 ? '' : ' disabled') + '>Siguiente →</button></div>' + pg[1].map(t => '<p>' + esc(t) + '</p>').join('') + '<p class="small muted">Fuente: SEP, ' + esc(b.t) + ' (transcripción adaptada).</p></section></div>';
  return h;
};
const pgIdx = (b, n) => { let best = 0; b.pg.forEach((pg, i) => { const m = /(\d+)/.exec(pg[0]); if (m && +m[1] <= n) best = i; }); return best; };
const A_libPag = el => { UI.lib.p = +el.dataset.i; UI.lib.q = ''; render(); };
const A_libIr = el => { const u = UI.lib; const b = LB[u.g].find(x => x.id === u.b); u.p = pgIdx(b, +el.dataset.p); render(); };
const A_irLibro = async el => { A.cerrar(); UI.lib = { g: +el.dataset.g, b: el.dataset.b, p: null, q: '' }; try { const bs = await libros(+el.dataset.g); const b = bs.find(x => x.id === el.dataset.b); if (b) UI.lib.p = pgIdx(b, +el.dataset.p); } catch (e) { } location.hash = '#libros'; if (cur === 'libros') render(); };

/* ---------- autoría ---------- */
const AUTOR = 'Profr. Eduardo Kantún Martínez';
const pie = () => '<footer class="autor"><b>Nexo Curricular</b> · Diseño pedagógico y autoría: ' + esc(AUTOR) + ' · Desarrollado en colaboración con Claude (Anthropic) · Aportes de investigación: ChatGPT «Luna» · Fuentes: SEP, Libros de Texto Gratuitos y Programa Sintético · <a href="#autoria">Autoría y referencias</a>.</footer>';

/* ---------- trimestres ---------- */
const TRIM_DEF = ['2026-11-13', '2027-03-05'];
const TRIMN = ['Primer trimestre', 'Segundo trimestre', 'Tercer trimestre'];
const trimCortes = () => (core().cal && core().cal.trim) || TRIM_DEF;
const trimDe = q => { const c = trimCortes(), f = iso(q.ini); return f <= c[0] ? 0 : f <= c[1] ? 1 : 2; };
const qsTrim = t => quincenas().filter(q => trimDe(q) === t);
const trimHoy = () => { const q = quincenas()[qHoy()]; return q ? trimDe(q) : 0; };
function trimEstado(g, t) {
  const pids = [...new Set(qsTrim(t).flatMap(q => activos(g, q.i).map(x => x.pid)))];
  const hechos = pids.filter(id => { const pl = getPlan(g, id); return pl && pl.ses && pl.ses.length; });
  return { pids, hechos, falta: pids.filter(id => !hechos.includes(id)) };
}
const pidsTrimCampo = (g, t, c) => { const qs = new Set(qsTrim(t).map(q => q.i)); return Object.entries(crono(g).T).filter(([pid, a]) => PI[pid].c === c && a.some(x => qs.has(x.q))).map(([pid]) => pid); };

/* ---------- fotos de evidencia (IndexedDB, solo en este equipo y en el respaldo) ---------- */
let FOT = [];
const FDB = (() => { let p; return () => p || (p = new Promise((ok, ko) => { const r = indexedDB.open('nexo-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); })); })();
async function fotoTx(mode, fn) { const d = await FDB(); return new Promise((ok, ko) => { const t = d.transaction('f', mode); const r = fn(t.objectStore('f')); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }); }
const fotoPut = o => fotoTx('readwrite', s => s.put(o));
const fotoDel = id => fotoTx('readwrite', s => s.delete(id));
const fotosTodas = () => fotoTx('readonly', s => s.getAll());
async function cargarFotos() { try { FOT = (await fotosTodas()) || []; } catch (e) { FOT = []; } }
function comprimir(file) {
  return new Promise((ok, ko) => {
    const fr = new FileReader(); fr.onerror = () => ko(fr.error);
    fr.onload = () => { const im = new Image(); im.onerror = ko; im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.72)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
async function agregarFotos(files, gid, pid, aid) {
  let n = 0;
  for (const f of [...files].slice(0, 12)) { try { const data = await comprimir(f); const o = { id: uidGen('f'), gid, pid, aid, fecha: iso(new Date()), nota: '', data }; await fotoPut(o); FOT.push(o); n++; } catch (e) { } }
  toast(n ? n + (n > 1 ? ' fotos guardadas' : ' foto guardada') + ' en este equipo.' : 'No se pudo leer la imagen.'); render();
}

/* ---------- calificaciones ---------- */
const CRIT0 = [['Participación activa y trabajo colaborativo', 40, 'man'], ['Evidencias de aprendizaje y/o entregables', 30, 'rub'], ['Evaluación cognitiva de los aprendizajes', 20, 'man'], ['Construcción emocional y social', 10, 'man']];
const CAMPOH = ['Lenguajes', 'Saberes', 'Ética', 'Humano y Comunitario'];
function calCfg(g) {
  g.cal = g.cal || {};
  if (!g.cal.cfg) g.cal.cfg = { crit: [0, 1, 2, 3].map(() => CRIT0.map(x => x.slice())), esp: { 0: ['Inglés', 50], 3: ['Educación Física', 50] }, lect: 0, corr: 0, lectN: 'Punto extra en Lenguajes', corrN: 'Punto extra al campo más bajo', max: 10, min: 5, dec: 1, niv: [6, 7.5, 9, 10] };
  const k = g.cal.cfg; if (k.lectN == null) k.lectN = 'Punto extra en Lenguajes'; if (k.corrN == null) k.corrN = 'Punto extra al campo más bajo';
  g.cal.t = g.cal.t || {}; return g.cal.cfg;
}
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const r2 = (v, d) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
const datoAl = (g, t, aid) => { calCfg(g); const T = g.cal.t[t] = g.cal.t[t] || {}; return T[aid] = T[aid] || { man: {}, esp: {}, lect: false, corr: false }; };
function rubAuto(g, t, a, c) {
  const cf = calCfg(g); const vs = [];
  pidsTrimCampo(g, t, c).forEach(pid => { const pl = getPlan(g, pid); const v = pl && pl.rub && pl.rub.val[a.id]; if (v) { const xs = v.filter(Boolean).map(k => cf.niv[k - 1]); if (xs.length) vs.push(xs.reduce((x, y) => x + y, 0) / xs.length); } });
  return vs.length ? r2(vs.reduce((x, y) => x + y, 0) / vs.length, 2) : null;
}
function califAl(g, t, a) {
  const cf = calCfg(g), d = datoAl(g, t, a.id); const res = [];
  for (let c = 0; c < 4; c++) {
    const cr = cf.crit[c]; const sw = cr.reduce((s, k) => s + (+k[1] || 0), 0);
    const vals = cr.map((k, i) => { const m = num((d.man[c] || [])[i]); if (k[2] === 'rub') { const r = rubAuto(g, t, a, c); return r != null ? r : m; } return m; });
    const tit = vals.every(v => v != null) && sw === 100 ? cr.reduce((s, k, i) => s + vals[i] * k[1], 0) / 100 : null;
    const es = cf.esp[c]; const e = es ? num(d.esp[c]) : null;
    const base = tit == null ? null : es ? (e == null ? null : (tit * es[1] + e * (100 - es[1])) / 100) : tit;
    res.push({ vals, tit, e, base, lect: c === 0 && d.lect ? +cf.lect : 0, corr: 0, sw });
  }
  if (d.corr && res.every(r => r.base != null)) { let lo = 0; res.forEach((r, i) => { if (r.base + r.lect < res[lo].base + res[lo].lect) lo = i; }); res[lo].corr = +cf.corr; }
  res.forEach(r => r.fin = r.base == null ? null : r2(Math.min(cf.max, Math.max(cf.min, r.base + r.lect + r.corr)), cf.dec));
  const prom = res.every(r => r.fin != null) ? r2(res.reduce((s, r) => s + r.fin, 0) / 4, cf.dec) : null;
  return { res, prom, d };
}
const fx = (v, d = 1) => v == null ? '—' : (+v).toFixed(d);
V.calificaciones = () => {
  const g = G(), cf = calCfg(g); const u = UI.calf || (UI.calf = { t: trimHoy(), c: 0 }); const t = +u.t, c = +u.c;
  let h = '<h1>Calificaciones: ' + TRIMN[t].toLowerCase() + '</h1><div class="row panel"><label>Trimestre' + sel('data-in="calf.t"', TRIMN.map((n, i) => [i, n]), t) + '</label><div class="row" role="group" aria-label="Campo formativo">' + CAMPOS.map((n, i) => '<button class="sm ' + (i === c ? '' : 'sec') + '" data-a="calCampo" data-c="' + i + '">' + esc(CAB[i]) + '</button>').join('') + '</div><button data-a="xlsCal">Descargar calificaciones (Excel)</button></div>';
  if (!g.alumnos.length) return h + '<p class="note">Agrega alumnos en <a href="#grupo">Grupo y alumnos</a> para calificar.</p>';
  const cr = cf.crit[c]; const sw = cr.reduce((s, k) => s + (+k[1] || 0), 0); const es = cf.esp[c];
  h += '<p class="small muted">Los criterios marcados «rúbrica» toman solos el promedio de las rúbricas de los proyectos de ' + esc(CAMPOS[c]) + ' de este trimestre (' + cf.niv.map((v, i) => NIV[i] + ' = ' + v).join(', ') + '). Si un alumno no tiene rúbrica capturada, escribe la calificación a mano. Calificaciones de 0 a 10.</p>' + (sw !== 100 ? '<p class="note warn">Los pesos de ' + esc(CAMPOS[c]) + ' suman ' + sw + ' %. Deben sumar 100 % (en «Ponderación y reglas», abajo).</p>' : '');
  h += '<p class="sh small">' + cr.map((k, i) => '<b>C' + (i + 1) + '</b> ' + esc(k[0])).join(' · ') + '</p><p class="small muted">Escribe y pulsa Enter para bajar al siguiente alumno, o Tab para pasar a la siguiente columna.</p>';
  h += '<div class="scroll"><table class="calif"><thead><tr><th>No.</th><th>Alumna / alumno</th>' + cr.map((k, i) => '<th title="' + esc(k[0]) + '"><span class="lg">' + esc(k[0]) + ' (' + k[1] + ' %)</span><span class="sh">C' + (i + 1) + ' (' + k[1] + ' %)</span>' + (k[2] === 'rub' ? '<br><span class="small">rúbrica</span>' : '') + '</th>').join('') + '<th>Promedio del titular</th>' + (es ? '<th>' + esc(es[0]) + '</th><th>Titular + ' + esc(es[0]) + '</th>' : '') + (c === 0 && +cf.lect ? '<th>' + esc(cf.lectN) + ' (+' + cf.lect + ')</th>' : '') + (+cf.corr ? '<th>' + esc(cf.corrN) + '</th>' : '') + '<th>Final del campo</th><th>Estado</th></tr></thead><tbody>' +
    g.alumnos.map((a, ai) => { a.id = a.id || uidGen('a'); const R0 = califAl(g, t, a); const r = R0.res[c]; const d = R0.d;
      return '<tr><td class="n">' + (ai + 1) + '</td><td>' + esc(a.n) + '</td>' + cr.map((k, i) => { const au = k[2] === 'rub' ? rubAuto(g, t, a, c) : null; return '<td>' + (au != null ? '<b>' + fx(au, 2) + '</b>' : '<input type="number" min="0" max="10" step="0.1" data-cm="' + t + '.' + a.id + '.' + c + '.' + i + '" value="' + esc((d.man[c] || [])[i] ?? '') + '" aria-label="' + esc(k[0]) + '">') + '</td>'; }).join('') +
        '<td class="n">' + fx(r.tit, 2) + '</td>' + (es ? '<td><input type="number" min="0" max="10" step="0.1" data-ce="' + t + '.' + a.id + '.' + c + '" value="' + esc(d.esp[c] ?? '') + '" aria-label="' + esc(es[0]) + '"></td><td class="n">' + fx(r.base, 2) + '</td>' : '') +
        (c === 0 && +cf.lect ? '<td><input type="checkbox" data-cl="' + t + '.' + a.id + '"' + (d.lect ? ' checked' : '') + ' aria-label="' + esc(cf.lectN) + '"></td>' : '') + (+cf.corr ? '<td class="n">' + (r.corr ? '+' + r.corr : '') + '</td>' : '') + '<td class="n fin">' + fx(r.fin, cf.dec) + '</td><td>' + (r.fin != null ? '<span class="ok">Completo</span>' : '<span class="pend">Pendiente</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  h += '<h2 style="margin-top:18px">Concentrado del ' + TRIMN[t].toLowerCase() + '</h2><div class="scroll"><table class="calif"><thead><tr><th>No.</th><th>Alumna / alumno</th>' + CAB.map((n, i) => '<th class="hc' + i + '">' + n + '</th>').join('') + '<th>Promedio</th>' + (+cf.corr ? '<th>' + esc(cf.corrN) + '</th>' : '') + '<th>Estado</th></tr></thead><tbody>' +
    g.alumnos.map((a, ai) => { const R0 = califAl(g, t, a); return '<tr><td class="n">' + (ai + 1) + '</td><td>' + esc(a.n) + '</td>' + R0.res.map(r => '<td class="n">' + fx(r.fin, cf.dec) + '</td>').join('') + '<td class="n fin">' + fx(R0.prom, cf.dec) + '</td>' + (+cf.corr ? '<td><input type="checkbox" data-cc="' + t + '.' + a.id + '"' + (R0.d.corr ? ' checked' : '') + ' aria-label="' + esc(cf.corrN) + '"> <span class="small muted">+' + cf.corr + ' al campo más bajo</span></td>' : '') + '<td>' + (R0.prom != null ? '<span class="ok">Completo</span>' : '<span class="pend">Pendiente</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  h += '<details class="card"><summary>Ponderación y reglas</summary>' + CAMPOS.map((n, ci) => '<h3 class="c' + ci + '">' + esc(n) + '</h3><table><thead><tr><th>Criterio</th><th>Peso (%)</th><th>Se obtiene de</th></tr></thead><tbody>' + cf.crit[ci].map((k, i) => '<tr><td><input data-cn="' + ci + '.' + i + '" value="' + esc(k[0]) + '" style="width:100%" aria-label="Criterio"></td><td><input type="number" min="0" max="100" data-cw="' + ci + '.' + i + '" value="' + k[1] + '" style="width:6em" aria-label="Peso"></td><td>' + sel('data-cs="' + ci + '.' + i + '" aria-label="Fuente"', [['man', 'Captura manual'], ['rub', 'Rúbricas de los proyectos']], k[2]) + '</td></tr>').join('') + '</tbody></table>' +
      (cf.esp[ci] ? '<div class="row"><label>Asignatura que promedia<input data-cesn="' + ci + '" value="' + esc(cf.esp[ci][0]) + '"></label><label>Peso del titular (%)<input type="number" min="0" max="100" data-cesw="' + ci + '" value="' + cf.esp[ci][1] + '" style="width:6em"></label></div>' : '')).join('') +
    '<div class="row" style="margin-top:12px"><label>Extra opcional en Lenguajes<input data-cfgt="lectN" value="' + esc(cf.lectN) + '" aria-label="Nombre del extra en Lenguajes"></label><label>Puntos<input type="number" step="0.5" min="0" max="2" data-cfg="lect" value="' + cf.lect + '" style="width:6em"></label><label>Extra opcional al campo más bajo<input data-cfgt="corrN" value="' + esc(cf.corrN) + '" aria-label="Nombre del extra al campo más bajo"></label><label>Puntos<input type="number" step="0.5" min="0" max="2" data-cfg="corr" value="' + cf.corr + '" style="width:6em"></label></div><div class="row"><label>Calificación máxima<input type="number" data-cfg="max" value="' + cf.max + '" style="width:6em"></label><label>Mínima en boleta<input type="number" data-cfg="min" value="' + cf.min + '" style="width:6em"></label><label>Decimales<input type="number" min="0" max="2" data-cfg="dec" value="' + cf.dec + '" style="width:5em"></label></div>' +
    '<div class="row"><b style="align-self:center">Valor de cada nivel de la rúbrica:</b>' + NIV.map((n, i) => '<label>' + n + '<input type="number" step="0.5" min="0" max="10" data-cniv="' + i + '" value="' + cf.niv[i] + '" style="width:6em"></label>').join('') + '</div>' +
    '<p class="small muted">Cálculo: promedio del titular = suma de (criterio × peso) ÷ 100. En Lenguajes y De lo humano se promedia con la asignatura de la especialista según el peso indicado. Si activas puntos extra (por defecto valen 0 y no aparecen), el primero se suma solo en Lenguajes y el segundo una vez, al campo con menor calificación (en empate, en el orden Lenguajes, Saberes, Ética, De lo humano). Tú decides si los usas y cómo se llaman. El resultado queda entre la mínima y la máxima.</p></details>';
  return h;
};
function libroCalif(g, t) {
  const cf = calCfg(g), S = XST; const hojas = [];
  const I = Hoja('Instrucciones', [4, 34, 16, 70], false);
  I.fila([null, ['FORMATO DE CAPTURA DE CALIFICACIONES POR CAMPO FORMATIVO', S.tit, 3]], { min: 30 });
  I.fila([null, [g.nombre + ' · ' + grado(g.grado) + ' · ' + TRIMN[t] + ' · Ciclo escolar ' + cicloTxt(), S.txt, 3]]);
  [['CÓMO SE CALCULA', S.sub], ['a) Promedio del titular = suma de (calificación de cada criterio × su peso) ÷ 100. Necesita todos los criterios capturados.', S.txt], ['b) Los criterios «rúbrica» toman el promedio de las rúbricas de los proyectos del campo en el trimestre: ' + cf.niv.map((v, i) => NIV[i] + ' = ' + v).join(', ') + '.', S.txt], ['c) ' + Object.entries(cf.esp).map(([c, e]) => CAMPOS[c] + ': (titular × ' + e[1] + ' % + ' + e[0] + ' × ' + (100 - e[1]) + ' %)').join('; ') + '.', S.txt], ['d) Puntos extra opcionales: ' + (+cf.lect || +cf.corr ? [+cf.lect ? cf.lectN + ' +' + cf.lect + ' en Lenguajes' : '', +cf.corr ? cf.corrN + ' +' + cf.corr + ' una sola vez, al campo con menor calificación' : ''].filter(Boolean).join('; ') : 'no se usan') + '.', S.txt], ['e) El resultado se limita a ' + cf.max + ', no baja de ' + cf.min + ' y se redondea a ' + cf.dec + ' decimal(es).', S.txt], ['Calculado con Nexo Curricular · Diseño pedagógico y autoría: ' + AUTOR + ' · Desarrollado en colaboración con Claude (Anthropic).', S.nota]].forEach(([x, st]) => I.fila([null, [x, st, 3]]));
  hojas.push(I);
  const Cf = Hoja('Configuración', [32, 46, 12, 30], false);
  Cf.fila([['CONFIGURACIÓN', S.tit, 4]], { min: 30 });
  [['Ciclo escolar', cicloTxt()], ['Periodo', TRIMN[t]], ['Grado y grupo', grado(g.grado) + ' · ' + g.nombre]].forEach(([a, b]) => Cf.fila([[a, S.etq], [b, S.txt, 3]]));
  Cf.fila([['Campo formativo', S.th], ['Criterio de evaluación', S.th], ['Peso (%)', S.th], ['Se obtiene de', S.th]]);
  cf.crit.forEach((cr, c) => cr.forEach(k => Cf.fila([[CAMPOS[c], S['c' + c]], [k[0], S.txt], [String(k[1]), S.txtC], [k[2] === 'rub' ? 'Rúbricas de los proyectos' : 'Captura del docente', S.txt]])));
  Object.entries(cf.esp).forEach(([c, e]) => Cf.fila([[CAMPOS[c], S['c' + c]], ['Promedia con ' + e[0], S.txt], [e[1] + ' / ' + (100 - e[1]), S.txtC], ['Titular / especialista', S.txt]]));
  hojas.push(Cf);
  const Al = Hoja('Alumnos', [6, 50], false); Al.fila([['LISTA DEL GRUPO', S.tit, 2]]); Al.fila([['NL', S.th], ['Nombre completo', S.th]]); g.alumnos.forEach((a, i) => Al.fila([[String(i + 1), S.txtC], [a.n, S.txt]])); hojas.push(Al);
  const RR = g.alumnos.map(a => califAl(g, t, a));
  CAMPOS.forEach((n, c) => {
    const es = cf.esp[c]; const cr = cf.crit[c];
    const cols = [6, 36].concat(cr.map(() => 16), [12], es ? [13, 13] : [], c === 0 && +cf.lect ? [13] : [], +cf.corr ? [13] : [], [14, 16]);
    const H = Hoja(CAMPOH[c], cols);
    H.fila([[n.toUpperCase(), S['c' + c], cols.length]], { min: 28 }); H.fila([['Grupo: ' + g.nombre + ' · ' + TRIMN[t], S.txt, cols.length]]);
    H.fila([['No.', S.th], ['Alumna / alumno', S.th], ...cr.map(k => [k[0] + ' (' + k[1] + ' %)', S.th]), ['Promedio del titular', S.th], ...(es ? [['Calificación de ' + es[0], S.th], ['Promedio titular + ' + es[0], S.th]] : []), ...(c === 0 && +cf.lect ? [[cf.lectN, S.th]] : []), ...(+cf.corr ? [[cf.corrN, S.th]] : []), ['CALIFICACIÓN FINAL DEL CAMPO', S.etq], ['Estado', S.th]]);
    g.alumnos.forEach((a, i) => { const r = RR[i].res[c]; H.fila([[String(i + 1), S.txtC], [a.n, S.txt], ...r.vals.map(v => [v == null ? '' : fx(v, 2), S.txtC]), [r.tit == null ? '' : fx(r.tit, 2), S.txtC], ...(es ? [[r.e == null ? '' : fx(r.e, 1), S.txtC], [r.base == null ? '' : fx(r.base, 2), S.txtC]] : []), ...(c === 0 && +cf.lect ? [[r.lect ? '+' + r.lect : '0', S.txtC]] : []), ...(+cf.corr ? [[r.corr ? '+' + r.corr : '0', S.txtC]] : []), [r.fin == null ? '' : fx(r.fin, cf.dec), S.mom], [r.fin == null ? 'Pendiente' : 'Completo', S.txtC]]); });
    hojas.push(H);
  });
  const Co = Hoja('Concentrado', [6, 36, 16, 16, 16, 16, 14, 14]);
  Co.fila([['CONCENTRADO DE CALIFICACIONES POR CAMPO FORMATIVO', S.tit, 8]], { min: 30 }); Co.fila([['Grupo: ' + g.nombre + ' · ' + TRIMN[t] + ' · Ciclo escolar ' + cicloTxt(), S.txt, 8]]);
  Co.fila([['No.', S.th], ['Alumna / alumno', S.th], ...CAMPOS.map((n, i) => [n, S['c' + i]]), ['Promedio de los cuatro campos', S.etq], ['Estado', S.th]]);
  g.alumnos.forEach((a, i) => Co.fila([[String(i + 1), S.txtC], [a.n, S.txt], ...RR[i].res.map(r => [r.fin == null ? '' : fx(r.fin, cf.dec), S.txtC]), [RR[i].prom == null ? '' : fx(RR[i].prom, cf.dec), S.mom], [RR[i].prom == null ? 'Pendiente' : 'Completo', S.txtC]]));
  hojas.push(Co);
  return xlsx(hojas);
}

/* ---------- programa analítico del grupo por trimestre ---------- */
V.analitico = () => {
  const g = G(); const u = UI.an || (UI.an = { t: trimHoy() }); const t = +u.t; const E = trimEstado(g, t); const qs = qsTrim(t);
  g.an = g.an || {}; const A0 = g.an[t] = g.an[t] || { lectura: '', problematicas: '', notas: '' };
  let h = '<h1>Programa analítico del grupo</h1><div class="row panel"><label>Trimestre' + sel('data-in="an.t"', TRIMN.map((n, i) => [i, n]), t) + '</label><span style="align-self:center">' + (qs.length ? 'Quincenas ' + (qs[0].i + 1) + ' a ' + (qs[qs.length - 1].i + 1) + ' · ' + fmt(qs[0].ini) + ' a ' + fmt(qs[qs.length - 1].fin) : 'Sin quincenas') + '</span><button data-a="docAnG">Trimestre en Word</button><button data-pdf="1" data-a="docAnG">Trimestre en PDF</button><button class="sec" data-a="docAnG" data-todo="1">Ciclo completo en Word</button><button class="sec" data-pdf="1" data-a="docAnG" data-todo="1">Ciclo completo en PDF</button></div>';
  h += (E.falta.length ? '<div class="note warn"><b>El trimestre aún no está planeado completo: ' + E.hechos.length + ' de ' + E.pids.length + ' proyectos tienen secuencia.</b> El programa analítico pide planear todo el trimestre. Puedes descargar lo que llevas; el documento marcará lo que falta.<br><button class="sm" data-a="completarTrim" style="margin-top:8px">Generar las ' + E.falta.length + ' propuestas que faltan</button></div>' : '<div class="note"><b>Trimestre planeado completo:</b> los ' + E.pids.length + ' proyectos tienen secuencia.</div>');
  const cx = anCtx(g);
  h += '<details class="card"' + (ETAPA1.some(([k]) => cx[k]) ? '' : ' open') + '><summary><b>Etapa 1. Lectura de la realidad</b> (vale para todo el ciclo)</summary><div class="grid2">' + ETAPA1.map(([k, n]) => '<label class="small">' + esc(n) + '<textarea data-anc="' + k + '" style="min-height:90px" placeholder="' + esc(k === 'interno' ? g.diag.grupo || '' : k === 'social' ? g.diag.comunidad || '' : '') + '">' + esc(cx[k] || '') + '</textarea></label>').join('') + '</div></details>';
  h += '<h2>Etapa 2. Contextualización por mes</h2>' + mesesTrim(t).map(k => { const m = anMes(g, k); const ps = pidsMes(g, k); return '<section class="card"><h3>' + mesNom(k) + '</h3><div class="grid2"><label class="small">Situación-problema<input data-anm="' + k + '.sit" value="' + esc(m.sit) + '" placeholder="' + esc(A0.problematicas || '') + '"></label><label class="small">Valor del mes<input data-anm="' + k + '.valor" value="' + esc(m.valor) + '"></label></div><label class="small">Codiseño<textarea data-anm="' + k + '.cod" style="min-height:60px">' + esc(m.cod) + '</textarea></label><p class="small"><b>Proyectos con sesiones este mes:</b> ' + (ps.map(id => '<a href="#" data-a="ficha" data-id="' + id + '">' + esc(PI[id].t) + '</a> (' + esc(CAB[PI[id].c]) + ')').join('; ') || '—') + '</p></section>'; }).join('');
  h += '<details><summary>Notas generales del trimestre</summary><div class="grid2"><label class="small">Primer plano: lectura de la realidad del grupo y la comunidad<textarea data-ant="lectura" style="min-height:110px" placeholder="' + esc(g.diag.grupo || 'Intereses, necesidades, saberes y forma de trabajo del grupo') + '">' + esc(A0.lectura) + '</textarea></label><label class="small">Problemáticas que atiende este trimestre<textarea data-ant="problematicas" style="min-height:110px">' + esc(A0.problematicas) + '</textarea></label></div><label class="small">Acuerdos de codiseño y notas del trimestre<textarea data-ant="notas" style="min-height:90px">' + esc(A0.notas) + '</textarea></label></details>';
  h += '<h2>Proyectos del trimestre por campo formativo</h2>' + CAMPOS.map((n, c) => { const ids = E.pids.filter(id => PI[id].c === c); return '<section class="card bc' + c + '"><h3 class="c' + c + '">' + esc(n) + ' · ' + ids.length + ' proyectos</h3>' + (ids.length ? '<div class="scroll"><table class="stack"><thead><tr><th>Proyecto</th><th>Contenido y PDA</th><th>Fechas</th><th class="n">Sesiones</th><th>Planeado</th></tr></thead><tbody>' + ids.map(id => { const p = PI[id], T = crono(g).T[id] || [], pl = getPlan(g, id); return '<tr><td><a href="#" data-a="irPlan" data-id="' + id + '">' + esc(p.t) + '</a></td><td>' + (p.ct != null ? esc(CONT[p.ct].t) : '—') + (pdaDe(p.ct, p.g)[0] ? '<br><span class="small muted">' + esc(pdaDe(p.ct, p.g)[0]) + '</span>' : '') + '</td><td>' + (T.length ? fmt(pd(T[0].d)) + ' a ' + fmt(pd(T[T.length - 1].d)) : '—') + '</td><td class="n">' + sesP(p, g) + '</td><td>' + (pl && pl.ses ? '<span class="ok">Sí</span>' : '<span class="pend">Falta</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small muted">Sin proyectos de este campo en el trimestre.</p>') + '</section>'; }).join('');
  return h;
};
const MESN = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
const ETAPA1 = [['socio', 'Contexto socioeducativo'], ['interno', 'Contexto interno (aula y escuela)'], ['social', 'Contexto social (familias y comunidad)'], ['aprend', 'Aprendizajes prioritarios'], ['saberes', 'Saberes de la comunidad']];
function mesKey(ds) { const c = core().cal || {}; let k = String(ds).slice(0, 7); const s0 = String(c.inicio || ''); if (k === s0.slice(0, 7) && +s0.slice(8, 10) > 24) { const d = pd(s0); d.setDate(1); d.setMonth(d.getMonth() + 1); k = iso(d).slice(0, 7); } return k; }
const mesNom = k => MESN[+k.slice(5, 7) - 1];
function mesesTrim(t) { const out = []; quincenas().forEach(q => q.dias.forEach(d => { const k = mesKey(iso(d)); if (!out.includes(k)) out.push(k); })); return out.filter(k => { const q = quincenas().find(q => q.dias.some(d => mesKey(iso(d)) === k)); return q && trimDe({ ini: q.dias.find(d => mesKey(iso(d)) === k) }) === t; }); }
function pidsMes(g, k) { const T = crono(g).T; return Object.keys(T).filter(pid => T[pid].some(x => mesKey(x.d) === k)).sort((a, b) => PI[a].c - PI[b].c); }
const anCtx = g => g.anCtx = g.anCtx || {};
const anMes = (g, k) => { g.anMes = g.anMes || {}; return g.anMes[k] = g.anMes[k] || { sit: '', valor: '', cod: '' }; };
function docAnalitico(g, t) {
  const ts = t === 'all' ? [0, 1, 2] : [t]; const C = crono(g); const cx = anCtx(g); const fs = 'FASE ' + fase(g.grado) + ' (' + grado(g.grado) + ')';
  let b = W.p('PROGRAMA ANALÍTICO DEL GRUPO', { h: 1 }) + W.p('CICLO ESCOLAR ' + cicloTxt() + (t === 'all' ? '' : ' · ' + TRIMN[t].toUpperCase()), { b: 1 });
  b += W.table([['GRUPO', 'GRADO', 'FASE', 'ALUMNOS', 'HOMBRES', 'MUJERES'], [g.nombre, grado(g.grado), 'Fase ' + fase(g.grado), String(g.alumnos.length), String(g.alumnos.filter(a => a.sx === 'H').length || ''), String(g.alumnos.filter(a => a.sx === 'M').length || '')]], { land: true });
  const estados = ts.map(tt => { const E = trimEstado(g, tt); return TRIMN[tt] + ': ' + (E.falta.length ? 'INCOMPLETO (' + E.hechos.length + ' de ' + E.pids.length + ' proyectos con secuencia; faltan ' + E.falta.map(id => '«' + PI[id].t + '»').join(', ') + ')' : 'completo (' + E.pids.length + ' proyectos con secuencia)'); });
  b += W.p([{ t: 'Estado de la planeación. ', b: 1 }, estados.join(' · ')]);
  const lect = ts.map(tt => ((g.an || {})[tt] || {}).lectura).filter(Boolean).join('\n');
  const def = { socio: lect, interno: g.diag.grupo, social: g.diag.comunidad };
  b += W.p('Etapa 1. LECTURA DE LA REALIDAD', { h: 2 }) + W.table(ETAPA1.map(([k, n]) => [n.toUpperCase(), cx[k] || def[k] || '(Por escribir.)']), { land: true, w: [1, 3], first: true, head: false });
  const meses = ts.flatMap(tt => mesesTrim(tt).map(k => [tt, k]));
  const dflt = (tt, k, f) => anMes(g, k)[f] || (f === 'sit' ? ((g.an || {})[tt] || {}).problematicas : f === 'cod' ? ((g.an || {})[tt] || {}).notas : '') || '';
  b += W.p('Etapa 2. CONTEXTUALIZACIÓN', { h: 2 }) + W.table([['MES', 'SITUACIÓN-PROBLEMA', 'VALOR DEL MES', 'PROYECTO COMUNITARIO']].concat(meses.map(([tt, k]) => { const ps = pidsMes(g, k); const com = ps.filter(id => PI[id].l === 'C'); return [mesNom(k), dflt(tt, k, 'sit') || '(Por definir.)', dflt(tt, k, 'valor') || '(Por definir.)', (com.length ? com : ps.slice(0, 1)).map(id => PI[id].t + (PI[id].l === 'C' ? '' : ' (' + LIBN[PI[id].l] + ')')).join('\n') || '—']; })), { land: true, w: [1, 2, 1.3, 2] });
  ts.forEach(tt => {
    const E = trimEstado(g, tt);
    b += W.pb() + W.p(TRIMN[tt].toUpperCase() + (E.falta.length ? ' · INCOMPLETO' : ''), { h: 1 });
    if (E.falta.length) b += W.p('Faltan por planear: ' + E.falta.map(id => '«' + PI[id].t + '»').join(', ') + '. Se exporta lo capturado hasta hoy.');
    mesesTrim(tt).forEach(k => {
      const ps = pidsMes(g, k);
      b += W.p([{ t: 'SITUACIÓN – PROBLEMA: ', b: 1 }, dflt(tt, k, 'sit') || '(Por definir.)']) + W.p([{ t: 'TEMPORALIDAD: ', b: 1 }, mesNom(k) + (dflt(tt, k, 'valor') ? '   ·   VALOR DEL MES: ' + dflt(tt, k, 'valor') : '')]);
      b += W.table([['FASE', 'CAMPO FORMATIVO', 'CONTENIDO', 'PROCESOS DE DESARROLLO DE APRENDIZAJE', 'EJES ARTICULADORES']].concat(ps.length ? ps.map(id => { const p = PI[id]; const pl = getPlan(g, id); return [fs, CAMPOS[p.c] + '\nProyecto: «' + p.t + '» (' + LIBN[p.l] + ', pp. ' + p.pi + ' a ' + p.pf + ')' + (pl && pl.ses ? '' : '\nSecuencia por planear'), p.ct != null ? CONT[p.ct].t : '—', pdaDe(p.ct, p.g).map(x => '• ' + x).join('\n') || '—', p.ej.join(', ')]; }) : [[fs, '—', 'Sin proyectos con sesiones este mes', '—', '—']]), { land: true, w: [0.9, 2, 1.8, 3, 1.6] });
      const ori = ps.map(id => { const p = PI[id], T = (C.T[id] || []).filter(x => mesKey(x.d) === k); return '«' + p.t + '»: ' + METOD[p.c].toLowerCase() + (T.length ? '; sesiones ' + T[0].k + ' a ' + T[T.length - 1].k + ' de ' + sesP(p, g) + ' (' + fmt(pd(T[0].d)) + ' a ' + fmt(pd(T[T.length - 1].d)) + ')' : '') + '.'; }).join('\n');
      const eva = ps.map(id => { const p = PI[id]; const cr = ensurePlanRub(g, p).rub.crit.slice(0, 3); return '«' + p.t + '»: rúbrica de 4 niveles (' + NIV.join(', ') + ') con evidencias' + (cr.length ? '. Criterios: ' + cr.join('; ') : '') + '.'; }).join('\n');
      b += W.table([['CODISEÑO'], [dflt(tt, k, 'cod') || '(Por escribir con el colectivo.)'], ['ORIENTACIONES DIDÁCTICAS'], [ori || '—'], ['SUGERENCIAS DE EVALUACIÓN'], [eva || '—']], { land: true, head: false, first: false, shade: [0, 2, 4] });
    });
  });
  b += W.p('Elaborado con Nexo Curricular · Diseño pedagógico y autoría: ' + AUTOR + ' · Desarrollado en colaboración con Claude (Anthropic).');
  return b;
}
const A_calCampo = el => { UI.calf.c = +el.dataset.c; render(); };
const A_xlsCal = () => { const g = G(); guardar('Calificaciones-' + TRIMN[+UI.calf.t].replace(/ /g, '-') + '-' + fname(g.nombre) + '.xlsx', libroCalif(g, +UI.calf.t)); };
const A_docAnG = el => { const g = G(), t = el && el.dataset.todo ? 'all' : +UI.an.t; salida('Programa-analitico-' + fname(g.nombre) + (t === 'all' ? '-ciclo' : '-T' + (t + 1)) + '.docx', docAnalitico(g, t), true); };
const A_completarTrim = async el => { const g = G(), t = +UI.an.t; el.disabled = true; el.textContent = 'Generando…'; let n = 0; for (const q of qsTrim(t)) n += await prepararQuincena(g, q.i); toast(n + ' propuestas generadas.'); render(); };
const A_borrarFoto = async el => { await fotoDel(el.dataset.id); FOT = FOT.filter(f => f.id !== el.dataset.id); render(); };

const A = {}; A.calCampo = (...a) => A_calCampo(...a); A.xlsCal = (...a) => A_xlsCal(...a); A.docAnG = (...a) => A_docAnG(...a); A.completarTrim = (...a) => A_completarTrim(...a); A.borrarFoto = (...a) => A_borrarFoto(...a); A.libPag = (...a) => A_libPag(...a); A.libIr = (...a) => A_libIr(...a); A.irLibro = (...a) => A_irLibro(...a);
A.ficha = el => ficha(el.dataset.id);
A.cerrar = () => { const d = $('#dlg'); try { d.close(); } catch (e) { d.removeAttribute('open'); } };
A.sesTog = el => { UI.plan.op = UI.plan.op || {}; const k = el.dataset.k; UI.plan.op[k] = !UI.plan.op[k]; render(); };
A.sesTodas = () => { const g = G(), pl = getPlan(g, UI.plan.pid); if (!pl || !pl.ses) return; UI.plan.op = UI.plan.op || {}; const all = pl.ses.every((_, i) => UI.plan.op[UI.plan.pid + '.' + i]); pl.ses.forEach((_, i) => UI.plan.op[UI.plan.pid + '.' + i] = !all); render(); };
A.adaptar = el => { UI.plan.ad = UI.plan.ad || {}; UI.plan.ad[el.dataset.k] = 1; render(); };
A.altTodo = () => { const g = G(), key = planKey(g, UI.plan.pid), pl = ST[key]; if (!pl || !pl.ses) return; const c = $('#altTodo').value; pl.ses.forEach((s, i) => { migrar(s); s.alt = {}; if (c) (s.pick || []).forEach(j => s.alt[j] = c); componer(s, i === pl.ses.length - 1); }); put(key, pl); toast(c ? 'Alternativa aplicada a todas las actividades elegidas.' : 'Se quitaron las alternativas.'); render(); };
A.ajustarAuto = async () => {
  if (await preguntar('Ajustar automáticamente', 'La app acortará y, si hace falta, omitirá proyectos cuyo contenido ya trabaja otro proyecto, para que quepan los demás. Después podrás revisar la lista y deshacer el ajuste.', ['Ajustar', 'Cancelar']) !== 0) return;
  const g = G(); g.ajPrev = { ses: JSON.parse(JSON.stringify(g.ses || {})), excl: JSON.parse(JSON.stringify(g.excl || {})) };
  g.ajLog = ajusteAuto(g); saveCore(); toast(g.ajLog.length ? 'Ajuste aplicado: ' + g.ajLog.length + ' cambios. Revísalos en la guía.' : 'No hubo cambios posibles con estas reglas.'); render();
};
A.ajustarDeshacer = () => { const g = G(); if (!g.ajPrev) return; g.ses = g.ajPrev.ses; g.excl = g.ajPrev.excl; delete g.ajPrev; delete g.ajLog; saveCore(); toast('Se deshizo el ajuste automático.'); render(); };
A.recFav = el => { const f = recFav(), n = el.dataset.n; if (f[n]) delete f[n]; else f[n] = 1; saveCore(); render(); };
A.recAgregar = () => { const n = $('#rpN').value.trim(), p = $('#rpP').value.trim(); if (!n) { toast('Escribe el nombre del recurso.'); return; } recPropios().push({ t: $('#rpT').value, n, m: $('#rpM').value, p }); saveCore(); toast('Recurso agregado.'); render(); };
A.recBorrar = el => { const c = core(); c.recPropios = recPropios().filter(x => x.n !== el.dataset.n); saveCore(); render(); };
A.omitirP = el => { const g = G(); g.excl = g.excl || {}; g.excl[el.dataset.id] = 1; saveCore(); toast('Proyecto omitido. Puedes volver a activarlo en el orden por campo.'); render(); };
A.ubicar = el => { const g = G(), id = el.dataset.id, s = +$('#fs').value; g.ses = g.ses || {}; if (s) g.ses[id] = Math.max(4, Math.min(TOPE_SES, s)); g.excl = g.excl || {}; if ($('#fx').checked) delete g.excl[id]; else g.excl[id] = 1; saveCore(); toast('Guardado.'); A.cerrar(); render(); };
A.irPlan = el => { const g = G(); A.cerrar(); UI.plan.pid = el.dataset.id; UI.plan.q = el.dataset.q != null ? +el.dataset.q : (g.asig[el.dataset.id] ?? UI.plan.q); location.hash = '#planeacion'; if (cur === 'planeacion') render(); };
A.verTexto = async el => {
  const p = PI[el.dataset.id]; const box = $('#ftx'); box.textContent = 'Cargando el texto del libro…';
  try { const t = await textos(p.g); box.innerHTML = (t[p.id] || []).map(s => '<details><summary>' + esc(s[0]) + '</summary>' + (() => { let lp = null; const cs = consignas(s[1]); const ci = {}; cs.forEach(c => ci[c.t] = c); return s[1].map(x => { const h = x[0] !== lp ? '<p class="pg">Página ' + x[0] + '</p>' : ''; lp = x[0]; const c = ci[x[1]]; return h + '<p>' + esc(x[1]) + '</p>' + (c ? '<details><summary class="small">Alternativas · ' + c.ti.map(t => esc(ALTT[t])).join(' y ') + '</summary>' + altHTML(c.ti, G()) + '</details>' : ''); }).join(''); })() + '</details>').join('') + '<p class="small muted">Fuente: SEP, ' + esc(LIBN[p.l]) + ' ' + grado(p.g) + ', pp. ' + p.pi + ' a ' + p.pf + '.</p>'; }
  catch (e) { box.textContent = 'No se pudo cargar el texto. Revisa la conexión e inténtalo otra vez.'; }
};
A.validar = el => { const id = el.dataset.id; const ct = $('#vc').value; shSet('validaciones', id, { estado: $('#ve').value, ct: ct === '' ? null : +ct, nota: $('#vn').value }); setTimeout(() => ficha(id), 400); };
A.horQuitar = el => { const g = G(); hor(g).filas.splice(+el.dataset.i, 1); saveCore(); render(); };
A.horAgregar = () => { const g = G(), F = hor(g).filas; const last = F[F.length - 1]; const i = last ? last.f : '08:00'; const f = (() => { const m = minDe(i) + 60; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); })(); F.push({ i, f, d: ['', '', '', '', ''] }); saveCore(); render(); };
A.horBiblio = async () => {
  const g = G(), H = hor(g); const m = await preguntar('Agregar Biblioteca', '¿Cómo la das? La app ocupa para ella el último bloque de proyecto del día que elijas.', ['1 h de clase', '1 h de clase + 20 min de lectura', 'Cancelar']); if (m !== 0 && m !== 1) return;
  const d = await preguntar('Día de Biblioteca', 'Elige el día.', DIAS.concat(['Cancelar'])); if (d == null || d < 0 || d > 4) return;
  const ri = H.filas.map((f, i) => [f, i]).filter(([f]) => /^[0-3]$/.test(f.d[d])).pop(); if (!ri) { toast('Ese día no tiene bloques de proyecto.'); return; }
  ri[0].d[d] = 'Biblioteca';
  if (m === 1) { const f = ri[0], ini = minDe(f.f), hh = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); const nf = { i: hh(ini), f: hh(ini + 20), d: Array(5).fill('') }; nf.d[d] = 'Lectura (20 min)'; H.filas.splice(ri[1] + 1, 0, nf); }
  saveCore(); toast(m === 1 ? 'Biblioteca agregada, con 20 minutos de lectura justo después. Cambia la hora de esa fila si la lectura va en otro momento.' : 'Biblioteca agregada.'); render();
};
A.horTipo = el => { const g = G(); if (!A._ht) { A._ht = 1; toast('Pulsa otra vez para reemplazar tu horario por el horario tipo.'); setTimeout(() => A._ht = 0, 4000); return; } A._ht = 0; g.hor = { filas: horPlant(+el.dataset.j) }; g.jor = +el.dataset.j; saveCore(); render(); };
A.horOtra = () => { const v = ($('#horOtra').value || '').trim(); if (!v) return; if (!ESP.includes(v)) ESP.push(v); render(); toast('«' + v + '» ya aparece en las listas del horario.'); };
A.ordMover = el => { const g = G(), id = el.dataset.id, c = PI[id].c; const o = ordenC(g, c); const i = o.indexOf(id), j = i + (+el.dataset.d); if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; g.orden = g.orden || {}; g.orden[c] = o; UI.ordC = c; saveCore(); render(); };
A.irQ = el => { UI.plan.q = +el.dataset.q; UI.plan.pid = null; location.hash = '#planeacion'; };
A.calSEP = () => { core().cal = JSON.parse(JSON.stringify(R.calendario2026)); saveCore(); render(); };
A.generar = async el => {
  const g = G(), p = PI[el.dataset.id]; const n = +$('#nses').value;
  if (getPlan(g, p.id) && getPlan(g, p.id).ses && !el.dataset.ok) { el.dataset.ok = 1; el.textContent = 'Pulsa otra vez para reemplazar las sesiones'; setTimeout(() => { if (el.isConnected) { delete el.dataset.ok; el.textContent = 'Volver a generar la propuesta'; } }, 5000); return; }
  if (n && n !== sesBase(p, g)) g.ses[p.id] = Math.max(4, Math.min(TOPE_SES, n)); else delete g.ses[p.id];
  el.disabled = true; el.textContent = 'Generando…';
  let t = null; try { t = await textos(p.g); } catch (e) { toast('Sin el texto del libro: la propuesta llevará solo momentos y páginas.'); }
  const k = planKey(g, p.id); const pl = ST[k] || { pid: p.id, gid: g.id };
  pl.ses = generarPlan(p, g, t); if (!pl.rub) pl.rub = { crit: criterios(p), val: {}, obs: {} };
  put(k, pl); saveCore(); render();
};
A.docPlan = el => { const g = G(), p = PI[el.dataset.id]; salida('Planeacion-' + fname(p.t) + '.docx', docPlanBody(p, g, getPlan(g, p.id)), true); };
A.xlsQ = async el => {
  const g = G(), qi = el && el.dataset && el.dataset.q != null ? +el.dataset.q : +UI.plan.q; if (el && el.dataset && el.dataset.q != null) UI.plan.q = qi; if (el) { el.disabled = true; el.textContent = 'Preparando…'; }
  const n = await prepararQuincena(g, qi);
  guardar('Planeacion-Q' + (qi + 1) + '-' + fname(g.nombre) + '.xlsx', libroQuincena(g, qi));
  if (n) toast('Se generaron las propuestas de ' + n + ' proyectos que faltaban.');
  render();
};
A.docQ = async el => {
  const g = G(), qi = el && el.dataset && el.dataset.q != null ? +el.dataset.q : +UI.plan.q, q = quincenas()[qi]; await prepararQuincena(g, qi); const act = activos(g, qi);
  const b = W.p('Planeación de la quincena ' + (qi + 1) + ': ' + fmt(q.ini) + ' a ' + fmt(q.fin), { h: 1 }) + W.table([['Proyecto', 'Campo formativo', 'En esta quincena']].concat(act.map(x => [PI[x.pid].t, CAMPOS[x.c], rango(x)])), { land: true, w: [3, 2, 1.5] }) +
    act.map(x => { const p = PI[x.pid]; const pl = getPlan(g, p.id); const ss = sesQ(g, p, pl, qi).map(z => z[1]); return W.pb() + docPlanBody(p, g, pl, ss); }).join('');
  salida('Quincena-' + (qi + 1) + '-' + fname(g.nombre) + '.docx', b, true); render();
};
A.familias = async el => {
  const g = G(), p = PI[el.dataset.id]; let pres = '';
  try { const t = await textos(p.g); pres = presentacion(p, t[p.id]); } catch (e) { }
  const q = quincenas()[g.asig[p.id]];
  const b = W.p('Lo que aprenderemos: «' + p.t + '»', { h: 1 }) + W.p('Estimadas familias: durante ' + (q ? 'la quincena del ' + fmt(q.ini) + ' al ' + fmt(q.fin) : 'las próximas semanas') + ', el grupo trabajará este proyecto del libro ' + LIBN[p.l] + ' de ' + grado(p.g) + ' (páginas ' + p.pi + ' a ' + p.pf + ').') +
    (pres ? W.p('De qué trata', { h: 2 }) + W.p(pres) : '') + W.p('Qué aprenderán', { h: 2 }) + (pdaDe(p.ct, p.g).slice(0, 3).map(t => W.p('• ' + t)).join('') || W.p('• ' + CAMPOS[p.c])) + W.p([{ t: 'Ejes articuladores: ', b: 1 }, p.ej.join(', ')]) +
    W.p('Cómo pueden apoyar en casa', { h: 2 }) + R.familias[p.c].map(t => W.p('• ' + t)).join('') + W.p('Gracias por acompañar el aprendizaje de su hija o hijo.');
  salida('Familias-' + fname(p.t) + '.docx', b, false);
};
A.nuevoGrupo = () => { const c = core(); const g = newGrupo(G().grado, G().jor); g.nombre = 'Grupo ' + (c.grupos.length + 1); c.grupos.push(g); c.activo = g.id; saveCore(); render(); };
A.borrarGrupo = () => { if (!A._conf) { A._conf = 1; toast('Pulsa otra vez «Borrar este grupo» para confirmar.'); setTimeout(() => A._conf = 0, 4000); return; } A._conf = 0; const c = core(), g = G(); Object.keys(ST).filter(k => k.startsWith('pl_' + g.id + '_')).forEach(delKey); c.grupos = c.grupos.filter(x => x.id !== g.id); c.activo = c.grupos[0].id; saveCore(); render(); };
A.agregarAlumnos = () => { const g = G(); $('#nuevos').value.split('\n').map(s => s.trim()).filter(Boolean).forEach(n => g.alumnos.push({ id: uidGen('a'), n, bar: [], nota: '' })); saveCore(); render(); };
A.borrarAlumno = el => { const g = G(); g.alumnos.splice(+el.dataset.i, 1); saveCore(); render(); };
A.docDUA = () => {
  const g = G(); let b = W.p('Ajustes razonables (DUA) · ' + g.nombre, { h: 1 }) + W.p('Estrategias para todo el grupo', { h: 2 });
  b += (g.dua || []).length ? W.table([['Principio y pauta', 'Estrategia']].concat((g.dua || []).map(id => { for (const pr of R.dua) for (const pa of pr.pautas) for (const e of pa.e) if (e[0] === id) return [pr.p.split(' (')[0] + ': ' + pa.n, e[1]]; return ['', id]; })), { w: [1.3, 3] }) : W.p('Sin estrategias elegidas.');
  const al = g.alumnos.filter(a => (a.bar || []).length);
  if (al.length) b += W.p('Por alumno', { h: 2 }) + W.table([['Alumno', 'Barreras', 'Estrategias sugeridas']].concat(al.map(a => [a.n, a.bar.map(x => (R.barreras.find(y => y[0] === x) || [, x])[1]).join('\n'), [...new Set(a.bar.flatMap(x => (R.barreras.find(y => y[0] === x) || [, , []])[2]))].map(e => '• ' + duaTxt(e)).join('\n')])), { w: [1, 1.5, 3] });
  b += W.p('Referencia: CAST (2024). Pautas del Diseño Universal para el Aprendizaje 3.0.');
  salida('Ajustes-DUA-' + fname(g.nombre) + '.docx', b, false);
};
A.regenCrit = () => { const g = G(), p = PI[UI.eva.pid]; const k = planKey(g, p.id); const pl = ensurePlanRub(g, p); pl.rub.crit = criterios(p); put(k, pl); render(); };
A.docRub = () => { const g = G(), p = PI[UI.eva.pid]; const pl = ensurePlanRub(g, p); salida('Rubrica-' + fname(p.t) + '.docx', docRubBody(p, pl, true), true); };
A.docTarjetas = () => {
  const g = G(), p = PI[UI.eva.pid]; const pl = ensurePlanRub(g, p); const rb = pl.rub;
  const b = g.alumnos.map((a, i) => (i ? W.pb() : '') + W.p(a.n, { h: 1 }) + W.p('Proyecto «' + p.t + '» · ' + g.nombre) + W.table([['Criterio', 'Nivel alcanzado']].concat(rb.crit.map((c, j) => [c, (rb.val[a.id] || [])[j] ? NIV[(rb.val[a.id] || [])[j] - 1] : '—'])), { w: [3, 1.2] }) + W.p([{ t: 'Observación: ', b: 1 }, rb.obs[a.id] || '']) + W.p([{ t: 'Lo que sigue: ', b: 1 }, '______________________________________________'])).join('') || W.p('No hay alumnos registrados.');
  salida('Tarjetas-' + fname(p.t) + '.docx', b, false);
};
A.compartir = async () => {
  const g = G(); if (!db) { toast('Para compartir, abre la app en claude.ai con tu cuenta.'); return; }
  await shSet('planes', uid + '_' + g.id, { gid: g.id, grupo: g.nombre, grado: g.grado, jor: g.jor, asig: g.asig, ses: g.ses });
};
A.guardarAnalitico = () => { const gr = +UI.col.g || G().grado; shSet('analitico', 'f' + fase(gr), { lectura: $('#anl').value, problematicas: $('#anp').value }); };
A.acuerdo = () => { const t = $('#acT').value.trim(), d = $('#acD').value.trim(); if (!t || !d) { toast('Escribe el contenido y la decisión.'); return; } shSet('acuerdos', uidGen('ac'), { tema: t, grados: $('#acG').value, fecha: $('#acF').value, decision: d }).then(() => render()); };
A.borrarAcuerdo = el => shDel('acuerdos', el.dataset.id).then(() => render());
A.docAnalitico = () => {
  const gr = +UI.col.g || G().grado, f = fase(gr); const an = sh('analitico')['f' + f] || {}; const gs = [(f - 3) * 2 + 1, (f - 3) * 2 + 2];
  const planes = db ? sh('planes') : [{ grado: G().grado, asig: G().asig }];
  let b = W.p('Programa Analítico · Fase ' + f + ' (' + gs.map(grado).join(' y ') + ')', { h: 1 }) + W.p('Primer plano: lectura de la realidad', { h: 2 }) + W.p(an.lectura || '(Por escribir en el colectivo.)') + W.p('Problemáticas priorizadas', { h: 2 }) + W.p(an.problematicas || '(Por escribir en el colectivo.)') + W.p('Segundo plano: contextualización de contenidos', { h: 2 });
  CAMPOS.forEach((cn, ci) => {
    const cs = CONT.map((c, i) => Object.assign({ i }, c)).filter(c => c.f === f && c.c === ci);
    b += W.p(cn, { h: 2 }) + W.table([['Contenido', 'Proyectos de los libros', 'Planeado en ' + gs.map(grado).join(' y ')]].concat(cs.map(c => [c.t, c.pr.map(id => PI[id].t + ' (' + grado(PI[id].g) + ')').join('\n') || 'Sin proyecto: ver propuestas', gs.map(g => { const n = planes.filter(x => +x.grado === g).reduce((a, x) => a + Object.keys(x.asig || {}).filter(pid => PI[pid] && PI[pid].ct === c.i).length, 0); return grado(g) + ': ' + n; }).join('\n')])), { land: true, w: [3, 3, 1.2] });
  });
  const acu = sh('acuerdos'); b += W.p('Tercer plano: acuerdos de codiseño', { h: 2 }) + (acu.length ? W.table([['Fecha', 'Contenido o problemática', 'Grados', 'Decisión']].concat(acu.map(a => [a.fecha, a.tema, a.grados, a.decision])), { land: true, w: [1, 2, 1, 3] }) : W.p('Sin acuerdos registrados.'));
  salida('Programa-Analitico-Fase-' + f + '.docx', b, true);
};
A.enviarEquipo = async () => { if (!(await preguntar('Enviar a otro equipo', 'Este archivo lleva los nombres, notas y fotos de tus alumnos. Envíalo solo a tus propios equipos, no a otras personas.', ['Enviar', 'Cancelar']) === 0)) return; const o = {}; Object.keys(ST).forEach(k => { if (!ST[k]._del) o[k] = ST[k]; }); let fotos = []; try { fotos = await fotosTodas(); } catch (e) { } const name = 'Sincronizar-Nexo-Curricular-' + iso(new Date()) + '.json'; const txt = JSON.stringify({ app: 'planeacion-nem', v: 2, fecha: new Date().toISOString(), datos: o, fotos });
  try { const f = new File([txt], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Nexo Curricular' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  guardar(name, txt); };
A.respaldo = async () => { const o = {}; Object.keys(ST).forEach(k => { if (!ST[k]._del) o[k] = ST[k]; }); let fotos = []; try { fotos = await fotosTodas(); } catch (e) { } guardar('Respaldo-Nexo-Curricular-' + iso(new Date()) + '.json', JSON.stringify({ app: 'planeacion-nem', v: 2, fecha: new Date().toISOString(), datos: o, fotos })); };

/* ---------- entradas ---------- */
const IN = {
  'g.grado': v => { const g = G(); if (+v === g.grado) return 0; const tocado = Object.keys(g.ses || {}).length || Object.keys(g.excl || {}).length || Object.keys(g.orden || {}).length || Object.keys(ST).some(k => k.startsWith('pl_' + g.id + '_'));
    if (tocado) { preguntar('Cambiar el grado de «' + g.nombre + '»', 'Si cambias el grado de este grupo se borran el orden de los proyectos, las sesiones que ajustaste y los proyectos omitidos. Las planeaciones guardadas no se borran, pero ya no aparecen en este grupo.', ['Crear un grupo nuevo de ' + grado(+v), 'Cambiar este grupo', 'Cancelar']).then(i => { if (i === 0) { const c = core(); const n = newGrupo(+v, g.jor); n.nombre = 'Grupo de ' + grado(+v); c.grupos.push(n); c.activo = n.id; saveCore(); } else if (i === 1) IN.gradoYa(v); render(); }); return 1; }
    IN.gradoYa(v); return 1; },
  gradoYa: v => { const g = G(); g.grado = +v; g.asig = {}; g.ses = {}; g.orden = {}; g.excl = {}; delete g.ajPrev; delete g.ajLog; g.nombre = /^Grupo de \d\.º$/.test(g.nombre) ? 'Grupo de ' + grado(+v) : g.nombre; UI.f.g = +v; UI.prog.f = fase(+v); saveCore(); return 1; },
  'g.jor': v => { const g = G(); if (+v === g.jor) return 0; preguntar('Cambiar la jornada', '¿Quieres aplicar el horario tipo de la jornada ' + JOR[+v].n.toLowerCase() + '? Tu horario actual se reemplaza.', ['Aplicar el horario tipo', 'Solo cambiar la jornada', 'Cancelar']).then(i => { if (i === 0) { g.jor = +v; g.hor = { filas: horPlant(+v) }; saveCore(); toast('Se aplicó el horario tipo. Ajústalo en Calendario.'); } else if (i === 1) { g.jor = +v; saveCore(); } render(); }); return 0; },
  'g.nombre': v => { G().nombre = v; saveCore(); renderTabs(); },
  'g.reserva': v => { G().reserva = Math.max(0, Math.min(40, +v || 0)); saveCore(); return 1; },
  'g.condOtra': v => { G().condOtra = v; saveCore(); },
  'g.diag.grupo': v => { G().diag.grupo = v; saveCore(); },
  'g.diag.comunidad': v => { G().diag.comunidad = v; saveCore(); },
  'cal.periodo': v => { core().cal.periodo = v; UI.plan.q = null; saveCore(); return 1; },
  'cal.inicio': v => { core().cal.inicio = v; saveCore(); return 1; },
  'cal.fin': v => { core().cal.fin = v; saveCore(); return 1; },
  'cal.noLab': v => { core().cal.noLab = v.split('\n').map(s => s.trim()).filter(Boolean); saveCore(); },
  'cal.trim0': v => { const c = core().cal; c.trim = (c.trim || TRIM_DEF).slice(); c.trim[0] = v; saveCore(); return 1; },
  'cal.trim1': v => { const c = core().cal; c.trim = (c.trim || TRIM_DEF).slice(); c.trim[1] = v; saveCore(); return 1; },
  'recq': v => { UI.recq = v; return 1; }
};
function onInput(e) {
  const el = e.target; const t = e.type;
  if (el.id === 'gsel' && t === 'change') { core().activo = el.value; saveCore(); render(); return; }
  if (el.id === 'imp' && t === 'change') { importar(el.files[0]); return; }
  if (el.id === 'impU' && t === 'change') { importar(el.files[0], true); return; }
  const k = el.dataset.in;
  if (k) {
    const v = el.type === 'checkbox' ? el.checked : el.value;
    const live = el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'date', 'number'].includes(el.type) && el.type !== 'search');
    if (t === 'input' && !live && el.type !== 'search') return;
    if (t === 'change' && live) return;
    const [a, b] = k.split('.');
    if (UI[a] && b && typeof UI[a] === 'object') { UI[a][b] = v; if (a === 'calf' && b === 't') UI.calf.c = UI.calf.c || 0; if (a === 'lib' && b !== 'q') UI.lib.p = null; if (a === 'plan' && b === 'q') UI.plan.pid = null; if (a === 'rec' && b === 'tipo') UI.rec.fam = ''; if (el.type === 'search') { clearTimeout(onInput.t); onInput.t = setTimeout(() => { render(); const n = $('[data-in="' + k + '"]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); return; } if (a === 'f' && b === 'txt' && v) { ensureTextos(UI.f.g ? [+UI.f.g] : [1, 2, 3, 4, 5, 6]); } render(); return; }
    if (k === 'recq') { UI.recq = v; clearTimeout(onInput.t); onInput.t = setTimeout(() => { render(); const n = $('[data-in="recq"]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); return; }
    if (IN[k] && IN[k](v)) render();
    return;
  }
  const g = G();
  if (el.dataset.sin != null) {
    const [i, f] = el.dataset.sin.split('.'); const key = planKey(g, UI.plan.pid); const pl = ST[key]; if (!pl) return;
    if (f === 'rev') { if (t !== 'change') return; pl.ses[+i][f] = el.checked; put(key, pl); render(); return; }
    if (el.tagName === 'SELECT' ? t !== 'change' : t !== 'input') return;
    const s = migrar(pl.ses[+i]); s[f] = el.value; if (f === 'eva') s.evaEd = 1; if (f === 'extra') componer(s, +i === pl.ses.length - 1); put(key, pl); return;
  }
  if (el.dataset.sdua != null && t === 'change') { const key = planKey(g, UI.plan.pid); const pl = ST[key]; const s = pl.ses[+el.dataset.sdua]; s.dua = (s.dua || []).filter(x => x !== el.value); if (el.checked) s.dua.push(el.value); put(key, pl); return; }
  if (el.dataset.cond != null && t === 'change') { g.cond = (g.cond || []).filter(x => x !== el.value); if (el.checked) g.cond.push(el.value); saveCore(); render(); return; }
  if (el.dataset.condf != null && t === 'change') { g.condF = g.condF || {}; g.condF[el.dataset.condf] = +el.value; saveCore(); return; }
  if (el.dataset.gdua != null && t === 'change') { g.dua = (g.dua || []).filter(x => x !== el.value); if (el.checked) g.dua.push(el.value); saveCore(); return; }
  if (el.dataset.al != null && t === 'input') { const [i, f] = el.dataset.al.split('.'); g.alumnos[+i][f] = el.value; saveCore(); return; }
  if (el.dataset.abar != null && t === 'change') { const a = g.alumnos[+el.dataset.abar]; a.bar = (a.bar || []).filter(x => x !== el.value); if (el.checked) a.bar.push(el.value); saveCore(); const s = el.closest('details').querySelector('summary'); s.textContent = a.bar.length ? a.bar.map(b => (R.barreras.find(x => x[0] === b) || [, b])[1]).join('; ') : 'Ninguna registrada'; return; }
  if (el.dataset.rc != null && t === 'input') { const p = PI[UI.eva.pid]; const k2 = planKey(g, p.id); const pl = ensurePlanRub(g, p); pl.rub.crit[+el.dataset.rc] = el.value; put(k2, pl); return; }
  if (el.dataset.rv != null && t === 'change') { const p = PI[UI.eva.pid]; const k2 = planKey(g, p.id); const pl = ensurePlanRub(g, p); const [aid, ci] = el.dataset.rv.split('.'); const v = pl.rub.val[aid] = (pl.rub.val[aid] || []).slice(); v[+ci] = +el.value || null; put(k2, pl); saveCore(); render(); return; }
  if (el.dataset.ro != null && t === 'input') { const p = PI[UI.eva.pid]; const k2 = planKey(g, p.id); const pl = ensurePlanRub(g, p); pl.rub.obs[el.dataset.ro] = el.value; put(k2, pl); return; }
  if (el.dataset.cm != null && t === 'change') { const [tt, aid, c, i] = el.dataset.cm.split('.'); const d = datoAl(g, +tt, aid); d.man[c] = (d.man[c] || []).slice(); d.man[c][+i] = el.value === '' ? null : Math.max(0, Math.min(10, +el.value)); saveCore(); render(); return; }
  if (el.dataset.ce != null && t === 'change') { const [tt, aid, c] = el.dataset.ce.split('.'); datoAl(g, +tt, aid).esp[c] = el.value === '' ? null : Math.max(0, Math.min(10, +el.value)); saveCore(); render(); return; }
  if (el.dataset.cl != null && t === 'change') { const [tt, aid] = el.dataset.cl.split('.'); datoAl(g, +tt, aid).lect = el.checked; saveCore(); render(); return; }
  if (el.dataset.cc != null && t === 'change') { const [tt, aid] = el.dataset.cc.split('.'); datoAl(g, +tt, aid).corr = el.checked; saveCore(); render(); return; }
  if (el.dataset.cn != null && t === 'change') { const [c, i] = el.dataset.cn.split('.'); calCfg(g).crit[c][i][0] = el.value; saveCore(); render(); return; }
  if (el.dataset.cw != null && t === 'change') { const [c, i] = el.dataset.cw.split('.'); calCfg(g).crit[c][i][1] = Math.max(0, Math.min(100, +el.value || 0)); saveCore(); render(); return; }
  if (el.dataset.cs != null && t === 'change') { const [c, i] = el.dataset.cs.split('.'); calCfg(g).crit[c][i][2] = el.value; saveCore(); render(); return; }
  if (el.dataset.cesn != null && t === 'change') { calCfg(g).esp[el.dataset.cesn][0] = el.value; saveCore(); render(); return; }
  if (el.dataset.cesw != null && t === 'change') { calCfg(g).esp[el.dataset.cesw][1] = Math.max(0, Math.min(100, +el.value || 0)); saveCore(); render(); return; }
  if (el.dataset.cfgt != null && t === 'change') { calCfg(g)[el.dataset.cfgt] = el.value.trim() || calCfg(g)[el.dataset.cfgt]; saveCore(); render(); return; }
  if (el.dataset.cfg != null && t === 'change') { calCfg(g)[el.dataset.cfg] = +el.value || 0; saveCore(); render(); return; }
  if (el.dataset.cniv != null && t === 'change') { calCfg(g).niv[+el.dataset.cniv] = +el.value || 0; saveCore(); render(); return; }
  if (el.dataset.anc != null && t === 'input') { anCtx(g)[el.dataset.anc] = el.value; saveCore(); return; }
  if (el.dataset.anm != null && t === 'input') { const [k, f] = el.dataset.anm.split('.'); anMes(g, k)[f] = el.value; saveCore(); return; }
  if (el.dataset.ant != null && t === 'input') { const tt = +UI.an.t; g.an = g.an || {}; (g.an[tt] = g.an[tt] || {})[el.dataset.ant] = el.value; saveCore(); return; }
  if (el.dataset.foto != null && t === 'change') { const [pid, aid] = el.dataset.foto.split('.'); agregarFotos(el.files, g.id, pid, aid); return; }
  if (el.dataset.fnota != null && t === 'change') { const f = FOT.find(x => x.id === el.dataset.fnota); if (f) { f.nota = el.value; fotoPut(f); } return; }
  if (el.dataset.hr != null && t === 'change') { const [r, f] = el.dataset.hr.split('.'); hor(g).filas[+r][f] = el.value; saveCore(); render(); return; }
  if (el.dataset.hc != null && t === 'change') { const [r, d] = el.dataset.hc.split('.'); hor(g).filas[+r].d[+d] = el.value; saveCore(); render(); return; }
  if (el.dataset.ns != null && t === 'change') { const id = el.dataset.ns, v = Math.max(4, Math.min(TOPE_SES, +el.value || 0)); g.ses = g.ses || {}; g.ses[id] = v; UI.ordC = PI[id].c; saveCore(); render(); return; }
  if (el.dataset.ex != null && t === 'change') { const id = el.dataset.ex; g.excl = g.excl || {}; if (el.checked) delete g.excl[id]; else g.excl[id] = 1; UI.ordC = PI[id].c; saveCore(); render(); return; }
  if ((el.dataset.pk != null || el.dataset.pa != null) && t === 'change') {
    const key = planKey(g, UI.plan.pid); const pl = ST[key]; if (!pl) return;
    const [i, j] = (el.dataset.pk || el.dataset.pa).split('.').map(Number); const s = migrar(pl.ses[i]); s.viejo = 0;
    if (el.dataset.pk != null) { s.pick = (s.pick || []).filter(x => x !== j); if (el.checked) { s.pick.push(j); s.pick.sort((a, b) => a - b); } else if (s.alt) delete s.alt[j]; }
    else { s.alt = s.alt || {}; if (el.value) s.alt[j] = el.value; else delete s.alt[j]; }
    componer(s, i === pl.ses.length - 1); put(key, pl); render(); return;
  }
}
async function ensureTextos(gs) { const l = gs.filter(g => !TX[g]); if (!l.length) return; toast('Cargando el texto de los libros…'); try { await Promise.all(l.map(textos)); render(); } catch (e) { toast('No se pudo cargar el texto de los libros.'); } }
async function importar(file, unir) {
  if (!file) return;
  try { const o = JSON.parse(await file.text()); if (!o || o.app !== 'planeacion-nem' || !o.datos) throw 0; let nu = 0; Object.entries(o.datos).forEach(([k, v]) => { if (!unir) { put(k, v); return; } const l = ST[k]; if (!l || (+v._t || 0) > (+l._t || 0)) { ST[k] = v; lsSet(k, v); queueRemote(k); nu++; } }); if (unir) toast(nu + ' elementos más recientes tomados del otro equipo.'); for (const f of (o.fotos || [])) { try { await fotoPut(f); } catch (e) { } } await cargarFotos(); ensureGrupo(); toast('Respaldo cargado' + ((o.fotos || []).length ? ' con ' + o.fotos.length + ' fotos' : '') + '.'); render(); }
  catch (e) { toast('Ese archivo no es un respaldo de esta app.'); }
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.tagName === 'A' || el.tagName === 'TR' || el.tagName === 'SUMMARY') e.preventDefault();
  const f = A[el.dataset.a]; if (f) { e.stopPropagation(); if (el.dataset.pdf) { UI.pdf = 1; Promise.resolve().then(() => f(el)).finally(() => { UI.pdf = 0; }); } else f(el); }
});
document.addEventListener('input', onInput);
document.addEventListener('click', e => { const m = document.querySelector('nav.tabs details.mas[open]'); if (m && !m.contains(e.target)) m.open = false; });
document.addEventListener('keydown', e => { const el = e.target; if (e.key !== 'Enter' || el.tagName !== 'INPUT' || !el.closest('table.calif, table.evatab')) return; const td = el.closest('td'), tr = td.closest('tr'); let nx = tr.nextElementSibling; e.preventDefault(); while (nx) { const c = nx.cells[td.cellIndex]; const i = c && c.querySelector('input,select'); if (i) { i.focus(); if (i.select) i.select(); return; } nx = nx.nextElementSibling; } el.blur(); });
document.addEventListener('change', e => { render.defer = 1; try { onInput(e); } finally { setTimeout(() => { render.defer = 0; }, 0); } });
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') A.cerrar(); });
window.addEventListener('hashchange', route);

window.__planea = { califAl: (...a) => califAl(...a), datoAl: (...a) => datoAl(...a), libroCalif: (...a) => libroCalif(...a), docAnalitico: (...a) => docAnalitico(...a), respaldoObj: async () => { const o = {}; Object.keys(ST).forEach(k => { if (!ST[k]._del) o[k] = ST[k]; }); return { datos: o, fotos: await fotosTodas() }; }, libroQuincena: (...a) => libroQuincena(...a), crono: (...a) => crono(...a), activos: (...a) => activos(...a), prepararQuincena: (...a) => prepararQuincena(...a), W: () => W, docPlanBody: (...a) => docPlanBody(...a), G: () => G(), PI: () => PI, getPlan: (...a) => getPlan(...a), docRubBody: (...a) => docRubBody(...a), ensurePlanRub: (...a) => ensurePlanRub(...a) };
(async () => {
  loadLocal();
  try { CAT = await loadCat(); indexCat(); }
  catch (e) { $('#main').innerHTML = '<p class="note warn">No se pudo cargar el catálogo de proyectos. Revisa la conexión y vuelve a abrir la app.</p>'; return; }
  await cargarFotos(); ensureGrupo(); setSync(window.claude ? 'Conectando con tu cuenta…' : 'Guardado solo en este equipo'); route();
  initCaps();
  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top === window.self && !/claude|anthropic/.test(location.hostname)) { const habia = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(() => { }); navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) toast('Hay una versión nueva de la app. Recarga la página para usarla.'); }); } } catch (e) { }
})();
}
