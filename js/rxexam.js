/* MASTRO — Region X term examination (v6.25).
   The answer sheet is the regional office's own 50-item template (templates/R10_AnswerSheet_50.png), printed 2 per page
   (A4 or 8.5 × 13, landscape) with each learner's name, section, LRN (written and shaded), School ID, grade level and subject.
   The phone scanner reads it like MASTRO's own sheets: the 4 corner squares, the shaded LRN (who it is) and items 1–50.
   The uploaded exam (Word or PDF) gives the items → answer key (found in the file, from Claude, or typed) → TOS (Revised Bloom). */
(function () {
'use strict';
const M = window.M;
const {$, $$, esc, ico} = M;
const O = () => M.omr;

/* ---------- the regional sheet designs (pixel positions measured on each template image) ----------
   g7 / g9: the Region X RUTE sheets for English 7 and English 9 (Dec 2026) — their QR codes, School ID, grade and subject are printed in the image as they came;
   r10: the first 50-item regional sheet (used for other grades). */
const MAXN = 50;
const TCFG = {
  r10: {IMG: 'templates/R10_AnswerSheet_50.png', PW: 2364, PH: 3300, MCpx: [[183.5, 266], [2176.5, 269], [2187.5, 3112], [181.5, 3112]], MK: 69, BUBD: 56,
    LX: [524, 588, 652, 717, 779, 843, 907, 971, 1037, 1101, 1165, 1229], LY: [694, 765, 836, 910, 981, 1055, 1127, 1198, 1272, 1345],
    IT: [[1531,636,706,778,850],[1609,636,706,778,850],[1687,636,706,778,850],[1766,636,706,778,850],[1844,636,706,778,850],[1922,636,706,778,850],[2000,636,706,778,850],[2077,636,706,778,850],[2157,636,706,778,850],[2235,636,706,778,850],[1532,1086,1158,1228,1301],[1611,1086,1158,1228,1301],[1689,1086,1158,1228,1301],[1768,1086,1158,1228,1301],[1846,1086,1158,1228,1301],[1924,1086,1158,1228,1301],[2004,1086,1158,1228,1301],[2081,1086,1158,1228,1301],[2161,1086,1158,1228,1301],[2239,1086,1158,1228,1301],[1543,1536,1610,1680,1753],[1621,1536,1610,1680,1753],[1699,1536,1610,1680,1753],[1778,1536,1610,1680,1753],[1856,1536,1610,1680,1753],[1934,1536,1610,1680,1753],[2012,1536,1610,1680,1753],[2089,1536,1610,1680,1753],[2169,1536,1610,1680,1753],[2247,1536,1610,1680,1753],[2363,634,706,778,850],[2442,634,706,778,850],[2520,634,706,778,850],[2600,634,706,778,850],[2677,634,706,778,850],[2755,634,706,778,850],[2835,634,706,778,850],[2912,634,706,778,850],[2992,634,706,778,850],[3070,634,706,778,850],[2366,1088,1158,1232,1302],[2444,1088,1158,1232,1302],[2522,1088,1158,1232,1302],[2601,1088,1158,1232,1302],[2679,1088,1158,1232,1302],[2757,1088,1158,1232,1302],[2835,1088,1158,1232,1302],[2912,1088,1158,1232,1302],[2992,1088,1158,1232,1302],[3070,1088,1158,1232,1302]],
    BOX: {name: [484, 414, 1600, 511], section: [1622, 415, 2106, 512], lrnRow: [485, 572, 1272, 652], school: [1369, 652, 2105, 749], grade: [1369, 829, 2105, 926], subject: [1369, 1006, 2105, 1103]},
    SEAL: [722, 93, 1650, 279], LRNR: [485, 572, 1272, 1389], ITR: [560, 1480, 1830, 3120], pitch: {ix: 71.5, iy: 78, lx: 64, ly: 71.2},
    GRID: '000000000000000000000000000000059586748640000000094000059531332330000480011001000000000011000120000023111111111143111100000014411111111111111100000000000000015311111100000010000000011111111100000010000000014411111100000010000000011111111100000010000000014211111100000010000000011111111100000010000000000000000000000020000000000000000000000000000000000000000000000001121022111122000000000001000020002000000000000001000020001000000000000001000020002000000000000001000020002000000000000001000010002000000000000001000020002000000000000002000020002000000000000001132022121000000000000002000020000000000000000003000030000000000000000003000030000000000000000002000020000000000000000002000020000000000000000003000030000000000000000003000030000000000000042002000020000000000150073000000000000000000270000000000000000000000000'},
  rute: {PW: 2479, PH: 3508, MCpx: [[210.5, 365], [2246, 368.5], [2263, 3277.5], [220.5, 3247]], MK: 75, BUBD: 61, preprinted: true,
    LX: [544,  610,  678,  746,  816,  877,  946,  1014,  1082,  1148,  1212,  1279], LY: [777,  846,  923,  1002,  1078,  1154,  1228,  1302,  1380,  1449],
    IT: [[1649,664,744,816,892],[1730,664,744,816,892],[1810,664,744,816,892],[1894,664,744,816,892],[1973,664,744,816,892],[2054,664,744,816,892],[2134,664,744,816,892],[2214,664,744,816,892],[2297,664,744,816,892],[2382,664,744,816,892],[1649,1130,1210,1284,1357],[1730,1130,1210,1284,1357],[1810,1130,1210,1284,1357],[1894,1130,1210,1284,1357],[1973,1130,1210,1284,1357],[2054,1130,1210,1284,1357],[2134,1130,1210,1284,1357],[2214,1130,1210,1284,1357],[2297,1130,1210,1284,1357],[2382,1130,1210,1284,1357],[1649,1596,1676,1752,1826],[1730,1596,1676,1752,1826],[1810,1596,1676,1752,1826],[1894,1596,1676,1752,1826],[1973,1596,1676,1752,1826],[2054,1596,1676,1752,1826],[2134,1596,1676,1752,1826],[2214,1596,1676,1752,1826],[2297,1596,1676,1752,1826],[2382,1596,1676,1752,1826],[2496,664,744,816,892],[2590,664,744,816,892],[2670,664,744,816,892],[2752,664,744,816,892],[2834,664,744,816,892],[2912,664,744,816,892],[2992,664,744,816,892],[3072,664,744,816,892],[3156,664,744,816,892],[3234,664,744,816,892],[2496,1130,1210,1284,1357],[2590,1130,1210,1284,1357],[2670,1130,1210,1284,1357],[2752,1130,1210,1284,1357],[2834,1130,1210,1284,1357],[2912,1130,1210,1284,1357],[2992,1130,1210,1284,1357],[3072,1130,1210,1284,1357],[3156,1130,1210,1284,1357],[3234,1130,1210,1284,1357]],
    BOX: {name: [318, 447, 1289, 527], section: [1478, 447, 2273, 527], lrnRow: [510, 642, 1314, 719]},
    SEAL: [430, 150, 1700, 300], LRNR: [436, 570, 1331, 1499], ITR: [600, 1600, 1880, 3270], pitch: {ix: 76, iy: 80, lx: 67, ly: 75},
    GRID: '000000000000000000000000000021000222232200000000000085000665667510000000079000000000000000000920013111111111231111111110001122225322211111111100000012223222300354551000000013323333200799991000000013323233300799991000000013333333300699991000000013333333200699991000000023323233300234421000000013333333300027600000000013333333300000000000000012222222200000000000000000121012110122000000000000222023211223000000000000222022211222000000000000233023211233000000000001222022212222000000000000233023311233000000000000222022211222000000000000233023211233000000000001232022211111000000000001222012210000000000000001222022210000000000000001233023210000000000000001222022210000000000000001222023210000000000000001223023210000000000000001222022210000000000059001222022210000000850000000000000000000000210000000000000000000000000'}
};
TCFG.g7 = Object.assign({}, TCFG.rute, {IMG: 'templates/R10_AnswerSheet_G7.png', grade: '7'});
TCFG.g9 = Object.assign({}, TCFG.rute, {IMG: 'templates/R10_AnswerSheet_G9.png', grade: '9'});
delete TCFG.rute;
const GX = 24, GY = 34;
function makeTpl(id, c){
  const T = Object.assign({id}, c); const K = 194.76 / c.PH; const u = T.u = (v) => v * K;   // template px → mm at full height on A4 landscape
  const P = c.MCpx; T.MC = P.map(([x, y]) => [u(x), u(y)]);
  const shortC = (Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) + Math.hypot(P[2][0] - P[3][0], P[2][1] - P[3][1])) / 2;
  const longC = (Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1]) + Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1])) / 2;
  // cells where learners shade (LRN grid, items) change from paper to paper: left out of the comparison
  const OVL = (cc, r, R) => !((cc + 1) * c.PW / GX <= R[0] || cc * c.PW / GX >= R[2] || (r + 1) * c.PH / GY <= R[1] || r * c.PH / GY >= R[3]);
  const MASKW = Array.from({length: GX * GY}, (_, i) => { const cc = i % GX, r = Math.floor(i / GX); return OVL(cc, r, c.LRNR) || OVL(cc, r, c.ITR) ? 0 : 1; });
  const MASKN = MASKW.reduce((a, w) => a + w, 0); const MC = T.MC;
  // ink of the empty template in a 24 × 34 grid (0–9): the photo must look like it (picks the right 4 squares and which way is up)
  function orientRx(G, best, A){
    const q = best.q; const top01 = !best.long01;            // portrait sheet: the top edge is a short edge
    const sets = top01 ? [[0,1,2,3],[2,3,0,1]] : [[1,2,3,0],[3,0,1,2]];
    const H0 = A.homography(MC, sets[0].map(i => [q[i].x * G.k, q[i].y * G.k])); const ws = [];
    for(let y = c.PH * 0.09; y < c.PH * 0.91; y += c.PH / 20) for(let x = c.PW * 0.13; x < c.PW * 0.89; x += c.PW / 15){ const [a, b] = A.proj(H0, u(x), u(y)); ws.push(A.px(G, a, b)); }
    ws.sort((a, b) => a - b); const white = Math.max(40, ws[Math.floor(ws.length * 0.85)] || 200); const DK = Math.min(170, white * 0.72);
    const cw = c.PW / GX, ch = c.PH / GY; const tv = [...c.GRID].map(Number); const tm = MASKW.reduce((a, w, i) => a + w * tv[i], 0) / MASKN;
    const outs = sets.map(s => { const Hm = A.homography(MC, s.map(i => [q[i].x * G.k, q[i].y * G.k])); const pv = [];
      // ink is judged against the paper brightness around each cell (shadows and uneven light make white paper grey)
      const SM = []; for(let r = 0; r < GY; r++) for(let cc = 0; cc < GX; cc++){ const v = []; for(let yy = 0; yy < 4; yy++) for(let xx = 0; xx < 4; xx++){ const [a, b] = A.proj(Hm, u((cc + (xx + 0.5) / 4) * cw), u((r + (yy + 0.5) / 4) * ch)); v.push(A.px(G, a, b)); } SM.push(v); }
      const P90 = SM.map(v => [...v].sort((a, b) => a - b)[13]);
      for(let r = 0; r < GY; r++) for(let cc = 0; cc < GX; cc++){ let lw = 0; for(let dr = -1; dr <= 1; dr++) for(let dc = -1; dc <= 1; dc++){ const rr = r + dr, c2 = cc + dc; if(rr >= 0 && rr < GY && c2 >= 0 && c2 < GX) lw = Math.max(lw, P90[rr * GX + c2]); }
        const th = Math.min(DK * 1.15, lw * 0.72); pv.push(SM[r * GX + cc].filter(x => x < th).length / 16); }
      const pm = MASKW.reduce((a, w, i) => a + w * pv[i], 0) / MASKN; let sxy = 0, sxx = 0, syy = 0; pv.forEach((v, i) => { if(!MASKW[i]) return; const x = tv[i] - tm, y = v - pm; sxy += x * y; sxx += x * x; syy += y * y; });
      const t0 = A.proj(Hm, MC[0][0], MC[0][1]), t1 = A.proj(Hm, MC[1][0], MC[1][1]);
      return {H: Hm, q: sxy / Math.sqrt((sxx * syy) || 1), flat: Math.abs(t1[1] - t0[1]) < Math.abs(t1[0] - t0[0]) && t1[0] > t0[0]}; }).sort((a, b) => b.q - a.q);
    // a clear match decides; when the picture is small or blurry the two turns look alike — then trust the sheet being upright (header at the top)
    let o = outs[0].q >= 0.2 && outs[0].q - outs[1].q >= 0.1 ? outs[0] : null;
    if(!o){ const up = outs.find(x => x.flat); if(up && up.q >= 0.18) o = up; }
    if(o) o.r = o.q; return o;
  }
  T.spec = {MK: u(c.MK), R: longC / shortC, longC: u(longC), orient: orientRx, keep: 40, cand: 40, minFill: 0.6, aRatio: 2};
  T.layout = (n) => { n = Math.max(1, Math.min(MAXN, +n || MAXN));
    const items = c.IT.slice(0, n).map((r, i) => ({no: i + 1, fmt: 'abcd', x: u(r[1]), y: u(r[0]), cy: u(r[0]), bub: ['A','B','C','D'].map((L, k) => ({L, x: u(r[k + 1]), y: u(r[0])}))}));
    return {rx: true, n, items, labels: [], cfg: {bubD: u(c.BUBD), bubP: u(c.pitch.ix), rowP: u(c.pitch.iy)}}; };
  T.lrnLayout = () => ({n: 12, items: c.LX.map((x, i) => ({no: i + 1, vert: true, x: u(x), cy: u(c.LY[0]), bub: c.LY.map((y, d) => ({L: String(d), x: u(x), y: u(y)}))})), labels: [], cfg: {bubD: u(c.BUBD), bubP: u(c.pitch.lx), rowP: u(c.pitch.ly)}});
  return T;
}
const TPL = Object.fromEntries(Object.entries(TCFG).map(([k, c]) => [k, makeTpl(k, c)]));
// which design a term exam uses: the RUTE sheet of its grade when there is one
const tplOf = (sh) => { const g = String((sh && sh.rx && sh.rx.grade) || ''); return TPL['g' + g] || TPL.r10; };

