/* MASTRO — Home, Grades, Analysis, Learners (checklist), Repository, Settings */
(function () {
'use strict';
const M = window.M;
const {$, $$, esc, ico, fmt, isNum, r2, PASS} = M;

/* ---------------- charts ---------------- */
function histogram(vals){
  const bins = [['<65',0,64.5],['65–69',64.5,69.5],['70–74',69.5,74.5],['75–79',74.5,79.5],['80–84',79.5,84.5],['85–89',84.5,89.5],['90–94',89.5,94.5],['95–100',94.5,101]];
  const counts = bins.map(b => vals.filter(v => v>=b[1] && v<b[2]).length);
  const W=640,H=230,pl=30,pb=28,pt=18, max=Math.max(1,...counts), bw=(W-pl-10)/bins.length;
  const step = Math.max(1, Math.ceil(max/4)), top = step*Math.ceil(max/step);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score distribution">
    <defs><linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8a61"/><stop offset="1" stop-color="#1f6b4a"/></linearGradient>
    <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a24a"/><stop offset="1" stop-color="#c27a1a"/></linearGradient></defs>`;
  for(let val=0; val<=top; val+=step){ const y=H-pb-(H-pb-pt)*val/top;
    s += `<line class="axis" x1="${pl}" x2="${W-6}" y1="${y}" y2="${y}"/><text x="${pl-8}" y="${y+4}" text-anchor="end">${val}</text>`; }
  bins.forEach((b,i) => {
    const h=(H-pb-pt)*counts[i]/top, x=pl+i*bw+6, y=H-pb-h, w=bw-12;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(h,0)}" rx="7" fill="url(#${b[2]<=74.5?'gA':'gG'})"><title>${b[0]}: ${counts[i]} learner(s)</title></rect>`;
    if(counts[i]) s += `<text x="${x+w/2}" y="${y-6}" text-anchor="middle" style="font-weight:700;fill:var(--ink)">${counts[i]}</text>`;
    s += `<text x="${x+w/2}" y="${H-9}" text-anchor="middle">${b[0]}</text>`;
  });
  return s + '</svg>';
}
function descBar(list){
  const n = list.length || 1, counts = {}; M.DESCS.forEach(d=>counts[d]=0); list.forEach(d=>{ if(counts[d]!==undefined) counts[d]++; });
  return `<div class="stackbar">${M.DESCS.map(d=>counts[d]?`<span style="width:${counts[d]/n*100}%;background:${M.DESC_COLOR[d]}" title="${d}: ${counts[d]}"></span>`:'').join('')}</div>
  <div class="legend">${M.DESCS.map(d=>`<span><i style="background:${M.DESC_COLOR[d]}"></i>${d} <b>${counts[d]}</b> <span class="muted">(${M.DESC_RANGE[d]})</span></span>`).join('')}</div>`;
}
const meter = (done, total, low) => `<div class="bar-track" style="height:10px"><div class="bar-fill ${low?'low':''}" style="width:${total?done/total*100:0}%"></div></div>`;

/* ---------------- data checks ---------------- */
function dataFlags(c){
  const flags = [];
  const noLrn = c.learners.filter(l => !l.lrn);
  if(noLrn.length) flags.push({lvl:'gold', html:`<b>${noLrn.length} learner(s) without LRN</b> — ${noLrn.map(l=>esc(l.name.split(',')[0])).join(', ')}`});
  const seen = {}; c.learners.forEach(l => { if(l.lrn){ (seen[l.lrn] = seen[l.lrn]||[]).push(l.name); } });
  Object.entries(seen).filter(([,v])=>v.length>1).forEach(([lrn,v]) => flags.push({lvl:'red', html:`<b>Duplicate LRN ${esc(lrn)}</b> — ${v.map(esc).join(' and ')}`}));
  const noSex = c.learners.filter(l => l.sex!=='M' && l.sex!=='F');
  if(noSex.length) flags.push({lvl:'gold', html:`<b>${noSex.length} learner(s) without sex recorded</b>`});
  M.termsWithData(c).forEach(t => {
    M.RAW.forEach(k => {
      const vals = c.learners.map(l => ((c.grades[t]||{})[l.id]||{})[k]).filter(isNum);
      if(vals.length >= 5 && vals.every(v => v === vals[0])) flags.push({lvl:'red', html:`<b>Term ${t} ${esc(k)}: every learner has ${vals[0]}</b> — looks like a placeholder; it pulls the general average down`});
    });
    const inc = c.learners.filter(l => { const r = M.termRow(c,t,l.id); return r.filled>0 && r.filled<8; });
    if(inc.length) flags.push({lvl:'gold', html:`<b>Term ${t}: ${inc.length} learner(s) with incomplete grades</b> (no general average yet)`});
  });
  Object.entries(M.statusSummary(c)).forEach(([k,v]) => { if(v.length) flags.push({lvl:k==='SARDO'?'gold':'red', html:`<b>${esc(M.STATUS[k].label)} (${v.length})</b> — ${v.map(l=>`${esc(l.name)}${l.statusDate?' <span class="muted">('+esc(l.statusDate)+')</span>':''}`).join('; ')}${k==='SARDO'?' — monitor closely':' — left out of class statistics'}`}); });
  if(c.learners.some(l=>l.sf1)){ const ns = c.learners.filter(l=>!l.sf1); if(ns.length) flags.push({lvl:'gold', html:`<b>${ns.length} learner(s) not yet on the uploaded SF1</b> — ${ns.map(l=>esc(l.name)).join('; ')}`}); }
  else flags.push({lvl:'gold', html:`<b>No SF1 uploaded yet</b> — upload it in Learners to confirm LIS enrolment, names, LRNs and birthdates`});
  const sec = M.sectionFor(c);
  if(sec){
    const unl = Object.values(sec.students).filter(s => !s.lid && !s.outType);
    if(unl.length) flags.push({lvl:'gold', html:`<b>Attendance: ${unl.length} seat name(s) not linked to a learner</b> — ${unl.map(s=>esc(s.name)).join(', ')} <a href="#attendance">Fix in Attendance → Manage</a>`});
  }
  return flags;
}

/* =====================================================================
   HOME
   ===================================================================== */
M.views.home = async function(el){
  M.autoChecklist(M.cls());
  const c = M.cls(), t = M.latestTerm(c), s = M.S.settings;
  const boys = c.learners.filter(l=>l.sex==='M').length, girls = c.learners.filter(l=>l.sex==='F').length;
  const ga = M.valuesFor(c, t, 'GA'); const st = M.stats(ga.map(x=>x.v));
  const below = ga.filter(x => Math.round(x.v) < PASS).length;
  const top = [...ga].sort((a,b)=>b.v-a.v)[0];
  const flags = dataFlags(c);
  const cs = M.checkSummary(c);
  const gradeDone = ['1','2','3'].map(tt => c.learners.filter(l => M.termStatus(c, tt, l.id)==='done').length);
  // attendance today
  const sec = M.sectionFor(c), today = M.today();
  let attHtml = '<div class="empty">Link a SeatCheck section to this class in Attendance → Manage.</div>';
  if(sec){
    const rec = sec.att[today];
    const active = Object.entries(sec.students).filter(([,x]) => !x.outType);
    if(rec){
      const cnt = k => Object.values(rec).filter(v=>v===k).length;
      const abs = Object.entries(rec).filter(([sid,v])=>(v==='A'||v==='E') && sec.students[sid]).map(([sid])=>({name:M.attFullName(sec,sid)}));
      attHtml = `<div class="grid g-3 keep" style="gap:12px"><div class="stat neu-in" style="border-radius:16px"><div class="label">Present</div><div class="value" style="color:var(--green)">${active.length - cnt('A') - cnt('E')}</div></div>
        <div class="stat neu-in" style="border-radius:16px"><div class="label">Absent</div><div class="value" style="color:var(--red)">${cnt('A')+cnt('E')}</div></div>
        <div class="stat neu-in" style="border-radius:16px"><div class="label">Late</div><div class="value" style="color:var(--amber)">${cnt('L')}</div></div></div>
        ${abs.length?`<div class="small" style="margin-top:12px"><b>Absent:</b> ${abs.map(x=>esc(x.name)).join(', ')}</div>`:''}`;
    } else attHtml = `<div class="empty">No attendance taken yet today.</div>`;
    attHtml += `<div class="row" style="margin-top:14px"><a class="btn sm primary" href="#attendance">${ico('attendance')} Take attendance · ${esc(sec.name)}</a></div>`;
  }
  const fresh = !c.learners.length && !M.S.ecr.length && !(M.S.att && M.S.att.sections.length);
  // ---- facts ----
  let present = null, absent = 0, late = 0, active = 0, absNames = [];
  if(sec){ active = Object.entries(sec.students).filter(([,x]) => !x.outType).length; const rec = sec.att[today];
    if(rec){ absent = Object.values(rec).filter(v => v==='A' || v==='E').length; late = Object.values(rec).filter(v => v==='L').length; present = active - absent;
      absNames = Object.entries(rec).filter(([sid,v]) => (v==='A'||v==='E') && sec.students[sid]).map(([sid]) => M.attFullName(sec, sid)); } }
  const C = M.SY_CAL; const dd = (a, b2) => Math.round((M.parse(b2) - M.parse(a)) / 864e5);
  const TT = C ? C.terms.find(x => today >= x.from && today <= x.to) : null;
  const upcoming = [...(C ? C.ev.filter(e => e[0] >= today).slice(0, 6) : []), ...(M.notesAhead ? M.notesAhead(45).map(n => [n.from < today ? today : n.from, n.to, n.title, 'mine']) : [])].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 6);
  const red = flags.filter(f => f.lvl === 'red').length;
  const dnow = new Date(); const hr = dnow.getHours(); const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const first = String(c.adviser || '').split(/\s+/)[0]; const fmtD = (iso) => M.parse(iso).toLocaleDateString(undefined, {month:'short', day:'numeric'});
  const kpi = (icon, label, val, sub, tone, href) => `<a class="hk ${tone ? 'k-' + tone : ''}" href="${href}"><span class="hk-ico">${ico(icon,'width:20px;height:20px')}</span><span class="hk-l">${label}</span><span class="hk-v">${val}</span><span class="hk-s">${sub}</span></a>`;
  const apps = [['attendance','Attendance','#attendance'],['learners','Learners','#learners'],['grades','Grades','#grades'],['book','Reading','#reading'],['forms','Forms','#forms'],['assess','Assessments','#assess'],['repo','Repository','#repo'],['settings','Settings','#settings']];
  el.innerHTML = (fresh ? `
  <div class="card welcome" style="margin-bottom:20px"><div class="row"><img src="icons/brand.png" alt="" style="width:64px;height:64px;object-fit:contain">
    <div class="grow"><h2 style="margin:0">Welcome to MASTRO</h2><div class="small muted">This device has no class data yet. Restore your MASTRO data file (kept in your Google Drive), or start by uploading your SF1, gradesheet or ECRs.</div></div>
    <button class="btn primary" id="wRestore">${ico('upload')} Restore my data file</button><input type="file" id="wFile" accept=".json" hidden></div></div>` : (M.backupDue() ? `
  <div class="card backup-nudge" style="margin-bottom:18px"><div class="row">${ico('save','width:26px;height:26px;color:var(--gold)')}<div class="grow"><b>${s.lastBackup ? 'Your last full backup was ' + Math.floor((Date.now() - new Date(s.lastBackup).getTime())/864e5) + ' days ago' : 'You have no full backup yet'}</b><div class="small muted">Keep a copy in your private Google Drive folder.</div></div>
    <button class="btn gold" id="hBk">${ico('download')} Back up everything</button></div></div>` : '')) + M.storageWarnHtml() + `
  <section class="h2col">
    <div class="card hero home-hero hx-hero">
      <div class="small hx-eyebrow">${hello}${first ? ', ' + esc(first.charAt(0) + first.slice(1).toLowerCase()) : ''} · ${esc(dnow.toLocaleDateString(undefined, {weekday:'long', month:'long', day:'numeric'}))}</div>
      <h2>${esc(M.className(c))}</h2>
      <div class="small hx-sub">${esc(s.school)} · SY ${esc(c.sy)}${TT ? ` · Term ${TT.t}, ${dd(today, TT.to)} school days to go` : ''}</div>
      <div class="chips" style="margin-top:12px"><span class="chip">${c.learners.length} learners</span><span class="chip">${boys} boys · ${girls} girls</span>${Object.entries(M.statusSummary(c)).filter(([,v])=>v.length).map(([k,v])=>`<span class="chip gold">${v.length} ${esc((M.STATUS[k]||{}).short||k)}</span>`).join('')}</div>
      ${c.learners.length ? `<button class="btn hs-open" id="hsOpen" style="margin-top:16px">${ico('learners','width:18px;height:18px')} Search for a student</button>` : ''}
    </div>
    <div class="card hx-today">
      <div class="row"><h3 style="margin:0">Today</h3><span class="spacer"></span>${sec ? `<a class="btn sm primary" href="#attendance">${ico('attendance')} ${present == null ? 'Take attendance' : 'Open'}</a>` : ''}</div>
      ${!sec ? '<div class="empty" style="margin-top:10px">Link a SeatCheck section in Attendance → Manage.</div>' : present == null ? `<div class="hx-big muted">Not taken yet</div><div class="small muted">${active} learners in ${esc(sec.name)}</div>` : `
        <div class="hx-att"><div><b style="color:var(--green)">${present}</b><span>Present</span></div><div><b style="color:var(--red)">${absent}</b><span>Absent</span></div><div><b style="color:var(--amber)">${late}</b><span>Late</span></div></div>
        ${absNames.length ? `<div class="small" style="margin-top:8px"><b>Absent:</b> ${absNames.map(esc).join(', ')}</div>` : '<div class="small" style="margin-top:8px;color:var(--green)">Everyone is here today.</div>'}`}
    </div>
  </section>
  ${c.learners.length ? `<div class="card hsearch" id="hsCard" hidden style="margin-top:18px"><div class="row" style="gap:10px">${ico('learners','width:22px;height:22px;color:var(--green)')}<div class="grow" style="position:relative;flex:1 1 auto;min-width:0"><input class="input" id="hsQ" style="width:100%" placeholder="Type a name or LRN to see everything about the learner…" autocomplete="off"><div class="hs-sug" id="hsSug" hidden></div></div><button class="icon-btn" id="hsClose" title="Close search">✕</button></div><div id="hsOut"></div></div>` : ''}
  <h3 class="h-sec">At a glance</h3>
  <section class="hk-row">
    ${kpi('grades', `Class GA · Term ${t}`, st.n ? M.fg(st.mean) : '—', st.n ? `${Math.round(st.passRate)}% passing · ${below} below 75` : 'No grades yet', st.n && below ? 'amber' : st.n ? 'green' : '', '#grades')}
    ${kpi('learners', 'Credentials', cs.missing.length ? String(cs.missing.length) : '✓', cs.missing.length ? 'learners with missing documents' : 'All complete', cs.missing.length ? 'amber' : 'green', '#learners')}
    ${kpi('analysis', 'Data checks', flags.length ? String(flags.length) : '✓', flags.length ? (red ? `${red} need attention` : 'things to look at') : 'Everything looks clean', red ? 'red' : flags.length ? 'amber' : 'green', '#home/checks')}
    ${kpi('sparkle', 'Highest GA', top ? M.fg(top.v) : '—', top ? esc(top.l.name.split(',').reverse().join(' ').trim()) : '—', '', '#grades')}
  </section>
  <section class="h2col h2col-even">
    <div class="card"><div class="row"><h3 style="margin:0">Coming up</h3><span class="spacer"></span><button class="btn sm" id="hCal">${ico('calendar')} Calendar</button></div>
      <div class="hx-list">${upcoming.length ? upcoming.map(e => `<div class="hx-ev"><span class="hx-date"><b>${esc(fmtD(e[0]).split(' ')[1] || '')}</b><i>${esc(fmtD(e[0]).split(' ')[0])}</i></span><span class="grow">${e[3] === 'mine' ? '📝 ' : ''}${esc(e[2])}<span class="tiny muted">${e[0] === today ? 'Today' : 'in ' + dd(today, e[0]) + ' day(s)'}</span></span></div>`).join('') : '<div class="empty">No events ahead in the school calendar.</div>'}</div></div>
    <div class="card" id="hChecks"><div class="row"><h3 style="margin:0">Needs your attention</h3><span class="spacer"></span><span class="chip ${red ? 'red' : flags.length ? 'gold' : 'green'}">${flags.length || '✓'}</span></div>
      <div class="hx-list">${flags.length ? flags.slice(0, 5).map(f=>`<div class="flag"><span class="dot ${f.lvl==='red'?'red':''}"></span><div>${f.html}</div></div>`).join('') + (flags.length > 5 ? `<button class="btn sm" id="hMore" style="margin-top:8px">Show all ${flags.length}</button>` : '') : '<div class="empty">Everything looks clean. 🎉</div>'}</div></div>
  </section>
  <section style="margin-top:18px" id="hPlan">${M.plannerCard ? M.plannerCard() : ''}</section>
  <h3 class="h-sec">Go to</h3>
  <section class="h-apps">${apps.map(([i, l, h]) => `<a class="h-app" href="${h}"><span class="h-app-ico a-${i}">${ico(i,'width:24px;height:24px')}</span><span>${l}</span></a>`).join('')}</section>
  <section class="h2col h2col-even" style="margin-top:18px">
    <div class="card"><div class="row"><h3 style="margin:0">Recent documents</h3><span class="spacer"></span><a class="btn sm" href="#repo">${ico('repo')} Repository</a></div><div class="list" id="recentDocs" style="margin-top:10px"></div></div>
    <div class="card"><h3 style="margin:0 0 10px">Quick links</h3><div class="list">${(s.links||[]).map(l=>`<a class="item" href="${esc(l.url)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="file-ico link">${ico('link')}</div><div class="grow"><div class="title">${esc(l.label)}</div><div class="tiny muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px">${esc(l.url)}</div></div></a>`).join('') || '<div class="empty">No links yet — add them in Settings.</div>'}</div></div>
  </section>`;
  if($('#hCal')) $('#hCal').onclick = () => { M.modal('School calendar', `<div id="calWrap">${M.calendarCard ? M.calendarCard() : ''}</div>`, b => { if(M.calendarBind) M.calendarBind($('#calWrap', b)); const lb = document.createElement('button'); lb.className = 'btn sm'; lb.textContent = '📝 What I did last time'; lb.onclick = () => M.welcomeBack(true); const ca = $('#calAll', b); if(ca) ca.before(lb); }, true); };
  if(M.plannerBind && $('#hPlan')) M.plannerBind($('#hPlan'));
  if($('#hMore')) $('#hMore').onclick = () => { $('#hChecks .hx-list').innerHTML = flags.map(f=>`<div class="flag"><span class="dot ${f.lvl==='red'?'red':''}"></span><div>${f.html}</div></div>`).join(''); };
  $$('.hk[href="#home/checks"]').forEach(a => a.onclick = e => { e.preventDefault(); $('#hChecks').scrollIntoView({behavior:'smooth', block:'center'}); });
  if($('#hsQ')){ homeSearch(c); }
  if($('#hBk')) $('#hBk').onclick = () => M.backupAll();
  if($('#hBk2')) $('#hBk2').onclick = () => M.backupAll();
  if($('#hInst')) $('#hInst').onclick = M.installHelp;
  if($('#hInstX')) $('#hInstX').onclick = () => { s.hideInstallTip = true; M.save(); M.route(); };
  if($('#wRestore')){ $('#wRestore').onclick = () => $('#wFile').click(); $('#wFile').onchange = e => { const f = e.target.files[0]; e.target.value=''; if(f) M.restoreFile(f); }; }
  const docs = (await M.docsAll().catch(()=>[])).sort((a,b)=>b.added.localeCompare(a.added)).slice(0,4);
  const rd = $('#recentDocs'); if(!rd) return;
  rd.innerHTML = docs.length ? docs.map(M.docItem).join('') : '<div class="empty">No documents yet. Upload forms in Forms or the Repository.</div>';
  M.bindDocActions(rd);
};

/* =====================================================================
   GRADES (editable consolidated gradesheet)
   ===================================================================== */
M.views.grades = function viewGrades(el){
  const c = M.cls(), t = M.S.ui.gradesTerm;
  const L = M.sortedLearners(c);
  const cols = [...M.RAW];
  let body = '', idx = 0, lastSex = null;
  L.forEach(l => {
    if(l.sex !== lastSex){ lastSex = l.sex; body += `<tr class="group"><td class="sticky-col" colspan="2">${l.sex==='M'?'Male':l.sex==='F'?'Female':'Sex not set'}</td><td colspan="${cols.length+3}"></td></tr>`; }
    const r = M.termRow(c, t, l.id); idx++;
    body += `<tr data-lid="${l.id}"><td class="muted">${idx}</td><td class="sticky-col"><b>${esc(l.name)}</b> ${M.statusChip(l,1)}</td>` +
      cols.map(k => `<td class="num"><input class="grade-in ${isNum(r[k])&&r[k]<PASS?'low':''}" inputmode="decimal" data-sub="${esc(k)}" value="${isNum(r[k])?r[k]:''}" aria-label="${esc(k)} grade for ${esc(l.name)}"></td>`).join('') +
      `<td class="num computed" data-c="MAPEH">${M.fg(r.MAPEH)}</td><td class="num" data-c="GA"><b class="${isNum(r.GA)&&Math.round(r.GA)<PASS?'low':''}">${fmt(r.GA)}</b></td><td data-c="desc">${r.desc?`<span class="desc d-${r.desc}">${r.desc}</span>`:''}</td></tr>`;
  });
  const meanRow = () => `<tr><td></td><td class="sticky-col"><b>Class mean</b>${L.some(l=>!M.counted(l))?'<div class="tiny muted">excl. T/O, NLP, DO</div>':''}</td>${[...cols,'MAPEH','GA'].map(k=>`<td class="num computed">${fmt(M.stats(L.filter(M.counted).map(l=>M.termRow(c,t,l.id)[k])).mean)}</td>`).join('')}<td></td></tr>`;
  el.innerHTML = M.excludedNote(c) + `
  <div class="card">
    <div class="row" style="margin-bottom:14px">
      <div class="seg" id="termSeg">${['1','2','3'].map(x=>`<button data-t="${x}" class="${x===t?'on':''}">Term ${x}</button>`).join('')}</div>
      <span class="spacer"></span>
      <button class="btn sm" id="impBtn">${ico('upload')} Import Excel</button>
      <button class="btn sm" id="expBtn">${ico('download')} Export Excel</button>
      <button class="btn sm gold" id="slipBtn">${ico('print')} Grade slips</button>
      <button class="btn sm primary" id="prtBtn">${ico('print')} Print Term ${t}</button>
      <input type="file" id="impFile" accept=".xlsx,.xls" hidden>
    </div>
    <p class="small muted" style="margin:0 0 12px">Type a grade and press <b>Enter</b> to move down. MAPEH, General Average and Descriptor compute the same way as your Excel file (GA appears once all 8 learning areas are filled).</p>
    <div class="table-wrap"><table id="gTable">
      <thead><tr><th>#</th><th class="sticky-col">Learner</th>${cols.map(k=>`<th class="num" title="${esc(k)}">${M.SHORT[k]}</th>`).join('')}<th class="num">MAPEH</th><th class="num">GA</th><th>Descriptor</th></tr></thead>
      <tbody>${body}</tbody><tfoot id="gFoot">${meanRow()}</tfoot>
    </table></div>
  </div>`;
  $('#termSeg').onclick = e => { const b=e.target.closest('button'); if(!b) return; M.S.ui.gradesTerm=b.dataset.t; M.save(); viewGrades(el); };
  $('#prtBtn').onclick = () => printGradesheet(c, t);
  $('#slipBtn').onclick = () => gradeSlips(c, t);
  $('#expBtn').onclick = () => exportClassXlsx(c);
  $('#impBtn').onclick = () => $('#impFile').click();
  $('#impFile').onchange = e => { const f=e.target.files[0]; if(f) importXlsx(f); e.target.value=''; };
  const tbl = $('#gTable');
  tbl.addEventListener('change', e => {
    const inp = e.target.closest('.grade-in'); if(!inp) return;
    const tr = inp.closest('tr'), lid = tr.dataset.lid, k = inp.dataset.sub;
    const raw = inp.value.trim();
    c.grades[t] = c.grades[t] || {}; const g = c.grades[t][lid] = c.grades[t][lid] || {};
    if(raw===''){ delete g[k]; }
    else { const n = Number(raw); if(!isFinite(n) || n<0 || n>100){ M.toast('Enter a grade from 0 to 100'); inp.value = isNum(g[k])?g[k]:''; return; } g[k] = n; }
    M.save(); if(M.logAct) M.logAct(`Edited grades in the gradesheet · Term ${t}`, 'grades:' + t);
    const r = M.termRow(c, t, lid);
    inp.classList.toggle('low', isNum(g[k]) && g[k] < PASS);
    $('[data-c="MAPEH"]', tr).textContent = M.fg(r.MAPEH);
    $('[data-c="GA"]', tr).innerHTML = `<b class="${isNum(r.GA)&&Math.round(r.GA)<PASS?'low':''}">${fmt(r.GA)}</b>`;
    $('[data-c="desc"]', tr).innerHTML = r.desc?`<span class="desc d-${r.desc}">${r.desc}</span>`:'';
    $('#gFoot').innerHTML = meanRow();
  });
  tbl.addEventListener('keydown', e => {
    if(e.key !== 'Enter') return; const inp = e.target.closest('.grade-in'); if(!inp) return;
    e.preventDefault(); inp.blur();
    const ins = $$(`.grade-in[data-sub="${CSS.escape(inp.dataset.sub)}"]`, tbl); const i = ins.indexOf(inp);
    if(ins[i+1]) { ins[i+1].focus(); ins[i+1].select(); }
  });
};

/* ---------- grade slips: temporary copy of grades for parents (4 per A4) ---------- */
function slipHtml(c, l, term, inc){
  const s = M.S.settings; const D = M.sf9Data(c, l); const tN = +term; const lg = s.logos || {};
  const rowsT = ['1','2','3'].map(t => M.termRow(c, t, l.id));
  const cell = (v, show) => !show ? '' : isNum(v) ? `<span class="${Math.round(v) < PASS ? 'low' : ''}">${Math.round(v*100)/100 === Math.round(v) ? Math.round(v) : fmt(v, 0)}</span>` : '';
  const fin = tN === 3;
  const body = D.subj.map(x => `<tr><td class="l ${x.sub ? 'sub' : ''}">${esc(x.label)}</td>${x.t.map((v, i) => `<td>${cell(v, i < tN)}</td>`).join('')}<td>${fin && isNum(x.fin) ? cell(x.fin, true) : ''}</td><td>${fin && !x.sub ? esc(x.rem || '') : ''}</td></tr>`).join('');
  const gaT = rowsT.map((r, i) => i < tN && isNum(r.GA) ? String(Math.round(r.GA)) : '');
  const gaDesc = isNum(rowsT[tN-1].GA) ? M.descriptor(rowsT[tN-1].GA) : '';
  const name = l.name.replace(/\s*,\s*/, ', ');
  const cm = inc.comment ? ((c.sf9.comments || {})[l.id] || {})[term] : '';
  return `<div class="gslip">
    <div class="gh">${lg.deped ? `<img src="${lg.deped}" alt="">` : '<span style="width:10mm"></span>'}<div class="t"><div class="a">Republic of the Philippines · Department of Education</div><div class="a">${esc(s.regionName || '')} · ${esc(s.division || '')}</div><div class="b">${esc(s.school || '')}</div><div class="c">School ID ${esc(s.schoolId || '')}${s.address ? ' · ' + esc(s.address) : ''}</div></div>${lg.school ? `<img src="${lg.school}" alt="">` : '<span style="width:10mm"></span>'}</div>
    <div class="gt">GRADE SLIP<small>Term ${esc(term)} · School Year ${esc(String(c.sy))}</small></div>
    <div class="gi"><div>Name: <b>${esc(name)}</b></div><div>LRN: <b>${esc(l.lrn || '—')}</b></div><div>Grade &amp; Section: <b>${esc(M.className(c))}</b></div><div>Sex: <b>${l.sex === 'M' ? 'Male' : l.sex === 'F' ? 'Female' : '—'}</b></div></div>
    <table><colgroup><col style="width:37%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:11%"><col style="width:19%"></colgroup><thead><tr><th>Learning Area</th><th>Term 1</th><th>Term 2</th><th>Term 3</th><th>Final</th><th>Remarks</th></tr></thead>
      <tbody>${body}<tr class="ga"><td class="l">General Average</td>${gaT.map(v => `<td>${v}</td>`).join('')}<td>${fin && isNum(D.ga) ? D.ga : ''}</td><td>${fin ? esc(D.gaRem || '') : ''}</td></tr></tbody></table>
    <div class="gx"><span>Term ${esc(term)} average: <b>${gaT[tN-1] || '—'}</b>${gaDesc ? ` · <b>${gaDesc}</b>` : ''}</span>${inc.att && D.totals && D.totals.days ? `<span>Days absent (SY to date): <b>${D.totals.abs}</b> of ${D.totals.days}</span>` : ''}</div>
    ${inc.comment ? `<div class="gc"><b>Adviser's remarks:</b> ${esc(cm || '')}</div>` : ''}
    <div class="gs"><div><div class="nm">${esc(c.adviser || '')}</div>Class Adviser</div><div><div class="nm">&nbsp;</div>Parent / Guardian's Signature</div></div>
    <div class="gn">Temporary copy of grades — the official Report Card (SF9) is issued at the end of the school year. Descriptors: 90–100 Advancing · 80–89 Benchmarking · 75–79 Connecting · 65–74 Developing · below 65 Emerging.</div>
  </div>`;
}
function gradeSlips(c, t0){
  const L = M.sortedLearners(c).filter(M.counted); const ui = gradeSlips.ui = gradeSlips.ui || {term: t0, lid: '', att: true, comment: false};
  if(!L.length) return M.toast('No learners in this class');
  M.modal('Grade slips', `
    <div class="row" style="gap:10px;flex-wrap:wrap">
      <label class="field" style="flex-direction:row;align-items:center;gap:8px">Grades up to<select class="input" id="gsT" style="width:auto">${['1','2','3'].map(x => `<option value="${x}" ${x===ui.term?'selected':''}>Term ${x}</option>`).join('')}</select></label>
      <label class="row small" style="cursor:pointer;gap:6px"><input type="checkbox" id="gsA" ${ui.att?'checked':''}> Days absent</label>
      <label class="row small" style="cursor:pointer;gap:6px"><input type="checkbox" id="gsC" ${ui.comment?'checked':''}> Adviser's remarks (SF9 comments)</label>
    </div>
    <div class="row" style="margin-top:12px;gap:10px;flex-wrap:wrap">
      <select class="input" id="gsL" style="width:auto;max-width:300px">${L.map(l => `<option value="${l.id}" ${l.id===ui.lid?'selected':''}>${esc(l.name)}</option>`).join('')}</select>
      <button class="btn" id="gsOne">${ico('print')} Print this learner's slip</button><span class="spacer"></span>
      <button class="btn primary" id="gsAll">${ico('print')} Print all (${L.length}) · 4 per A4</button></div>
    <div class="slip-prev" id="gsPrev" style="margin-top:14px"></div>
    <p class="tiny muted">A4 portrait, 4 slips per page (cut along the dashed lines). One learner's slip prints at the same quarter-page size. Print at 100% / actual size.</p>`, b => {
    const inc = () => ({att: $('#gsA', b).checked, comment: $('#gsC', b).checked});
    const prev = () => { ui.term = $('#gsT', b).value; ui.lid = $('#gsL', b).value; Object.assign(ui, inc()); const l = L.find(x => x.id === ui.lid) || L[0]; $('#gsPrev', b).innerHTML = slipHtml(c, l, ui.term, inc()); };
    ['#gsT','#gsA','#gsC','#gsL'].forEach(x => $(x, b).onchange = prev); prev();
    const print = (list) => M.doPrint(M.quadPages(list.map(l => slipHtml(c, l, ui.term, inc())), 99, 142.5, 4, 'A4', {measure:true}), M.pageCss('A4'), {noFit:true});
    $('#gsOne', b).onclick = () => print([L.find(x => x.id === $('#gsL', b).value) || L[0]]);
    $('#gsAll', b).onclick = () => print(L);
  }, true);
}

