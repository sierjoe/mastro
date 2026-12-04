/* MASTRO — Item analysis of a scanned answer sheet, one report per section (v6.20).
   Uses the bubbles read from every scanned paper (M.S.scans[].ans: one character per item —
   a letter, '.' = blank, '*' = two or more shaded, '_' = write-in line).
   Per item: key, how many got it right / wrong / left it blank, % correct (difficulty),
   discrimination (upper 27% vs lower 27%), and how many chose each letter (distractors). */
(function () {
'use strict';
const M = window.M;
const {$, $$, esc, ico} = M;
const secName = (s) => String(s || '').trim() || 'No section';

// DepEd-style interpretation
const diffLabel = (p) => p >= 0.81 ? 'Very easy' : p >= 0.61 ? 'Easy' : p >= 0.41 ? 'Average' : p >= 0.21 ? 'Difficult' : 'Very difficult';
const discLabel = (d) => d == null ? '—' : d >= 0.40 ? 'Very good' : d >= 0.30 ? 'Good' : d >= 0.20 ? 'Fair' : d >= 0 ? 'Poor' : 'Negative';
const action = (p, d) => d == null ? '' : (d < 0 ? 'Reject / check key' : d < 0.20 || p < 0.21 || p >= 0.95 ? 'Revise' : 'Retain');
const mastery = (p) => p >= 0.75 ? 'Mastered' : p >= 0.50 ? 'Nearly mastered' : 'Least mastered';

/* the items of a sheet: number, part, key, choices */
function itemsOf(sh){
  const F = M.AS_FMTS || {}; const keys = M.asKey(sh); let no = 0; const out = [];
  sh.parts.forEach((p, pi) => { const ch = F[p.fmt] && F[p.fmt].ch;
    for(let i = 0; i < (+p.n || 0); i++){ out.push({idx: no, no: no + 1, part: p.label || String.fromCharCode(65 + pi), ch, key: keys[no] || ''}); no++; } });
  return out;
}

/* analysis of one group of papers */
function analyze(sh, papers){
  const items = itemsOf(sh);
  const usable = papers.filter(r => r.ans && r.ans.length);
  const n = usable.length; const sorted = [...usable].sort((a, b) => b.score - a.score);
  const g = n >= 4 ? Math.max(1, Math.round(n * 0.27)) : 0;      // 27% upper and lower groups (needs 4+ papers)
  const up = sorted.slice(0, g), lo = g ? sorted.slice(-g) : [];
  const rows = items.map(it => {
    if(!it.ch || !it.key) return Object.assign({skip: true}, it);
    const pick = (r) => r.ans[it.idx] || '.';
    const cnt = {}; it.ch.forEach(c => cnt[c] = 0); let right = 0, blank = 0, multi = 0;
    usable.forEach(r => { const a = pick(r); if(a === it.key) right++; if(a === '.' || a === '' || a === '_') blank++; else if(a === '*') multi++; if(cnt[a] != null) cnt[a]++; });
    const wrong = n - right - blank; const p = n ? right / n : 0;
    const uR = up.filter(r => pick(r) === it.key).length, lR = lo.filter(r => pick(r) === it.key).length;
    const d = g ? (uR - lR) / g : null;
    // a distractor nobody chose, or one the upper group chose more than the lower group, is flagged
    const dis = it.ch.filter(c => c !== it.key).map(c => ({c, n: cnt[c], bad: cnt[c] === 0 || (g && up.filter(r => pick(r) === c).length > lo.filter(r => pick(r) === c).length)}));
    return Object.assign(it, {right, wrong, blank, multi, p, d, cnt, dis, uR, lR});
  });
  const A = rows.filter(r => !r.skip);
  const sc = usable.map(r => r.score); const mean = n ? sc.reduce((a, x) => a + x, 0) / n : 0; const sd = n > 1 ? Math.sqrt(sc.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1)) : 0;
  return {n, g, rows, A, mean, sd, hi: n ? Math.max(...sc) : 0, lo: n ? Math.min(...sc) : 0, max: usable[0] ? usable[0].max : rows.length, skipped: papers.length - n, mps: A.length ? A.reduce((a, r) => a + r.p, 0) / A.length * 100 : 0,
    least: [...A].sort((a, b) => a.p - b.p).filter(r => r.p < 0.5).slice(0, 10)};
}

const groups = (sh) => { const G = {}; (M.S.scans || []).filter(r => r.sheet === sh.id).forEach(r => { const k = secName(r.section); (G[k] = G[k] || []).push(r); }); return G; };

function tableHtml(R, forPrint){
  const ch = [...new Set(R.A.flatMap(r => r.ch))];
  return `<table class="${forPrint ? '' : 'ia-t'}"><thead><tr><th>Item</th><th>Key</th><th class="num">Right</th><th class="num">Wrong</th><th class="num">Blank</th><th class="num">% right</th><th>Difficulty</th><th class="num">Discr.</th><th>Discrimination</th>${ch.map(c => `<th class="num">${c}</th>`).join('')}<th>Action</th></tr></thead><tbody>
    ${R.rows.map(r => r.skip ? `<tr class="muted"><td>${r.no}</td><td colspan="${8 + ch.length + 1}"><i>${r.ch ? 'no answer key' : 'write-in item (checked by you)'}</i></td></tr>` :
      `<tr class="${r.p < 0.5 ? 'ia-low' : ''}"><td><b>${r.no}</b></td><td><b>${r.key}</b></td><td class="num">${r.right}</td><td class="num">${r.wrong}</td><td class="num">${r.blank}</td><td class="num"><b>${Math.round(r.p * 100)}%</b></td><td>${diffLabel(r.p)}</td><td class="num">${r.d == null ? '—' : r.d.toFixed(2)}</td><td>${discLabel(r.d)}</td>
       ${ch.map(c => { const x = r.cnt[c]; const isKey = c === r.key; const bad = !isKey && r.dis.find(z => z.c === c && z.bad); return `<td class="num ${isKey ? 'ia-key' : bad ? 'ia-bad' : ''}">${x == null ? '' : x}</td>`; }).join('')}<td>${action(r.p, r.d)}</td></tr>`).join('')}
  </tbody></table>`;
}
function summaryHtml(R){
  return `<div class="rp-stats">${[['Papers', R.n], ['Items analysed', R.A.length], ['MPS', M.r2(R.mps) + '%'], ['Least mastered', R.A.filter(r => r.p < 0.5).length], ['Mastered (75%+)', R.A.filter(r => r.p >= 0.75).length]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;
}
/* ---------- the printed report (v6.25): division + school seals, summary, item quality, competencies, item table, signatories ---------- */
const BLV = ['Remembering','Understanding','Applying','Analyzing','Evaluating','Creating'];
function compRows(sh, R){ const a = sh.rx; const P = a && a.paper; if(!P || !P.map) return null; const B = (M.S.bow || []).find(b => b.id === P.bowId); if(!B) return null;
  const by = {}; R.A.forEach(r => { const id = P.map[r.no]; if(!id) return; (by[id] = by[id] || []).push(r); });
  const out = Object.entries(by).map(([id, rs]) => { const k = B.comps.find(c => c.id === id); return {text: k ? k.text : id, items: rs.map(r => r.no), p: rs.reduce((x, r) => x + r.p, 0) / rs.length}; });
  return out.length ? out.sort((x, y) => x.p - y.p) : null; }
function sectionPage(sh, sec, R){
  const S = M.S.settings; const c = M.cls() || {}; const a = sh.rx || {}; const pc = (x) => Math.round(x * 100) + '%';
  const dist = (f, labels) => labels.map(l => [l, R.A.filter(r => f(r) === l).length]);
  const dif = dist(r => diffLabel(r.p), ['Very easy','Easy','Average','Difficult','Very difficult']);
  const dis = dist(r => discLabel(r.d), ['Very good','Good','Fair','Poor','Negative']);
  const act = dist(r => action(r.p, r.d) || 'Retain', ['Retain','Revise','Reject / check key']);
  const ch = [...new Set(R.A.flatMap(r => r.ch))]; const CR = compRows(sh, R);
  const pass = (M.S.scans || []).filter(r => r.sheet === sh.id && secName(r.section) === sec && r.max && r.score / r.max >= 0.75).length;
  const lowC = CR ? CR.filter(x => x.p < 0.75) : []; const rej = R.A.filter(r => r.d != null && r.d < 0); const rev = R.A.filter(r => action(r.p, r.d) === 'Revise');
  const lg = S.logos || {}; const seal = (src, k) => src ? `<img class="seal" style="--ls:${M.logoScale(k)}" src="${src}" alt="">` : '<span class="seal"></span>';
  const head = `<div class="p-headrow">${seal(lg.division || lg.deped, lg.division ? 'division' : 'deped')}<div class="p-head"><div>Republic of the Philippines</div><div class="b">Department of Education</div><div>${esc(S.region || '')}</div>${/division/i.test(S.region || '') ? '' : `<div class="b">${esc(S.division || '')}</div>`}<div class="b">${esc(S.school || '')}</div><div>${esc(S.address || '')}</div></div>${seal(lg.school, 'school')}</div>`;
  return [`<div class="rdp ia-rep">${head}
    <div class="p-title">ITEM ANALYSIS REPORT</div>
    <table class="rd-info"><tr><td>Assessment</td><td><b>${esc(sh.title)}</b></td><td>Grade &amp; section</td><td><b>${esc(sec)}</b></td></tr>
      <tr><td>Subject</td><td><b>${esc(a.subject || 'English')}${a.grade ? ' ' + esc(a.grade) : ''}</b>${a.term ? ` · Term ${esc(a.term)}` : ''}</td><td>Examinees · items</td><td><b>${R.n}</b> learners · <b>${R.A.length}</b> items analysed</td></tr>
      <tr><td>Source of answers</td><td colspan="3">${(() => { const P = (M.S.scans || []).filter(r => r.sheet === sh.id && secName(r.section) === sec && r.ans && r.ans.length), isM = M.scanIsManual || (() => false); const mn = P.filter(isM).length; return `${P.length - mn} scanned with the phone · ${mn} typed in by the teacher`; })()}</td></tr></table>
    <table class="rd-t ia-sum"><tr>${[['Mean', M.r2(R.mean)], ['SD', M.r2(R.sd)], ['Highest', R.hi], ['Lowest', R.lo], ['MPS', M.r2(R.mps) + '%'], ['Mastery level', M.mpsLevel ? M.mpsLevel(R.mps) : ''], ['75% and up', `${pass} of ${R.n}`]].map(([l, v]) => `<td><span>${l}</span><b>${v}</b></td>`).join('')}</tr></table>
    <div class="ia-3">${[['Difficulty (% correct)', dif], ['Discrimination (upper − lower 27%)', dis], ['Decision', act]].map(([t, L]) => `<table class="rd-t"><thead><tr><th colspan="2">${t}</th></tr></thead><tbody>${L.map(([l, n]) => `<tr><td class="l">${l}</td><td><b>${n}</b></td></tr>`).join('')}</tbody></table>`).join('')}</div>
    ${CR ? `<table class="rd-t ia-comp"><thead><tr><th class="l">Learning competency</th><th>Items</th><th>% correct</th><th>Remark</th></tr></thead><tbody>${CR.map(x => `<tr><td class="l">${esc(x.text)}</td><td>${x.items.join(', ')}</td><td><b>${pc(x.p)}</b></td><td>${mastery(x.p)}</td></tr>`).join('')}</tbody></table>` : ''}
    <div class="ia-find"><b>Findings and actions.</b> ${R.least.length ? `Least mastered items (below 50% correct): ${R.least.map(r => `${r.no} (${pc(r.p)})`).join(', ')}. ` : 'No item fell below 50% correct. '}${lowC.length ? `Reteach / remediate: ${lowC.slice(0, 4).map(x => esc(x.text.replace(/:$/, '').slice(0, 70))).join('; ')}. ` : ''}${rev.length ? `Revise items ${rev.map(r => r.no).join(', ')}. ` : ''}${rej.length ? `Check the key or reject items ${rej.map(r => r.no).join(', ')} (more low scorers than high scorers got them right). ` : ''}</div>
<div class="p-sign"><div>Prepared by:<div class="nm">${esc(S.teacherName || c.adviser || '')}</div><div>Subject Teacher</div></div><div>Noted by:<div class="nm">${esc(c.head || S.head || '')}</div><div>${esc(M.headTitle())}</div></div></div></div>`, `<div class="rdp ia-rep">${head}<div class="p-title">ITEM ANALYSIS · ITEM STATISTICS</div><table class="rd-info"><tr><td>Assessment</td><td><b>${esc(sh.title)}</b></td><td>Grade &amp; section</td><td><b>${esc(sec)}</b></td></tr></table>
    <table class="rd-t ia-it"><thead><tr><th>Item</th><th>Key</th><th>Upper</th><th>Lower</th><th>% correct</th><th>Difficulty</th><th>DI</th><th>Discrimination</th>${ch.map(x => `<th>${x}</th>`).join('')}<th>Blank</th><th>Decision</th></tr></thead><tbody>
      ${R.rows.map(r => r.skip ? '' : `<tr class="${r.p < 0.5 ? 'low' : ''}"><td><b>${r.no}</b></td><td><b>${r.key}</b></td><td>${r.uR}</td><td>${r.lR}</td><td><b>${pc(r.p)}</b></td><td>${diffLabel(r.p)}</td><td>${r.d == null ? '—' : r.d.toFixed(2)}</td><td>${discLabel(r.d)}</td>${ch.map(x => `<td class="${x === r.key ? 'k' : ''}">${r.cnt[x] ?? ''}</td>`).join('')}<td>${r.blank}</td><td>${action(r.p, r.d) || 'Retain'}</td></tr>`).join('')}</tbody></table>
    <div class="rd-legend"><i>Upper / lower = number in the upper and lower 27% (${R.g} learners each) who got the item right. Difficulty: 81–100% very easy · 61–80% easy · 41–60% average · 21–40% difficult · 0–20% very difficult. Discrimination index (DI): .40+ very good · .30–.39 good · .20–.29 fair · below .20 poor. Letter columns: how many chose each option (key in bold).</i></div>
    <div class="p-sign"><div>Prepared by:<div class="nm">${esc(S.teacherName || c.adviser || '')}</div><div>Subject Teacher</div></div><div>Noted by:<div class="nm">${esc(c.head || S.head || '')}</div><div>${esc(M.headTitle())}</div></div></div></div>`];
}
function overallPage(sh, G){ const S = M.S.settings; const c = M.cls() || {}; const secs = Object.keys(G).sort(); const Rs = secs.map(s => [s, analyze(sh, G[s])]);
  const all = analyze(sh, secs.flatMap(s => G[s]));
  return `<div class="rdp ia-rep">${M.printHeader('ITEM ANALYSIS · SUMMARY OF SECTIONS')}
    <table class="rd-info"><tr><td>Assessment</td><td><b>${esc(sh.title)}</b></td><td>Items</td><td><b>${all.A.length}</b></td></tr></table>
    <table class="rd-t"><thead><tr><th class="l">Section</th><th>Examinees</th><th>Mean</th><th>SD</th><th>Highest</th><th>Lowest</th><th>MPS</th><th>Mastery level</th><th>Least mastered items</th></tr></thead><tbody>
      ${[...Rs, ['ALL SECTIONS', all]].map(([s, R]) => `<tr><td class="l"><b>${esc(s)}</b></td><td>${R.n}</td><td>${M.r2(R.mean)}</td><td>${M.r2(R.sd)}</td><td>${R.hi}</td><td>${R.lo}</td><td><b>${M.r2(R.mps)}%</b></td><td>${M.mpsLevel ? M.mpsLevel(R.mps) : ''}</td><td class="sm">${R.least.map(r => r.no).join(', ') || '—'}</td></tr>`).join('')}</tbody></table>
    <div class="p-sign"><div>Prepared by:<div class="nm">${esc(S.teacherName || c.adviser || '')}</div><div>Subject Teacher</div></div><div>Noted by:<div class="nm">${esc(c.head || S.head || '')}</div><div>${esc(M.headTitle())}</div></div></div></div>`; }
function printAll(sh, G, only){
  const secs = only ? [only] : Object.keys(G).sort();
  const pages = secs.flatMap(s => sectionPage(sh, s, analyze(sh, G[s]))); if(!only && secs.length > 1) pages.unshift(overallPage(sh, G));
  M.rdPreview(`Item analysis · ${sh.title}${only ? ' · ' + only : ''}`, pages, false);
}
function xlsx(sh, G){
  const wb = XLSX.utils.book_new();
  Object.keys(G).sort().forEach(sec => { const R = analyze(sh, G[sec]); const ch = [...new Set(R.A.flatMap(r => r.ch))];
    const aoa = [[M.S.settings.school || ''], ['ITEM ANALYSIS — ' + sh.title], [`Section: ${sec}`, `Papers: ${R.n}`, `MPS: ${M.r2(R.mps)}%`], [],
      ['Item', 'Key', 'Right', 'Wrong', 'Blank', '% right', 'Difficulty', 'Discrimination index', 'Discrimination', ...ch.map(c => 'Chose ' + c), 'Mastery', 'Action'],
      ...R.rows.map(r => r.skip ? [r.no, '', '', '', '', '', r.ch ? 'no answer key' : 'write-in'] :
        [r.no, r.key, r.right, r.wrong, r.blank, Math.round(r.p * 100), diffLabel(r.p), r.d == null ? '' : +r.d.toFixed(2), discLabel(r.d), ...ch.map(c => r.cnt[c] ?? ''), mastery(r.p), action(r.p, r.d)])];
    const ws = XLSX.utils.aoa_to_sheet(aoa); ws['!cols'] = [{wch: 6}, {wch: 5}, {wch: 7}, {wch: 7}, {wch: 7}, {wch: 8}, {wch: 13}, {wch: 11}, {wch: 13}, ...ch.map(() => ({wch: 8})), {wch: 15}, {wch: 18}];
    XLSX.utils.book_append_sheet(wb, ws, sec.replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31) || 'Section'); });
  XLSX.writeFile(wb, `${sh.title.replace(/[\\\/:*?"<>|]/g, ' ')} - item analysis.xlsx`);
}

M.itemAnalysis = function(sh){
  let sel = null;
  M.modal(`Item analysis · ${sh.title}`, `<div id="iaBody"></div>`, b => {
    const draw = () => { const G = groups(sh); const secs = Object.keys(G).sort(); if(!secs.includes(sel)) sel = secs[0] || null;
      if(!secs.length){ $('#iaBody', b).innerHTML = `<div class="empty">No papers scanned yet. Scan the papers first (📷 Scan), then come back here.</div>`; return; }
      const R = analyze(sh, G[sel]);
      $('#iaBody', b).innerHTML = `
        <div class="seg" id="iaSec" style="flex-wrap:wrap">${secs.map(s => `<button data-s="${esc(s)}" class="${s === sel ? 'on' : ''}">${esc(s)} <span class="tiny muted">${G[s].length}</span></button>`).join('')}</div>
        ${summaryHtml(R)}
        ${(() => { const P = G[sel], isM = M.scanIsManual || (() => false); const tot = P.filter(r => r.totalOnly).length, old = P.filter(r => !r.totalOnly && !(r.ans && r.ans.length)).length, ph = P.filter(r => !isM(r) && r.ans && r.ans.length).length, mn = P.filter(r => isM(r) && r.ans && r.ans.length).length;
          return `<div class="tiny muted" style="margin:6px 0">Counted here: <span class="src-tag ph">📱 ${ph} scanned</span> <span class="src-tag mn">✏️ ${mn} typed in</span>${tot ? ` · <span class="low">${tot} total-only score(s) not counted</span> (no answers per item)` : ''}</div>${old ? `<div class="flag" style="margin:8px 0"><span class="dot"></span><div class="small">${old} paper(s) have a score but no bubble details (received from an older MASTRO). Scan them again, type their answers (Scores → ✏️), or send them again from the iPhone to include them.</div></div>` : ''}`; })()}
        ${R.n ? `<div class="table-wrap" style="max-height:52vh">${tableHtml(R)}</div>
        <div class="small" style="margin-top:8px"><b>Least mastered (below 50% right):</b> ${R.least.length ? R.least.map(r => `<span class="chip red" style="margin:2px">#${r.no} · ${Math.round(r.p * 100)}%</span>`).join('') : '<span class="muted">none</span>'}</div>
        <div class="tiny muted" style="margin-top:6px">Rows in red: fewer than half got it right. Letter columns show how many chose each letter — green is the key, amber is a weak distractor. Discrimination needs at least 4 papers.</div>` : ''}
        <div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap"><button class="btn primary" id="iaP">👁 Report · this section</button><button class="btn" id="iaPA">👁 Report · all sections</button><button class="btn" id="iaX">${ico('download')} Excel (one sheet per section)</button><span class="spacer"></span><button class="btn" id="iaC">Close</button></div>`;
      $('#iaSec', b).onclick = e => { const x = e.target.closest('button'); if(!x) return; sel = x.dataset.s; draw(); };
      $('#iaP', b).onclick = () => printAll(sh, G, sel); $('#iaPA', b).onclick = () => printAll(sh, G); $('#iaX', b).onclick = () => xlsx(sh, G); $('#iaC', b).onclick = M.closeModal; };
    draw();
  }, true);
};
M.itemAnalyze = analyze;   // used by the self-check
})();