/* ---------- LRN book: LRNs of learners in sections that are not your advisory class ---------- */
const book = () => (M.S.lrnBook = M.S.lrnBook && typeof M.S.lrnBook === 'object' ? M.S.lrnBook : {});
const fold = (s) => M.normName(String(s || '').replace(/[–—]/g, '-').normalize('NFD').replace(/[̀-ͯ]/g, ''));
function lrnOf(name, section){ const f = fold(name);
  for(const c of (M.S.classes || [])) for(const l of c.learners) if(l.lrn && fold(l.name) === f) return String(l.lrn).replace(/\D/g, '');
  // the same learner written a little differently (ECR vs SF1): family name and first name must both match closely
  const secU = String(section || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  for(const c of (M.S.classes || [])){ if(secU && !secU.endsWith(String(c.section || '').toUpperCase().replace(/[^A-Z0-9]/g, ''))) continue;
    let best = null, bs = 0; c.learners.forEach(l => { if(!l.lrn) return; const m = M.nameMatch(name, l.name); if(m.last >= 0.92 && m.first >= 0.85 && m.score > bs){ bs = m.score; best = l; } });
    if(best) return String(best.lrn).replace(/\D/g, ''); }
  const B = book(); const hits = Object.entries(B).filter(([, v]) => fold(v.name) === f); const h = hits.find(([, v]) => v.sec === section) || hits[0]; return h ? h[0] : ''; }
function whoByLrn(lrn){ if(!/^\d{12}$/.test(lrn)) return null;
  for(const c of (M.S.classes || [])) for(const l of c.learners) if(String(l.lrn || '').replace(/\D/g, '') === lrn) return {lk: l.id, name: l.name, section: M.className(c)};
  const b = book()[lrn]; return b ? {lk: '', name: b.name, section: b.sec} : null; }
M.rxWhoByLrn = whoByLrn;

/* ---------- the store: a regional exam is an answer sheet with .rx ---------- */
const store = () => M.asStore();
const rxList = () => store().filter(s => s.rx);
M.rxSheets = rxList;
const nOf = (sh) => M.asTotal(sh);
const keyArr = (sh) => M.asKey(sh);
const setKey = (sh, arr) => { sh.parts[0].key = Array.from({length: nOf(sh)}, (_, i) => /^[A-D]$/.test(arr[i] || '') ? arr[i] : '-').join(''); };
const sync = (sh) => { const a = sh.rx; a.title = sh.title; a.n = nOf(sh); a.subject = a.subject || 'English'; return a; };

/* ---------- printing the answer sheets (2 per page, landscape) ---------- */
const PAPERS = {a4: {label: 'A4', w: 297, h: 210}, fol: {label: '8.5 × 13 in', w: 330.2, h: 215.9}};
const pct = (v, of) => (v / of * 100).toFixed(3) + '%';
function sheetHtml(w, sh, Hmm, shade){
  const T = tplOf(sh), PW = T.PW, PH = T.PH, LX = T.LX, LY = T.LY, BOX = T.BOX; const f = Math.round(T.BUBD * 0.86);
  const at = (b) => `left:${pct(b[0], PW)};top:${pct(b[1], PH)};width:${pct(b[2] - b[0], PW)};height:${pct(b[3] - b[1], PH)}`;
  const Wmm = Hmm * PW / PH; const fs = (k) => (Hmm * k).toFixed(2) + 'mm';
  const lrn = String(w.lrn || '').replace(/\D/g, '');
  const digits = lrn.length === 12 ? [...lrn].map((d, i) => `<b class="rx-d" style="left:${pct(LX[i] - 30, PW)};top:${pct(BOX.lrnRow[1] + 6, PH)};width:${pct(60, PW)};height:${pct(BOX.lrnRow[3] - BOX.lrnRow[1] - 8, PH)};font-size:${fs(0.0135)}">${d}</b>`).join('') : '';
  const fills = lrn.length === 12 && shade ? [...lrn].map((d, i) => `<i class="rx-f" style="left:${pct(LX[i] - f / 2, PW)};top:${pct(LY[+d] - f / 2, PH)};width:${pct(f, PW)};height:${pct(f, PH)}"></i>`).join('') : '';
  const txt = (b, v, k, cls) => v && b ? `<b class="rx-t ${cls || ''}" style="${at(b)};font-size:${fs(k)}">${esc(v)}</b>` : '';
  return `<div class="rx-sh" style="width:${Wmm.toFixed(2)}mm;height:${Hmm.toFixed(2)}mm"><img src="${T.IMG}" alt="">
    ${txt(BOX.name, w.name, w.name && w.name.length > 34 ? 0.0128 : 0.0152, 'l')}${txt(BOX.section, w.section, w.section && w.section.length > 14 ? 0.0115 : 0.0145, T.preprinted ? 'l' : '')}
    ${digits}${fills}${T.preprinted ? '' : txt(BOX.school, w.school, 0.0155) + txt(BOX.grade, w.grade, 0.0155) + txt(BOX.subject, w.subject, 0.0155)}</div>`;
}
async function pagesHtml(sh, people, paper, shade, per){
  const P = PAPERS[paper] || PAPERS.a4; const mg = 0.3 * 25.4; const PW = tplOf(sh).PW, PH = tplOf(sh).PH;
  if(per === 'pair'){ const ih = P.h - 2 * mg - 0.6, iw = P.w - 2 * mg - 0.6; const H = Math.min(ih, (iw - 128) * PH / PW);   // region sheet | MASTRO sheet (turned) for the same learner
    const out = []; for(let i = 0; i < people.length; i++){ const w = people[i]; const ms = await M.asOneSheet(sh, {lk: w.lk || '', name: w.name || '', section: w.section || ''});
      out.push(`<div class="rx-page pair${i < people.length - 1 ? ' pb' : ''}" style="width:${iw.toFixed(2)}mm;height:${ih.toFixed(2)}mm"><div class="rx-half">${sheetHtml(w, sh, H, shade)}</div><div class="rx-cut"></div><div class="rx-ms"><div class="rx-rot">${ms}</div></div></div>`); }
    return out.join(''); }
  if(per === 1){ const iw = P.h - 2 * mg - 0.6, ih = P.w - 2 * mg - 0.6; const H = Math.min(ih, iw * PH / PW);   // one sheet on a whole portrait page
    return people.map((w, i) => `<div class="rx-page one${i < people.length - 1 ? ' pb' : ''}" style="width:${iw.toFixed(2)}mm;height:${ih.toFixed(2)}mm"><div class="rx-half">${sheetHtml(w, sh, H, shade)}</div></div>`).join(''); }
  const ih = P.h - 2 * mg - 0.6, iw = P.w - 2 * mg - 0.6;
  const H = Math.min(ih, (iw / 2 - 1) * PH / PW);
  const pages = []; for(let i = 0; i < people.length; i += 2) pages.push(people.slice(i, i + 2));
  return pages.map((pg, i) => `<div class="rx-page${i < pages.length - 1 ? ' pb' : ''}" style="width:${iw.toFixed(2)}mm;height:${ih.toFixed(2)}mm">
    <div class="rx-half">${sheetHtml(pg[0], sh, H, shade)}</div><div class="rx-cut"></div><div class="rx-half">${pg[1] ? sheetHtml(pg[1], sh, H, shade) : ''}</div></div>`).join('');
}
const loadImg = (src) => new Promise(r => { const im = new Image(); im.onload = im.onerror = () => r(im); im.src = src; });

const pui = {src: '', mode: 'class', paper: 'a4', shade: true, blanks: 0, copies: 10, skipOut: true, per: 'pair', each: 1};
// pre = {sec, names}: open on that section with those learners ticked (learners below 75%)
async function printDialog(sh, pre){
  const a = sync(sh); const SRC = M.asSources(); if(!SRC.find(s => s.id === pui.src)) pui.src = (SRC.find(s => String((s.E && s.E.grade) || (s.c && s.c.grade)) === String(a.grade)) || SRC[0] || {}).id || '';
  const secK = (x) => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if(pre){ const want = secK(pre.sec); const hit = SRC.find(s => s.c && secK(s.section) === want) || SRC.find(s => secK(s.section) === want) || SRC.find(s => want && (want.endsWith(secK(s.section).replace(/^GRADE\d+/, '')) || secK(s.section).endsWith(want)));
    if(hit) pui.src = hit.id; pui.mode = 'some'; pui.per = 'pair'; }
  let roster = []; const picked = new Set(); let preDone = false;
  const S = M.S.settings;
  M.modal('Print · Region X answer sheets', `
    <div class="small muted" style="margin-top:0"><b>${esc(sh.title)}</b> · regional 50-item answer sheet · ${nOf(sh)} item(s) checked${pre ? ` · <b>reprint for ${pre.names.length} learner(s) below 75%</b>` : ""}</div>
    <label class="field" style="margin-top:12px">Section you are printing for<select class="input" id="rpSrc">${SRC.map(s => `<option value="${s.id}" ${s.id === pui.src ? 'selected' : ''}>${esc(s.label)}</option>`).join('') || '<option value="">No classes yet</option>'}</select></label>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px;align-items:flex-end">
      <div class="seg" id="rpMode">${[['class','Whole section'],['some','Selected learners'],['blank','Blank copies']].map(([k, l]) => `<button data-m="${k}" class="${k === pui.mode ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="seg" id="rpPaper">${Object.entries(PAPERS).map(([k, p]) => `<button data-p="${k}" class="${k === pui.paper ? 'on' : ''}">${p.label}</button>`).join('')}</div></div>
    <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px;align-items:center">
      <span class="small muted">Layout</span><div class="seg" id="rpPer">${[['pair','Region + MASTRO sheet (scan the MASTRO side)'],[2,'2 per page (half size)'],[1,'1 per page (full size)']].map(([k, l]) => `<button data-n="${k}" class="${String(k) === String(pui.per) ? 'on' : ''}">${l}</button>`).join('')}</div>
      <span class="small muted">Copies per learner</span><div class="seg" id="rpEach">${[1, 2].map(k => `<button data-n="${k}" class="${k === pui.each ? 'on' : ''}">${k}</button>`).join('')}</div></div>
    <div id="rpBody" style="margin-top:10px"></div>
    <label class="row small" style="gap:6px;margin-top:10px;cursor:pointer"><input type="checkbox" id="rpShade" ${pui.shade ? 'checked' : ''}> Shade each learner's LRN bubbles (the phone reads the LRN to know whose paper it is)</label>
    <div class="small" id="rpInfo" style="margin-top:10px"></div>
    <div class="tiny muted" style="margin-top:6px">Printed on each copy: name, section, LRN, School ID <b>${esc(S.schoolId || '')}</b>, grade level and subject <b>${esc(a.subject)}</b>. In the print window choose the same paper, scale <b>100%</b> (landscape for 2 per page, portrait for 1 per page); cut along the dashed line.</div>
    <div class="row" style="margin-top:14px"><button class="btn sm" id="rpLrn">✎ LRNs of this section</button><span class="spacer"></span><button class="btn" id="rpX">Cancel</button><button class="btn primary" id="rpGo">${ico('print')} Print</button></div>`, async b => {
    const src = () => SRC.find(s => s.id === $('#rpSrc', b).value);
    const gradeOf = (s) => String((s && ((s.E && s.E.grade) || (s.c && s.c.grade))) || a.grade || '');
    const people = () => { const s = src(); const sec = s ? s.section : ''; const base = {school: String(S.schoolId || ''), grade: gradeOf(s) ? 'Grade ' + gradeOf(s) : '', subject: a.subject};
      if(pui.mode === 'blank') return Array.from({length: Math.max(1, Math.min(200, pui.copies))}, () => Object.assign({name: '', section: '', lrn: ''}, base));
      const L = pui.mode === 'some' ? roster.filter(x => picked.has(x.name)) : roster.filter(x => !(pui.skipOut && (x.out || (x.tag && M.ecrTagOut && M.ecrTagOut(x.tag)))));
      return [...L.flatMap(x => Array.from({length: pui.each}, () => Object.assign({name: x.name, section: sec, lk: x.lk || '', lrn: lrnOf(x.name, sec)}, base))), ...Array.from({length: pui.blanks}, () => Object.assign({name: '', section: sec, lrn: ''}, base))]; };
    const info = () => { const P = people(); const noL = P.filter(p => p.name && !/^\d{12}$/.test(p.lrn)).length;
      $('#rpInfo', b).innerHTML = `<b>${P.length}</b> ${pui.per === 'pair' ? 'learner(s)' : 'answer sheet(s)'} on <b>${pui.per === 1 || pui.per === 'pair' ? P.length : Math.ceil(P.length / 2)}</b> page(s) of ${PAPERS[pui.paper].label}${pui.per === 1 ? ' (portrait, full size)' : pui.per === 'pair' ? ' (landscape) — left: the Region X sheet; right: the MASTRO sheet with its QR code, which the phone scans' : ''}${pui.per === 2 && pui.each === 2 ? ' — each learner gets a whole page (both halves)' : ''}.${noL ? ` <span class="low">${noL} learner(s) have no LRN yet</span> — tap <b>✎ LRNs of this section</b> (type them or import the SF1), or they will be asked for by name when scanned.` : ''}`; };
    const body = () => { if(pui.mode === 'blank'){ $('#rpBody', b).innerHTML = `<label class="field">Number of blank copies<input class="input" id="rpCp" inputmode="numeric" value="${pui.copies}" style="max-width:120px"></label>`; $('#rpCp', b).oninput = e => { pui.copies = parseInt(e.target.value) || 1; info(); }; return info(); }
      if(!roster.length){ $('#rpBody', b).innerHTML = '<div class="empty small">No learners in this section.</div>'; return info(); }
      if(pui.mode === 'class'){ $('#rpBody', b).innerHTML = `<div class="small">${roster.length} learner(s).</div>
          <label class="row small" style="gap:6px;margin-top:6px;cursor:pointer"><input type="checkbox" id="rpSk" ${pui.skipOut ? 'checked' : ''}> Skip learners tagged NLP / T/O / Dropped Out</label>
          <label class="row small" style="gap:6px;margin-top:6px;align-items:center">Add <input class="input" id="rpBl" inputmode="numeric" value="${pui.blanks}" style="width:56px;padding:4px 8px"> spare sheet(s) with the section filled in</label>`;
        $('#rpSk', b).onchange = e => { pui.skipOut = e.target.checked; info(); }; $('#rpBl', b).oninput = e => { pui.blanks = Math.max(0, Math.min(60, parseInt(e.target.value) || 0)); info(); }; return info(); }
      $('#rpBody', b).innerHTML = `<div class="row" style="gap:8px"><input class="input" id="rpQ" placeholder="Find a learner…" style="flex:1"><button class="btn sm" id="rpNone">Clear</button></div>
        <div class="as-pick">${roster.map(x => `<label class="as-pick-r"><input type="checkbox" data-n="${esc(x.name)}" ${picked.has(x.name) ? 'checked' : ''}> ${esc(x.name)}${/^\d{12}$/.test(lrnOf(x.name, src() ? src().section : '')) ? '' : ' <span class="tiny low">no LRN</span>'}</label>`).join('')}</div>
        <div class="tiny muted" style="margin-top:6px">Tick one learner to print only his or her sheet. For a whole page for one learner choose <b>1 per page</b>, or <b>2 per page</b> with <b>2 copies</b>.</div>`;
      $$('[data-n]', b).forEach(x => x.onchange = () => { if(x.checked) picked.add(x.dataset.n); else picked.delete(x.dataset.n); info(); });
      $('#rpQ', b).oninput = e => { const q = e.target.value.trim().toLowerCase(); $$('.as-pick-r', b).forEach(r => r.style.display = !q || r.textContent.toLowerCase().includes(q) ? '' : 'none'); };
      $('#rpNone', b).onclick = () => { picked.clear(); body(); }; info(); };
    const load = async () => { const s = src(); pui.src = s ? s.id : ''; roster = s ? M.asSortRoster(await M.asRosterOf(s)) : []; picked.clear();
      if(pre && !preDone){ preDone = true; pre.names.forEach(n => { const f = fold(n); const x = roster.find(r => fold(r.name) === f) || roster.find(r => { const m = M.nameMatch(n, r.name); return m.last >= 0.9 && m.first >= 0.85; }); if(x) picked.add(x.name); }); }
      body(); };
    $('#rpMode', b).onclick = e => { const x = e.target.closest('button'); if(!x) return; pui.mode = x.dataset.m; $$('#rpMode button', b).forEach(y => y.classList.toggle('on', y === x)); body(); };
    $('#rpPaper', b).onclick = e => { const x = e.target.closest('button'); if(!x) return; pui.paper = x.dataset.p; $$('#rpPaper button', b).forEach(y => y.classList.toggle('on', y === x)); info(); };
    $('#rpShade', b).onchange = e => { pui.shade = e.target.checked; };
    $('#rpPer', b).onclick = e => { const x = e.target.closest('button'); if(!x) return; pui.per = x.dataset.n === 'pair' ? 'pair' : +x.dataset.n; $$('#rpPer button', b).forEach(y => y.classList.toggle('on', y === x)); info(); };
    $('#rpEach', b).onclick = e => { const x = e.target.closest('button'); if(!x) return; pui.each = +x.dataset.n; $$('#rpEach button', b).forEach(y => y.classList.toggle('on', y === x)); info(); };
    $('#rpSrc', b).onchange = load; $('#rpX', b).onclick = M.closeModal;
    $('#rpLrn', b).onclick = () => { const s = src(); if(!s) return; lrnEditor(s, roster, () => printDialog(sh)); };
    $('#rpGo', b).onclick = async () => { const P = people(); if(!P.length) return M.toast('No answer sheets to print');
      const html = await pagesHtml(sh, P, pui.paper, pui.shade, pui.per); await loadImg(tplOf(sh).IMG); M.closeModal(); M.save();
      const pp = PAPERS[pui.paper]; M.doPrint(html, pui.per === 1 ? `@page{size:${pp.h}mm ${pp.w}mm}` : `@page{size:${pp.w}mm ${pp.h}mm}`, {noFit: true, safe: false, margin: 0.3}); };
    await load();
  }, true);
}
M.rxPrint = printDialog;

/* ---------- v6.32 · learners at 60% and below after the scores are checked / uploaded: list, reprint their sheets, agreement ---------- */
const CUT = 0.60;
M.rxLow = (r, max) => r.score / (r.max || max) <= CUT + 1e-9;
M.rxBelow = function(sh, sec, list){ const max = M.asTotal(sh);
  const low = list.filter(r => M.rxLow(r, max)).sort((x, y) => x.score - y.score || x.name.localeCompare(y.name));
  const cut = Math.floor(max * CUT + 1e-9);
  if(M.reqRetakeSync) M.reqRetakeSync(sh, sec, low);
  const due0 = M.reqDueOf ? M.reqDueOf(sh, sec) : '';
  M.modal(`60% and below · ${sec}`, `<p class="small muted" style="margin-top:0"><b>${esc(sh.title)}</b> · ${list.length} paper(s) · 60% of ${max} = <b>${cut}</b> — learners with <b>${cut} or lower</b> retake the exam</p>
    ${low.length ? `<div class="table-wrap" style="max-height:44vh"><table><thead><tr><th><input type="checkbox" id="blAll" checked></th><th>#</th><th>Learner</th><th class="num">Score</th><th class="num">%</th></tr></thead><tbody>
      ${low.map((r, i) => `<tr><td><input type="checkbox" data-bl="${i}" checked></td><td class="muted">${i + 1}</td><td>${esc(r.name)}${M.scanSrcTag ? M.scanSrcTag(r) : ''}</td><td class="num"><b>${r.score}</b> / ${r.max || max}</td><td class="num low">${Math.round(r.score / (r.max || max) * 100)}%</td></tr>`).join('')}</tbody></table></div>
      ${due0 ? `<div class="tiny" style="margin-top:8px">📝 Agreement date set: <b>${esc(M.reqFmtDate(due0))}</b> — shown on their lacking-requirement slips.</div>` : ''}`
      : '<div class="empty small">No one in this section is at 60% or below. 🎉</div>'}
    <div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap"><span class="small muted" id="blN"></span><span class="spacer"></span>${low.length ? `<button class="btn" id="blP">${ico('print')} Print this list</button><button class="btn" id="blA">📝 Agreement</button><button class="btn primary" id="blGo">${ico('print')} Print answer sheets (Region + MASTRO)</button>` : ''}<button class="btn" id="blX">Close</button></div>`, b => {
    const ticked = () => $$('[data-bl]', b).filter(x => x.checked).map(x => low[+x.dataset.bl]);
    const cnt = () => { if($('#blN', b)) $('#blN', b).textContent = low.length ? `${low.length} at 60% and below · ${ticked().length} ticked` : ''; }; cnt();
    $$('[data-bl]', b).forEach(x => x.onchange = cnt); if($('#blAll', b)) $('#blAll', b).onchange = e => { $$('[data-bl]', b).forEach(x => x.checked = e.target.checked); cnt(); };
    $('#blX', b).onclick = M.closeModal;
    if($('#blGo', b)) $('#blGo', b).onclick = () => { const L = ticked(); if(!L.length) return M.toast('Tick at least one learner'); M.closeModal(); setTimeout(() => printDialog(sh, {sec, names: L.map(r => r.name)}), 60); };
    if($('#blA', b)) $('#blA', b).onclick = () => { const L = ticked(); if(!L.length) return M.toast('Tick at least one learner'); M.closeModal(); setTimeout(() => agreement(sh, sec, L, list), 60); };
    if($('#blP', b)) $('#blP', b).onclick = () => { const L = ticked(); M.doPrint(`<div class="rdp">${M.printHeader('LEARNERS AT 60% AND BELOW · TERM EXAMINATION')}
      <table class="rd-info"><tr><td>Examination</td><td><b>${esc(sh.title)}</b></td><td>Section</td><td><b>${esc(sec)}</b></td></tr><tr><td>Cut-off</td><td><b>${cut} of ${max} (60%) and below</b></td><td>Retaking</td><td><b>${L.length} of ${list.length}</b></td></tr></table>
      <table class="rd-t"><thead><tr><th>No.</th><th class="l">Name of learner</th><th>Score</th><th>%</th><th class="l">Remarks</th></tr></thead><tbody>${L.map((r, i) => `<tr><td>${i + 1}</td><td class="l">${esc(r.name)}</td><td>${r.score} / ${r.max || max}</td><td>${Math.round(r.score / (r.max || max) * 100)}%</td><td></td></tr>`).join('')}</tbody></table>${sign()}</div>`, M.pageCss('A4')); };
  }, true);
  M.onModalClose = () => M.route();
};