/* =====================================================================
   ANALYSIS
   ===================================================================== */
M.views.analysis = function viewAnalysis(el){
  const c = M.cls(); const avail = M.termsWithData(c);
  let {term, subject, sex} = M.S.ui;
  if(term!=='F' && !avail.includes(term)) term = avail[avail.length-1] || '1';
  const keys = ['GA', ...M.AREAS, 'Music & Arts', 'PE & Health'];
  const data = M.valuesFor(c, term, subject, sex);
  const st = M.stats(data.map(x=>x.v));
  const termLabel = term==='F' ? `Final (average of Terms ${avail.join(', ')})` : `Term ${term}`;
  const subjLabel = subject==='GA' ? 'General Average' : subject;
  const sexLabel = sex==='all' ? 'All learners' : sex==='M' ? 'Boys' : 'Girls';
  const comp = [...M.AREAS,'GA'].map(k => ({k, s: M.stats(M.valuesFor(c, term, k, sex).map(x=>x.v))}));
  const compRows = comp.filter(x=>x.k!=='GA');
  const lowest = compRows.filter(x=>x.s.n).sort((a,b)=>a.s.mean-b.s.mean)[0];
  const bySex = ['M','F'].map(sx => ({sx, s: M.stats(M.valuesFor(c, term, subject, sx).map(x=>x.v))}));
  const ranked = [...data].sort((a,b)=>b.v-a.v);
  const support = ranked.filter(x => Math.round(x.v) < PASS).reverse();

  el.innerHTML = `
  <div class="card">
    <div class="row">
      <div class="seg" id="aTerm">${['1','2','3'].map(x=>`<button data-t="${x}" class="${x===term?'on':''}" ${avail.includes(x)?'':'disabled title="No grades yet"'}>Term ${x}</button>`).join('')}<button data-t="F" class="${term==='F'?'on':''}" ${avail.length?'':'disabled'}>Final</button></div>
      <select class="input" id="aSubj" style="width:auto;min-width:200px">${keys.map(k=>`<option value="${esc(k)}" ${k===subject?'selected':''}>${k==='GA'?'General Average':esc(k)}</option>`).join('')}</select>
      <div class="seg" id="aSex">${[['all','All'],['M','Boys'],['F','Girls']].map(([v,l])=>`<button data-s="${v}" class="${v===sex?'on':''}">${l}</button>`).join('')}</div>
      <span class="spacer"></span>
      <button class="btn sm" id="aExp">${ico('download')} Export</button>
      <button class="btn sm primary" id="aPrt">${ico('print')} Print report</button>
    </div>
  </div>
  ${M.excludedNote(c).replace('class="card status-note"','class="card status-note" style="margin-top:16px"')}
  <div class="small muted" style="margin:16px 4px 10px">${esc(subjLabel)} · ${esc(termLabel)} · ${sexLabel} · ${st.n} learner(s) with grades</div>
  <div class="grid g-4">
    <div class="card stat accent"><div class="label">Mean</div><div class="value">${M.fg(st.mean)}</div><div class="sub">average of all grades</div></div>
    <div class="card stat"><div class="label">Median</div><div class="value">${M.fg(st.median)}</div><div class="sub">middle grade</div></div>
    <div class="card stat"><div class="label">Mode</div><div class="value" style="font-size:${st.modes&&st.modes.length>1?'22px':''}">${M.modeText(st)}</div><div class="sub">${st.n&&st.modes.length?`appears ${st.modeFreq}× (whole numbers)`:'no repeated grade'}</div></div>
    <div class="card stat"><div class="label">Std. deviation</div><div class="value">${fmt(st.sd)}</div><div class="sub">${st.n?(st.sd<4?'grades are close together':st.sd<8?'moderate spread':'widely spread'):''}</div></div>
    <div class="card stat"><div class="label">Highest</div><div class="value">${fmt(st.max)}</div><div class="sub">${ranked[0]?esc(ranked[0].l.name):''}</div></div>
    <div class="card stat"><div class="label">Lowest</div><div class="value">${fmt(st.min)}</div><div class="sub">${ranked.length?esc(ranked[ranked.length-1].l.name):''}</div></div>
    <div class="card stat"><div class="label">Range</div><div class="value">${fmt(st.range)}</div><div class="sub">highest − lowest</div></div>
    <div class="card stat"><div class="label">Passing (≥75)</div><div class="value">${st.n?fmt(st.passRate,1)+'%':'—'}</div><div class="sub">${st.n?`${st.passed} passed · ${st.n-st.passed} below`:''}</div></div>
  </div>
  <div class="grid g-2" style="margin-top:20px">
    <div class="card"><h2>Grade distribution</h2>${st.n?histogram(st.values):'<div class="empty">No grades for this selection.</div>'}<div class="legend"><span><i style="background:#1f6b4a"></i>75 and above</span><span><i style="background:#c27a1a"></i>below 75</span></div></div>
    <div class="card"><h2>Proficiency descriptors</h2>${st.n?descBar(data.map(x=>M.descriptor(x.v))):'<div class="empty">—</div>'}
      <h3 style="margin-top:22px">Boys vs girls · ${esc(subjLabel)}</h3>
      <div class="table-wrap" style="max-height:none"><table><thead><tr><th>Group</th><th class="num">N</th><th class="num">Mean</th><th class="num">Median</th><th class="num">Mode</th><th class="num">Pass %</th></tr></thead>
      <tbody>${bySex.map(({sx,s})=>`<tr><td>${sx==='M'?'Boys':'Girls'}</td><td class="num">${s.n}</td><td class="num">${M.fg(s.mean)}</td><td class="num">${M.fg(s.median)}</td><td class="num">${M.modeText(s)}</td><td class="num">${s.n?fmt(s.passRate,1):'—'}</td></tr>`).join('')}</tbody></table></div>
    </div>
  </div>
  <div class="card" style="margin-top:20px">
    <div class="row"><h2 style="margin:0">Learning area comparison</h2><span class="spacer"></span>${lowest?`<span class="chip gold">Lowest mean: ${esc(lowest.k)} (${M.fg(lowest.s.mean)})</span>`:''}</div>
    <div style="margin:14px 0 18px">${compRows.map(({k,s})=>`<div class="bar-row"><span>${esc(k)}</span><div class="bar-track"><div class="bar-fill ${s.n&&s.mean<PASS?'low':''}" style="width:${s.n?Math.max(2,(s.mean-60)/40*100):0}%"></div></div><b class="num" style="text-align:right">${M.fg(s.mean)}</b></div>`).join('')}
      <div class="tiny muted">Bars start at 60 so differences are easier to see.</div></div>
    <div class="table-wrap" style="max-height:none"><table>
      <thead><tr><th>Learning area</th><th class="num">N</th><th class="num">Mean</th><th class="num">Median</th><th class="num">Mode</th><th class="num">SD</th><th class="num">Lowest</th><th class="num">Highest</th><th class="num">Pass %</th></tr></thead>
      <tbody>${comp.map(({k,s})=>`<tr ${k==='GA'?'style="font-weight:700"':''}><td>${k==='GA'?'General Average':esc(k)}</td><td class="num">${s.n}</td><td class="num">${M.fg(s.mean)}</td><td class="num">${M.fg(s.median)}</td><td class="num">${M.modeText(s)}</td><td class="num">${fmt(s.sd)}</td><td class="num">${fmt(s.min)}</td><td class="num">${fmt(s.max)}</td><td class="num">${s.n?fmt(s.passRate,1):'—'}</td></tr>`).join('')}</tbody>
    </table></div>
  </div>
  <div class="grid g-2" style="margin-top:20px">
    <div class="card"><h2>Ranking · ${esc(subjLabel)}</h2>
      <div class="table-wrap"><table><thead><tr><th class="num">Rank</th><th>Learner</th><th class="num">Grade</th><th>Descriptor</th></tr></thead>
      <tbody>${rankRows(ranked)}</tbody></table></div></div>
    <div class="card"><h2>Needs support (below 75)</h2>
      ${support.length ? `<div class="list">${support.map(x=>`<div class="item"><div class="avatar ${x.l.sex}">${esc(M.initials(x.l.name))}</div><div class="grow"><div class="title">${esc(x.l.name)}</div><div class="tiny muted">${lowAreas(c, term, x.l.id)}</div></div><b class="low">${M.fg(x.v)}</b></div>`).join('')}</div>` : '<div class="empty">No learner is below 75 for this selection. 🎉</div>'}
    </div>
  </div>`;
  $('#aTerm').onclick = e => { const b=e.target.closest('button'); if(!b||b.disabled) return; M.S.ui.term=b.dataset.t; M.save(); viewAnalysis(el); };
  $('#aSex').onclick = e => { const b=e.target.closest('button'); if(!b) return; M.S.ui.sex=b.dataset.s; M.save(); viewAnalysis(el); };
  $('#aSubj').onchange = e => { M.S.ui.subject=e.target.value; M.save(); viewAnalysis(el); };
  $('#aPrt').onclick = () => printAnalysis(c, term, sex);
  $('#aExp').onclick = () => exportAnalysisXlsx(c, term, sex);
};
function rankRows(ranked){
  let rank = 0, prev = null;
  return ranked.map((x,i) => { if(x.v!==prev){ rank=i+1; prev=x.v; } const d=M.descriptor(x.v);
    return `<tr><td class="num muted">${rank}</td><td>${esc(x.l.name)} ${M.statusChip(x.l,1)}</td><td class="num"><b class="${Math.round(x.v)<PASS?'low':''}">${M.fg(x.v)}</b></td><td>${d?`<span class="desc d-${d}">${d}</span>`:''}</td></tr>`; }).join('');
}
function lowAreas(c, term, lid){
  const r = M.rowFor(c, term, lid); const lows = M.AREAS.filter(k => isNum(r[k]) && Math.round(r[k]) < PASS);
  return lows.length ? 'Below 75 in: ' + lows.map(k=>M.SHORT[k]).join(', ') : 'All learning areas 75+';
}

