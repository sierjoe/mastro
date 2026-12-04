/* MASTRO — lacking requirements (v6.28).
   For each ECR, MASTRO looks for Written Works and Performance Tasks that were given (they have a highest possible score)
   but a learner has no score or a 0. Each lacking item gets a 4-digit code. Slips (4 per page) list what is lacking in a
   matrix with the codes; make-up activities can be written by Claude (copy the request, paste the reply). When the learner
   complies, "Input code" finds the exact ECR cell — type the score, pick On time / Late submission / Special consideration,
   and the score and a note go into the ECR. */
(function () {
'use strict';
const M = window.M;
const {$, $$, esc, ico} = M;
const isNum = (v) => typeof v === 'number' && isFinite(v);
const CL = {ww: 'Written Work', pt: 'Performance Task'};
const CS = {ww: 'WW', pt: 'PT'};
const LABELS = ['On time', 'Late submission', 'Special consideration'];

const store = () => { const R = M.S.req = M.S.req && typeof M.S.req === 'object' ? M.S.req : {}; R.codes = R.codes || {}; R.acts = R.acts || {}; R.due = R.due || {}; return R; };
/* ---------- v6.33 · term-exam retakes, read straight from the scores: below 60% → a lacking requirement until the paper is scanned again ---------- */
const fk = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const secMatch = (E, sec) => { const a = fk(sec), b = fk(E.section); return !!(a && b && a.endsWith(b)); };
const fmtDate = (d) => { if(!d) return ''; const x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString(undefined, {month: 'long', day: 'numeric', year: 'numeric'}); };
M.reqFmtDate = fmtDate;
const CUT = 0.6;
function retakesOf(E, t, name){
  const SH = (M.asStore ? M.asStore() : []).filter(sh => (M.asKindOf ? M.asKindOf(sh) === 'te' : sh.rx) && (M.asTermOf ? M.asTermOf(sh) : '') === String(t) && (!sh.rx || !sh.rx.grade || !E.grade || String(sh.rx.grade) === String(E.grade)));
  const out = []; SH.forEach(sh => { const max = M.asTotal(sh);
    (M.S.scans || []).filter(r => r.sheet === sh.id && secMatch(E, r.section) && (!name || fk(r.name) === fk(name))).forEach(r => {
      const first = r.first ? r.first.score : r.score; const mx = r.max || max; if(!(first / mx < CUT - 1e-9)) return;
      out.push({title: sh.title, name: r.name, max: mx, score: first, done: !!r.retaken, now: r.second ? r.second.score : r.score, used: r.score}); }); });
  return out; }
const dueKey = (E, t) => E.id + '|' + t;
// lacking learners + learners who only lack the retake
function withRetake(E, t, L){ const model = E.model; const tags = (model.terms[t] && model.terms[t].tags) || {};
  L.forEach(x => { x.retake = retakesOf(E, t, x.name); });
  retakesOf(E, t).filter(e => !e.done).forEach(e => { if(L.some(x => fk(x.name) === fk(e.name))) return; let slot = '', sx = '';
    ['M', 'F'].forEach(s => (model.roster[s] || []).forEach((n, i) => { if(!slot && n && fk(n) === fk(e.name)){ slot = s + i; sx = s; } }));
    if(slot && M.ecrTagOut(M.ecrNormTag(tags[slot]))) return;
    L.push({slot: slot || 'R:' + fk(e.name), name: slot ? model.roster[sx][+slot.slice(1)] : e.name, sx, items: [], retake: retakesOf(E, t, e.name)}); });
  return L; }
const pend = (x) => (x.retake || []).filter(e => !e.done);
const hasReq = (x) => !!(x.items.length || pend(x).length);
const tookIt = (x) => (x.retake || []).filter(e => e.done);
// one line per lacking requirement (for my copy)
const reqLines = (x) => [...pend(x).map(e => `🔁 Retake of the ${e.title} (${e.score}/${e.max})`), ...x.items.map(it => `${CS[it.k]} ${it.lab}${it.title ? ' · ' + it.title : ''}`)];
// for my copy: each requirement with its 4-digit code (the retake has none — it clears when the paper is scanned again)
const reqRows = (E, t, x) => [...pend(x).map(e => ({txt: `🔁 Retake of the ${e.title} (${e.score}/${e.max})`, code: '—'})),
  ...x.items.map(it => ({txt: `${CS[it.k]} ${it.lab}${it.title ? ' · ' + it.title : ''} (${it.st === 'Zero score' ? '0' : 'none'}/${it.hps})`, code: codeFor(E, t, it.k, it.j, x.slot, x.name)}))];
const colKey = (e, t, k, j) => `${e}|${t}|${k}|${j}`;
const cellKey = (e, t, k, j, slot) => `${e}|${t}|${k}|${j}|${slot}`;
const today = () => new Date().toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
const termsOf = (E) => Object.keys((E.model && E.model.terms) || {}).sort();

/* ---------- codes: 4 digits, one per learner per lacking activity, the same every time it is printed ---------- */
function codeFor(E, t, k, j, slot, name){
  const R = store(); const ck = cellKey(E.id, t, k, j, slot);
  const hit = Object.entries(R.codes).find(([, v]) => v.key === ck); if(hit) return hit[0];
  let c; for(let n = 0; n < 20000; n++){ c = String(1000 + Math.floor(Math.random() * 9000)); if(!R.codes[c]) break; c = null; }
  if(!c) throw new Error('All 9,000 codes are in use — clear complied codes first.');
  R.codes[c] = {key: ck, e: E.id, t, k, j, slot, name, made: new Date().toISOString(), done: null}; return c;
}

/* ---------- what each learner lacks (blank or 0 where the activity has a highest possible score) ---------- */
function lackingOf(E, t){
  const model = E.model; const T = model && model.terms[t]; if(!T) return [];
  T.titles = T.titles || {ww: [], pt: [], ex: []}; const tags = T.tags || {}; const out = [];
  ['M', 'F'].forEach(sx => model.roster[sx].forEach((name, i) => { if(!name) return; const slot = sx + i; if(M.ecrTagOut(M.ecrNormTag(tags[slot]))) return;
    const items = [];
    ['ww', 'pt'].forEach(k => (T.hps[k] || []).forEach((h, j) => { if(!isNum(h) || h <= 0) return; const v = ((T.scores[sx][i] || {})[k] || [])[j];
      if(isNum(v) && v > 0) return; items.push({k, j, hps: h, lab: (T.labels[k] || [])[j] || String(j + 1), title: (T.titles[k] || [])[j] || '', st: isNum(v) ? 'Zero score' : 'Not submitted'}); }));
    if(items.length) out.push({slot, name, sx, items}); }));
  return out;
}

/* ---------- the slip (4 per page) ---------- */
function slipHtml(E, t, x, compact){ const S = M.S.settings;
  // the activity is named by the title you gave its column in the ECR (Work on ECR → Titles)
  const rows = x.items.map((it, n) => { const code = codeFor(E, t, it.k, it.j, x.slot, x.name);
    return `<tr><td>${n + 1}</td><td class="l"><b>${CS[it.k]} ${esc(it.lab)}</b>${it.title ? ' · ' + esc(it.title) : ''}</td><td>${it.hps}</td><td class="${it.st === 'Zero score' ? 'z' : ''}">${it.st}</td><td class="code">${code}</td><td></td><td></td></tr>`; }).join('');
  const rt = pend(x).map((e, n) => `<tr class="rt"><td>${x.items.length + n + 1}</td><td class="l"><b>🔁 Retake</b> · ${esc(e.title)}</td><td>${e.max}</td><td>Below 60% (${e.score}/${e.max})</td><td class="code">—</td><td></td><td></td></tr>`).join('');
  const due = store().due && store().due[dueKey(E, t)];
  const teacher = esc(E.teacher || (E.model && E.model.info && E.model.info.teacher) || 'Subject Teacher');
  return `<div class="rq-slip ${compact ? 'cmp' : ''}">${compact ? `<div class="rq-h1"><b>${esc(S.school || '')}</b> · ${esc(E.subject || '')} · ${esc(E.title)} · Term ${esc(t)}</div>` : `<div class="rq-h"><b>${esc(S.school || '')}</b><span>${esc(E.subject || '')} · ${esc(E.title)} · Term ${esc(t)}</span></div>`}
    <div class="rq-t">REMINDER: LACKING REQUIREMENTS</div>
    <div class="rq-who"><span>Name: <b>${esc(x.name)}</b></span><span>Date issued: <b>${today()}</b></span></div>
    <table class="rq-m"><thead><tr><th>#</th><th class="l">Activity</th><th>HPS</th><th>Status</th><th>Code</th><th>Date complied</th><th>Initial</th></tr></thead><tbody>${rows}${rt}</tbody></table>
    ${pend(x).length ? `<div class="rq-retake">🔁 <b>Retake the term examination</b> — scored ${pend(x).map(e => `${e.score}/${e.max}`).join(', ')} (below 60%).</div>` : ''}${tookIt(x).length ? `<div class="rq-done">✓ <b>Retook the term examination</b> — ${tookIt(x).map(e => `${e.score} → ${e.now}${e.used !== e.now ? ` (${e.used} counted)` : ''}`).join(', ')}.</div>` : ''}
    <div class="rq-note">Please comply on or before ${due ? `<b>${esc(fmtDate(due))}</b>` : '<i class="ln"></i>'}. Show this slip when you submit.</div>
    <div class="rq-sign"><div><div class="ln"></div>${teacher}<span>Subject Teacher</span></div><div><div class="ln"></div>Parent / Guardian<span>Signature over printed name</span></div></div></div>`;
}
function pages(E, t, list, cells, per){
  per = per || 4; const rowsN = per / 2;
  const css = M.pageCss('A4'); const [PW, PH] = M.printableMm(css); const W = Math.floor(PW) - 0.5, H = Math.floor(PH) - 0.5, px = 96 / 25.4;
  const cw = W / 2 - 1.5, ch = H / rowsN - 2;
  const iw = cw - 4, ih = ch - 4;   // inside the dashed border and padding
  const cell = (html) => { let k = 1; for(let i = 0; i < 5; i++){ const m = M.measurePrint(`<div class="rq-wrap">${html}</div>`, iw / k); if(m.h * k <= ih * px && m.w * k <= iw * px + 1) break; k = Math.min(k * 0.99, ih * px / m.h, iw * px / m.w); }
    return `<div class="rq-cell" style="width:${cw}mm;height:${ch}mm"><div style="width:${(iw / k).toFixed(2)}mm;transform:scale(${k.toFixed(4)});transform-origin:0 0"><div class="rq-wrap">${html}</div></div></div>`; };
  const htmls = cells || list.map(x => slipHtml(E, t, x, per > 4)); const out = [];
  for(let i = 0; i < htmls.length; i += per){ out.push(`<div class="fitbox" style="width:${W}mm;height:${H}mm;overflow:hidden"><div class="rq-page" style="width:${W}mm;height:${H}mm;grid-template-rows:repeat(${rowsN},1fr)">${Array.from({length: per}, (_, n) => n).map(n => htmls[i + n] ? cell(htmls[i + n]) : `<div class="rq-cell" style="width:${cw}mm;height:${ch}mm"></div>`).join('')}</div></div>`); }
  return out.join('');
}

/* ---------- make-up activities (Claude writes them; one per lacking activity, given to every learner who lacks it) ---------- */
function actHtml(E, t, x, it, code){ const a = store().acts[colKey(E.id, t, it.k, it.j)]; if(!a) return '';
  return `<div class="rq-slip rq-act"><div class="rq-h"><b>${esc(M.S.settings.school || '')}</b><span>${esc(E.subject || '')} · ${esc(E.title)} · Term ${esc(t)}</span></div>
    <div class="rq-t">MAKE-UP ACTIVITY</div><div class="rq-for">For: <b>${CS[it.k]} ${esc(it.lab)}${it.title ? ' · ' + esc(it.title) : ''}</b></div>
    <div class="rq-who"><span>Name: <b>${esc(x.name)}</b></span><span>Code: <b class="code">${code}</b></span><span>Score: ____ / ${it.hps}</span></div>
    <div class="rq-ttl">${esc(a.title || '')}</div><div class="rq-body">${esc(a.text || '').replace(/\n/g, '<br>')}</div></div>`; }
function prompt(E, t, cols){ const B = M.bowFor ? M.bowFor(E.grade, E.subject) : null; const comps = B ? B.comps.filter(k => String(k.term) === String(t)) : [];
  return `You are helping a DepEd Grade ${E.grade} ${E.subject || 'English'} teacher (Term ${t}). Some learners did not submit, or got 0 in, the activities below.
For EACH activity write a short make-up activity a learner can do on one half page: a title and clear instructions with the items or task. Keep it equivalent to the original (same skill, same total points = HPS). Written Work = short written exercise or quiz; Performance Task = a small task with a simple rubric that adds up to the HPS.
Reply with JSON only, in exactly this form:
{"activities":[{"id":"A1","title":"…","text":"Instructions… (use \\n for new lines)"}]}

ACTIVITIES
${cols.map((c, n) => `A${n + 1}: ${CL[c.k]} ${c.lab}${c.title ? ' — "' + c.title + '"' : ' (no title given)'} · HPS ${c.hps}`).join('\n')}
${comps.length ? `\nTERM ${t} LEARNING COMPETENCIES (for reference)\n${comps.map(k => '- ' + k.text).join('\n')}` : ''}`; }
function applyReply(E, t, cols, text){ const m = String(text).match(/\{[\s\S]*\}/); if(!m) throw new Error('No JSON found in the reply.');
  let j; try { j = JSON.parse(m[0]); } catch(e){ throw new Error('The reply is not valid JSON — copy Claude\'s whole reply.'); }
  const A = Array.isArray(j.activities) ? j.activities : []; let n = 0;
  A.forEach(a => { const i = parseInt(String(a.id || '').replace(/\D/g, '')) - 1; const c = cols[i]; if(!c || !a.text) return; store().acts[colKey(E.id, t, c.k, c.j)] = {title: String(a.title || '').slice(0, 200), text: String(a.text).slice(0, 4000), at: new Date().toISOString()}; n++; });
  if(!n) throw new Error('No activities matched (ids A1, A2, …).'); M.save(); return n; }

/* ---------- my copy: A4 portrait, header, 2-sentence reminder and agreement, the learners sign ---------- */
function myCopy(E, t, list){ const due = store().due[dueKey(E, t)]; const D = due ? `<b>${esc(fmtDate(due))}</b>` : '______________';
  const subj = esc(E.subject || 'English'); const anyRt = list.some(x => pend(x).length);
  return `<div class="rdp ag-doc">${M.printHeader('LACKING REQUIREMENTS · REMINDER AND AGREEMENT')}
    <table class="rd-info"><tr><td>Grade &amp; section</td><td><b>${esc(E.title)}</b></td><td>Subject · Term</td><td><b>${subj} · Term ${esc(t)}</b></td></tr></table>
    <p class="ag-p">${list.some(x => !hasReq(x)) ? 'This lists the lacking requirements of each learner' : 'The learners below still have lacking requirements'} in ${subj}, Term ${esc(t)}${anyRt ? ', including a retake of the term examination for scores below 60%' : ''}. By signing, each learner with lacking requirements agrees to complete and submit them on or before ${D}.</p>
    <table class="ag-t"><thead><tr><th style="width:7mm">No.</th><th>Name of learner</th><th>Lacking requirements</th><th style="width:14mm">Code</th><th>Date of compliance</th><th>Signature of learner</th></tr></thead><tbody>
      ${list.map((x, i) => `<tr><td style="text-align:center">${i + 1}</td><td class="nm">${esc(x.name)}</td>${(() => { const rr = reqRows(E, t, x); return rr.length ? `<td>${rr.map(r => '• ' + esc(r.txt)).join('<br>')}` : `<td><i>No lacking requirements</i>`; })()}${tookIt(x).length ? `<div class="tiny" style="color:#15803d">✓ Retook the term exam (${tookIt(x).map(e => e.score + ' → ' + e.now).join(', ')})</div>` : ''}</td><td class="cd">${reqRows(E, t, x).map(r => `<b>${r.code}</b>`).join('<br>')}</td><td class="dt">${due && hasReq(x) ? esc(fmtDate(due)) : ''}</td><td class="sg"></td></tr>`).join('')}</tbody></table>
    <div class="p-sign"><div>Prepared by:<div class="nm">${esc(E.teacher || (E.model && E.model.info && E.model.info.teacher) || M.S.settings.teacherName || '')}</div><div>Subject Teacher</div></div><div>Noted by:<div class="nm">${esc((M.cls() || {}).head || M.S.settings.head || '')}</div><div>${esc(M.headTitle())}</div></div></div></div>`; }

/* ---------- the slips window ---------- */
M.reqSlips = async function(E){
  let model; try { model = await M.ecrEnsureModel(E); } catch(e){}
  if(!model) return alert('MASTRO needs this ECR\'s file to find lacking requirements. Open "Work on ECR" once, or upload the ECR file again.');
  const terms = termsOf(E); if(!terms.length) return M.toast('No term sheets in this ECR');
  const given = terms.filter(t => { const T = model.terms[t]; return ['ww', 'pt'].some(k => (T.hps[k] || []).some(h => isNum(h) && h > 0)); });
  const ui = M.reqUI = M.reqUI && M.reqUI.e === E.id ? M.reqUI : {e: E.id, t: given[given.length - 1] || terms[terms.length - 1], pick: new Set(), mode: 'all', acts: true, per: 8};
  const draw = () => {
    const t = ui.t; const L = withRetake(E, t, lackingOf(E, t));
    if(ui.everyone){ const T = E.model.terms[t] || {}; const tags = T.tags || {};
      ['M', 'F'].forEach(sx => (E.model.roster[sx] || []).forEach((n, i) => { const slot = sx + i; if(!n || L.some(x => x.slot === slot || fk(x.name) === fk(n)) || M.ecrTagOut(M.ecrNormTag(tags[slot]))) return;
        L.push({slot, name: n, sx, items: [], retake: retakesOf(E, t, n), none: true}); }));
      const ord = (x) => { const m = /^([MF])(\d+)$/.exec(x.slot); return m ? (m[1] === 'M' ? 0 : 1000) + +m[2] : 5000; }; L.sort((a, b) => ord(a) - ord(b)); }
    const cols = []; L.forEach(x => x.items.forEach(it => { if(!cols.some(c => c.k === it.k && c.j === it.j)) cols.push(it); }));
    cols.sort((a, b) => (a.k + a.j).localeCompare(b.k + b.j, undefined, {numeric: true}));
    const R = store(); const done = Object.entries(R.codes).filter(([, v]) => v.e === E.id && v.t === t && v.done);
    const nItems = L.reduce((a, x) => a + x.items.length, 0); const madeActs = cols.filter(c => R.acts[colKey(E.id, t, c.k, c.j)]).length;
    M.modal(`Lacking requirements · ${E.title} · ${E.subject}`, `
      <div class="row" style="gap:8px;flex-wrap:wrap"><div class="seg" id="rqT">${terms.map(x => `<button data-t="${x}" class="${x === t ? 'on' : ''}">Term ${x}</button>`).join('')}</div><span class="spacer"></span>
        <span class="chip ${nItems ? 'red' : 'green'}">${L.filter(hasReq).length} learner(s) · ${nItems} lacking</span>${L.some(x => pend(x).length) ? `<span class="chip gold">🔁 ${L.filter(x => pend(x).length).length} to retake the term exam</span>` : ''}<span class="chip">${done.length} complied with code</span></div>
      <p class="tiny muted" style="margin:8px 0 0">Lacking = a Written Work or Performance Task with a highest possible score, where the learner's score is blank or 0. NLP / T/O learners are left out.</p>
      ${L.length ? `<div class="table-wrap" style="max-height:36vh;margin-top:10px"><table class="rq-list"><thead><tr><th><input type="checkbox" id="rqAll" ${ui.mode === 'all' ? 'checked' : ''}></th><th class="l">Learner</th><th class="l">Lacking</th></tr></thead><tbody>
        ${L.map(x => `<tr><td><input type="checkbox" data-p="${x.slot}" ${ui.mode === 'all' || ui.pick.has(x.slot) ? 'checked' : ''}></td><td class="l"><b>${esc(x.name)}</b></td><td class="l small">${!hasReq(x) ? '<span class="tiny muted">✓ complete — no lacking requirements</span>' : ''}${x.items.map(it => `<span class="rq-chip ${it.st === 'Zero score' ? 'z' : ''}" title="${it.st}">${CS[it.k]} ${esc(it.lab)}${it.title ? ' · ' + esc(it.title) : ''}</span>`).join(' ')}${pend(x).map(e => ` <span class="rq-chip z" title="${esc(e.title)} · ${e.score}/${e.max} · below 60%">🔁 TE retake (${e.score}/${e.max})</span>`).join('')}${tookIt(x).map(e => ` <span class="rq-chip" title="Retook ${esc(e.title)}" style="background:#dcfce7">✓ retook ${e.score}→${e.now}</span>`).join('')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty small" style="margin-top:10px">Nobody is lacking anything this term. 🎉</div>'}
      ${cols.length ? `<div class="card" style="margin-top:12px;padding:12px"><div class="row" style="gap:8px;flex-wrap:wrap"><b>Make-up activities</b><span class="chip ${madeActs === cols.length ? 'green' : ''}">${madeActs} of ${cols.length} ready</span><span class="spacer"></span><button class="btn sm" id="rqAsk">✨ Make with Claude</button></div>
        <div class="tiny muted" style="margin-top:4px">One make-up activity per lacking activity, printed for every learner who lacks it (with his or her code). Tip: give your WW/PT columns titles in Work on ECR → Titles so Claude knows what each activity was.</div>
        <div class="rq-acts">${cols.map(c => { const a = R.acts[colKey(E.id, t, c.k, c.j)]; return `<div class="rq-a"><b>${CS[c.k]} ${esc(c.lab)}</b> <span class="tiny muted">${esc(c.title || 'no title')} · HPS ${c.hps}</span> ${a ? `<span class="chip green" style="font-size:10px;padding:1px 7px">ready</span>` : '<span class="chip" style="font-size:10px;padding:1px 7px">none</span>'} <button class="btn sm" data-ea="${c.k}|${c.j}">${a ? 'View / edit' : 'Write'}</button></div>`; }).join('')}</div>
        <label class="row small" style="gap:6px;margin-top:8px;cursor:pointer"><input type="checkbox" id="rqInc" ${ui.acts ? 'checked' : ''}> Print the make-up activities after the slips (4 per page)</label></div>` : ''}
      <div class="row" style="margin-top:12px;gap:8px;align-items:center;flex-wrap:wrap"><span class="small muted">Slips per page</span><div class="seg" id="rqPer">${[4, 6, 8].map(n => `<button data-n="${n}" class="${ui.per === n ? 'on' : ''}">${n}</button>`).join('')}</div>
        ${cols.some(c => !c.title) ? `<span class="tiny low">Some activities have no title yet — add them in Work on ECR → Titles so the slips name them.</span>` : ''}</div>
      <div class="row" style="margin-top:12px;gap:8px;align-items:center;flex-wrap:wrap"><label class="small" style="display:flex;gap:8px;align-items:center">Comply on or before <input class="input" type="date" id="rqDue" value="${esc(R.due[dueKey(E, t)] || '')}" style="width:auto;padding:5px 8px"></label><span class="tiny muted">one date for everyone — prints on My copy and on the slips</span></div>
      <label class="row small" style="gap:6px;margin-top:8px;cursor:pointer"><input type="checkbox" id="rqEv" ${ui.everyone ? 'checked' : ''}> List <b>every learner of the section</b> (complete ones are marked “No lacking requirements” on My copy; slips print only for learners who lack something)</label>
      <div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap"><button class="btn sm" id="rqCode">🔑 Input Code for Requirements</button><span class="spacer"></span><button class="btn" id="rqX">Close</button><button class="btn" id="rqMy" ${L.length ? '' : 'disabled'}>📋 My copy</button><button class="btn primary" id="rqPr" ${L.length ? '' : 'disabled'}>🧾 Learners' slips</button></div>`, b => {
      $$('#rqT button', b).forEach(x => x.onclick = () => { ui.t = x.dataset.t; ui.pick.clear(); ui.mode = 'all'; draw(); });
      const sync = () => { const all = $$('[data-p]', b); ui.pick = new Set(all.filter(x => x.checked).map(x => x.dataset.p)); ui.mode = ui.pick.size === all.length ? 'all' : 'some'; if($('#rqAll', b)) $('#rqAll', b).checked = ui.mode === 'all'; $('#rqPr', b).textContent = `🧾 Learners' slips (${ui.pick.size})`; $('#rqMy', b).textContent = `📋 My copy (${ui.pick.size})`; };
      $$('[data-p]', b).forEach(x => x.onchange = sync); if($('#rqAll', b)) $('#rqAll', b).onchange = e => { $$('[data-p]', b).forEach(x => x.checked = e.target.checked); sync(); };
      if(L.length) sync();
      if($('#rqInc', b)) $('#rqInc', b).onchange = e => ui.acts = e.target.checked;
      $$('#rqPer button', b).forEach(x => x.onclick = () => { ui.per = +x.dataset.n; $$('#rqPer button', b).forEach(y => y.classList.toggle('on', y === x)); });
      $('#rqX', b).onclick = M.closeModal; $('#rqCode', b).onclick = () => M.reqInput(E);
      $('#rqEv', b).onchange = e => { ui.everyone = e.target.checked; ui.pick.clear(); ui.mode = 'all'; draw(); };
      $('#rqDue', b).onchange = e => { if(e.target.value) R.due[dueKey(E, t)] = e.target.value; else delete R.due[dueKey(E, t)]; M.save(); };
      $('#rqMy', b).onclick = () => { const list = L.filter(x => ui.pick.has(x.slot)); if(!list.length) return M.toast('Tick at least one learner');
        const html = myCopy(E, t, list); M.save(); M.closeModal(); M.doPrint(html, M.pageCss('A4')); };
      $$('[data-ea]', b).forEach(x => x.onclick = () => { const [k, j] = x.dataset.ea.split('|'); const c = cols.find(y => y.k === k && y.j === +j); editAct(E, t, c, draw); });
      if($('#rqAsk', b)) $('#rqAsk', b).onclick = () => askClaude(E, t, cols.filter(c => !R.acts[colKey(E.id, t, c.k, c.j)]).length ? cols.filter(c => !R.acts[colKey(E.id, t, c.k, c.j)]) : cols, draw);
      $('#rqPr', b).onclick = () => { const list = L.filter(x => ui.pick.has(x.slot) && hasReq(x)); if(!list.length) return M.toast('Tick at least one learner with lacking requirements');
        let html = pages(E, t, list, null, ui.per); M.save();
        if(ui.acts){ const cells = []; list.forEach(x => x.items.forEach(it => { const h = actHtml(E, t, x, it, codeFor(E, t, it.k, it.j, x.slot, x.name)); if(h) cells.push(h); })); if(cells.length) html += pages(E, t, null, cells, ui.per === 8 ? 6 : ui.per); }
        M.closeModal(); M.doPrint(html, M.pageCss('A4'), {noFit: true}); };
    }, true);
  };
  draw();
};
function editAct(E, t, c, back){ const R = store(); const key = colKey(E.id, t, c.k, c.j); const a = R.acts[key] || {title: '', text: ''};
  M.modal(`Make-up activity · ${CS[c.k]} ${c.lab}`, `<div class="small muted" style="margin-top:0">${esc(c.title || 'No title')} · HPS ${c.hps}</div>
    <label class="field" style="margin-top:10px">Title<input class="input" id="eaT" value="${esc(a.title)}"></label>
    <label class="field" style="margin-top:10px">Instructions and items<textarea class="input" id="eaX" rows="12">${esc(a.text)}</textarea></label>
    <div class="row" style="margin-top:12px">${R.acts[key] ? '<button class="btn danger" id="eaD">Delete</button>' : ''}<span class="spacer"></span><button class="btn" id="eaC">Back</button><button class="btn primary" id="eaS">Save</button></div>`, b => {
    $('#eaC', b).onclick = back;
    if($('#eaD', b)) $('#eaD', b).onclick = () => { delete R.acts[key]; M.save(); back(); };
    $('#eaS', b).onclick = () => { const x = $('#eaX', b).value.trim(); if(!x){ delete R.acts[key]; } else R.acts[key] = {title: $('#eaT', b).value.trim(), text: x, at: new Date().toISOString()}; M.save(); M.toast('Saved'); back(); }; }, true); }
function askClaude(E, t, cols, back){ const p = prompt(E, t, cols);
  M.modal('Make-up activities with Claude', `<p class="small" style="margin-top:0"><b>1.</b> Copy this request and send it to Claude. <b>2.</b> Paste Claude's whole reply below. You can edit each activity afterwards.</p>
    <textarea class="input mono" id="caP" rows="7" readonly style="font-size:11px">${esc(p)}</textarea>
    <div class="row" style="margin:8px 0 14px"><button class="btn sm primary" id="caC">📋 Copy the request</button><span class="tiny muted">${cols.length} activit${cols.length === 1 ? 'y' : 'ies'}</span></div>
    <textarea class="input mono" id="caR" rows="7" placeholder="Paste Claude's reply here" style="font-size:11px"></textarea>
    <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn" id="caX">Back</button><button class="btn primary" id="caOk">Use this reply</button></div>`, b => {
    $('#caC', b).onclick = async () => { try { await navigator.clipboard.writeText(p); M.toast('Copied — paste it to Claude'); } catch(e){ $('#caP', b).select(); document.execCommand('copy'); M.toast('Copied'); } };
    $('#caX', b).onclick = back;
    $('#caOk', b).onclick = () => { try { const n = applyReply(E, t, cols, $('#caR', b).value); M.toast(`${n} make-up activit${n === 1 ? 'y' : 'ies'} saved`); back(); } catch(err){ alert(err.message); } }; }, true); }

/* ---------- Input Code for Requirements ---------- */
M.reqInput = function(E0, code0){
  M.modal('Input Code for Requirements', `<p class="small muted" style="margin-top:0">Type the 4-digit code on the learner's slip.</p>
    <div class="row" style="gap:8px"><input class="input mono" id="rcC" inputmode="numeric" maxlength="4" placeholder="0000" value="${esc(code0 || '')}" style="font-size:26px;letter-spacing:8px;width:150px;text-align:center"><button class="btn primary" id="rcGo">Find</button></div>
    <div id="rcB" style="margin-top:14px"></div>`, b => {
    const inp = $('#rcC', b); setTimeout(() => inp.focus(), 50);
    const find = async () => { const c = inp.value.replace(/\D/g, ''); const box = $('#rcB', b); const r = store().codes[c];
      if(c.length !== 4){ box.innerHTML = ''; return; }
      if(!r){ box.innerHTML = '<div class="empty small">No requirement has this code. Check the slip again.</div>'; return; }
      const E = M.S.ecr.find(e => e.id === r.e); if(!E){ box.innerHTML = '<div class="empty small">The ECR of this code was deleted.</div>'; return; }
      let model; try { model = await M.ecrEnsureModel(E); } catch(e){} const T = model && model.terms[r.t];
      if(!T){ box.innerHTML = '<div class="empty small">This ECR\'s file is not on this device.</div>'; return; }
      const sx = r.slot[0], i = +r.slot.slice(1); const name = model.roster[sx][i] || r.name; const hps = T.hps[r.k][r.j]; const cur = T.scores[sx][i][r.k][r.j];
      const title = ((T.titles || {})[r.k] || [])[r.j] || ''; const lab = (T.labels[r.k] || [])[r.j] || r.j + 1; const note0 = (T.notes || {})[`${r.slot}|${r.k}|${r.j}`] || '';
      const lab0 = r.done ? r.done.label : LABELS.find(x => note0.toLowerCase().startsWith(x.toLowerCase())) || 'On time';
      box.innerHTML = `<div class="card" style="padding:14px"><div class="title"><b>${esc(name)}</b></div>
        <div class="small muted">${esc(E.title)} · ${esc(E.subject)} · Term ${esc(r.t)}</div>
        <div class="small" style="margin-top:6px"><b>${CL[r.k]} ${esc(lab)}</b>${title ? ' · ' + esc(title) : ''} · HPS <b>${hps}</b></div>
        ${r.done ? `<div class="chip green" style="margin-top:8px">Already recorded ${new Date(r.done.at).toLocaleDateString()} · ${r.done.score}/${hps} · ${esc(r.done.label)} — you can change it</div>` : isNum(cur) ? `<div class="tiny muted" style="margin-top:6px">Current score in the ECR: ${cur}</div>` : ''}
        <div class="row" style="gap:10px;margin-top:12px;align-items:flex-end;flex-wrap:wrap"><label class="field" style="width:120px">Score<input class="input" id="rcS" inputmode="decimal" value="${r.done ? r.done.score : ''}" style="font-size:20px"></label><span class="small muted" style="padding-bottom:10px">/ ${hps}</span></div>
        <div class="seg" id="rcL" style="margin-top:10px">${LABELS.map(x => `<button data-l="${x}" class="${x === lab0 ? 'on' : ''}">${x}</button>`).join('')}</div>
        <label class="field" style="margin-top:10px">Remark (optional)<input class="input" id="rcN" value="${esc(r.done ? r.done.note || '' : '')}" placeholder="e.g. submitted with medical certificate"></label>
        <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn primary" id="rcOk">Save to ECR</button></div></div>`;
      let label = lab0; $$('#rcL button', box).forEach(x => x.onclick = () => { label = x.dataset.l; $$('#rcL button', box).forEach(y => y.classList.toggle('on', y === x)); });
      setTimeout(() => $('#rcS', box).focus(), 50);
      $('#rcOk', box).onclick = () => { const v = parseFloat($('#rcS', box).value); if(!isNum(v) || v < 0) return M.toast('Type the score'); if(v > hps) return M.toast(`The score cannot be more than ${hps}`);
        const rem = $('#rcN', box).value.trim();
        const note = label === 'On time' ? (rem ? `Complied (code ${c}) ${new Date().toLocaleDateString()}: ${rem}` : `Complied (code ${c}) ${new Date().toLocaleDateString()}`) : `${label} (code ${c}) ${new Date().toLocaleDateString()}${rem ? ': ' + rem : ''}`;
        try { M.ecrSetCell(E, r.t, r.k, r.j, r.slot, v, note); } catch(err){ return alert(err.message); }
        r.done = {score: v, label, note: rem, at: new Date().toISOString()}; M.save();
        M.toast(`${name}: ${v}/${hps} saved · ${label}`); inp.value = ''; box.innerHTML = '<div class="small" style="color:var(--green)">Saved. Type the next code.</div>'; inp.focus();
        if(/^#classes\//.test(location.hash) && !document.querySelector('.rq-list')) M.onModalClose = () => M.route(); };
    };
    inp.oninput = () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 4); if(inp.value.length === 4) find(); };
    $('#rcGo', b).onclick = find; if(code0) find();
  });
  M.onModalClose = () => M.route();
};
})();