/* ---------- the learners' agreement: A4 portrait, header, 2 sentences, Name · Lacking requirements · Date of compliance · Signature ---------- */
async function agreement(sh, sec, L, list){
  const a = sh.rx || {}; const term = String(a.term || sh.term || ''); const subj = `${a.subject || 'English'}${a.grade && !/\d/.test(a.subject || '') ? ' ' + a.grade : ''}`;
  const iso = (d) => d.toISOString().slice(0, 10); const d7 = new Date(); d7.setDate(d7.getDate() + 7);
  const due0 = (M.reqDueOf && M.reqDueOf(sh, sec)) || iso(d7);
  let lack = {}; try { lack = M.reqLackingFor ? await M.reqLackingFor(sec, term, a.grade) : {}; } catch(e){}
  const fk = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const reqOf = (r) => [`Retake of the ${sh.title} (${r.score}/${r.max || M.asTotal(sh)})`, ...(lack[fk(r.name)] || [])];
  const nEcr = L.filter(r => (lack[fk(r.name)] || []).length).length;
  M.modal(`Agreement · ${sec}`, `<p class="small muted" style="margin-top:0">${L.length} learner(s) · A4 portrait · they sign their own row. The date you set also goes on their lacking-requirement slips.</p>
    <label class="field" style="width:220px">Comply on or before<input class="input" type="date" id="agD" value="${esc(due0)}"></label>
    <div class="tiny muted" style="margin-top:8px">${Object.keys(lack).length || nEcr ? `${nEcr} of ${L.length} also have lacking Written Works / Performance Tasks in the ECR (Term ${esc(term)}) — listed with the retake.` : `No ECR lacking items found for ${esc(sec)} Term ${esc(term)} — only the retake is listed.`}</div>
    <div class="table-wrap" style="max-height:38vh;margin-top:10px"><table><thead><tr><th>Learner</th><th>Lacking requirements</th></tr></thead><tbody>${L.map(r => `<tr><td>${esc(r.name)}</td><td class="small">${reqOf(r).map(esc).join('; ')}</td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn" id="agX">Back</button><button class="btn primary" id="agP">${ico('print')} Save date &amp; print</button></div>`, b => {
    $('#agX', b).onclick = () => { M.closeModal(); setTimeout(() => M.rxBelow(sh, sec, list), 60); };
    $('#agP', b).onclick = () => { const due = $('#agD', b).value; if(!due) return M.toast('Set the date of compliance');
      M.reqSetDue && M.reqSetDue(sh, sec, L.map(r => r.name), due); const D = esc(M.reqFmtDate ? M.reqFmtDate(due) : due);
      const html = `<div class="rdp ag-doc">${M.printHeader('LEARNERS’ AGREEMENT ON LACKING REQUIREMENTS')}
        <table class="rd-info"><tr><td>Grade &amp; section</td><td><b>${esc(sec)}</b></td><td>Subject · Term</td><td><b>${esc(subj)}${term ? ' · Term ' + esc(term) : ''}</b></td></tr></table>
        <p class="ag-p">We, the undersigned learners of ${esc(sec)}, acknowledge that we have lacking requirements in ${esc(subj)}${term ? ', Term ' + esc(term) : ''}, including the retake of the ${esc(sh.title)}, as listed beside our names below. We agree to comply with all of these requirements on or before <b>${D}</b>, and we understand that our teacher will record them in the class record only when they are submitted.</p>
        <table class="ag-t"><thead><tr><th style="width:7mm">No.</th><th>Name of learner</th><th>Lacking requirements</th><th>Date of compliance</th><th>Signature of learner</th></tr></thead><tbody>
          ${L.map((r, i) => `<tr><td style="text-align:center">${i + 1}</td><td class="nm">${esc(r.name)}</td><td>${reqOf(r).map(x => '• ' + esc(x)).join('<br>')}</td><td class="dt">${D}</td><td class="sg"></td></tr>`).join('')}</tbody></table>${sign()}</div>`;
      M.closeModal(); M.doPrint(html, M.pageCss('A4')); M.toast(`Compliance date ${M.reqFmtDate ? M.reqFmtDate(due) : due} saved for ${L.length} learner(s)`); };
  }, true);
}

