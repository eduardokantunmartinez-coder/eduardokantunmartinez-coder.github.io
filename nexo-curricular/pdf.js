/* PDF directo sin bibliotecas externas: convierte el cuerpo de Word que arma la app
   (párrafos, títulos, tablas y saltos de página) en un PDF con letra Arial de 14 pt. */
(function () {
  // Anchos de Arial/Helvetica (1/1000 em), caracteres 32 a 126.
  const RW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const BW = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const ESP = { '•': [0x95, 350], '—': [0x97, 1000], '–': [0x96, 556], '…': [0x85, 1000], '“': [0x93, 333], '”': [0x94, 333], '‘': [0x91, 222], '’': [0x92, 222], '€': [0x80, 556] };
  const SUST = { '✓': 'Sí', '≥': '>=', '≤': '<=', '→': '->', '←': '<-', '×': 'x', '÷': '/', '½': '1/2', '\t': ' ' };
  function code(ch) {
    if (ESP[ch]) return ESP[ch][0];
    const c = ch.charCodeAt(0);
    return (c >= 32 && c < 127) || (c >= 160 && c <= 255) ? c : 63;
  }
  function width(ch, b) {
    if (ESP[ch]) return ESP[ch][1];
    const c = ch.charCodeAt(0); const T = b ? BW : RW;
    if (c >= 32 && c < 127) return T[c - 32];
    const base = ch.normalize('NFD')[0];
    if (base !== ch && base.charCodeAt(0) < 127) return T[base.charCodeAt(0) - 32];
    if (ch === '¿') return 611; if (ch === '¡') return 333; if (ch === '«' || ch === '»') return 556; if (ch === '°' || ch === 'º' || ch === 'ª') return 370; if (ch === '·') return 278;
    return 556;
  }
  const limpia = s => String(s).replace(/[✓≥≤→←×÷½\t]/g, m => SUST[m]).replace(/[​﻿]/g, '');
  const ancho = (s, b, sz) => { let w = 0; for (const ch of s) w += width(ch, b); return w * sz / 1000; };
  const enc = s => { let o = ''; for (const ch of s) { const c = code(ch); o += c === 40 || c === 41 || c === 92 ? '\\' + String.fromCharCode(c) : c > 126 ? '\\' + c.toString(8).padStart(3, '0') : String.fromCharCode(c); } return o; };

  // Lee el cuerpo WordML que arma la app.
  function leer(body) {
    const xml = new DOMParser().parseFromString('<r xmlns:w="w">' + body + '</r>', 'application/xml');
    const kids = [...xml.documentElement.childNodes].filter(n => n.nodeType === 1);
    const par = p => {
      const st = p.getElementsByTagName('w:pStyle')[0]; const h = st ? +String(st.getAttribute('w:val')).replace(/\D/g, '') : 0;
      const sp = p.getElementsByTagName('w:spacing')[0]; const after = sp && sp.getAttribute('w:after') != null ? +sp.getAttribute('w:after') / 20 : 6;
      const runs = []; let pb = false;
      [...p.getElementsByTagName('w:r')].forEach(r => {
        const b = !!r.getElementsByTagName('w:b')[0] || h > 0;
        [...r.childNodes].forEach(n => {
          if (n.nodeName === 'w:t') runs.push({ t: n.textContent, b });
          else if (n.nodeName === 'w:br') { if (n.getAttribute('w:type') === 'page') pb = true; else runs.push({ br: 1 }); }
        });
      });
      return { k: 'p', h, after, runs, pb };
    };
    return kids.map(n => {
      if (n.nodeName === 'w:p') return par(n);
      if (n.nodeName === 'w:tbl') {
        const cols = [...n.getElementsByTagName('w:gridCol')].map(c => +c.getAttribute('w:w'));
        const rows = [...n.childNodes].filter(x => x.nodeName === 'w:tr').map(tr => ({
          head: !!tr.getElementsByTagName('w:tblHeader')[0],
          cells: [...tr.childNodes].filter(x => x.nodeName === 'w:tc').map(tc => { const sh = tc.getElementsByTagName('w:shd')[0]; return { fill: sh ? sh.getAttribute('w:fill') : null, ps: [...tc.childNodes].filter(x => x.nodeName === 'w:p').map(par) }; })
        }));
        return { k: 't', cols, rows };
      }
      return null;
    }).filter(Boolean);
  }

  // Corta los renglones de un párrafo al ancho disponible.
  function lineas(p, w, base) {
    const sz = p.h === 1 ? base + 4 : p.h ? base + 2 : base; const out = []; let cur = [], cw = 0;
    const push = () => { out.push({ seg: cur, sz }); cur = []; cw = 0; };
    p.runs.forEach(r => {
      if (r.br) { push(); return; }
      limpia(r.t).split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        let tw = ancho(tok, r.b, sz);
        if (/^\s+$/.test(tok)) { if (cw) { cur.push({ t: ' ', b: r.b }); cw += ancho(' ', r.b, sz); } return; }
        if (cw + tw > w && cw) { while (cur.length && cur[cur.length - 1].t === ' ') cur.pop(); push(); }
        while (tw > w) { // palabra más larga que el renglón
          let k = 1; while (k < tok.length && ancho(tok.slice(0, k + 1), r.b, sz) <= w) k++;
          cur.push({ t: tok.slice(0, k), b: r.b }); push(); tok = tok.slice(k); tw = ancho(tok, r.b, sz);
        }
        cur.push({ t: tok, b: r.b }); cw += tw;
      });
    });
    if (cur.length || !out.length) push();
    return out;
  }

  window.pdfDesdeWord = function (body, land, pie) {
    const PW = land ? 792 : 612, PH = land ? 612 : 792, M = land ? 40 : 50, BASE = 14, LH = 1.22;
    const CW = PW - 2 * M; const pages = []; let ops = [], y = PH - M;
    const nueva = () => { pages.push(ops); ops = []; y = PH - M; };
    const bottom = M + 22;
    const texto = (ln, x, yy) => { let xx = x; ln.seg.forEach(s => { if (!s.t) return; ops.push('BT /' + (s.b ? 'F2' : 'F1') + ' ' + ln.sz + ' Tf ' + xx.toFixed(2) + ' ' + yy.toFixed(2) + ' Td (' + enc(s.t) + ') Tj ET'); xx += ancho(s.t, s.b, ln.sz); }); };
    const blocks = leer(body);
    blocks.forEach(bk => {
      if (bk.k === 'p') {
        if (bk.pb && !bk.runs.length) { nueva(); return; }
        const L = lineas(bk, CW, BASE);
        if (bk.h) { const need = L.length * L[0].sz * LH + 3 * BASE * LH; if (y - need < bottom) nueva(); y -= 6; }
        L.forEach(ln => { const lh = ln.sz * LH; if (y - lh < bottom) nueva(); y -= lh; texto(ln, M, y + ln.sz * 0.22); });
        y -= bk.after; if (bk.pb) nueva();
        return;
      }
      const sw = bk.cols.reduce((a, b) => a + b, 0) || 1; const ws = bk.cols.map(c => c / sw * CW); const PAD = 4;
      const prep = r => r.cells.map((c, i) => { const w = (ws[i] || 60) - 2 * PAD; const ls = []; c.ps.forEach(p => lineas(p, w, BASE).forEach(l => ls.push(l))); return { ls, fill: c.fill }; });
      const head = bk.rows.find(r => r.head); const hp = head ? prep(head) : null;
      const fila = (cells, isHead) => {
        let rest = cells.map(c => c.ls.slice());
        let first = true;
        while (first || rest.some(l => l.length)) {
          first = false;
          const lh = BASE * LH; let avail = y - bottom - 2 * PAD;
          const need = Math.max(...rest.map(l => l.reduce((a, x) => a + x.sz * LH, 0)));
          if (need > avail && avail < lh * 3 && y < PH - M - 1) { nueva(); if (hp && !isHead) fila(hp, true); avail = y - bottom - 2 * PAD; }
          const take = rest.map(l => { let h = 0, k = 0; while (k < l.length && h + l[k].sz * LH <= avail) { h += l[k].sz * LH; k++; } return k; });
          const hh = Math.max(lh, ...rest.map((l, i) => l.slice(0, take[i]).reduce((a, x) => a + x.sz * LH, 0))) + 2 * PAD;
          let x = M;
          cells.forEach((c, i) => {
            const w = ws[i] || 60;
            if (c.fill && c.fill !== 'auto') { const n = parseInt(c.fill, 16); ops.push(((n >> 16 & 255) / 255).toFixed(3) + ' ' + ((n >> 8 & 255) / 255).toFixed(3) + ' ' + ((n & 255) / 255).toFixed(3) + ' rg ' + x.toFixed(2) + ' ' + (y - hh).toFixed(2) + ' ' + w.toFixed(2) + ' ' + hh.toFixed(2) + ' re f 0 0 0 rg'); }
            ops.push('0.6 w ' + x.toFixed(2) + ' ' + (y - hh).toFixed(2) + ' ' + w.toFixed(2) + ' ' + hh.toFixed(2) + ' re S');
            let yy = y - PAD; rest[i].slice(0, take[i]).forEach(ln => { yy -= ln.sz * LH; texto(ln, x + PAD, yy + ln.sz * 0.22); });
            x += w;
          });
          y -= hh; rest = rest.map((l, i) => l.slice(take[i]));
          if (rest.some(l => l.length)) { nueva(); if (hp && !isHead) fila(hp, true); }
        }
      };
      bk.rows.forEach(r => fila(r === head ? hp : prep(r), r === head));
      y -= 8;
    });
    pages.push(ops);
    // Arma el archivo.
    const objs = []; const add = s => { objs.push(s); return objs.length; };
    const fdesc = b => add('<< /Type /FontDescriptor /FontName /' + (b ? 'Arial,Bold' : 'ArialMT') + ' /Flags 32 /FontBBox [-665 -325 2000 1006] /ItalicAngle 0 /Ascent 905 /Descent -212 /CapHeight 716 /StemV ' + (b ? 120 : 80) + ' >>');
    const widths = b => { const a = []; for (let c = 32; c <= 255; c++) { let ch = String.fromCharCode(c); const sp = Object.entries(ESP).find(([, v]) => v[0] === c); if (sp) ch = sp[0]; a.push(c >= 127 && c < 160 && !sp ? 0 : width(ch, b)); } return a.join(' '); };
    const f1 = add('<< /Type /Font /Subtype /TrueType /BaseFont /ArialMT /FirstChar 32 /LastChar 255 /Widths [' + widths(false) + '] /Encoding /WinAnsiEncoding /FontDescriptor ' + (objs.length + 2) + ' 0 R >>');
    fdesc(false);
    const f2 = add('<< /Type /Font /Subtype /TrueType /BaseFont /Arial,Bold /FirstChar 32 /LastChar 255 /Widths [' + widths(true) + '] /Encoding /WinAnsiEncoding /FontDescriptor ' + (objs.length + 2) + ' 0 R >>');
    fdesc(true);
    const pagesId = objs.length + 1; objs.push(null);
    const kids = [];
    pages.forEach((o, i) => {
      const foot = 'BT /F1 14 Tf ' + M + ' ' + (M - 16) + ' Td (' + enc(limpia(pie || 'Nexo Curricular')) + ') Tj ET BT /F1 14 Tf ' + (PW - M - 120) + ' ' + (M - 16) + ' Td (' + enc('Página ' + (i + 1) + ' de ' + pages.length) + ') Tj ET';
      const s = o.join('\n') + '\n' + foot;
      const c = add('<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream');
      kids.push(add('<< /Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /Font << /F1 ' + f1 + ' 0 R /F2 ' + f2 + ' 0 R >> >> /Contents ' + c + ' 0 R >>'));
    });
    objs[pagesId - 1] = '<< /Type /Pages /Kids [' + kids.map(k => k + ' 0 R').join(' ') + '] /Count ' + kids.length + ' >>';
    const cat = add('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>');
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    const xr = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + cat + ' 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return new Blob([bytes], { type: 'application/pdf' });
  };
})();