/* =====================================================================
   LEARNERS — roster + credentials checklist monitoring
   ===================================================================== */
M.views.learners = function viewLearners(el){
  const c = M.cls(); const items = M.checkItems(); M.autoChecklist(c);
  const q = (viewLearners.q||'').toLowerCase(), f = M.S.ui.lfilter;
  const dup = {}; c.learners.forEach(l => { if(l.lrn) dup[l.lrn]=(dup[l.lrn]||0)+1; });
  const all = M.sortedLearners(c);
  const totalItems = 3 + items.length;
  const score = (l) => ['1','2','3'].filter(t=>M.termStatus(c,t,l.id)==='done').length + items.filter(it=>(c.checklist[l.id]||{})[it.id]).length;
  const L = all.filter(l => (!q || l.name.toLowerCase().includes(q) || (l.lrn||'').includes(q)) &&
    (f==='all' || (f==='missing' && M.missingFor(c,l.id).length) || (f==='complete' && !M.missingFor(c,l.id).length) || (f==='tagged' && l.status)));
  const gradeCell = (st) => st==='done' ? `<span class="ck on" title="Complete in gradesheet">${ico('check')}</span>` : st==='part' ? `<span class="ck part" title="Some grades missing">½</span>` : `<span class="ck none" title="No grades yet">–</span>`;
  const colDone = (it) => c.learners.filter(l => (c.checklist[l.id]||{})[it.id]).length;
  const termDone = (t) => c.learners.filter(l => M.termStatus(c,t,l.id)==='done').length;
  let body = '', last = null, i = 0;
  L.forEach(l => {
    if(l.sex!==last){ last=l.sex; body += `<tr class="group"><td colspan="2" class="sticky-col">${l.sex==='M'?'Male':l.sex==='F'?'Female':'Sex not set'}</td><td colspan="${totalItems+2}"></td></tr>`; }
    const sc = score(l), cl = c.checklist[l.id]||{};
    body += `<tr data-lid="${l.id}"><td class="muted">${++i}</td>
      <td class="sticky-col"><a href="#" class="lname" data-open="${l.id}"><b>${esc(l.name)}</b></a> ${M.statusChip(l,1)}<div class="tiny muted">LRN: ${l.lrn?esc(l.lrn):'<span class="low">missing</span>'}${dup[l.lrn]>1?' · <span class="low">duplicate</span>':''} · ${l.sf1?`<span style="color:var(--green);font-weight:700" title="Matched on SF1 ${esc(l.sf1.date)}">SF1 ✓</span>`:'<span title="Not yet found on an uploaded SF1">not in SF1</span>'}</div></td>
      ${['1','2','3'].map(t=>`<td class="c">${gradeCell(M.termStatus(c,t,l.id))}</td>`).join('')}
      ${items.map(it=>`<td class="c"><button class="ck btn-ck ${cl[it.id]?'on':'off'}" data-item="${esc(it.id)}" title="${cl[it.id]?'Submitted '+esc(cl[it.id]):'Not yet submitted — tap to mark'}" aria-label="${esc(it.label)} for ${esc(l.name)}">${cl[it.id]?ico('check'):''}</button></td>`).join('')}
      <td><div class="row" style="gap:8px;flex-wrap:nowrap"><div class="bar-track" style="width:70px;height:8px"><div class="bar-fill ${sc<totalItems?'low':''}" style="width:${sc/totalItems*100}%"></div></div><span class="tiny ${sc<totalItems?'':'muted'}">${sc}/${totalItems}</span></div></td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn sm st-btn" data-st="${l.id}">${l.status?M.STATUS[l.status].short:'Active'}</button><button class="icon-btn del-l" data-del="${l.id}" title="Delete ${esc(l.name)} from the roster">${ico('trash','width:16px;height:16px')}</button></div></td></tr>`;
  });
  el.innerHTML = `
  <div class="card" style="padding:16px 18px">
    <div class="row" style="margin-bottom:14px">
      <input class="input" id="lq" placeholder="Search name or LRN…" value="${esc(viewLearners.q||'')}" style="max-width:260px">
      <div class="seg" id="lf">${[['all','All'],['missing','With missing'],['complete','Complete'],['tagged','Tagged status']].map(([v,t])=>`<button data-f="${v}" class="${v===f?'on':''}">${t}</button>`).join('')}</div>
      <span class="spacer"></span>
      <button class="btn sm gold" id="lSf1">${ico('upload')} Upload SF1</button>
      <button class="btn sm" id="lNp">${ico('edit')} Name parts ${M.newTag('name-parts')}</button>
      <button class="btn sm" id="lDup">Duplicates${dupCount(c) ? ` <span class="chip red" style="padding:1px 7px;font-size:11px">${dupCount(c)}</span>` : ''} ${M.newTag('dup-learners')}</button>
      <button class="btn sm gold" id="l137">📨 Request Old 137${(() => { const id = M.checkItemId(/137/); const n = id ? c.learners.filter(l => M.counted(l) && !(c.checklist[l.id] || {})[id]).length : 0; return n ? ` <span class="chip red" style="padding:1px 7px;font-size:11px">${n}</span>` : ''; })()} ${M.newTag('req-137')}</button>
      <button class="btn sm" id="lPrint">${ico('print')} Print checklist</button>
      <button class="btn sm primary" id="addL">${ico('plus')} Add learner</button>
    </div>
    <details class="small muted" style="margin:0 0 10px"><summary>How this works</summary><b>Upload SF1</b> (Excel from LIS) to mark LIS Enrolment automatically and use the SF1 names, LRNs and birthdates. Term columns fill in automatically from the gradesheet. Tap a document box to mark it submitted (tap again to undo). Tap a column title to mark the whole class.</details>
    <div class="table-wrap checklist-wrap"><table class="checklist">
      <thead><tr><th>#</th><th class="sticky-col">Learner</th>${['1','2','3'].map(t=>`<th class="c">T${t}</th>`).join('')}${items.map(it=>`<th class="c sortable" data-all="${esc(it.id)}" title="Mark all learners">${esc(it.short||it.label)}</th>`).join('')}<th>Progress</th><th>Status</th></tr></thead>
      <tbody>${body || `<tr><td colspan="${totalItems+3}"><div class="empty">No learners match.</div></td></tr>`}</tbody>
    </table></div>
  </div>`;
  const qi = $('#lq'); qi.oninput = () => { viewLearners.q = qi.value; const pos = qi.selectionStart; viewLearners(el); const n=$('#lq'); n.focus(); n.setSelectionRange(pos,pos); };
  $('#lf').onclick = e => { const b=e.target.closest('button'); if(!b) return; M.S.ui.lfilter=b.dataset.f; M.save(); viewLearners(el); };
  $('#addL').onclick = () => learnerForm(c, null);
  $('#lPrint').onclick = () => printChecklist(c);
  $('#l137').onclick = () => M.req137(c, () => viewLearners(el));
  $('#lNp').onclick = () => M.nameCheck(c, () => viewLearners(el));
  $('#lDup').onclick = () => dupFinder(c, () => viewLearners(el));
  $('#lSf1').onclick = () => M.pickSF1();
  el.querySelector('table.checklist').addEventListener('click', e => {
    const del = e.target.closest('[data-del]'); if(del){ const l = c.learners.find(x => x.id === del.dataset.del); if(l && confirm(`Delete ${l.name} from the roster?\n\nTheir grades, checklist, comments and reading records in MASTRO are removed too.`)){ M.removeLearners(c, [l.id]); viewLearners(el); M.toast('Learner deleted'); } return; }
    const open = e.target.closest('[data-open]'); if(open){ e.preventDefault(); learnerProfile(c, c.learners.find(l=>l.id===open.dataset.open)); return; }
    const sb = e.target.closest('[data-st]'); if(sb){ M.setStatus(c, c.learners.find(l=>l.id===sb.dataset.st)); return; }
    const b = e.target.closest('.btn-ck');
    if(b){ const lid = b.closest('tr').dataset.lid, id = b.dataset.item; const cl = c.checklist[lid] = c.checklist[lid]||{};
      if(cl[id]) delete cl[id]; else cl[id] = M.today(); M.save(); viewLearners(el); return; }
    const h = e.target.closest('[data-all]');
    if(h){ const it = items.find(x=>x.id===h.dataset.all); const allOn = c.learners.every(l=>(c.checklist[l.id]||{})[it.id]);
      if(!confirm(allOn ? `Clear "${it.label}" for all learners?` : `Mark "${it.label}" as submitted for all learners?`)) return;
      c.learners.forEach(l => { const cl = c.checklist[l.id] = c.checklist[l.id]||{}; if(allOn) delete cl[it.id]; else if(!cl[it.id]) cl[it.id] = M.today(); });
      M.save(); viewLearners(el); }
  });
};
function printChecklist(c){
  const items = M.checkItems(); let i=0, last=null;
  const mark = (v) => v ? '✓' : '';
  const rows = M.sortedLearners(c).map(l => { const cl=c.checklist[l.id]||{}; let pre='';
    if(l.sex!==last){ last=l.sex; pre=`<tr><td colspan="${5+items.length}"><b>${l.sex==='M'?'MALE':'FEMALE'}</b></td></tr>`; }
    return pre+`<tr><td>${++i}</td><td>${esc(l.lrn)}</td><td>${esc(l.name)}</td>${['1','2','3'].map(t=>`<td style="text-align:center">${M.termStatus(c,t,l.id)==='done'?'✓':M.termStatus(c,t,l.id)==='part'?'½':''}</td>`).join('')}${items.map(it=>`<td style="text-align:center">${mark(cl[it.id])}</td>`).join('')}</tr>`; }).join('');
  M.doPrint(M.printHeader('LEARNERS’ CREDENTIALS CHECKLIST') + `<p>Grade &amp; Section: <b>${esc(M.className(c))}</b> &nbsp; School Year: <b>${esc(c.sy)}</b></p>
    <table><thead><tr><th>#</th><th>LRN</th><th>Name</th><th>T1</th><th>T2</th><th>T3</th>${items.map(it=>`<th>${esc(it.label)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>` + M.printSign(c));
}
/* v6.3 Home search: one learner, everything MASTRO knows */
function homeSearch(c){
  const q = $('#hsQ'), sug = $('#hsSug'), out = $('#hsOut'), card = $('#hsCard'), openB = $('#hsOpen'); let hits = [], sel = 0;
  // collapsed to a single button until used; folds back when closed or left empty
  const open = () => { openB.hidden = true; card.hidden = false; card.classList.remove('hs-in'); void card.offsetWidth; card.classList.add('hs-in'); setTimeout(() => q.focus(), 60); };
  const close = () => { q.value = ''; out.innerHTML = ''; sug.hidden = true; M.S.ui.hsLid = null; card.hidden = true; openB.hidden = false; };
  openB.onclick = open; $('#hsClose').onclick = close;
  const show = (l) => { sug.hidden = true; q.value = l.name; out.innerHTML = learnerDossier(c, l); M.S.ui.hsLid = l.id;
    $$('[data-hs]', out).forEach(b => b.onclick = () => { const k = b.dataset.hs; if(k === 'x') close(); else if(k === 'p') learnerProfile(c, l); });
  };
  const find = () => { const v = q.value.trim(); const n = M.normName(v);
    if(!n && !/\d/.test(v)){ sug.hidden = true; return; }
    hits = c.learners.map(l => { const nm = M.normName(l.name), parts = M.normName(l.name.split(',').reverse().join(' '));
      let sc = /\d{3,}/.test(v) && String(l.lrn || '').includes(v.replace(/\D/g, '')) ? 3 : nm.includes(n) || parts.includes(n) ? 2 : 0;
      if(!sc && n.length > 2){ const words = v.toLowerCase().split(/[\s,]+/).filter(Boolean).map(M.normName); if(words.every(w => nm.includes(w))) sc = 1.5; }
      return {l, sc}; }).filter(x => x.sc).sort((a,b) => b.sc - a.sc || a.l.name.localeCompare(b.l.name)).slice(0, 8);
    sel = 0; sug.hidden = !hits.length;
    sug.innerHTML = hits.map((x, i) => `<button class="hs-it ${i===0?'on':''}" data-i="${i}"><b>${esc(x.l.name)}</b> <span class="tiny muted">${esc(x.l.lrn || '')} · ${x.l.sex || ''}</span></button>`).join('');
    $$('.hs-it', sug).forEach(b => b.onmousedown = e => { e.preventDefault(); show(hits[+b.dataset.i].l); });
  };
  q.oninput = () => { if(!q.value.trim()) out.innerHTML = ''; find(); };
  q.onkeydown = e => { if(e.key === 'Escape' && (sug.hidden || !q.value.trim())){ close(); return; }
    if(sug.hidden) return; const its = $$('.hs-it', sug);
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length; its.forEach((b, i) => b.classList.toggle('on', i === sel)); }
    else if(e.key === 'Enter' && hits[sel]){ e.preventDefault(); show(hits[sel].l); } else if(e.key === 'Escape') sug.hidden = true; };
  q.onblur = () => setTimeout(() => { sug.hidden = true; if(!q.value.trim() && !out.innerHTML.trim() && !card.contains(document.activeElement)) close(); }, 180);
  M.S.ui.hsLid = null;
}
function learnerDossier(c, l){
  const terms = ['1','2','3'], rows = terms.map(t => M.termRow(c, t, l.id)), f = M.finalRow(c, l.id);
  const cl = c.checklist[l.id] || {}, st = l.status && M.STATUS[l.status];
  const bd = l.birthday ? new Date(l.birthday) : null; let age = '';
  if(bd && !isNaN(bd)){ const n = new Date(); let y = n.getFullYear() - bd.getFullYear(); if(n < new Date(n.getFullYear(), bd.getMonth(), bd.getDate())) y--; age = y + ' yrs'; }
  const box = (lab, val) => `<div class="hs-kv"><div class="tiny muted">${lab}</div><div><b>${val}</b></div></div>`;
  const gcell = (v, k) => isNum(v) ? `<span class="${Math.round(v) < PASS ? 'low' : ''}">${k === 'GA' ? Math.round(v) : fmt(v, k === 'MAPEH' ? 2 : 0)}</span>` : '<span class="muted">—</span>';
  // attendance / cleaning
  const A = M.attLearnerInfo ? M.attLearnerInfo(c, l.id) : null;
  const attH = !A ? '<div class="small muted">No SeatCheck section linked to this class.</div>' : !A.sid ? '<div class="small muted">Not matched to a learner in the attendance section.</div>' :
    `<div class="hs-grid">${box('Absent', `<span style="color:var(--red)">${A.A + A.E}</span>${A.E ? ` <span class="tiny muted">(${A.E} excused)</span>` : ''}`)}${box('Late', `<span style="color:var(--amber)">${A.L}</span>`)}${box('Seat', A.seat ? '#' + A.seat : '—')}${box('Cleaning task (this week)', esc(A.task || '—'))}${box('Cleaning points', `${A.pts} <span class="tiny muted">· ${A.ptsMonth} this month</span>`)}</div>
    ${A.absDates.length ? `<div class="tiny muted" style="margin-top:6px">Recent absences: ${A.absDates.map(d => M.parse(d).toLocaleDateString(undefined, {month:'short', day:'numeric'})).join(', ')}</div>` : ''}`;
  // ECR subject grades
  const ecr = [];
  (M.S.ecr || []).forEach(E => { let any = null; const tg = {};
    Object.keys(E.terms || {}).sort().forEach(t => { const Ls = E.terms[t].learners || []; let best = null, bs = 0;
      Ls.forEach(x => { const sc = M.normName(x.name) === M.normName(l.name) ? 1 : M.sim(x.name, l.name); if(sc > bs){ bs = sc; best = x; } });
      if(best && bs >= 0.85){ any = best; tg[t] = isNum(best.tg) ? best.tg : best.ig; } });
    if(any) ecr.push({E, tg}); });
  const ecrH = ecr.length ? `<div class="table-wrap" style="max-height:none"><table><thead><tr><th>Class record</th><th>Subject</th>${terms.map(t => `<th class="num">T${t}</th>`).join('')}<th>Last edited</th></tr></thead><tbody>${ecr.map(({E, tg}) => `<tr><td><a href="#classes/${E.id}">${esc(E.title)}</a></td><td>${esc(E.subject || '')}</td>${terms.map(t => `<td class="num">${gcell(tg[t])}</td>`).join('')}<td class="tiny muted">${M.ecrLastEditText ? M.ecrLastEditText(E) : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="small muted">Not found in any uploaded ECR.</div>';
  // SF8
  const s8 = c.sf8 && c.sf8.rows && c.sf8.rows[l.id]; let s8H = '';
  if(s8 && (s8.w || s8.h)){ const w = parseFloat(s8.w), h0 = parseFloat(s8.h), h = h0 > 3 ? h0 / 100 : h0; const bmi = w && h ? w / (h * h) : null;
    s8H = `<div class="hs-grid">${box('Weight', s8.w ? esc(s8.w) + ' kg' : '—')}${box('Height', s8.h ? esc(s8.h) + (h0 > 3 ? ' cm' : ' m') : '—')}${box('BMI', bmi ? bmi.toFixed(1) : '—')}${s8.rem ? box('SF8 remarks', esc(s8.rem)) : ''}</div>`; }
  // SF9 comments
  const cm = ((c.sf9 && c.sf9.comments) || {})[l.id] || {};
  const cmH = terms.filter(t => cm[t]).map(t => `<p class="small" style="margin:4px 0"><b>T${t}:</b> ${esc(cm[t])}</p>`).join('');
  return `<div class="hs-out">
    <div class="row" style="margin-top:16px;align-items:flex-start"><div class="avatar ${l.sex}">${esc(M.initials(l.name))}</div><div class="grow"><h2 style="margin:0">${esc(l.name)}</h2>
      <div class="chips" style="margin-top:6px">${st ? `<span class="chip ${st.cls}">${esc(st.label)}${l.statusDate ? ' · ' + esc(l.statusDate) : ''}</span>` : '<span class="chip green">Active</span>'}<span class="chip">LRN ${esc(l.lrn || '—')}</span><span class="chip">${l.sex === 'M' ? 'Male' : l.sex === 'F' ? 'Female' : 'Sex not set'}</span><span class="chip">${l.birthday ? 'Born ' + esc(l.birthday) + (age ? ' · ' + age : '') : 'No birthdate'}</span>${A && A.sid ? '' : ''}</div></div>
      <button class="btn sm" data-hs="p">Edit / full profile</button><a class="btn sm" href="#forms/SF9/${l.id}">${ico('forms')} SF9</a><button class="icon-btn" data-hs="x" title="Clear">✕</button></div>
    <div class="grid g-2" style="margin-top:14px;gap:16px">
      <div><h3>Grades</h3><div class="table-wrap" style="max-height:none"><table><thead><tr><th>Learning area</th>${terms.map(t => `<th class="num">T${t}</th>`).join('')}<th class="num">Final</th></tr></thead>
        <tbody>${[...M.AREAS, 'GA'].map(k => `<tr ${k === 'GA' ? 'style="font-weight:700"' : ''}><td>${k === 'GA' ? 'General Average' : esc(k)}</td>${rows.map(r => `<td class="num">${gcell(r[k], k)}</td>`).join('')}<td class="num">${gcell(f[k], k)}</td></tr>`).join('')}</tbody></table></div>
        ${rows.some(r => r.desc) ? `<div class="tiny muted" style="margin-top:4px">Descriptor: ${rows.map((r, i) => r.desc ? `T${i+1} ${r.desc}` : '').filter(Boolean).join(' · ')}</div>` : ''}</div>
      <div><h3>Attendance & cleaning</h3>${attH}
        <h3 style="margin-top:14px">Credentials</h3><div class="chips">${M.checkItems().map(it => `<span class="chip ${cl[it.id] ? 'green' : 'red'}">${cl[it.id] ? '✓' : '✕'} ${esc(it.label)}</span>`).join('')}</div>
        ${(() => { const R = M.buligLevel ? M.buligLevel(c, l.id) : []; return R.length ? `<h3 style="margin-top:14px">Reading (BULIG)</h3>${R.map(x => `<div class="hs-grid" style="margin-bottom:6px">${box(x.lang + ' · current level', `<span class="lvchip lv-${x.level.k}">${x.level.t}</span>`)}${box('Pre-test', x.pre ? x.pre.t : '—')}${box('Profile', esc(x.profile || '—'))}</div>`).join('')}<div class="tiny muted"><a href="#reading">Open Reading</a></div>` : ''; })()}
        ${s8H ? `<h3 style="margin-top:14px">Health (SF8)</h3>${s8H}` : ''}
        ${cmH ? `<h3 style="margin-top:14px">Report card comments</h3>${cmH}` : ''}
        ${l.remarks ? `<p class="small" style="margin-top:10px"><b>Remarks:</b> ${esc(l.remarks)}</p>` : ''}</div>
    </div>
    <h3 style="margin-top:14px">Subject class records (ECR)</h3>${ecrH}
  </div>`;
}
/* v6.9: an edited name / sex is carried into every record that keeps its own copy (attendance, ECR rosters) */
M.propagateLearner = function(c, l, before){ const changed = []; const same = (a, b) => M.normName(a) === M.normName(b) || M.sim(a, b) >= 0.93;
  if(before.name !== l.name){ delete l.np;
    ((M.S.att && M.S.att.sections) || []).forEach(sec => Object.values(sec.students || {}).forEach(st => { if(st.lid === l.id || (!st.lid && same(st.name, before.name))){ if(!st.lid) st.name = l.name; if(before.sex !== l.sex) st.sex = l.sex; changed.push('attendance'); } }));
    (M.S.ecr || []).forEach(E => { let hit = false;
      Object.values(E.terms || {}).forEach(T => (T.learners || []).forEach(x => { if(same(x.name, before.name)){ x.name = l.name; hit = true; } }));
      if(E.model && E.model.roster) ['M','F'].forEach(sx => E.model.roster[sx].forEach((n, i) => { if(n && same(n, before.name)){ E.model.roster[sx][i] = l.name; hit = true; } }));
      if(hit){ if(E.model){ E.model.dirty = true; E.model.edited = new Date().toISOString(); } changed.push(E.title + ' ECR'); } });
  } else if(before.sex !== l.sex){ ((M.S.att && M.S.att.sections) || []).forEach(sec => Object.values(sec.students || {}).forEach(st => { if(st.lid === l.id){ st.sex = l.sex; changed.push('attendance'); } })); }
  if(changed.length){ M.save(); if(M.logAct) M.logAct(`Updated ${l.name} everywhere (${[...new Set(changed)].join(', ')})`); }
  return [...new Set(changed)]; };
/* v6.6: remove learners everywhere MASTRO keeps per-learner data */
M.removeLearners = function(c, ids){ const set = new Set(ids);
  c.learners = c.learners.filter(x => !set.has(x.id));
  Object.values(c.grades || {}).forEach(g => ids.forEach(id => delete g[id]));
  ids.forEach(id => { if(c.checklist) delete c.checklist[id]; if(c.sf9 && c.sf9.comments) delete c.sf9.comments[id]; if(c.sf8 && c.sf8.rows) delete c.sf8.rows[id];
    if(c.bulig && c.bulig.langs) Object.values(c.bulig.langs).forEach(d => { if(d.L) delete d.L[id]; (d.aps || []).forEach(a => a.marks && delete a.marks[id]); }); });
  ((M.S.att && M.S.att.sections) || []).forEach(sec => Object.values(sec.students || {}).forEach(st => { if(set.has(st.lid)) delete st.lid; }));
  M.save(); };
const dupKey = (l) => M.normName(l.name);
const dupGroups = (c) => { const by = {}; c.learners.forEach(l => { const k1 = 'n:' + dupKey(l); (by[k1] = by[k1] || []).push(l); if(l.lrn){ const k2 = 'l:' + String(l.lrn).trim(); (by[k2] = by[k2] || []).push(l); } });
  const seen = new Set(); return Object.values(by).filter(g => g.length > 1).filter(g => { const k = g.map(l => l.id).sort().join(); if(seen.has(k)) return false; seen.add(k); return true; }); };
const dupCount = (c) => dupGroups(c).reduce((a, g) => a + g.length - 1, 0);
const dataScore = (c, l) => ['1','2','3'].reduce((a, t) => a + Object.values((c.grades[t] || {})[l.id] || {}).filter(v => v !== '' && v != null).length, 0) + Object.keys((c.checklist || {})[l.id] || {}).length + (l.sf1 ? 5 : 0) + (l.lrn ? 2 : 0) + (l.birthday ? 1 : 0);
function dupFinder(c, done){
  const G = dupGroups(c);
  const info = (l) => { const g = ['1','2','3'].map(t => M.termStatus(c, t, l.id) === 'done' ? 'T' + t : M.termStatus(c, t, l.id) === 'part' ? 'T' + t + '½' : '').filter(Boolean).join(' ');
    return `LRN ${esc(l.lrn || '—')} · ${l.sex || '?'} · ${esc(l.birthday || 'no birthdate')}${l.sf1 ? ' · from SF1' : ''}${g ? ' · grades ' + g : ' · no grades'}${l.status ? ' · ' + esc(M.STATUS[l.status].short) : ''}`; };
  M.modal('Duplicate learners', G.length ? `<p class="small muted" style="margin-top:0">Same name or same LRN appears more than once. MASTRO ticked the copy with <b>less data</b> in each group — check, then delete.</p>
    <div class="list" style="max-height:52vh;overflow:auto;padding:4px">${G.map((g, gi) => { const keep = [...g].sort((a, b) => dataScore(c, b) - dataScore(c, a))[0];
      const same = g.every(l => dupKey(l) === dupKey(g[0]));
      return `<div class="card" style="padding:10px 12px;margin-bottom:10px"><div class="tiny muted" style="margin-bottom:6px">Group ${gi + 1} · ${same ? 'same name' : '<b class="low">same LRN but different names — probably a wrong LRN, not a duplicate; nothing ticked</b>'}</div>${g.map(l => `<label class="item" style="padding:8px 10px;cursor:pointer;gap:10px"><input type="checkbox" data-d="${l.id}" ${same && l !== keep ? 'checked' : ''}><div class="grow"><div class="title small">${esc(l.name)} ${same && l === keep ? '<span class="chip green" style="font-size:10px;padding:1px 7px">keep</span>' : ''}</div><div class="tiny muted">${info(l)}</div></div></label>`).join('')}</div>`; }).join('')}</div>
    <div class="row" style="margin-top:12px"><span class="small muted" id="dN"></span><span class="spacer"></span><button class="btn" id="dX">Cancel</button><button class="btn danger" id="dGo">Delete ticked</button></div>`
    : `<div class="empty">No duplicate names or LRNs in ${esc(M.className(c))}. 🎉</div><div class="row"><span class="spacer"></span><button class="btn" id="dX">Close</button></div>`, b => {
    $('#dX', b).onclick = M.closeModal; if(!G.length) return;
    const upd = () => $('#dN', b).textContent = `${$$('[data-d]:checked', b).length} ticked`; $$('[data-d]', b).forEach(x => x.onchange = upd); upd();
    $('#dGo', b).onclick = () => { const ids = $$('[data-d]:checked', b).map(x => x.dataset.d); if(!ids.length) return M.toast('Nothing ticked');
      const left = new Set(c.learners.map(l => l.id)); ids.forEach(i => left.delete(i));
      if(G.some(g => g.every(l => !left.has(l.id))) && !confirm('Every copy in at least one group is ticked — that learner will be gone completely. Continue?')) return;
      if(!confirm(`Delete ${ids.length} learner(s) from the roster? Their grades, checklist and comments in MASTRO go with them.`)) return;
      M.removeLearners(c, ids); M.closeModal(); done && done(); M.toast(`${ids.length} learner(s) deleted`); };
  }, true);
}
function learnerProfile(c, l){
  const terms = ['1','2','3'];
  const rows = terms.map(t => M.termRow(c, t, l.id));
  const f = M.finalRow(c, l.id);
  const cl = c.checklist[l.id]||{};
  M.modal(l.name, `
    <div class="row" style="margin-bottom:14px">${l.status?`<span class="chip ${M.STATUS[l.status].cls}">${esc(M.STATUS[l.status].label)}${l.statusDate?' · '+esc(l.statusDate):''}${l.statusNote?' · '+esc(l.statusNote):''}</span>`:'<span class="chip green">Active</span>'}<span class="chip">${l.sex==='M'?'Male':l.sex==='F'?'Female':'Sex not set'}</span><span class="chip">LRN ${esc(l.lrn||'—')}</span>${l.birthday?`<span class="chip">Born ${esc(l.birthday)} · age ${M.ageOn(l.birthday)}</span>`:''}</div>
    <div class="table-wrap" style="max-height:none"><table><thead><tr><th>Learning area</th>${terms.map(t=>`<th class="num">T${t}</th>`).join('')}<th class="num">Final</th></tr></thead>
    <tbody>${[...M.AREAS,'GA'].map(k=>`<tr ${k==='GA'?'style="font-weight:700"':''}><td>${k==='GA'?'General Average':esc(k)}</td>${rows.map(r=>`<td class="num ${isNum(r[k])&&Math.round(r[k])<PASS?'low':''}">${M.fg(r[k])}</td>`).join('')}<td class="num">${M.fg(f[k])}</td></tr>`).join('')}</tbody></table></div>
    <h3 style="margin-top:16px">Credentials</h3>
    <div class="chips">${M.checkItems().map(it=>`<span class="chip ${cl[it.id]?'green':'red'}">${cl[it.id]?'✓':'✕'} ${esc(it.label)}${cl[it.id]?' · '+esc(cl[it.id]):''}</span>`).join('')}</div>
    ${l.remarks?`<p class="small"><b>Remarks:</b> ${esc(l.remarks)}</p>`:''}
    <div class="row" style="margin-top:16px"><button class="btn sm" id="pEdit">Edit details</button><button class="btn sm" id="pStat">Set status</button><a class="btn sm" href="#forms/SF9/${l.id}">${ico('forms')} SF9</a><span class="spacer"></span><button class="btn sm danger" id="pDel">Remove learner</button></div>`,
  b => {
    $('#pEdit', b).onclick = () => learnerForm(c, l);
    $('#pStat', b).onclick = () => M.setStatus(c, l);
    $('a[href^="#forms"]', b).onclick = () => M.closeModal();
    $('#pDel', b).onclick = () => { if(!confirm(`Remove ${l.name} and all their grades?`)) return;
      M.removeLearners(c, [l.id]); M.closeModal(); M.route(); M.toast('Learner removed'); };
  });
}
M.learnerProfile = learnerProfile;
function learnerForm(c, l){
  const x = l || {name:'', lrn:'', sex:'M', birthday:'', remarks:''};
  M.modal(l?'Edit learner':'Add learner', `
    <div class="grid g-2">
      <label class="field" style="grid-column:1/-1">Name (Family Name, First Name Middle Name)<input class="input" id="fN" value="${esc(x.name)}"></label>
      <label class="field">LRN<input class="input" id="fL" inputmode="numeric" maxlength="12" value="${esc(x.lrn)}"></label>
      <label class="field">Sex<select class="input" id="fS"><option value="M" ${x.sex==='M'?'selected':''}>Male</option><option value="F" ${x.sex==='F'?'selected':''}>Female</option></select></label>
      <label class="field">Birthday <span class="muted">(age on SF9 is computed from this)</span><input class="input" id="fB" type="date" value="${esc(x.birthday)}"></label>
      <label class="field">Age override <span class="muted">(only if no birthday)</span><input class="input" id="fA" inputmode="numeric" value="${esc(x.age||'')}"></label>
      <label class="field">Status<select class="input" id="fSt"><option value="">Active</option>${Object.entries(M.STATUS).map(([k,v])=>`<option value="${k}" ${x.status===k?'selected':''}>${esc(v.label)}</option>`).join('')}</select></label>
      <label class="field">Status date<input class="input" id="fSD" type="date" value="${esc(x.statusDate||'')}"></label>
      <label class="field" style="grid-column:1/-1">Status note <span class="muted">(e.g. school transferred to, reason)</span><input class="input" id="fSN" value="${esc(x.statusNote||'')}"></label>
      <label class="field" style="grid-column:1/-1">Remarks<textarea class="input" id="fR" rows="2">${esc(x.remarks)}</textarea></label>
    </div>
    <div class="row" style="margin-top:16px"><span class="spacer"></span><button class="btn" id="fC">Cancel</button><button class="btn primary" id="fSave">Save</button></div>`,
  b => {
    $('#fC', b).onclick = M.closeModal;
    $('#fSave', b).onclick = () => {
      const name = $('#fN',b).value.trim(); if(!name) return M.toast('Name is required');
      const lrn = $('#fL',b).value.replace(/\D/g,'');
      if(lrn && lrn.length!==12) M.toast('Note: LRN is usually 12 digits');
      const data = {name, lrn, sex:$('#fS',b).value, birthday:$('#fB',b).value, age:$('#fA',b).value.replace(/\D/g,''), remarks:$('#fR',b).value.trim(),
        status:$('#fSt',b).value, statusDate:$('#fSt',b).value ? ($('#fSD',b).value || M.today()) : '', statusNote:$('#fSN',b).value.trim()};
      const before = l ? {name: l.name, sex: l.sex, lrn: l.lrn} : null;
      let target = l; if(l) Object.assign(l, data); else { target = Object.assign({id:M.uid('L')}, data); c.learners.push(target); }
      if(before) M.propagateLearner(c, target, before);
      M.syncStatus(c, target);
      M.save(); M.closeModal(); M.route(); M.toast('Saved');
    };
  });
}
M.learnerForm = learnerForm;
// keep Attendance (SF2/SF4) in step with the learner's status
/* ---------- name parts: last / first / middle / extension, confirmed once and used on SF10 and other forms ---------- */
M.nameCheck = function(c, done){
  const L = M.sortedLearners(c); const only = {v: true};
  const rowHtml = (l) => { const p = M.nameParts(l); return `<tr data-lid="${l.id}" class="${p.sure?'':'np-unsure'}"><td class="sticky-col small">${esc(l.name)}<div class="tiny ${p.sure?'muted':'low'}">${p.src==='SF1'?'from SF1':p.sure?'confirmed':'please check'}</div></td>
    <td><input class="input np" data-f="last" value="${esc(p.last)}"></td><td><input class="input np" data-f="first" value="${esc(p.first)}"></td><td><input class="input np" data-f="middle" value="${esc(p.middle)}"></td><td><input class="input np" data-f="ext" value="${esc(p.ext)}" style="width:58px"></td>
    <td><button class="btn sm np-swap" title="Move the last word of the first name into the middle name, or back">⇄</button></td></tr>`; };
  M.modal('Name parts (SF10, forms)', `
    <p class="small muted" style="margin-top:0">Filipino names can have two first names (<i>Angel Rose</i>) or a first name + middle name (<i>Angel Bautista</i>). Check each learner once — MASTRO then uses these parts on SF10 and other forms. Names imported from an LIS SF1 that lists LAST, FIRST, MIDDLE separately are already confirmed. Use <b>⇄</b> to move a word between First and Middle.</p>
    <label class="row small" style="cursor:pointer;gap:6px;margin-bottom:8px"><input type="checkbox" id="npOnly" checked> Show only names that need checking (${L.filter(l => !M.nameParts(l).sure).length})</label>
    <div class="table-wrap" style="max-height:52vh"><table class="np-t"><thead><tr><th class="sticky-col">Name in MASTRO</th><th>Last name</th><th>First name</th><th>Middle name</th><th>Ext.</th><th></th></tr></thead><tbody id="npBody"></tbody></table></div>
    <div class="row" style="margin-top:14px"><span class="spacer"></span><button class="btn" id="npX">Cancel</button><button class="btn primary" id="npOk">Confirm shown names</button></div>`, b => {
    const draw = () => { $('#npBody', b).innerHTML = L.filter(l => !only.v || !M.nameParts(l).sure).map(rowHtml).join('') || '<tr><td colspan="6"><div class="empty">All names are confirmed. Untick the box to review them.</div></td></tr>';
      $$('.np-swap', b).forEach(btn => btn.onclick = () => { const tr = btn.closest('tr'); const F = $('[data-f=first]', tr), Mi = $('[data-f=middle]', tr);
        if(Mi.value.trim()){ F.value = (F.value.trim() + ' ' + Mi.value.trim()).trim(); Mi.value = ''; } else { const w = F.value.trim().split(/\s+/); if(w.length > 1){ Mi.value = w.pop(); F.value = w.join(' '); } } }); };
    draw();
    $('#npOnly', b).onchange = e => { only.v = e.target.checked; draw(); };
    $('#npX', b).onclick = M.closeModal;
    $('#npOk', b).onclick = () => { let n = 0; $$('#npBody tr[data-lid]', b).forEach(tr => { const l = c.learners.find(x => x.id === tr.dataset.lid); if(!l) return; const g = (f) => $(`[data-f=${f}]`, tr).value.trim();
        l.np = {last: g('last'), first: g('first'), middle: g('middle'), ext: g('ext').toUpperCase(), verified: true, src: (l.np && l.np.src === 'SF1') ? 'SF1' : 'you'}; n++; });
      M.save(); M.closeModal(); M.toast(`${n} name(s) confirmed`); if(done) done(); };
  }, true);
};
M.syncStatus = (c, l) => {
  const sec = M.sectionFor(c); const sid = M.sidFor(sec, l.id); if(!sid) return;
  const st = sec.students[sid];
  if(l.status==='TO' || l.status==='DO'){ st.outType = l.status==='TO' ? 'transferred' : 'dropped'; st.outDate = l.statusDate || M.today(); st.outNote = l.statusNote || st.outNote || ''; st.fromStatus = true; }
  else if(st.fromStatus){ delete st.outType; delete st.outDate; delete st.fromStatus; }
  // Transferred In → SF2 / SF4 "transferred in" counts
  if(l.status==='TI'){ st.inType = 'transferred'; st.inDate = l.statusDate || M.today(); st.inNote = l.statusNote || ''; st.inFromStatus = true; }
  else if(st.inFromStatus){ delete st.inType; delete st.inDate; delete st.inNote; delete st.inFromStatus; }
};
M.setStatus = (c, l) => M.modal(`Status · ${l.name}`, `
  <div class="list">${[['', 'Active', 'Counted in all statistics'], ...Object.entries(M.STATUS).map(([k,v]) => [k, v.label + (k==='TI' ? ' ' + M.newTag('st-ti') : ''), k==='SARDO'?'Still counted; flagged for monitoring':k==='TI'?'Transferee — counted in all statistics; shown in SF2/SF4 as transferred in; terms before the transfer are not marked missing':'Left out of class statistics; shown as a reminder'])].map(([k,t,d]) => `<label class="item" style="cursor:pointer"><input type="radio" name="stR" value="${k}" ${(l.status||'')===k?'checked':''}><div class="grow"><div class="title">${t}</div><div class="tiny muted">${d}</div></div></label>`).join('')}</div>
  <div class="grid g-2" style="margin-top:12px"><label class="field">Date<input type="date" class="input" id="stD" value="${M.esc(l.statusDate||M.today())}"></label><label class="field">Note<input class="input" id="stN" value="${M.esc(l.statusNote||'')}" placeholder="School transferred to / from, or reason"></label></div>
  <div class="row" style="margin-top:14px"><span class="spacer"></span><button class="btn" id="stX">Cancel</button><button class="btn primary" id="stOk">Save</button></div>`,
  b => { $('#stX',b).onclick = M.closeModal; $('#stOk',b).onclick = () => { const v = (b.querySelector('[name=stR]:checked')||{}).value||'';
    l.status = v; l.statusDate = v ? ($('#stD',b).value || M.today()) : ''; l.statusNote = v ? $('#stN',b).value.trim() : ''; M.syncStatus(c, l); M.save(); M.closeModal(); M.route(); M.toast(v ? `Tagged ${M.STATUS[v].short}` : 'Marked active'); }; });

/* =====================================================================
   REPOSITORY (offline document storage)
   ===================================================================== */
function fileKind(d){
  if(d.url && !d.blob) return ['link','LINK'];
  const n = (d.name||'').toLowerCase(), m = d.mime||'';
  if(m.includes('pdf')||n.endsWith('.pdf')) return ['pdf','PDF'];
  if(/\.(xlsx?|csv)$/.test(n)||m.includes('sheet')||m.includes('excel')) return ['xls','XLS'];
  if(/\.(docx?|rtf)$/.test(n)||m.includes('word')) return ['doc','DOC'];
  if(m.startsWith('image/')) return ['img','IMG'];
  return ['', (n.split('.').pop()||'FILE').slice(0,4).toUpperCase()];
}
M.docItem = function(d){
  const [k,lbl] = fileKind(d);
  const c = M.S.classes.find(x=>x.id===d.classId);
  return `<div class="item" data-doc="${d.id}"><div class="file-ico ${k}">${k==='link'?ico('link'):lbl}</div>
    <div class="grow"><div class="title">${esc(d.name)}</div><div class="tiny muted">${d.formCode?esc(d.formCode)+' · ':''}${esc(d.category)}${c?' · '+esc(M.className(c)):''} · ${d.blob?M.fmtBytes(d.size):'link'} · ${new Date(d.added).toLocaleDateString()}${d.tags?' · '+esc(d.tags):''}</div></div>
    <button class="btn sm" data-act="open">Open</button>${d.blob?`<button class="icon-btn" data-act="dl" title="Download">⤓</button>`:''}<button class="icon-btn" data-act="edit" title="Edit">✎</button></div>`;
};
M.bindDocActions = function(root){
  root.onclick = async e => {
    const b = e.target.closest('[data-act]'); if(!b) return;
    const id = b.closest('[data-doc]').dataset.doc; const d = await M.docGet(id); if(!d) return;
    if(b.dataset.act==='open'){
      if(!d.blob){ window.open(d.url, '_blank', 'noopener'); return; }
      const u = URL.createObjectURL(d.blob); const w = window.open(u, '_blank');
      if(!w) M.downloadBlob(d.blob, d.name); setTimeout(()=>URL.revokeObjectURL(u), 60000);
    }
    if(b.dataset.act==='dl') M.downloadBlob(d.blob, d.name);
    if(b.dataset.act==='edit') docForm(d);
  };
};
const catOptions = (sel) => M.CATS.map(x=>`<option ${x===sel?'selected':''}>${x}</option>`).join('');
const classOptions = (sel) => `<option value="">All classes / general</option>` + M.S.classes.map(c=>`<option value="${c.id}" ${c.id===sel?'selected':''}>${esc(M.className(c))}</option>`).join('');
function docForm(d){
  M.modal('Document details', `
    <div class="grid g-2">
      <label class="field" style="grid-column:1/-1">Name<input class="input" id="dN" value="${esc(d.name)}"></label>
      <label class="field">Category<select class="input" id="dC">${catOptions(d.category)}</select></label>
      <label class="field">Class<select class="input" id="dK">${classOptions(d.classId)}</select></label>
      <label class="field" style="grid-column:1/-1">Tags (comma-separated)<input class="input" id="dT" value="${esc(d.tags||'')}" placeholder="SF2, Term 1, signed"></label>
      ${d.blob?'':`<label class="field" style="grid-column:1/-1">Link URL<input class="input" id="dU" value="${esc(d.url||'')}"></label>`}
      <label class="field" style="grid-column:1/-1">Notes<textarea class="input" id="dX" rows="2">${esc(d.notes||'')}</textarea></label>
    </div>
    <div class="row" style="margin-top:16px"><button class="btn danger sm" id="dDel">Delete</button><span class="spacer"></span><button class="btn" id="dCancel">Cancel</button><button class="btn primary" id="dSave">Save</button></div>`,
  b => {
    $('#dCancel',b).onclick = M.closeModal;
    $('#dDel',b).onclick = async () => { if(!confirm('Delete this document from MASTRO?')) return; await M.docDel(d.id); M.closeModal(); M.route(); M.toast('Deleted'); };
    $('#dSave',b).onclick = async () => {
      Object.assign(d, {name:$('#dN',b).value.trim()||d.name, category:$('#dC',b).value, classId:$('#dK',b).value, tags:$('#dT',b).value.trim(), notes:$('#dX',b).value.trim()});
      if($('#dU',b)) d.url = $('#dU',b).value.trim();
      await M.docPut(d); M.closeModal(); M.route(); M.toast('Saved');
    };
  });
}
M.docForm = docForm;
M.addFiles = async function(files, category, extra){
  if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{});
  let n = 0;
  for(const f of files){
    await M.docPut(Object.assign({id:M.uid('d'), name:f.name, category, classId:M.S.activeClassId, tags:'', notes:'', mime:f.type, size:f.size, added:new Date().toISOString(), blob:f}, extra||{}));
    n++;
  }
  M.toast(`${n} file(s) saved to MASTRO`); M.route();
};
M.dropZone = function(drop, input, onFiles){
  drop.onclick = () => input.click();
  input.onchange = () => { if(input.files.length) onFiles([...input.files]); input.value=''; };
  ['dragenter','dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => { if(e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]); });
};
M.views.repo = async function viewRepo(el){
  const st = viewRepo.st || (viewRepo.st = {cat:'All', q:'', scope:'all'});
  el.innerHTML = `
  <div class="grid g-hero">
    <div class="card">
      <div class="drop" id="drop">${ico('upload','width:34px;height:34px;color:var(--green)')}
        <div><b>Drop files here or tap to upload</b></div><div class="small muted">PDF, Word, Excel, images — stored on this device, works offline</div></div>
      <input type="file" id="upFile" multiple hidden>
      <div class="row" style="margin-top:14px"><label class="field" style="flex-direction:row;align-items:center;gap:10px">Save to<select class="input" id="upCat" style="width:auto">${catOptions(st.upCat||'School Forms')}</select></label><span class="spacer"></span><button class="btn sm" id="addLink">${ico('link')} Add link</button></div>
    </div>
    <div class="card"><h2>Google Drive repository</h2><p class="small muted" style="margin-top:0">Your online copy lives in Drive. Open it to upload originals or pull files down, then add them here for offline use.</p>
      <a class="btn gold" href="${esc(M.S.settings.driveUrl)}" target="_blank" rel="noopener">${ico('drive')} Open Drive folder</a>
      <div class="tiny muted" style="margin-top:12px" id="storeInfo"></div></div>
  </div>
  <div class="card" style="margin-top:20px">
    <div class="row" style="margin-bottom:14px">
      <div class="seg" id="catSeg">${['All',...M.CATS].map(x=>`<button data-c="${x}" class="${x===st.cat?'on':''}">${x}</button>`).join('')}</div>
      <span class="spacer"></span>
      <select class="input" id="scope" style="width:auto"><option value="all" ${st.scope==='all'?'selected':''}>All classes</option><option value="cls" ${st.scope==='cls'?'selected':''}>This class only</option></select>
      <input class="input" id="dq" placeholder="Search documents…" value="${esc(st.q)}" style="max-width:240px">
    </div>
    <div class="list" id="docList"><div class="empty">Loading…</div></div>
  </div>`;
  M.dropZone($('#drop'), $('#upFile'), files => M.addFiles(files, $('#upCat').value));
  $('#upCat').onchange = e => st.upCat = e.target.value;
  $('#addLink').onclick = () => docForm({id:M.uid('d'), name:'New link', category:$('#upCat').value, classId:M.S.activeClassId, url:'https://', added:new Date().toISOString(), blob:null});
  $('#catSeg').onclick = e => { const b=e.target.closest('button'); if(!b) return; st.cat=b.dataset.c; viewRepo(el); };
  $('#scope').onchange = e => { st.scope=e.target.value; viewRepo(el); };
  const dq = $('#dq'); dq.oninput = () => { st.q = dq.value; renderList(); };
  let all = [];
  try { all = await M.docsAll(); } catch(e) { $('#docList').innerHTML = '<div class="empty">This browser blocked offline storage (private mode?).</div>'; return; }
  function renderList(){
    const q = st.q.toLowerCase();
    const list = all.filter(d => (st.cat==='All'||d.category===st.cat) && (st.scope==='all'||!d.classId||d.classId===M.S.activeClassId) &&
      (!q || (d.name+' '+(d.tags||'')+' '+(d.notes||'')+' '+(d.formCode||'')).toLowerCase().includes(q))).sort((a,b)=>b.added.localeCompare(a.added));
    $('#docList').innerHTML = list.length ? list.map(M.docItem).join('') : '<div class="empty">No documents here yet.</div>';
  }
  renderList(); M.bindDocActions($('#docList'));
  if(navigator.storage && navigator.storage.estimate){ const e = await navigator.storage.estimate(); const si=$('#storeInfo'); if(si) si.textContent = `${all.length} item(s) · using ${M.fmtBytes(e.usage)} of ~${M.fmtBytes(e.quota)} available on this device`; }
};

/* =====================================================================
   SETTINGS
   ===================================================================== */
M.views.settings = function(el){
  const s = M.S.settings, c = M.cls();
  const f = (k, label, extra='') => `<label class="field">${label}<input class="input" data-s="${k}" value="${esc(s[k]||'')}" ${extra}></label>`;
  el.innerHTML = `
  <div class="grid g-2">
    <div class="card"><h2>School & signatories</h2>
      <div class="stack" style="gap:12px">
        <div class="grid g-2" style="gap:12px">${f('school','School')}${f('schoolId','School ID')}</div>
        ${f('address','Address')}
        ${f('region','Region / Division line (printed reports)')}
        <div class="grid g-2" style="gap:12px">${f('head','School Principal')}${f('headTitle','Title')}</div>
        ${f('driveUrl','Google Drive folder')}
        <label class="field">Appearance<select class="input" data-s="theme">${M.THEMES.map(([k, t]) => `<option value="${k}" ${s.theme===k?'selected':''}>${t}</option>`).join('')}</select></label>
        <label class="small" style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" data-sb="xmas" ${s.xmas!==false?'checked':''}> 🎄 Christmas look on the tab I'm using ${M.newTag('xmas')}</label>
        <label class="small" style="display:flex;gap:8px;align-items:center;margin-top:4px"><input type="checkbox" data-sb="fridayReminder" ${s.fridayReminder!==false?'checked':''}> 🗓️ Remind me to back up every Friday at 3:00 PM ${M.newTag('friday-backup')}</label>
      </div>
      <h2 style="margin-top:22px">Printout logos</h2>
      <p class="small muted" style="margin-top:0">Shown on the SF9, SF2/SF4 and every printed report — DepEd seal on the upper left, school seal on the upper right.</p>
      <div class="grid g-3" style="gap:12px">${['deped','division','school'].map(k=>`<div class="logo-slot"><div class="logo-prev">${(s.logos||{})[k]?`<img src="${s.logos[k]}" alt="">`:'<span class="muted small">none</span>'}</div><div><b class="small">${k==='deped'?'DepEd seal (left)':k==='division'?'Division seal (item analysis)':'School seal (right)'}</b><div class="row" style="margin-top:6px"><button class="btn sm" data-logo="${k}">${ico('upload')} Upload</button>${(s.logos||{})[k]?`<button class="btn sm danger" data-logorm="${k}">Remove</button>`:''}</div>${(s.logos||{})[k]?`<label class="logo-size">Size ${M.newTag('logo-size')}<input type="range" min="60" max="200" step="5" data-lsize="${k}" value="${Math.round(M.logoScale(k)*100)}"><b data-lsv="${k}">${Math.round(M.logoScale(k)*100)}%</b></label>`:''}</div></div>`).join('')}</div>
      <input type="file" id="logoFile" accept="image/*" hidden>
      <h2 style="margin-top:22px">SF9 header lines</h2>
      <div class="grid g-2" style="gap:12px">${f('regionName','Region')}${f('division','Division')}${f('district','District')}${f('municipality','Municipality, Province')}</div>
    </div>
    <div class="stack">
      <div class="card"><h2>Active class</h2>
        <div class="grid g-2" style="gap:12px">
          <label class="field">Grade level<input class="input" data-c="grade" value="${esc(c.grade)}"></label>
          <label class="field">Section<input class="input" data-c="section" value="${esc(c.section)}"></label>
          <label class="field">School year<input class="input" data-c="sy" value="${esc(c.sy)}"></label>
          <label class="field">Adviser<input class="input" data-c="adviser" value="${esc(c.adviser)}"></label>
        </div>
        <div class="row" style="margin-top:16px"><button class="btn sm" id="newCls">${ico('plus')} New blank class</button><button class="btn sm" id="impCls">${ico('upload')} Import gradesheet</button><span class="spacer"></span><button class="btn sm danger" id="delCls">Delete class</button></div>
        <input type="file" id="impFile2" accept=".xlsx,.xls" hidden>
      </div>
      <div class="card"><h2>Credentials checklist items</h2>
        <label class="field">One per line (Term 1–3 grades are always tracked)<textarea class="input" id="ckItems" rows="4">${esc(M.checkItems().map(it=>it.label).join('\n'))}</textarea></label></div>
      <div class="card"><h2>Quick links</h2>
        <label class="field">One per line: Label | URL<textarea class="input" id="links" rows="3">${esc((s.links||[]).map(l=>l.label+' | '+l.url).join('\n'))}</textarea></label></div>
    </div>
  </div>
  <div class="card" style="margin-top:20px" id="bkCard"><div class="row"><h2 style="margin:0">Backup & restore</h2><span class="spacer"></span><span class="small ${M.backupDue()?'low':'muted'}">${s.lastBackup ? 'Last full backup: ' + new Date(s.lastBackup).toLocaleString() : 'No full backup yet'}</span></div>
    <p class="small muted">Everything lives only on this device. <b>Back up everything</b> saves one file with all of it — keep it in your <b>private</b> Google Drive folder (never on GitHub) and restore it on another device (MacBook ↔ iPhone).</p>
    <div id="bkSum" class="bk-sum"><div class="muted small">Counting…</div></div>
    <div class="row" style="margin-top:14px"><button class="btn primary" id="bkAll">${ico('download')} Back up everything</button><button class="btn" id="rs">${ico('upload')} Restore backup</button><input type="file" id="rsFile" accept=".json" hidden><span class="spacer"></span><button class="btn sm" id="bk" title="Smaller file without uploaded documents">Records only</button><button class="btn sm danger" id="reset">Reset to sample data</button></div>
  </div>
  <div class="card" style="margin-top:20px" id="rpCard"><div class="row"><h2 style="margin:0">Restore points</h2><span class="spacer"></span><span class="small muted" id="stInfo"></span></div>
    <p class="small muted">MASTRO keeps a copy of your records at the start of each day and before every big change (SF1, score upload, SeatCheck import, restore, reset, deleting a class) — the newest ${M.SNAP_MAX}. If something went wrong, go back to one. Uploaded documents are not affected. These copies stay on this device, so keep backing up to your Drive folder too.</p>
    <div id="rpList" class="list"><div class="muted small">Loading…</div></div>
    <div class="row" style="margin-top:12px"><button class="btn sm" id="rpNow">${ico('save')} Make a restore point now</button></div>
  </div>
  <div class="card about-card" style="margin-top:20px"><div class="row"><img src="icons/brand.png" alt="" style="width:46px;height:46px;object-fit:contain"><div class="grow"><b>MASTRO</b> <span class="ver-chip">v${M.VERSION.n}</span> <span class="small muted">${M.VERSION.label}</span><div class="small muted">Developed by <b>${esc(M.DEV.name)}</b> · ${esc(M.DEV.org)}</div></div></div></div>`;
  $$('[data-sb]', el).forEach(i => i.onchange = () => { s[i.dataset.sb] = i.checked; M.save(); M.applyTheme(); M.toast('Saved'); });
  $$('[data-s]', el).forEach(i => i.onchange = () => { s[i.dataset.s] = i.value.trim(); M.save(); if(i.dataset.s==='theme') M.applyTheme(); M.toast('Saved'); });
  $$('[data-c]', el).forEach(i => i.onchange = () => { c[i.dataset.c] = i.dataset.c==='grade' ? (Number(i.value)||i.value) : i.value.trim(); M.save(); M.renderClassSelect(); M.toast('Saved'); });
  let logoKey = null;
  $$('[data-logo]', el).forEach(b => b.onclick = () => { logoKey = b.dataset.logo; $('#logoFile').click(); });
  $$('[data-lsize]', el).forEach(r => r.oninput = () => { s.logoSize = s.logoSize || {}; s.logoSize[r.dataset.lsize] = +r.value; $(`[data-lsv="${r.dataset.lsize}"]`, el).textContent = r.value + '%'; clearTimeout(r._t); r._t = setTimeout(M.save, 300); });
  $$('[data-logorm]', el).forEach(b => b.onclick = () => { s.logos[b.dataset.logorm] = ''; M.save(); M.route(); });
  $('#logoFile').onchange = async e => { const f = e.target.files[0]; e.target.value=''; if(!f || !logoKey) return;
    s.logos[logoKey] = await M.shrinkImage(f, 360); M.save(); M.route(); M.toast('Logo saved'); };
  $('#links').onchange = e => { s.links = e.target.value.split('\n').map(x=>x.split('|').map(y=>y.trim())).filter(x=>x[0]&&x[1]).map(([label,url])=>({label,url})); M.save(); M.toast('Links saved'); };
  $('#ckItems').onchange = e => {
    const old = M.checkItems();
    s.checkItems = e.target.value.split('\n').map(x=>x.trim()).filter(Boolean).map(label => old.find(o=>o.label===label) || {id:M.slug(label), label, short:label.length>12?label.slice(0,11)+'…':label});
    M.save(); M.toast('Checklist items saved');
  };
  $('#newCls').onclick = () => { const n = {id:M.uid('c'), grade:'', section:'NEW SECTION', sy:c.sy, adviser:s.adviser||c.adviser, head:s.head, learners:[], grades:{'1':{},'2':{},'3':{}}, checklist:{}, sf9:{days:{}, abs:{}, comments:{}, cert:false, layout:'duplex'}}; M.S.classes.push(n); M.S.activeClassId=n.id; M.save(); M.route(); M.toast('Blank class created'); };
  $('#impCls').onclick = () => $('#impFile2').click();
  $('#impFile2').onchange = e => { const f=e.target.files[0]; if(f) importXlsx(f); e.target.value=''; };
  $('#delCls').onclick = () => { if(M.S.classes.length<2) return M.toast('Keep at least one class'); if(!confirm(`Delete ${M.className(c)} and all its grades?`)) return; M.snapshot(`Before deleting ${M.className(c)}`); M.S.classes=M.S.classes.filter(x=>x.id!==c.id); M.S.activeClassId=M.S.classes[0].id; M.save(); M.route(); };
  M.backupSummary().then(x => { const b = $('#bkSum'); if(b) b.innerHTML = x.html; });
  M.drawRestorePoints();
  $('#rpNow').onclick = async () => { const m = await M.snapshot('Made by you'); M.toast(m ? 'Restore point made' : 'Could not make a restore point on this device'); M.drawRestorePoints(); };
  $('#bk').onclick = () => backup(false);
  $('#bkAll').onclick = () => backup(true);
  $('#rs').onclick = () => $('#rsFile').click();
  $('#rsFile').onchange = e => { const f=e.target.files[0]; if(f) restore(f); e.target.value=''; };
  $('#reset').onclick = () => { if(!confirm('Replace all class records and attendance with the original sample data? Documents are kept.')) return; M.reset(); M.applyTheme(); M.route(); M.toast('Reset done'); };
};
const blobToB64 = (b) => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
/* ---------------- storage warnings (Home) and restore points (Settings) — v6.19 ---------------- */
M.storageWarnHtml = () => {
  const s = M.S.settings, st = M.storage; let out = '';
  if(st.blocked || (!st.idb && !st.local)) out += `
  <div class="card backup-nudge" style="margin-bottom:18px"><div class="row">${ico('save','width:26px;height:26px;color:var(--red)')}<div class="grow"><b>Your changes are not being saved on this device</b><div class="small muted">${st.blocked ? 'MASTRO could not open the records saved here. Close MASTRO completely and open it again.' : 'The storage of this device is full or blocked.'} Back up everything now so nothing is lost.</div></div>
    <button class="btn gold" id="hBk2">${ico('download')} Back up everything</button></div></div>`;
  else if(M.isIOS() && !M.isInstalled() && !s.hideInstallTip) out += `
  <div class="card backup-nudge" style="margin-bottom:18px"><div class="row">${ico('save','width:26px;height:26px;color:var(--gold)')}<div class="grow"><b>Add MASTRO to your Home Screen</b><div class="small muted">Opened as a website, Safari may erase MASTRO's records after about a week without use. From the Home Screen they stay.</div></div>
    <button class="btn gold" id="hInst">How?</button><button class="btn sm" id="hInstX" title="Do not show this again">Hide</button></div></div>`;
  return out;
};
M.installHelp = () => M.modal('Add MASTRO to the Home Screen', `<ol style="line-height:1.8;margin-top:0">
  <li>Open MASTRO in <b>Safari</b> (not inside another app).</li><li>Tap the <b>Share</b> button (square with an arrow).</li>
  <li>Scroll and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>From now on, open MASTRO with its icon on the Home Screen.</li></ol>
  <p class="small muted">Important: the Home Screen app keeps its own records. If you already have records in Safari, first tap <b>Back up everything</b> here, then open the new icon and use <b>Restore my data file</b>.</p>
  <div class="row"><span class="spacer"></span><button class="btn gold" id="ihB">${ico('download')} Back up everything first</button></div>`, b => { $('#ihB', b).onclick = () => { M.closeModal(); M.backupAll(); }; });
M.drawRestorePoints = async () => {
  const box = $('#rpList'); if(!box) return;
  const info = await M.storageInfo(); const si = $('#stInfo');
  if(si) si.textContent = [info.idb ? 'Saved on this device ✓' : (info.local ? 'Saved (small storage only)' : 'Not saving!'), info.usage ? M.fmtBytes(info.usage) + ' used' : '', info.persisted ? 'protected from clearing' : ''].filter(Boolean).join(' · ');
  if(!info.idb){ box.innerHTML = '<div class="empty small">Restore points are not available on this device (storage could not be opened).</div>'; return; }
  const L = await M.snapshots();
  if(!L.length){ box.innerHTML = '<div class="empty small">No restore points yet — the first one is made the next time MASTRO opens.</div>'; return; }
  box.innerHTML = L.map(x => `<div class="item" style="padding:8px 12px"><div class="grow"><div class="title small">${esc(new Date(x.at).toLocaleString(undefined, {weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}))}</div><div class="tiny muted">${esc(x.label)} · ${M.fmtBytes(x.size)}</div></div>
    <button class="btn sm" data-rpdl="${x.id}" title="Download as a backup file">${ico('download')}</button><button class="btn sm" data-rpgo="${x.id}">Go back to this</button></div>`).join('');
  $$('[data-rpgo]', box).forEach(b => b.onclick = async () => { const x = L.find(y => y.id === b.dataset.rpgo);
    if(!confirm(`Go back to your records as they were on ${new Date(x.at).toLocaleString()}?\n(${x.label})\n\nEverything you changed after that is replaced. A restore point of your current records is made first, so you can undo this.`)) return;
    try { await M.snapRestore(x.id); M.applyTheme(); if(M.renderClassSelect) M.renderClassSelect(); M.route(); M.toast('Records restored'); } catch(e){ alert('Could not restore: ' + e.message); } });
  $$('[data-rpdl]', box).forEach(b => b.onclick = async () => { const x = L.find(y => y.id === b.dataset.rpdl);
    try { const state = await M.snapState(x.id); M.downloadBlob(new Blob([JSON.stringify({app:'MASTRO', version:3, exported:x.at, full:false, state, docs:[]})], {type:'application/json'}), `MASTRO-restore-point-${x.day}.json`); } catch(e){ alert(e.message); } });
};
// what a full backup contains (shown in Settings so you can see nothing is left out)
M.backupSummary = async function(){
  const S = M.S; const docs = await M.docsAll().catch(()=>[]);
  const secs = (S.att && S.att.sections) || [];
  const attDays = secs.reduce((a, x) => a + Object.keys(x.att||{}).length, 0);
  const marks = secs.reduce((a, x) => a + Object.values(x.att||{}).reduce((b, r) => b + Object.keys(r||{}).length, 0), 0);
  const seated = secs.reduce((a, x) => a + (x.seats||[]).filter(Boolean).length, 0);
  const pts = secs.reduce((a, x) => a + ((x.clean && x.clean.log) || []).length, 0);
  const weeks = secs.reduce((a, x) => a + Object.keys((x.clean && x.clean.weeks) || {}).length, 0);
  const learners = S.classes.reduce((a, c) => a + c.learners.length, 0);
  const tpl = docs.filter(d => d.isTemplate).length, ecrDocs = docs.filter(d => d.formCode === 'ECR').length;
  const size = docs.reduce((a, d) => a + (d.size || (d.blob && d.blob.size) || 0), 0);
  const rows = [
    ['Classes & grades', `${S.classes.length} class(es) · ${learners} learners · Term 1–3 grades · checklist · SF9 comments & attendance`],
    ['Attendance', `${secs.length} section(s) · ${attDays} school day(s) · ${marks} absent/late/excused mark(s) · school calendar`],
    ['Seat plans', `${seated} seat(s) assigned`],
    ['Cleaning & points', `${weeks} week(s) of groups · ${pts} point entr${pts===1?'y':'ies'} (QR scans)`],
    ['Class records (ECR)', `${S.ecr.length} record(s)${S.ecr.some(e => e.model && e.model.dirty) ? ' · includes scores typed in MASTRO' : ''} · ${ecrDocs} ECR file(s)`],
    ['Assessments', `${S.asm.length} assessment(s) · ${S.asm.reduce((a, x) => a + Object.keys(x.results || {}).length, 0)} scanned answer sheet(s)`],
    ['Item analysis & TOS', `${S.ia.length} test(s) · ${S.bow.length} Budget(s) of Work`],
    ['Documents', `${docs.length} file(s) (${M.fmtBytes(size)}) · ${tpl} template(s) · logos & seals`],
    ['Settings', 'school details, signatories, comment bank, checklist items, links']];
  return {html: `<div class="bk-grid">${rows.map(([k, v]) => `<div class="bk-k">${ico('check','width:15px;height:15px;color:var(--green)')} ${k}</div><div class="bk-v small">${esc(v)}</div>`).join('')}</div>`};
};
M.backupDue = () => { const t = M.S.settings.lastBackup; return !t || (Date.now() - new Date(t).getTime()) > 7 * 864e5; };
M.backupAll = () => backup(true);
async function backup(withDocs){
  const out = {app:'MASTRO', version:3, exported:new Date().toISOString(), full: !!withDocs, state:M.S, docs:[]};
  if(withDocs){ M.S.settings.lastBackup = out.exported; M.save(); out.state = M.S; }
  const docs = await M.docsAll().catch(()=>[]);
  for(const d of docs){ const x = Object.assign({}, d); x.blob = (withDocs && d.blob) ? await blobToB64(d.blob) : null; if(!withDocs && d.blob) x.skipped = true; out.docs.push(x); }
  const blob = new Blob([JSON.stringify(out)], {type:'application/json'});
  const name = `MASTRO-backup-${M.today()}${withDocs?'-full':'-records'}.json`;
  // iPhone/iPad: offer the share sheet (Save to Files / Google Drive); elsewhere download
  const file = (typeof File === 'function') ? new File([blob], name, {type:'application/json'}) : null;
  if(file && navigator.canShare && /iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare({files:[file]})){
    try { await navigator.share({files:[file], title:name}); M.toast('Backup ready'); if(location.hash.startsWith('#settings')) M.route(); return; } catch(e){ if(e && e.name === 'AbortError') return; }
  }
  M.downloadBlob(blob, name);
  M.toast(withDocs ? 'Full backup downloaded — save it to your private Drive folder' : 'Records backup downloaded');
  if(location.hash.startsWith('#settings')) M.route();
}
M.restoreFile = (f) => restore(f);
async function restore(file){
  try {
    const data = JSON.parse(await file.text());
    if(data.app!=='MASTRO' || !data.state) throw new Error('Not a MASTRO backup (for SeatCheck backups use Attendance → Manage → Import SeatCheck backup)');
    if(!confirm('Restore this backup? Current records on this device will be replaced.\n\n(A restore point of the current records is kept — Settings → Restore points.)')) return;
    await M.snapshot('Before restoring ' + file.name); M.load(data.state);
    for(const d of data.docs||[]){
      if(d.skipped) continue;
      if(d.blob && typeof d.blob==='string'){ const res = await fetch(d.blob); d.blob = await res.blob(); }
      await M.docPut(d);
    }
    M.applyTheme(); M.route(); M.toast('Backup restored');
  } catch(e) { alert('Could not restore: ' + e.message); }
}

/* =====================================================================
   EXCEL IMPORT / EXPORT
   ===================================================================== */
const cellStr = (v) => String(v ?? '').replace(/\s+/g,' ').trim();
function mapHeader(h){
  const x = cellStr(h).toLowerCase();
  if(x==='lrn') return 'lrn'; if(x.startsWith('birth')) return 'birthday'; if(x==='sex') return 'sex';
  if(x.includes('name')) return 'name';
  if(x.startsWith('english')) return 'English'; if(x.startsWith('filipino')) return 'Filipino'; if(x.startsWith('science')) return 'Science';
  if(x.startsWith('math')) return 'Mathematics'; if(x==='tle'||x.startsWith('tle')||x.includes('technology')) return 'TLE';
  if(x.startsWith('araling')) return 'Araling Panlipunan'; if(x.startsWith('values')||x.startsWith('esp')) return 'Values Education';
  if(x.startsWith('music')) return 'Music & Arts'; if(x.startsWith('pe')) return 'PE & Health';
  return null;
}
function parseWorkbook(wb){
  const out = {meta:{}, learners:[], grades:{'1':{},'2':{},'3':{}}};
  const byName = {};
  wb.SheetNames.forEach((sn, si) => {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header:1, raw:true, defval:null});
    const hr = rows.findIndex(r => r && r.some(v => cellStr(v).toUpperCase()==='LRN'));
    if(hr < 0) return;
    let term = (sn.match(/\d/)||[])[0];
    rows.slice(0,hr).forEach(r => (r||[]).forEach((v,i) => {
      const lab = cellStr(v).toLowerCase(); const next = () => { for(let j=i+1;j<r.length;j++) if(cellStr(r[j])) return cellStr(r[j]); return ''; };
      if(lab.startsWith('grade level')) out.meta.grade = out.meta.grade || next();
      if(lab.startsWith('section')) out.meta.section = out.meta.section || next();
      if(lab.startsWith('school year')) out.meta.sy = out.meta.sy || next();
      if(lab.startsWith('adviser')) out.meta.adviser = out.meta.adviser || next();
      if(lab === 'term:' && !term) term = next();
    }));
    term = String(term || (si+1));
    if(!['1','2','3'].includes(term)) return;
    const map = rows[hr].map(mapHeader);
    for(let i = hr+1; i < rows.length; i++){
      const r = rows[i]; if(!r) continue;
      const rec = {}; map.forEach((k,j) => { if(k) rec[k] = r[j]; });
      let name = cellStr(rec.name);
      if(!name || /prepared|noted|adviser/i.test(name)) continue;
      name = name.replace(/\s*,\s*/g, ', ');
      if(!name.includes(',') && name.includes(' ')) name = name.replace(' ', ', ');
      const key = M.normName(name);
      let L = byName[key];
      if(!L){ L = byName[key] = {id:M.uid('L'), lrn:cellStr(rec.lrn).replace(/\D/g,''), name, sex:/^f/i.test(cellStr(rec.sex))?'F':/^m/i.test(cellStr(rec.sex))?'M':'', birthday:cellStr(rec.birthday), remarks:''}; out.learners.push(L); }
      const g = {}; M.RAW.forEach(k => { const v = rec[k]; if(typeof v==='number' && isFinite(v)) g[k] = v; else if(v!==null && v!=='' && isFinite(Number(v))) g[k] = Number(v); });
      if(Object.keys(g).length) out.grades[term][L.id] = g;
    }
  });
  return out;
}
async function importXlsx(file){
  try {
    const wb = XLSX.read(await file.arrayBuffer(), {type:'array'});
    const p = parseWorkbook(wb);
    if(!p.learners.length) return alert('No learners found. The sheet needs a header row with "LRN" and a name column.');
    const terms = ['1','2','3'].filter(t => Object.keys(p.grades[t]).length);
    const c = M.cls();
    M.modal('Import gradesheet', `
      <p><b>${esc(file.name)}</b></p>
      <div class="chips" style="margin-bottom:14px"><span class="chip">Grade ${esc(p.meta.grade||'?')} – ${esc(p.meta.section||'?')}</span><span class="chip">${p.learners.length} learners</span><span class="chip">Grades in: ${terms.map(t=>'Term '+t).join(', ')||'none'}</span></div>
      <p class="small muted">Add it as a new class, or update grades in <b>${esc(M.className(c))}</b> (learners are matched by name; new names are added).</p>
      <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="btn" id="iUpd">Update current class</button><button class="btn primary" id="iNew">Add as new class</button></div>`,
    b => {
      $('#iNew',b).onclick = () => {
        const n = {id:M.uid('c'), grade:Number(p.meta.grade)||p.meta.grade||'', section:(p.meta.section||'New Section').toUpperCase(), sy:p.meta.sy||c.sy, adviser:p.meta.adviser||M.S.settings.adviser, head:M.S.settings.head, learners:p.learners, grades:p.grades, checklist:{}, sf9:{days:{}, abs:{}, comments:{}, cert:false, layout:'duplex'}};
        M.S.classes.push(n); M.S.activeClassId = n.id; M.save(); M.closeModal(); M.route(); M.toast('Class imported');
      };
      $('#iUpd',b).onclick = () => {
        let added = 0; const idMap = {};
        p.learners.forEach(L => { let ex = c.learners.find(x => M.normName(x.name)===M.normName(L.name)); if(!ex){ ex = L; c.learners.push(L); added++; } else { if(!ex.lrn && L.lrn) ex.lrn = L.lrn; if(!ex.sex && L.sex) ex.sex = L.sex; } idMap[L.id] = ex.id; });
        terms.forEach(t => { c.grades[t] = c.grades[t]||{}; Object.entries(p.grades[t]).forEach(([lid,g]) => { c.grades[t][idMap[lid]] = Object.assign(c.grades[t][idMap[lid]]||{}, g); }); });
        M.save(); M.closeModal(); M.route(); M.toast(`Grades updated${added?` · ${added} new learner(s)`:''}`);
      };
    });
  } catch(e) { alert('Could not read that file: ' + e.message); }
}
function exportClassXlsx(c){
  const s = M.S.settings, wb = XLSX.utils.book_new(), L = M.sortedLearners(c);
  const head = ['LRN','BIRTHDAY','AGE','SEX',"Student's Name\n(Family Name, First Name)",'English','Filipino','Science','Mathematics','TLE','Araling\nPanlipunan','Values\nEducation','MAPEH','Music &\nArts','PE &\nHealth','General\nAverage','Descriptor'];
  ['1','2','3'].forEach(t => {
    const aoa = [['Republic of the Philippines'],['Department of Education'],[s.region],[s.school],[s.address],[],[`CONSOLIDATED GRADES – TERM ${t}`],[],
      ['Grade Level:',null,null,null,c.grade,'Section:',c.section,null,null,'Term:',Number(t),null,'School Year:',null,null,c.sy],
      ['Adviser:',null,null,null,c.adviser],[], head];
    L.forEach(l => { const g = (c.grades[t]||{})[l.id]||{}; aoa.push([l.lrn||null,l.birthday||null,M.ageOn(l.birthday)||l.age||null,l.sex||null,l.name, ...['English','Filipino','Science','Mathematics','TLE','Araling Panlipunan','Values Education'].map(k=>isNum(g[k])?g[k]:null), null, isNum(g['Music & Arts'])?g['Music & Arts']:null, isNum(g['PE & Health'])?g['PE & Health']:null, null, null]); });
    const end = aoa.length;
    aoa.push([],[],['Prepared by:',null,null,null,null,null,null,null,null,null,null,'Noted by:'],[],[c.adviser,null,null,null,null,null,null,null,null,null,null,c.head||s.head],['Class Adviser',null,null,null,null,null,null,null,null,null,null,M.headTitle()]);
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    for(let r = 13; r <= end; r++){
      ws['M'+r] = {t:'n', f:`IF(COUNT(N${r}:O${r})=0,"",AVERAGE(N${r}:O${r}))`};
      ws['P'+r] = {t:'n', f:`IF(COUNT(F${r}:M${r})=8,ROUND(AVERAGE(F${r}:M${r}),2),"")`};
      ws['Q'+r] = {t:'s', f:`IF(P${r}="","",IF(ROUND(P${r},0)>=90,"Advancing",IF(ROUND(P${r},0)>=80,"Benchmarking",IF(ROUND(P${r},0)>=75,"Connecting",IF(ROUND(P${r},0)>=65,"Developing","Emerging")))))`};
      const row = M.termRow(c, t, L[r-13].id);
      if(isNum(row.MAPEH)) ws['M'+r].v = row.MAPEH; if(isNum(row.GA)) ws['P'+r].v = row.GA; ws['Q'+r].v = row.desc;
    }
    ws['!merges'] = [0,1,2,3,4,6].map(r => ({s:{r,c:0}, e:{r,c:16}}));
    ws['!cols'] = [{wch:14},{wch:11},{wch:5},{wch:5},{wch:34},...Array(10).fill({wch:9}),{wch:9},{wch:13}];
    XLSX.utils.book_append_sheet(wb, ws, `TERM ${t}`);
  });
  XLSX.writeFile(wb, `Consolidated Grades ${c.grade}-${c.section}.xlsx`);
  M.toast('Excel file downloaded');
}
function exportAnalysisXlsx(c, term, sex){
  const wb = XLSX.utils.book_new();
  const tl = term==='F' ? 'Final' : 'Term '+term;
  const sum = [[`${M.className(c)} · ${tl} · ${sex==='all'?'All':sex==='M'?'Boys':'Girls'}`],[],['Learning area','N','Mean','Median','Mode','SD','Lowest','Highest','Range','Passed (≥75)','Pass %']];
  [...M.AREAS,'Music & Arts','PE & Health','GA'].forEach(k => { const s = M.stats(M.valuesFor(c, term, k, sex).map(x=>x.v));
    sum.push([k==='GA'?'General Average':k, s.n, s.n?Math.round(s.mean):null, s.n?Math.round(s.median):null, M.modeText(s), s.n?r2(s.sd):null, s.min??null, s.max??null, s.n?r2(s.range):null, s.passed??null, s.n?r2(s.passRate):null]); });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sum), 'Summary');
  const det = [['Learner','Sex',...M.AREAS,'General Average','Descriptor']];
  M.sortedLearners(c).filter(l=>sex==='all'||l.sex===sex).forEach(l => { const r = M.rowFor(c, term, l.id); det.push([l.name, l.sex, ...M.AREAS.map(k=>isNum(r[k])?r2(r[k]):null), r.GA, r.desc]); });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(det), 'Learners');
  XLSX.writeFile(wb, `Class Analysis ${c.grade}-${c.section} ${tl}.xlsx`);
  M.toast('Analysis exported');
}

/* ---------------- printing ---------------- */
function printGradesheet(c, t){
  const L = M.sortedLearners(c); let i = 0, last = null;
  const rows = L.map(l => { const r = M.termRow(c, t, l.id); let pre = '';
    if(l.sex!==last){ last=l.sex; pre = `<tr><td colspan="15"><b>${l.sex==='M'?'MALE':l.sex==='F'?'FEMALE':'—'}</b></td></tr>`; }
    return pre + `<tr><td>${++i}</td><td>${esc(l.lrn)}</td><td>${esc(l.name)}</td>${M.AREAS.slice(0,7).map(k=>`<td style="text-align:center">${isNum(r[k])?r[k]:''}</td>`).join('')}<td style="text-align:center">${isNum(r.MAPEH)?Math.round(r.MAPEH):''}</td><td style="text-align:center">${isNum(r['Music & Arts'])?r['Music & Arts']:''}</td><td style="text-align:center">${isNum(r['PE & Health'])?r['PE & Health']:''}</td><td style="text-align:center"><b>${fmt(r.GA).replace('—','')}</b></td><td>${r.desc}</td></tr>`; }).join('');
  M.doPrint(M.printHeader(`CONSOLIDATED GRADES – TERM ${t}`) +
    `<p>Grade Level: <b>${esc(c.grade)}</b> &nbsp; Section: <b>${esc(c.section)}</b> &nbsp; School Year: <b>${esc(c.sy)}</b><br>Adviser: <b>${esc(c.adviser)}</b></p>
    <table><thead><tr><th>#</th><th>LRN</th><th>Name</th>${M.AREAS.slice(0,7).map(k=>`<th>${M.SHORT[k]}</th>`).join('')}<th>MAPEH</th><th>M&amp;A</th><th>PE&amp;H</th><th>GA</th><th>Descriptor</th></tr></thead><tbody>${rows}</tbody></table>` + M.printSign(c));
}
function printAnalysis(c, term, sex){
  const tl = term==='F' ? 'FINAL' : 'TERM '+term;
  const comp = [...M.AREAS,'GA'].map(k => ({k, s: M.stats(M.valuesFor(c, term, k, sex).map(x=>x.v))}));
  const ga = M.valuesFor(c, term, 'GA', sex); const counts = {}; M.DESCS.forEach(d=>counts[d]=0); ga.forEach(x=>counts[M.descriptor(x.v)]++);
  const support = ga.filter(x=>Math.round(x.v)<PASS).sort((a,b)=>a.v-b.v);
  M.doPrint(M.printHeader(`CLASS ANALYSIS REPORT – ${tl}`) +
    `<p>Grade &amp; Section: <b>${esc(M.className(c))}</b> &nbsp; School Year: <b>${esc(c.sy)}</b> &nbsp; Group: <b>${sex==='all'?'All learners':sex==='M'?'Boys':'Girls'}</b></p>
    <table><thead><tr><th>Learning Area</th><th>N</th><th>Mean</th><th>Median</th><th>Mode</th><th>SD</th><th>Lowest</th><th>Highest</th><th>Passing %</th></tr></thead>
    <tbody>${comp.map(({k,s})=>`<tr><td>${k==='GA'?'<b>General Average</b>':esc(k)}</td><td style="text-align:center">${s.n}</td><td style="text-align:center">${M.fg(s.mean)}</td><td style="text-align:center">${M.fg(s.median)}</td><td style="text-align:center">${M.modeText(s)}</td><td style="text-align:center">${fmt(s.sd)}</td><td style="text-align:center">${fmt(s.min)}</td><td style="text-align:center">${fmt(s.max)}</td><td style="text-align:center">${s.n?fmt(s.passRate,1):'—'}</td></tr>`).join('')}</tbody></table>
    <p style="margin-top:14px"><b>Proficiency (General Average):</b> ${M.DESCS.map(d=>`${d} (${M.DESC_RANGE[d]}): ${counts[d]}`).join(' · ')}</p>
    <p><b>Learners below 75 (${support.length}):</b> ${support.length ? support.map(x=>`${esc(x.l.name)} (${M.fg(x.v)})`).join('; ') : 'None'}</p>` + M.printSign(c));
}
})();