/* ---------- LRN editor for one section (type, paste, or import the SF1) ---------- */
function lrnEditor(src, roster, back){
  const sec = src.section; const adv = !!src.c;
  M.modal(`LRNs · ${sec}`, `<p class="small muted" style="margin-top:0">${adv ? 'This is your advisory class — LRNs come from Learners (SF1). Fix them there.' : 'Type the 12-digit LRN of each learner, or import the section’s SF1 (Excel from LIS). They are kept for every regional answer sheet you print for this section.'}</p>
    ${adv ? '' : `<div class="row" style="gap:8px;margin-bottom:10px"><button class="btn sm" id="leSf1">${ico('upload')} Import SF1 of ${esc(sec)}</button><input type="file" id="leF" accept=".xlsx,.xls" hidden><span class="tiny muted" id="leMsg"></span></div>`}
    <div class="as-pick" style="max-height:52vh">${roster.map((x, i) => `<label class="as-pick-r" style="justify-content:space-between;gap:10px"><span>${esc(x.name)}</span><input class="input mono" data-li="${i}" value="${esc(lrnOf(x.name, sec))}" inputmode="numeric" maxlength="12" placeholder="12 digits" style="width:150px;padding:4px 8px" ${adv ? 'disabled' : ''}></label>`).join('')}</div>
    <div class="row" style="margin-top:12px"><span class="small muted" id="leN"></span><span class="spacer"></span><button class="btn primary" id="leOk">Done</button></div>`, b => {
    const B = book();
    const put = (name, lrn) => { lrn = String(lrn || '').replace(/\D/g, ''); Object.keys(B).forEach(k => { if(B[k].sec === sec && fold(B[k].name) === fold(name)) delete B[k]; }); if(lrn.length === 12) B[lrn] = {name, sec}; };
    const cnt = () => { $('#leN', b).textContent = `${roster.filter(x => /^\d{12}$/.test(lrnOf(x.name, sec))).length} of ${roster.length} with LRN`; }; cnt();
    $$('[data-li]', b).forEach(x => x.onchange = () => { const v = x.value.replace(/\D/g, ''); if(v && v.length !== 12){ M.toast('An LRN has 12 digits'); x.classList.add('bad'); return; } x.classList.remove('bad'); put(roster[+x.dataset.li].name, v); M.save(); cnt(); });
    if($('#leSf1', b)){ $('#leSf1', b).onclick = () => $('#leF', b).click();
      $('#leF', b).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if(!f) return;
        try { await M.loadScript('vendor/xlsx.full.min.js'); const p = M.parseSF1(XLSX.read(await f.arrayBuffer(), {type: 'array', cellDates: true})); let n = 0;
          roster.forEach((x, i) => { let best = null, bs = 0; p.rows.forEach(r => { if(!r.lrn) return; const m = M.nameMatch(r.name, x.name); if(m.last >= 0.9 && m.first >= 0.85 && m.score > bs){ bs = m.score; best = r; } });
            if(best){ put(x.name, best.lrn); const inp = $(`[data-li="${i}"]`, b); if(inp) inp.value = best.lrn; n++; } });
          M.save(); cnt(); $('#leMsg', b).textContent = `${n} LRN(s) taken from ${f.name}`; } catch(err){ alert('Could not read that SF1: ' + err.message); } }; }
    $('#leOk', b).onclick = () => { M.closeModal(); back && back(); };
  }, true);
}

/* ---------- reading the uploaded exam: items + an answer key if the file has one ---------- */
function keyFromParas(paras){
  const i = paras.findIndex(t => /^\s*(answer\s*key|key\s*(to|of)\s*correction|answers?\s*:?\s*$|key\s*:?\s*$)/i.test(String(t)));
  if(i < 0) return null; const out = {};
  paras.slice(i).join(' ').replace(/(\d{1,2})\s*[.)\-:=]?\s*\(?([A-Da-d])\)?(?![A-Za-z])/g, (m, n, L) => { n = +n; if(n >= 1 && n <= MAXN && !out[n]) out[n] = L.toUpperCase(); return m; });
  return Object.keys(out).length >= 5 ? out : null;
}
async function readExam(sh, file){
  const X = await M.extractText(file); const paras = X.paras || [];
  const ki = paras.findIndex(t => /^\s*(answer\s*key|key\s*(to|of)\s*correction)/i.test(String(t)));
  // keep the exam's own numbering: a list numbered 1., 2., … inside a passage (e.g. "Statement 1–4") is passage text, not new items
  const items = []; M.splitItems(ki > 0 ? paras.slice(0, ki) : paras).forEach(it => { const last = items[items.length - 1];
    if(!last || it.orig === last.orig + 1) items.push(it);
    else last.text += ` [${it.orig}] ${it.text}${it.opts.length ? ' ' + it.opts.join(' | ') : ''}`; });
  items.splice(MAXN); items.forEach((it, i) => it.no = i + 1);
  if(!items.length) throw new Error('No numbered items were found. Each question should start with its number (1. or 1)).');
  const a = sh.rx;
  a.paper = {name: file.name, items: items.map(it => ({no: it.no, orig: it.orig, text: (it.text + (it.opts.length ? ' — ' + it.opts.map((o, k) => 'ABCDE'[k] + '. ' + o).join(' | ') : '')).slice(0, 900), part: it.part})), map: null, bloom: {}};
  if(nOf(sh) !== items.length && items.length <= MAXN){ sh.parts[0].n = items.length; }
  const key = keyFromParas(paras); if(key){ setKey(sh, Array.from({length: nOf(sh)}, (_, i) => key[i + 1] || '')); a.keySrc = 'file'; }
  try { const id = M.uid('d'); await M.docPut({id, name: file.name, category: 'Lesson Materials', formCode: 'TE', tags: `Term examination, ${sh.title}`, notes: 'Regional term examination', mime: file.type, size: file.size, added: new Date().toISOString(), blob: file}); a.examDocId = id; } catch(e){}
  sh.edited = new Date().toISOString(); M.save();
  return {items: items.length, key: key ? Object.keys(key).length : 0};
}

/* ---------- Claude: one prompt for the key, the competency and the Bloom level of every item ---------- */
const BL = ['Remembering','Understanding','Applying','Analyzing','Evaluating','Creating'];
// the Budget of Work with competencies for this grade and term (your uploaded BOW, else the built-in DepEd BOW of Grade 7 / 9)
function bowOf(a){ const g = String(a.grade), t = String(a.term); M.S.bow = Array.isArray(M.S.bow) ? M.S.bow : [];
  const has = (b) => String(b.grade) === g && (b.comps || []).some(k => String(k.term) === t);
  const pin = M.S.bow.find(b => b.id === (a.bowId || (a.paper && a.paper.bowId)) && has(b)); if(pin) return pin;
  let b = M.S.bow.find(b => has(b) && /english/i.test(b.subject || '')) || M.S.bow.find(has); if(b){ a.bowId = b.id; return b; }
  const BW = M.BOW && M.BOW[g]; if(!BW) return null; const comps = [];
  Object.values(BW.terms).forEach(T => T.sections.forEach(sec => sec.comps.forEach(c => comps.push({id: c.id, term: String(T.term), code: '', text: c.text, days: 1, keywords: M.bowFlatTopics(c.topics).join(' ') + ' ' + sec.domain + ' ' + sec.focus}))));
  b = {id: 'bow-builtin-' + g, grade: g, subject: 'English', name: BW.source, builtin: true, comps, added: new Date().toISOString()}; M.S.bow.push(b); a.bowId = b.id; M.save(); return b; }
function prompt(sh){ const a = sync(sh); const B = bowOf(a); const comps = B ? B.comps.filter(k => String(k.term) === String(a.term)) : [];
  return `You are checking a DepEd Grade ${a.grade} ${a.subject} Term ${a.term} examination from the Region X office (${nOf(sh)} multiple-choice items, choices A–D).
For EVERY item give: the correct answer letter; the Revised Bloom's Taxonomy level (Remembering, Understanding, Applying, Analyzing, Evaluating or Creating); and the id of the learning competency it tests, chosen from the list below.
Reply with JSON only, no other text, in exactly this form:
{"items":[{"no":1,"key":"B","bloom":"Understanding","comp":"${comps[0] ? comps[0].id : 'id'}"}]}

LEARNING COMPETENCIES (Term ${a.term})
${comps.map(k => `${k.id}: ${k.text}`).join('\n') || '(none listed — leave "comp" empty)'}

THE EXAMINATION
${(a.paper ? a.paper.items : []).map(it => `${it.no}. ${it.text}`).join('\n')}`; }
function applyReply(sh, text){ const a = sh.rx; let rows = null;
  const m = String(text).match(/\{[\s\S]*\}/); if(m){ try { const j = JSON.parse(m[0]); rows = Array.isArray(j.items) ? j.items : null; } catch(e){} }
  if(!rows){ rows = []; String(text).replace(/(\d{1,2})\s*[.)\-:=]\s*([A-Da-d])\b/g, (x, n, L) => { rows.push({no: +n, key: L}); return x; }); }
  if(!rows.length) throw new Error('No answers found in that reply.');
  const k = keyArr(sh); let n = 0; const B = bowOf(a); a.paper = a.paper || {name: '', items: Array.from({length: nOf(sh)}, (_, i) => ({no: i + 1, text: ''})), map: null, bloom: {}};
  a.paper.map = a.paper.map || {}; a.paper.bloom = a.paper.bloom || {}; if(B) a.paper.bowId = B.id;
  rows.forEach(r => { const no = +r.no; if(!(no >= 1 && no <= nOf(sh))) return; const L = String(r.key || '').trim().toUpperCase()[0]; if(/[A-D]/.test(L || '')){ k[no - 1] = L; n++; }
    const bi = BL.findIndex(x => x.toLowerCase() === String(r.bloom || '').trim().toLowerCase()); if(bi >= 0) a.paper.bloom[no] = bi;
    if(r.comp && B && B.comps.some(c => c.id === r.comp)) a.paper.map[no] = r.comp; });
  setKey(sh, k); a.keySrc = 'claude'; sh.edited = new Date().toISOString(); M.save(); return n; }

/* ---------- printouts: answer key and TOS (view · print · PDF · Excel) ---------- */
const teacher = () => { const c = M.cls(); return (M.S.settings.teacherName || (c && c.adviser) || '').trim(); };
const sign = () => { const s = M.S.settings; const c = M.cls() || {}; return `<div class="p-sign"><div>Prepared by:<div class="nm">${esc(teacher())}</div><div>Subject Teacher</div></div><div>Noted by:<div class="nm">${esc(c.head || s.head || '')}</div><div>${esc(M.headTitle())}</div></div></div>`; };
const infoT = (a, extra) => `<table class="rd-info"><tr><td>Subject</td><td><b>${esc(a.subject)} ${esc(a.grade)}</b></td><td>Term</td><td><b>Term ${esc(a.term)} Examination</b></td></tr>
  <tr><td>School ID</td><td><b>${esc(M.S.settings.schoolId || '')}</b></td><td>Number of items</td><td><b>${a.n}</b>${extra ? ' · ' + extra : ''}</td></tr></table>`;
function keyPage(sh){ const a = sync(sh); const k = keyArr(sh); const P = a.paper; const B = bowOf(a); if(P && P.items.length && B && (!P.map || P.bowId !== B.id)) M.iaAutoMap(a, B, false);
  const cols = Math.ceil(a.n / 10);
  return `<div class="rdp">${M.printHeader('ANSWER KEY')}${infoT(a, a.keySrc === 'claude' ? 'key checked with Claude' : a.keySrc === 'file' ? 'key from the exam file' : '')}
    <table class="rd-t rx-kt"><tbody>${Array.from({length: 10}, (_, r) => `<tr>${Array.from({length: cols}, (_, c) => { const i = c * 10 + r; return i < a.n ? `<td class="n">${i + 1}</td><td class="k">${k[i] || '—'}</td>` : '<td></td><td></td>'; }).join('')}</tr>`).join('')}</tbody></table>
    ${P && P.items.length && P.map ? `<table class="rd-t rx-kd"><thead><tr><th>No.</th><th>Key</th><th class="l">Competency</th><th>Cognitive level</th></tr></thead><tbody>${Array.from({length: a.n}, (_, i) => { const no = i + 1; const c = B && B.comps.find(x => x.id === P.map[no]);
      return `<tr><td>${no}</td><td><b>${k[i] || ''}</b></td><td class="l">${c ? esc(c.text.slice(0, 120)) : ''}</td><td>${BL[(P.bloom || {})[no] ?? 1]}</td></tr>`; }).join('')}</tbody></table>` : ''}
    ${sign()}</div>`; }
function tosPage(sh){ const a = sync(sh); const B = bowOf(a); if(!a.paper.map || a.paper.bowId !== B.id) M.iaAutoMap(a, B, false); const D = M.tosData(a, B);
  const rows = D.R.filter(r => r.inTerm || r.actual);
  const tot = D.lv.reduce((s, x) => s + x, 0) || 1;
  return `<div class="rdp">${M.printHeader('TABLE OF SPECIFICATIONS')}${infoT(a, 'Revised Bloom\'s Taxonomy')}
    <table class="rd-t rx-tos"><thead><tr><th rowspan="2" class="l">Learning Competency</th><th rowspan="2">No. of Days</th><th rowspan="2">% Weight</th><th rowspan="2">No. of Items</th><th colspan="6">Item Placement (Revised Bloom's Taxonomy)</th><th rowspan="2">Total</th></tr>
      <tr>${BL.map(b => `<th class="bl">${b}</th>`).join('')}</tr></thead><tbody>
    ${rows.map(r => `<tr><td class="l">${esc(r.k.text)}${r.inTerm ? '' : ` <i>(Term ${esc(r.k.term)})</i>`}</td><td>${r.inTerm ? r.days : ''}</td><td>${r.inTerm ? (r.w * 100).toFixed(1) : ''}</td><td>${r.inTerm ? r.expected : ''}</td>${r.by.map(x => `<td class="it">${x.join(', ')}</td>`).join('')}<td><b>${r.actual}</b></td></tr>`).join('')}
    <tr class="tot"><td class="l"><b>TOTAL</b></td><td><b>${D.totalDays}</b></td><td><b>100</b></td><td><b>${D.R.reduce((s, r) => s + r.expected, 0)}</b></td>${D.lv.map(x => `<td><b>${x}</b></td>`).join('')}<td><b>${D.n - D.unmatched.length}</b></td></tr>
    <tr class="tot"><td class="l"><b>Percentage</b></td><td></td><td></td><td></td>${D.lv.map(x => `<td>${Math.round(x / tot * 100)}%</td>`).join('')}<td>100%</td></tr></tbody></table>
    ${D.unmatched.length ? `<div class="rd-legend"><i>Not matched to a competency: item(s) ${D.unmatched.join(', ')}.</i></div>` : ''}${sign()}</div>`; }

/* ---------- the workspace ---------- */
function editor(sh0){
  const isNew = !sh0;
  const sh = sh0 || {id: null, title: '', parts: [{n: 50, fmt: 'abcd', key: '', label: ''}], rx: {v: 1, grade: String((M.cls() || {}).grade || '7'), term: '2', subject: 'English'}};
  const a = sh.rx; let tab = isNew ? 'set' : (M.S.ui.rxTab || 'key');
  const save = () => { if(!sh.title.trim()) sh.title = `Term ${a.term} Examination · ${a.subject} ${a.grade}`; sync(sh);
    if(!sh.id){ sh.id = M.uid('as'); sh.created = new Date().toISOString(); store().push(sh); } sh.edited = new Date().toISOString(); M.save(); };
  M.modal(`Region X term examination`, `<div id="rxB"></div>`, b => {
    const draw = () => { M.S.ui.rxTab = tab; const k = keyArr(sh); const keyed = k.filter(Boolean).length; const P = a.paper;
      $('#rxB', b).innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end">
          <label class="field" style="flex:2;min-width:220px">Title<input class="input" id="rxT" value="${esc(sh.title)}" placeholder="Term ${esc(a.term)} Examination · English ${esc(a.grade)}"></label>
          <label class="field">Grade<select class="input" id="rxG">${['7','8','9','10'].map(g => `<option ${g === String(a.grade) ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
          <label class="field">Term<select class="input" id="rxTe">${['1','2','3'].map(t => `<option value="${t}" ${t === String(a.term) ? 'selected' : ''}>Term ${t}</option>`).join('')}</select></label>
          <label class="field">Items<input class="input" id="rxN" inputmode="numeric" value="${nOf(sh)}" style="width:70px"></label></div>
        <div class="seg" id="rxTabs" style="margin-top:14px">${[['set','1 · Exam file'],['key','2 · Answer key'],['tos','3 · TOS'],['print','4 · Print & scan']].map(([t, l]) => `<button data-t="${t}" class="${t === tab ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div id="rxP" style="margin-top:14px"></div>`;
      const P2 = $('#rxP', b);
      if(tab === 'set') P2.innerHTML = `<div class="card"><h3 style="margin-top:0">The examination from the regional office</h3>
          <p class="small muted" style="margin-top:0">Upload the Word (.docx) or PDF copy. MASTRO reads the numbered items and their choices, and takes the answer key if the file has one.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="rxUp">${ico('upload')} Upload the exam</button><input type="file" id="rxF" accept=".docx,.pdf,.txt" hidden>
            ${a.examDocId ? `<button class="btn" id="rxOpen">📄 Open ${esc((P && P.name) || 'the exam file')}</button>` : ''}</div>
          ${P ? `<div class="small" style="margin-top:12px"><span class="chip green">${P.items.length} item(s) read${P.name ? ' from ' + esc(P.name) : ''}</span> ${keyed ? `<span class="chip">${keyed} keyed</span>` : ''}</div>
            <div class="table-wrap" style="max-height:40vh;margin-top:10px"><table><tbody>${P.items.map(it => `<tr><td class="num"><b>${it.no}</b></td><td class="small" style="white-space:normal">${esc(it.text.slice(0, 260))}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`;
      if(tab === 'key') P2.innerHTML = `<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap"><h3 style="margin:0">Answer key</h3><span class="chip ${keyed === nOf(sh) ? 'green' : ''}">${keyed} of ${nOf(sh)} keyed</span><span class="spacer"></span>
            <button class="btn sm" id="rxAsk">✨ Check with Claude</button><button class="btn sm primary" id="rxKv">👁 View · download</button></div>
          <p class="tiny muted">${a.keySrc === 'file' ? 'Taken from the answer key in the exam file. ' : a.keySrc === 'claude' ? 'From Claude’s check — review before using it. ' : ''}Tap a letter to change it. <b>✨ Check with Claude</b> copies the whole exam with a request for the key, the competency and the Bloom level of every item; paste Claude's reply back here.</p>
          <div class="rx-key">${k.map((x, i) => `<div class="rx-k"><i>${i + 1}</i>${['A','B','C','D'].map(L => `<button data-k="${i}" data-l="${L}" class="${x === L ? 'on' : ''}">${L}</button>`).join('')}</div>`).join('')}</div>
          <label class="field" style="margin-top:12px">Or type the whole key<input class="input mono" id="rxKs" value="${k.map(x => x || '-').join('')}" style="letter-spacing:2px;text-transform:uppercase"></label></div>`;
      if(tab === 'tos'){ P2.innerHTML = `<div class="row" style="margin-bottom:6px"><span class="small muted">Items are matched to the Term ${esc(a.term)} competencies of the Budget of Work; change any competency or level below.</span><span class="spacer"></span><button class="btn sm primary" id="rxTv">👁 View · download TOS</button></div><div id="rxTos"></div>`;
        const box = $('#rxTos', P2); const pc = {id: 'rx-' + sh.id, grade: a.grade, learners: [], adviser: teacher(), head: (M.cls() || {}).head};
        const rer = () => { sync(sh); bowOf(a); M.iaTos(box, a, pc, rer); }; rer();
        box.addEventListener('click', e => { if(e.target.closest('#tosP')){ e.stopImmediatePropagation(); e.preventDefault(); if(a.paper) M.rdPreview(`TOS · ${sh.title}`, [tosPage(sh)], true); } }, true);
        $('#rxTv', P2).onclick = () => { if(!a.paper || !bowOf(a)) return M.toast('Upload the exam first (and the Budget of Work for this grade)'); M.rdPreview(`TOS · ${sh.title}`, [tosPage(sh)], true); }; }
      if(tab === 'print') P2.innerHTML = `<div class="card"><h3 style="margin-top:0">Answer sheets</h3><p class="small muted" style="margin-top:0">The regional 50-item sheet, 2 per page (A4 or 8.5 × 13). Choose the section; names, LRNs, School ID ${esc(M.S.settings.schoolId || '')}, Grade ${esc(a.grade)} and ${esc(a.subject)} are printed on each copy.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary" id="rxPr">${ico('print')} Print answer sheets…</button><button class="btn" id="rxSc">📷 Scan papers</button><button class="btn" id="rxRs">📊 Scores &amp; ECR</button><button class="btn" id="rxIa">📈 Item analysis</button></div>
          <p class="tiny muted" style="margin-top:10px">Scanning: point the phone at the <b>MASTRO sheet</b> (the side with the QR code) — it reads whose paper it is from the code. A regional sheet printed alone is read by its shaded LRN. Scores go to the ECR (TE column) from 📊 Scores, as before.</p></div>`;
      // header fields
      $('#rxT', b).onchange = e => { sh.title = e.target.value.trim(); if(sh.id) save(); };
      $('#rxG', b).onchange = e => { a.grade = e.target.value; if(a.paper) a.paper.map = null; if(sh.id) save(); draw(); };
      $('#rxTe', b).onchange = e => { a.term = e.target.value; if(a.paper) a.paper.map = null; if(sh.id) save(); draw(); };
      $('#rxN', b).onchange = e => { const n = Math.max(1, Math.min(MAXN, parseInt(e.target.value) || MAXN)); const kk = keyArr(sh); sh.parts[0].n = n; setKey(sh, kk); if(sh.id) save(); draw(); };
      $('#rxTabs', b).onclick = e => { const x = e.target.closest('button'); if(!x) return; if(!sh.id) save(); tab = x.dataset.t; draw(); };
      // tab actions
      if($('#rxUp', b)){ $('#rxUp', b).onclick = () => $('#rxF', b).click();
        $('#rxF', b).onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if(!f) return; save(); M.toast('Reading the exam…');
          try { const r = await readExam(sh, f); M.toast(`${r.items} item(s) read${r.key ? ` · ${r.key} answers found in the file` : ' · no answer key in the file'}`); tab = 'key'; draw(); } catch(err){ alert('Could not read the exam: ' + err.message); } }; }
      if($('#rxOpen', b)) $('#rxOpen', b).onclick = async () => { const d = await M.docGet(a.examDocId); if(!d || !d.blob) return M.toast('The file is not on this device'); const url = URL.createObjectURL(d.blob); window.open(url, '_blank'); setTimeout(() => URL.revokeObjectURL(url), 60000); };
      $$('[data-k]', b).forEach(x => x.onclick = () => { const kk = keyArr(sh); const i = +x.dataset.k; kk[i] = kk[i] === x.dataset.l ? '' : x.dataset.l; setKey(sh, kk); a.keySrc = a.keySrc || 'typed'; save(); draw(); });
      if($('#rxKs', b)) $('#rxKs', b).onchange = e => { const s = e.target.value.toUpperCase().replace(/[^A-D\-]/g, ''); setKey(sh, [...s].map(x => x === '-' ? '' : x)); a.keySrc = 'typed'; save(); draw(); };
      if($('#rxKv', b)) $('#rxKv', b).onclick = () => { if(!keyArr(sh).some(Boolean)) return M.toast('No answers yet'); M.rdPreview(`Answer key · ${sh.title}`, [keyPage(sh)], false); };
      if($('#rxAsk', b)) $('#rxAsk', b).onclick = () => { if(!a.paper || !a.paper.items.length) return M.toast('Upload the exam first'); askClaude(sh, draw); };
      if($('#rxPr', b)) $('#rxPr', b).onclick = () => { save(); printDialog(sh); };
      if($('#rxSc', b)) $('#rxSc', b).onclick = () => { save(); M.closeModal(); setTimeout(() => M.scanOpen(sh), 60); };
      if($('#rxRs', b)) $('#rxRs', b).onclick = () => { save(); M.closeModal(); setTimeout(() => M.scanReport(sh), 60); };
      if($('#rxIa', b)) $('#rxIa', b).onclick = () => { save(); M.closeModal(); setTimeout(() => M.itemAnalysis(sh), 60); };
    };
    draw();
  }, true);
  M.onModalClose = () => M.route();
}
M.rxEditor = editor;
function askClaude(sh, done){
  const p = prompt(sh);
  M.modal('Check the exam with Claude', `<p class="small" style="margin-top:0"><b>1.</b> Copy this request and send it to Claude. <b>2.</b> Paste Claude's whole reply below. MASTRO fills in the answer key, and the competency and Bloom level of every item for the TOS.</p>
    <textarea class="input mono" id="caP" rows="7" readonly style="font-size:11px">${esc(p)}</textarea>
    <div class="row" style="margin:8px 0 14px"><button class="btn sm primary" id="caC">📋 Copy the request</button><span class="tiny muted">${p.length.toLocaleString()} characters</span></div>
    <textarea class="input mono" id="caR" rows="7" placeholder="Paste Claude's reply here" style="font-size:11px"></textarea>
    <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn" id="caX">Cancel</button><button class="btn primary" id="caOk">Use this reply</button></div>`, b => {
    $('#caC', b).onclick = async () => { try { await navigator.clipboard.writeText(p); M.toast('Copied — paste it to Claude'); } catch(e){ $('#caP', b).select(); document.execCommand('copy'); M.toast('Copied'); } };
    $('#caX', b).onclick = () => { M.closeModal(); editor(sh); };
    $('#caOk', b).onclick = () => { try { const n = applyReply(sh, $('#caR', b).value); M.toast(`${n} answer(s) filled in`); M.closeModal(); editor(sh); } catch(err){ alert(err.message); } };
  }, true);
}
M.rxApplyReply = applyReply; M.rxKeyFromParas = keyFromParas; M.rxPrompt = prompt;

/* ---------- scanner hooks ---------- */
M.RX = {TPL, tpl: tplOf, spec: TPL.r10.spec, specs: Object.values(TPL).map(T => T.spec), layout: (n, sh) => tplOf(sh).layout(n), lrnLayout: (sh) => tplOf(sh).lrnLayout(), MAXN, pagesHtml, keyPage, tosPage};
})();
