/* =====================================================================
   MASTRO core — shared helpers, state, grade math, storage, router.
   Every other file adds views to M.views and uses the helpers here.
   Data stays on this device:
     class records, attendance & settings → IndexedDB ("mastro" / "state"), plus a quick copy in localStorage ("mastro.v1")
     restore points                       → IndexedDB ("mastro" / "snaps" + "snapdata")
     uploaded documents                   → IndexedDB ("mastro" / "docs")
   ===================================================================== */
(function () {
'use strict';
const M = window.M = { views:{} };

/* ---------------- constants ---------------- */
M.KEY = 'mastro.v1';
M.VERSION = {n:'6.32', date:'2026-12-04', label:'December 4, 2026'};
M.DEV = {name:'Jhon Joemar L. La Victoria', org:'Impalutao Integrated School'};
M.RAW = ['English','Filipino','Science','Mathematics','TLE','Araling Panlipunan','Values Education','Music & Arts','PE & Health'];
M.AREAS = ['English','Filipino','Science','Mathematics','TLE','Araling Panlipunan','Values Education','MAPEH'];
M.SHORT = {'English':'Eng','Filipino':'Fil','Science':'Sci','Mathematics':'Math','TLE':'TLE','Araling Panlipunan':'AP',
  'Values Education':'VE','MAPEH':'MAPEH','Music & Arts':'M&A','PE & Health':'PE&H','GA':'Gen. Ave.'};
M.DESCS = ['Advancing','Benchmarking','Connecting','Developing','Emerging'];
M.DESC_COLOR = {Advancing:'#1f6b4a',Benchmarking:'#4fa77c',Connecting:'#d9b23a',Developing:'#d98a2b',Emerging:'#c55252'};
M.DESC_RANGE = {Advancing:'90–100',Benchmarking:'80–89',Connecting:'75–79',Developing:'65–74',Emerging:'below 65'};
M.PASS = 75;
M.CATS = ['School Forms','Grades & Reports','Letters & Memos','Lesson Materials','Guidance','Others'];
M.DRIVE_DEFAULT = 'https://drive.google.com/drive/folders/1ZGHUaf601QPFXWlwcDxqDgFMfC4p6F8r?usp=sharing';
M.DRIVE_OLD = ['1glAdRLV1JGkii-7etoWTu2DKlHWcWFJq'];
M.CHECK_DEFAULT = [
  {id:'bc', label:'Birth Certificate', short:'Birth Cert.'},
  {id:'f137', label:'Old Form 137', short:'Old 137'},
  {id:'sf10', label:'SF10', short:'SF10'},
  {id:'lis', label:'LIS Enrolment', short:'LIS'}
];
M.SY_MONTHS = ['Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr'];
// DepEd SY 2026–2027 (DepEd Order No. 9, s. 2026) + 2026 national holidays — weekdays with no classes
M.CAL_DEFAULT = {start:'2026-06-08', end:'2027-04-08', off:{
  '2026-06-12':'Independence Day','2026-08-21':'Ninoy Aquino Day','2026-08-31':'National Heroes Day',
  '2026-09-10':'Learner wellness break','2026-09-11':'Learner wellness break','2026-09-14':'Learner wellness break','2026-09-15':'Learner wellness break',
  '2026-11-02':'All Souls’ Day','2026-11-30':'Bonifacio Day','2026-12-08':'Immaculate Conception',
  '2026-12-17':'Learner wellness break','2026-12-18':'Learner wellness break',
  '2026-12-21':'Year-end break','2026-12-22':'Year-end break','2026-12-23':'Year-end break','2026-12-24':'Christmas Eve','2026-12-25':'Christmas Day',
  '2026-12-28':'Year-end break','2026-12-29':'Year-end break','2026-12-30':'Rizal Day','2026-12-31':'Last day of the year','2027-01-01':'New Year’s Day',
  '2027-03-25':'Maundy Thursday','2027-03-26':'Good Friday',
  '2027-04-01':'Learner wellness break','2027-04-02':'Learner wellness break','2027-04-05':'Learner wellness break'}};
M.COMMENT_BANK_CEB = [
  "Maayo kaayo ang pagtuon ni {name}; padayona ang imong kakugi.",
  "Si {name} aktibo kaayo sa klase ug kanunay nga mosalmot sa mga kalihokan.",
  "Nindot ang pamatasan ni {name} sulod sa klasehanan; usa siya ka maayong ehemplo sa iyang mga klasmeyt.",
  "Nakita ang dakong kalambuan ni {name} niining termino. Ipadayon!",
  "Kinahanglan pa ni {name} nga magpraktis sa pagbasa aron mas molambo ang iyang pagsabot.",
  "Gidasig si {name} nga mopasa sa iyang mga buluhaton sa saktong oras.",
  "Hinaot nga mas motutok pa si {name} sa iyang pagtuon ug malikayan ang pagka-late sa klase.",
  "Si {name} matinahuron ug matinabangon sa iyang mga kauban.",
  "Maayo ang pagsulat ni {name}; ipadayon ang pagbasa aron mas modaghan ang iyang bokabularyo.",
  "Kinahanglan ni {name} ang dugang tabang sa balay sa paghimo sa mga assignment.",
  "Gihangyo ang ginikanan nga tabangan si {name} sa pagdumala sa iyang oras sa pagtuon.",
  "Si {name} malipayon ug masinabtanon sa klase; padayon sa imong positibong panglantaw.",
  "Kinahanglan pa ni {name} nga mapauswag ang iyang pagtambong sa klase.",
  "Maayo kaayo ang partisipasyon ni {name} sa mga group activity.",
  "Si {name} adunay talento sa pagpahayag; gidasig siya nga mosalmot sa mga kompetisyon.",
  "Hinaot nga mangutana si {name} kon dunay dili masabtan sa leksiyon.",
  "Nagpakita si {name} og kaisog ug kakugi bisan sa lisod nga mga buluhaton.",
  "Kinahanglan pa ni {name} nga mahimong mas organisado sa iyang mga notebook ug proyekto.",
  "Daghang salamat sa suporta sa ginikanan; makita kini sa kalambuan ni {name}.",
  "Padayon sa pagkat-on, {name}! Ang imong paningkamot dili mausik."
  ];
M.COMMENT_BANK = [
  '{name} participates actively in class discussions and shows genuine interest in learning.',
  '{name} is respectful, cooperative, and works well with classmates.',
  '{name} consistently submits quality outputs on time.',
  '{name} has shown steady improvement this term. Keep up the good work!',
  '{name} demonstrates good reading and communication skills.',
  '{name} is a responsible learner who follows classroom rules and routines.',
  '{name} shows leadership and initiative in group activities.',
  '{name} shows creativity and confidence in performance tasks.',
  '{name} is kind, helpful, and a positive influence on classmates.',
  '{name} has great potential and is encouraged to participate more actively in class.',
  '{name} is encouraged to review lessons regularly at home to improve performance.',
  '{name} needs additional support in some learning areas; home practice is encouraged.',
  '{name} is encouraged to complete and submit all requirements on time.',
  '{name} needs to improve attendance and punctuality to keep up with lessons.',
  'Parents are requested to guide {name} in managing study time and completing assignments at home.'
];

const I = {
  wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><path d="M16 15h2"/><path d="M6 6l9-3 2 3"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  chev:'<path d="M6 9l6 6 6-6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grades:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
  analysis:'<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/>',
  learners:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.5 3.5 5.2"/>',
  attendance:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8.5 15.5l2.2 2.2 4.8-4.8"/>',
  forms:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  repo:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  settings:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  items:'<path d="M10 6h10M10 12h10M10 18h10M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  classes:'<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 1h13v-3M8 7h7M8 11h5"/>',
  sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  print:'<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  drive:'<path d="M8 3h8l6 10-4 7H6l-4-7zM8 3l6 10M16 3l-6 10M2 13h20"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  left:'<path d="M15 5l-7 7 7 7"/>', right:'<path d="M9 5l7 7-7 7"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  broom:'<path d="M14 3l-4 9M7 12h8l2 9H5z"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  assess:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10.5h.01M11 10.5h5M8.5 14.5h.01M11 14.5h5M8 18l1.2 1.2L11.5 17"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  save:'<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v6h8V3M7 21v-7h10v7"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14M10 11v6M14 11v6"/>',
  book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  gate:'<path d="M3 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M2 21h20M11 12h.01M15 8h4a2 2 0 0 1 2 2v11"/><path d="M18 14l2 2-2 2"/>',
  pdf:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 16v-4h1.5a1.5 1.5 0 0 1 0 3H8M13 12v4h1a2 2 0 0 0 0-4z"/>'
};
M.ico = (n, style='') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${style?`style="${style}"`:''}>${I[n]||''}</svg>`;

M.NAV = [
  {id:'home', label:'Home', icon:'home', eyebrow:'Overview', title:'MASTRO'},
  {id:'attendance', label:'Attendance', icon:'attendance', eyebrow:'SeatCheck · seats, SF2, SF4, cleaning', title:'Attendance'},
  {id:'learners', label:'Learners', icon:'learners', eyebrow:'Roster & credentials checklist', title:'Learners'},
  {id:'grades', label:'Grades', icon:'grades', eyebrow:'Consolidated gradesheet', title:'Grades'},
  {id:'reading', label:'Reading', icon:'book', eyebrow:'BULIG · Phil-IRI reading monitoring', title:'Reading'},
  {id:'gatepass', label:'Gate Pass', icon:'gate', eyebrow:'Let learners out · print the pass · anecdotal record', title:'Gate Pass'},
  {id:'classes', label:'Classes', icon:'classes', eyebrow:'Electronic class records (ECR)', title:'Classes'},
  {id:'forms', label:'Forms', icon:'forms', eyebrow:'DepEd School Forms SF1–SF10', title:'Forms'},
  {id:'analysis', hidden:true, label:'Analysis', icon:'analysis', eyebrow:'Class analysis tools', title:'Analysis'},
  {id:'assess', label:'Assessments', icon:'assess', eyebrow:'Answer sheets · scan · scores', title:'Assessments'},
  {id:'items', hidden:true, label:'Item Analysis', icon:'items', eyebrow:'Summative tests & term examinations', title:'Item Analysis'},
  {id:'fund-hr', group:'funds', label:'Homeroom', icon:'wallet', eyebrow:'Funds · Homeroom contributions & receipts', title:'Homeroom Fund'},
  {id:'fund-spta', group:'funds', label:'SPTA', icon:'wallet', eyebrow:'Funds · SPTA contributions & receipts', title:'SPTA Fund'},
  {id:'repo', label:'Repository', icon:'repo', eyebrow:'Documents & files', title:'Repository'},
  {id:'settings', label:'Settings', icon:'settings', eyebrow:'School, backup & data', title:'Settings'}
];
M.TABBAR = ['home','attendance','assess','learners'];

/* ---------------- helpers ---------------- */
const $ = M.$ = (s, el = document) => el.querySelector(s);
M.$$ = (s, el = document) => [...el.querySelectorAll(s)];
M.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
M.uid = (p='id') => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
M.isNum = (v) => typeof v === 'number' && isFinite(v);
M.r2 = (n) => Math.round(n * 100) / 100;
M.fmt = (n, d = 2) => M.isNum(n) ? (Number.isInteger(n) ? String(n) : n.toFixed(d)) : '—';
M.gradeTxt = (n) => M.isNum(n) ? String(M.r2(n)) : '';
M.normName = (s) => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
M.initials = (name) => { const [l,f] = String(name).split(','); return f!==undefined ? ((f||'').trim()[0]||'') + ((l||'').trim()[0]||'') : String(name).trim().slice(0,2); };
M.toast = (msg) => { const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(M.toast._t); M.toast._t=setTimeout(()=>t.classList.remove('show'),2400); };
M.fmtBytes = (b) => { if(!b) return '0 KB'; const u=['B','KB','MB','GB']; let i=0; while(b>=1024&&i<3){b/=1024;i++;} return b.toFixed(i?1:0)+' '+u[i]; };
// local-date helpers (YYYY-MM-DD, never UTC-shifted)
M.iso = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
M.today = () => M.iso(new Date());
M.parse = (s) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
M.addDays = (s, n) => { const d = M.parse(s); d.setDate(d.getDate()+n); return M.iso(d); };
M.mondayOf = (s) => { const d = M.parse(s); const w = (d.getDay()+6)%7; d.setDate(d.getDate()-w); return M.iso(d); };
M.longDate = (s) => M.parse(s).toLocaleDateString(undefined,{weekday:'short', month:'short', day:'numeric', year:'numeric'});
M.monthName = (ym) => { const [y,m] = ym.split('-').map(Number); return new Date(y, m-1, 1).toLocaleDateString('en-US',{month:'long', year:'numeric'}); };
M.ageOn = (birthday, onISO) => { if(!birthday) return ''; const b = M.parse(birthday), o = M.parse(onISO||M.today()); let a = o.getFullYear()-b.getFullYear(); if(o.getMonth()<b.getMonth() || (o.getMonth()===b.getMonth() && o.getDate()<b.getDate())) a--; return a>0&&a<100 ? a : ''; };
M.syStart = (sy) => Number((String(sy).match(/\d{4}/)||[new Date().getFullYear()])[0]);
// SY month index (0=Jun … 10=Apr) → "YYYY-MM"
M.syMonthKey = (sy, i) => { const y = M.syStart(sy) + (i >= 7 ? 1 : 0); const m = ((5 + i) % 12) + 1; return `${y}-${String(m).padStart(2,'0')}`; };
M.downloadBlob = (blob, name) => { const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href), 8000); };
M.slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'item';

// resize an uploaded image (logos) so it fits in browser storage
M.shrinkImage = (file, max) => new Promise((res, rej) => {
  const fr = new FileReader(); fr.onerror = rej;
  fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
    const k = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas');
    cv.width = Math.round(im.width*k); cv.height = Math.round(im.height*k); const cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, cv.width, cv.height);
    // trim empty (white / transparent) borders so the seal fills its box
    try { const d = cx.getImageData(0, 0, cv.width, cv.height).data; let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
      for(let y=0;y<cv.height;y++) for(let x=0;x<cv.width;x++){ const i = (y*cv.width + x)*4; if(d[i+3] > 20 && (d[i] < 240 || d[i+1] < 240 || d[i+2] < 240)){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } }
      if(x1 > x0 && y1 > y0 && (x1-x0+1 < cv.width - 4 || y1-y0+1 < cv.height - 4)){ const t = document.createElement('canvas'); t.width = x1-x0+3; t.height = y1-y0+3; t.getContext('2d').drawImage(cv, x0-1, y0-1, t.width, t.height, 0, 0, t.width, t.height); return res(t.toDataURL('image/png')); } } catch(e){}
    res(cv.toDataURL('image/png')); }; im.src = fr.result; };
  fr.readAsDataURL(file);
});
/* lazy-load a vendor script (works offline once the service worker has cached it) */
const _loaded = {};
M.loadScript = (src) => _loaded[src] || (_loaded[src] = new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete _loaded[src]; rej(new Error('Could not load '+src)); }; document.head.appendChild(s);
}));

/* ---------------- state ---------------- */
function defaultState(){
  const seed = JSON.parse(JSON.stringify(window.MASTRO_SEED));
  const S = {
    v:2,
    settings:{
      school:'IMPALUTAO INTEGRATED SCHOOL', schoolId:'500246', address:'Impalutao, Impasugong, Bukidnon',
      region:'Region X – Northern Mindanao · Schools Division of Bukidnon',
      regionName:'REGION X – NORTHERN MINDANAO', division:'SCHOOLS DIVISION OF BUKIDNON',
      district:'District of Impasugong I', municipality:'Impasugong, Bukidnon',
      adviser:seed.adviser, head:seed.head, headTitle:'School Principal II',
      driveUrl:M.DRIVE_DEFAULT, theme:'auto',
      links:[{label:'MASTRO Drive folder', url:M.DRIVE_DEFAULT}],
      checkItems: JSON.parse(JSON.stringify(M.CHECK_DEFAULT)),
      calendar: JSON.parse(JSON.stringify(M.CAL_DEFAULT)),
      myComments: [],
      logos: {deped:'', division:'', school:''}
    },
    classes:[seed],
    activeClassId:seed.id,
    att:null,
    ui:{}
  };
  if(window.MASTRO_SEATCHECK) S.att = JSON.parse(JSON.stringify(window.MASTRO_SEATCHECK));
  return S;
}
function migrate(S){
  const d = defaultState();
  S.settings = Object.assign({}, d.settings, S.settings||{});
  if(!Array.isArray(S.settings.checkItems) || !S.settings.checkItems.length) S.settings.checkItems = d.settings.checkItems;
  if(!S.settings.calendar || !S.settings.calendar.off) S.settings.calendar = d.settings.calendar;
  if(!Array.isArray(S.settings.myComments)) S.settings.myComments = [];
  S.ia = Array.isArray(S.ia) ? S.ia : [];
  S.ecr = Array.isArray(S.ecr) ? S.ecr : [];
  S.bow = Array.isArray(S.bow) ? S.bow : [];
  S.asm = Array.isArray(S.asm) ? S.asm : [];
  S.settings.logos = Object.assign({deped:'', division:'', school:''}, S.settings.logos||{});
  S.ui = Object.assign({term:'1', subject:'GA', sex:'all', gradesTerm:'1', attTab:'seats', lfilter:'all'}, S.ui||{});
  S.classes.forEach(c => {
    c.grades = c.grades || {'1':{},'2':{},'3':{}};
    c.checklist = c.checklist || {};
    c.sf9 = Object.assign({days:{}, abs:{}, comments:{}, cert:false, layout:'duplex'}, c.sf9||{});
  });
  if(!S.att) S.att = d.att || {sections:[], current:null, school:{id:S.settings.schoolId, name:S.settings.school, year:''}};
  M.normalizeAtt(S.att);
  return S;
}
M.normalizeAtt = (A) => {
  A.sections = A.sections || [];
  A.school = A.school || {};
  A.sections.forEach(s => {
    s.rows = s.rows||5; s.cols = s.cols||8; s.students = s.students||{}; s.att = s.att||{};
    s.seats = s.seats || []; while(s.seats.length < s.rows*s.cols) s.seats.push(null);
    s.clean = s.clean || {tasks:[], weeks:{}, log:[]}; s.clean.tasks = s.clean.tasks||[]; s.clean.weeks = s.clean.weeks||{}; s.clean.log = s.clean.log||[];
    s.sf2 = s.sf2 || {grade:'', section:s.name};
  });
  if(!A.current && A.sections[0]) A.current = A.sections[0].id;
};
/* ---------------- saving (v6.19) ----------------
   The class data is kept in TWO places on this device:
     IndexedDB  — the main copy, with plenty of room (hundreds of MB)
     localStorage — a quick copy (Safari allows only about 5 MB; it is dropped when full)
   Every save stamps M.S.savedAt; when MASTRO opens, the newer copy wins. */
M.storage = {idb:false, local:true, blocked:false, error:null};
const WHERE_KEY = M.KEY + '.where';   // set once the quick copy no longer fits, so a missing copy is never mistaken for "no data"
let _pendingRaw = null;
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Storage took too long')), ms))]);
M.prepareStorage = async () => {
  let local = null; try { local = JSON.parse(localStorage.getItem(M.KEY)); } catch(e){}
  try {
    const rec = await withTimeout(idbGet('state', 'main'), 4000);
    M.storage.idb = true;
    if(rec && rec.json){ const s = JSON.parse(rec.json); if(!local || !local.classes || (s.savedAt || 0) > (local.savedAt || 0)) _pendingRaw = s; }
  } catch(e){
    M.storage.idb = false; M.storage.error = e;
    // the data lives only in IndexedDB and it could not be opened: never start over with sample data (it would overwrite nothing, but would look empty and invite re-entering)
    let where = null; try { where = localStorage.getItem(WHERE_KEY); } catch(_){}
    if((!local || !local.classes) && where === 'idb') M.storage.blocked = true;
  }
  if(navigator.storage && navigator.storage.persist) navigator.storage.persist().then(p => { M.storage.persisted = p; }).catch(()=>{});
};
M.start = async () => {
  await M.prepareStorage().catch(()=>{});
  M.boot();
  if(M.storage.blocked) alert('MASTRO could not open the records saved on this device.\n\nNothing has been deleted. Close MASTRO completely (and any other MASTRO tab), then open it again. If this keeps happening, restore your latest backup file in Settings.');
  else M.dailySnapshot();
};
M.load = (raw) => {
  let S = raw || _pendingRaw; _pendingRaw = null;
  if(!S){ try { S = JSON.parse(localStorage.getItem(M.KEY)); } catch(e) { S = null; } }
  const fresh = !S || !S.classes;
  if(fresh) S = defaultState();
  M.S = migrate(S);
  // Assessments are now AI test papers: drop the old answer-sheet scanning records
  M.S.asm = (M.S.asm || []).filter(a => a && a.v === 2);
  if(M.S.settings && (!M.S.settings.headTitle || /^school head$/i.test(M.S.settings.headTitle.trim()))) M.S.settings.headTitle = 'School Principal II';
  { const st = M.S.settings; const old = (u) => !u || M.DRIVE_OLD.some(id => String(u).includes(id));
    if(old(st.driveUrl)) st.driveUrl = M.DRIVE_DEFAULT; (st.links || []).forEach(l => { if(M.DRIVE_OLD.some(id => String(l.url).includes(id))) l.url = M.DRIVE_DEFAULT; }); }
  if(M.ensureBuiltinBOW) M.ensureBuiltinBOW();
  M.autoLinkSections();
  if(fresh){ const sec = M.sectionFor(M.cls()); if(sec) M.S.att.current = sec.id; }
  M.save();
};
const FULL_MSG = 'Could not save — this device is out of storage. Back up everything now (Settings).';
M.save = () => {
  if(M.storage.blocked) return;           // the real records could not be opened: do not save over them
  M.S.savedAt = Date.now();
  let json; try { json = JSON.stringify(M.S); } catch(e){ M.toast('Could not save: ' + e.message); return; }
  let localOk = true;
  try { localStorage.setItem(M.KEY, json); } catch(e){
    localOk = false;
    // an old, smaller copy would look "newer" than nothing — remove it so IndexedDB is the only copy
    try { localStorage.removeItem(M.KEY); localStorage.setItem(WHERE_KEY, 'idb'); } catch(_){}
  }
  M.storage.local = localOk;
  if(M.storage.idb) writeState(json, localOk); else if(!localOk) M.toast(FULL_MSG);
};
let _busy = false, _next = null;
function writeState(json, localOk){
  if(_busy){ _next = [json, localOk]; return; }   // only the latest state needs writing
  _busy = true;
  idbPut('state', {id:'main', json, at:Date.now()})
    .then(() => { M.storage.error = null; }, e => { M.storage.error = e; if(!localOk) M.toast(FULL_MSG); })
    .then(() => { _busy = false; if(_next){ const n = _next; _next = null; writeState(n[0], n[1]); } });
}
M.reset = () => { M.snapshot('Before reset to sample data'); M.S = migrate(defaultState()); M.autoLinkSections(); const sec = M.sectionFor(M.cls()); if(sec) M.S.att.current = sec.id; M.save(); };
M.cls = () => M.S.classes.find(c => c.id === M.S.activeClassId) || M.S.classes[0];
M.className = (c) => `Grade ${c.grade} – ${c.section}`;
M.checkItems = () => M.S.settings.checkItems;

/* ---------------- school calendar ---------------- */
M.cal = () => M.S.settings.calendar;
M.offReason = (d) => (M.cal().off||{})[d] || '';
M.isWeekday = (d) => { const w = M.parse(d).getDay(); return w>0 && w<6; };
M.inSY = (d) => { const c = M.cal(); return (!c.start || d >= c.start) && (!c.end || d <= c.end); };
M.isSchoolDay = (d) => M.isWeekday(d) && M.inSY(d) && !M.offReason(d);
M.weekdaysOfMonth = (ym) => { const [y,m] = ym.split('-').map(Number); const out = []; const d = new Date(y, m-1, 1); while(d.getMonth()===m-1){ const x = M.iso(d); if(M.isWeekday(x) && M.inSY(x)) out.push(x); d.setDate(d.getDate()+1); } return out; };
M.schoolDaysOfMonth = (ym) => M.weekdaysOfMonth(ym).filter(d => !M.offReason(d));
// class days that have already happened (used by SF2 / SF4 / SF9)
M.classDays = (s, ym) => { const t = M.today(); return M.schoolDaysOfMonth(ym).filter(d => d <= t); };
M.firstFridayJune = (sy) => { const d = new Date(M.syStart(sy), 5, 1); while(d.getDay()!==5) d.setDate(d.getDate()+1); return M.iso(d); };

/* ---------------- names ---------------- */
M.splitName = (name) => { const [last, rest=''] = String(name).split(','); const g = rest.trim().split(/\s+/).filter(Boolean); return {last:last.trim(), given:g}; };
// "LAST, FIRST MIDDLE" → "FIRST LAST" (drops the middle name when there are 2+ given names)
// name parts for SF10 and other forms: confirmed parts (from SF1 or the user) win; otherwise a guess that is flagged
const EXT_RE = /\s+(JR\.?|SR\.?|II|III|IV|V)$/i;
M.nameParts = (l) => {
  if(l && l.np && (l.np.first || l.np.last)) return {last: l.np.last || '', first: l.np.first || '', middle: l.np.middle || '', ext: l.np.ext || '', sure: !!l.np.verified, src: l.np.src || 'you'};
  let {last, given} = M.splitName(l ? l.name : ''); let ext = '';
  const lm = last.match(EXT_RE); if(lm){ ext = lm[1].toUpperCase(); last = last.replace(EXT_RE, ''); }
  if(given.length && /^(JR\.?|SR\.?|II|III|IV|V)$/i.test(given[given.length-1])){ ext = given.pop().toUpperCase(); }
  // 3+ given words → last word is the middle name; exactly 2 → could be two first names, so ask
  const first = given.length > 1 ? given.slice(0, -1).join(' ') : given.join(' '); const middle = given.length > 1 ? given[given.length-1] : '';
  return {last, first, middle, ext, sure: given.length <= 1, src: 'guess'};
};
M.shortName = (name) => { const {last, given} = M.splitName(name); if(!given.length) return last; const first = given.length > 1 ? given.slice(0,-1) : given; return first.join(' ') + ' ' + last; };
M.firstName = (name) => { const {given} = M.splitName(name); return (given.length > 1 ? given.slice(0,-1) : given).join(' ') || name; };
const _lev = (a,b) => { let p=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ const c=[i]; for(let j=1;j<=b.length;j++) c.push(Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]))); p=c; } return p[b.length]; };
M.sim = (a,b) => { a = M.normName(a); b = M.normName(b); return 1 - _lev(a,b)/Math.max(a.length,b.length,1); };
// family-name and first-name similarity (0–1); tolerant of a missing middle name on either side
M.nameMatch = (a, b) => {
  const A = M.splitName(a), B = M.splitName(b);
  const variants = (g) => { const v = [g.join(' ')]; if(g.length > 1) v.push(g.slice(0,-1).join(' ')); if(g.length) v.push(g[0]); return v; };
  let first = 0; variants(A.given).forEach(x => variants(B.given).forEach(y => { first = Math.max(first, M.sim(x, y)); }));
  return {last: M.sim(A.last, B.last), first, score: (M.sim(A.last, B.last) + first) / 2};
};

/* ---------------- grade computation (matches the Excel formulas) ---------------- */
M.mapeh = (g) => { const v=['Music & Arts','PE & Health'].map(k=>g[k]).filter(M.isNum); return v.length ? Math.round(v.reduce((a,b)=>a+b,0)/v.length) : null; };   // whole number, like the report card
// every grade MASTRO shows — learner grades, averages, means, medians — is a whole number
M.fg = (v) => M.isNum(v) ? String(Math.round(v)) : '—';
M.descriptor = (ga) => { if(!M.isNum(ga)) return ''; const r = Math.round(ga); return r>=90?'Advancing':r>=80?'Benchmarking':r>=75?'Connecting':r>=65?'Developing':'Emerging'; };
M.termRow = (c, term, lid) => {
  const g = (c.grades[term]||{})[lid] || {};
  const row = {};
  M.RAW.forEach(k => row[k] = M.isNum(g[k]) ? g[k] : null);
  row.MAPEH = M.mapeh(g);
  const areas = M.AREAS.map(k => row[k]);
  row.GA = areas.every(M.isNum) ? Math.round(areas.reduce((a,b)=>a+b,0)/8) : null;
  row.desc = M.descriptor(row.GA);
  row.filled = areas.filter(M.isNum).length;
  return row;
};
M.termsWithData = (c) => ['1','2','3'].filter(t => Object.values(c.grades[t]||{}).some(g => Object.values(g).some(M.isNum)));
M.finalRow = (c, lid) => {
  const rows = M.termsWithData(c).map(t => M.termRow(c, t, lid));
  const row = {};
  [...M.RAW,'MAPEH'].forEach(k => { const v = rows.map(r=>r[k]).filter(M.isNum); row[k] = v.length ? Math.round(v.reduce((a,b)=>a+b,0)/v.length) : null; });
  const areas = M.AREAS.map(k=>row[k]);
  row.GA = areas.every(M.isNum) ? Math.round(areas.reduce((a,b)=>a+b,0)/8) : null;
  row.desc = M.descriptor(row.GA);
  row.filled = areas.filter(M.isNum).length;
  return row;
};
M.rowFor = (c, term, lid) => term === 'F' ? M.finalRow(c, lid) : M.termRow(c, term, lid);
M.sortedLearners = (c) => [...c.learners].sort((a,b) => (a.sex===b.sex?0:(a.sex==='M'?-1:b.sex==='M'?1:a.sex==='F'?-1:1)) || a.name.localeCompare(b.name));
M.latestTerm = (c) => { const t = M.termsWithData(c); return t.length ? t[t.length-1] : '1'; };
// grade status for checklist: 'done' (all 8 areas), 'part', or ''
M.termStatus = (c, t, lid) => { const f = M.termRow(c, t, lid).filled; return f===8 ? 'done' : f>0 ? 'part' : ''; };
M.isTransferee = (l) => !!l && l.status === 'TI';

/* ---------------- learner status ---------------- */
M.STATUS = {
  TO:{label:'Transferred Out', short:'T/O', cls:'red'},
  SARDO:{label:'SARDO (at risk of dropping out)', short:'SARDO', cls:'gold'},
  NLP:{label:'No Longer Participating', short:'NLP', cls:'red'},
  DO:{label:'Dropped Out', short:'DO', cls:'red'},
  TI:{label:'Transferred In', short:'T/I', cls:'green'}
};
// T/O, NLP and DO are left out of class statistics; SARDO stays in (still enrolled) but is flagged everywhere
M.counted = (l) => !l || !['TO','NLP','DO'].includes(l.status);
M.statusChip = (l, small) => { const st = l && M.STATUS[l.status]; return st ? `<span class="chip ${st.cls} st-chip" title="${M.esc(st.label)}${l.statusDate?' · '+M.esc(l.statusDate):''}${l.statusNote?' · '+M.esc(l.statusNote):''}" style="${small?'font-size:10px;padding:1px 7px':''}">${st.short}</span>` : ''; };
M.statusSummary = (c) => { const out = {}; Object.keys(M.STATUS).forEach(k => out[k] = c.learners.filter(l => l.status===k)); return out; };
M.excludedNote = (c) => { const x = c.learners.filter(l => !M.counted(l)); const sardo = c.learners.filter(l => l.status==='SARDO');
  if(!x.length && !sardo.length && !c.learners.some(l => l.status==='TI')) return '';
  const ti = c.learners.filter(l => l.status==='TI');
  if(!x.length && !sardo.length && ti.length) return `<div class="card status-note"><div class="flag"><span class="dot" style="background:var(--green-2)"></span><div><b>${ti.length} transferee(s)</b> (Transferred In, counted): ${ti.map(l=>M.esc(l.name)+(l.statusDate?' · '+M.esc(l.statusDate):'')).join(', ')}</div></div></div>`;
  return `<div class="card status-note">${ti.length?`<div class="flag"><span class="dot" style="background:var(--green-2)"></span><div><b>${ti.length} transferee(s)</b> (Transferred In, counted): ${ti.map(l=>M.esc(l.name)).join(', ')}</div></div>`:''}${x.length?`<div class="flag"><span class="dot red"></span><div><b>${x.length} learner(s) left out of these statistics</b> — ${x.map(l=>`${M.esc(l.name)} ${M.statusChip(l,1)}`).join(', ')}</div></div>`:''}${sardo.length?`<div class="flag"><span class="dot"></span><div><b>SARDO (included, needs monitoring):</b> ${sardo.map(l=>M.esc(l.name)).join(', ')}</div></div>`:''}</div>`; };

/* ---------------- statistics ---------------- */
M.stats = (values) => {
  const v = values.filter(M.isNum).sort((a,b)=>a-b);
  const n = v.length;
  if(!n) return {n:0};
  const sum = v.reduce((a,b)=>a+b,0), mean = sum/n;
  const median = n%2 ? v[(n-1)/2] : (v[n/2-1]+v[n/2])/2;
  const freq = {}; v.forEach(x => { const k = Math.round(x); freq[k]=(freq[k]||0)+1; });
  const top = Math.max(...Object.values(freq));
  const modes = top > 1 ? Object.keys(freq).filter(k=>freq[k]===top).map(Number).sort((a,b)=>a-b) : [];
  const sd = Math.sqrt(v.reduce((a,x)=>a+(x-mean)**2,0)/n);
  const passed = v.filter(x => Math.round(x) >= M.PASS).length;
  return {n, mean, median, modes, modeFreq:top, sd, min:v[0], max:v[n-1], range:v[n-1]-v[0], passed, passRate:passed/n*100, values:v};
};
M.modeText = (s) => !s.n ? '—' : s.modes.length ? (s.modes.length>3 ? s.modes.slice(0,3).join(', ')+'…' : s.modes.join(', ')) : 'None';
M.valuesFor = (c, term, key, sex='all') => M.sortedLearners(c).filter(l => M.counted(l) && (sex==='all' || l.sex===sex)).map(l => ({l, v: M.rowFor(c, term, l.id)[key]})).filter(x => M.isNum(x.v));

/* ---------------- credentials checklist ---------------- */
M.missingFor = (c, lid) => M.checkItems().filter(it => !((c.checklist[lid]||{})[it.id]));
/* automatic ticks in the credentials checklist:
   SF10 — Term 1–3 grades complete (they then show in the SF10 form); Old Form 137 — SF10 request marked Received (Forms → SF1) */
M.checkItemId = (re) => { const it = (M.checkItems() || []).find(x => re.test(x.label) || re.test(x.short || '')); return it ? it.id : null; };
M.autoChecklist = (c) => { if(!c) return 0; const sf10 = M.checkItemId(/sf\s*-?\s*10|form\s*137\s*\(sf/i); let n = 0; c.checklist = c.checklist || {};
  if(sf10) c.learners.forEach(l => { if(!M.counted(l)) return; const cl = c.checklist[l.id] = c.checklist[l.id] || {};
    if(!cl[sf10] && ['1','2','3'].every(t => M.termStatus(c, t, l.id) === 'done')){ cl[sf10] = M.today(); (c.autoTicks = c.autoTicks || {})[l.id + ':' + sf10] = 1; n++; } });
  if(n) M.save(); return n; };
M.checkSummary = (c) => {
  const items = M.checkItems();
  const per = items.map(it => ({it, done: c.learners.filter(l => (c.checklist[l.id]||{})[it.id]).length}));
  const missing = M.sortedLearners(c).map(l => ({l, miss: M.missingFor(c, l.id)})).filter(x => x.miss.length);
  return {items, per, missing, total:c.learners.length};
};

/* ---------------- SeatCheck ↔ class linking ---------------- */
function lev(a,b){ let p=[...Array(b.length+1).keys()]; for(let i=1;i<=a.length;i++){ const c=[i]; for(let j=1;j<=b.length;j++) c.push(Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]))); p=c; } return p[b.length]; }
const sim = (a,b) => 1 - lev(a,b)/Math.max(a.length,b.length,1);
const toks = (s) => String(s).toLowerCase().replace(/[^a-z ]/g,'').split(/\s+/).filter(Boolean);
// match nickname-style SeatCheck names to full learner names; returns {sid: lid}
M.matchStudents = (section, c) => {
  const used = new Set(Object.values(section.students).map(s=>s.lid).filter(Boolean));
  const pairs = [];
  Object.entries(section.students).forEach(([sid, st]) => {
    if(st.lid) return;
    let nt = toks(st.name), ini = null;
    if(nt.length>1 && nt[nt.length-1].length===1){ ini = nt.pop(); }
    const n = nt.join('');
    c.learners.forEach(L => {
      if(used.has(L.id)) return;
      const [last, first=''] = L.name.split(',');
      const g = toks(first); let best = 0;
      for(let i=0;i<g.length;i++) for(let j=i+1;j<=g.length;j++) best = Math.max(best, sim(n, g.slice(i,j).join('')));
      if(ini) best += (toks(last)[0]||'')[0]===ini ? .15 : -.3;
      if(st.sex && L.sex && st.sex!==L.sex) best -= .1;
      pairs.push([best, sid, L.id]);
    });
  });
  pairs.sort((a,b)=>b[0]-a[0]);
  const us = new Set(), out = {};
  pairs.forEach(([s,sid,lid]) => { if(s<0.6 || us.has(sid) || used.has(lid)) return; us.add(sid); used.add(lid); out[sid]=lid; });
  return out;
};
M.autoLinkSections = () => {
  const A = M.S.att; if(!A) return;
  A.sections.forEach(sec => {
    if(sec.classId===undefined){ const c = M.S.classes.find(c => M.normName(c.section) === M.normName(sec.name)); if(c) sec.classId = c.id; }
    const c = M.S.classes.find(x => x.id === sec.classId);
    if(!c) return;
    Object.entries(M.matchStudents(sec, c)).forEach(([sid,lid]) => sec.students[sid].lid = lid);
  });
};
M.sectionFor = (c) => (M.S.att && M.S.att.sections || []).find(s => s.classId === c.id);
M.sidFor = (sec, lid) => sec ? Object.keys(sec.students).find(sid => sec.students[sid].lid === lid) : null;

/* ---------------- IndexedDB ----------------
   docs      uploaded documents, templates and ECR files
   state     the class data (one record, id 'main')                     — v6.19
   snaps     restore points: date, label, size                          — v6.19
   snapdata  the saved class data of each restore point (same id)       — v6.19 */
let _db, _dbP;
function db(){
  if(_db) return Promise.resolve(_db);
  return _dbP || (_dbP = new Promise((res, rej) => {
    const r = indexedDB.open('mastro', 2);
    r.onupgradeneeded = () => { const d = r.result;
      ['docs', 'state', 'snaps', 'snapdata'].forEach(n => { if(!d.objectStoreNames.contains(n)) d.createObjectStore(n, {keyPath:'id'}); }); };
    r.onsuccess = () => { _db = r.result; _db.onversionchange = () => { _db.close(); _db = null; _dbP = null; }; res(_db); };
    r.onerror = () => { _dbP = null; rej(r.error); };
    r.onblocked = () => { _dbP = null; rej(new Error('Another MASTRO window is open — close it and reopen MASTRO')); };
  }));
}
async function tx(stores, mode, fn){
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(stores, mode);
    const out = fn(t);
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error || new Error('Not saved (storage full?)'));   // a full disk aborts the transaction
  });
}
const idbGet = (store, id) => tx(store, 'readonly', t => t.objectStore(store).get(id));
const idbAll = (store) => tx(store, 'readonly', t => t.objectStore(store).getAll());
const idbPut = (store, v) => tx(store, 'readwrite', t => t.objectStore(store).put(v));
M.docsAll = () => idbAll('docs');
M.docGet = (id) => idbGet('docs', id);
M.docPut = (d) => idbPut('docs', d);
M.docDel = (id) => tx('docs', 'readwrite', t => t.objectStore('docs').delete(id));

/* ---------------- restore points ----------------
   A copy of the class data is kept automatically at the start of each day and
   before every big change (SF1, score upload, SeatCheck import, restore, reset, deleting a class).
   The newest 20 are kept. Uploaded documents are not part of a restore point (they are never replaced by those changes). */
M.SNAP_MAX = 20;
M.snapshot = (label, extra) => {
  if(!M.storage.idb || !M.S || M.storage.blocked) return Promise.resolve(null);
  let json; try { json = JSON.stringify(M.S); } catch(e){ return Promise.resolve(null); }   // taken NOW, before the change is made
  const meta = {id:M.uid('rp'), at:new Date().toISOString(), day:M.today(), label:String(label || 'Restore point'), size:json.length, ...(extra || {})};
  return tx(['snaps', 'snapdata'], 'readwrite', t => { t.objectStore('snaps').put(meta); t.objectStore('snapdata').put({id:meta.id, json}); })
    .then(() => M.snapshots()).then(all => {
      const old = all.slice(M.SNAP_MAX);
      return old.length ? tx(['snaps', 'snapdata'], 'readwrite', t => old.forEach(x => { t.objectStore('snaps').delete(x.id); t.objectStore('snapdata').delete(x.id); })) : null;
    }).then(() => meta).catch(() => null);
};
M.snapshots = () => idbAll('snaps').then(L => L.sort((a, b) => a.at < b.at ? 1 : -1)).catch(() => []);
M.snapState = (id) => idbGet('snapdata', id).then(x => { if(!x || !x.json) throw new Error('This restore point is missing'); return JSON.parse(x.json); });
M.snapRestore = async (id) => {
  const meta = (await M.snapshots()).find(x => x.id === id); const state = await M.snapState(id);
  await M.snapshot('Before going back to ' + (meta ? new Date(meta.at).toLocaleString() : 'a restore point'));
  M.load(state);
};
M.snapDelete = (id) => tx(['snaps', 'snapdata'], 'readwrite', t => { t.objectStore('snaps').delete(id); t.objectStore('snapdata').delete(id); });
M.dailySnapshot = async () => { const all = await M.snapshots(); if(!all.some(x => x.day === M.today() && x.auto)) await M.snapshot('Start of the day', {auto:true}); };

/* ---------------- device status (for Home and Settings) ---------------- */
M.isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
M.isInstalled = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
M.storageInfo = async () => { const out = {idb:M.storage.idb, local:M.storage.local, error:M.storage.error, persisted:M.storage.persisted};
  try { if(navigator.storage && navigator.storage.estimate){ const e = await navigator.storage.estimate(); out.usage = e.usage; out.quota = e.quota; } } catch(e){}
  try { if(navigator.storage && navigator.storage.persisted) out.persisted = await navigator.storage.persisted(); } catch(e){}
  return out; };

/* ---------------- modal ---------------- */
M.modal = (title, html, onMount, wide) => {
  $('#modalTitle').textContent = title; $('#modalBody').innerHTML = html;
  $('#modalWrap').hidden = false; $('#modalWrap .modal').classList.toggle('wide', !!wide);
  if(onMount) onMount($('#modalBody'));
};
M.closeModal = () => { $('#modalWrap').hidden = true; $('#modalBody').innerHTML=''; if(M.onModalClose){ const f = M.onModalClose; M.onModalClose = null; f(); } };

/* ---------------- print ---------------- */
// logo size (%) from Settings / SF9 Options scales the seals on every printout
M.logoScale = (k) => Math.max(0.5, Math.min(2.2, ((M.S.settings.logoSize || {})[k] || 100) / 100));
M.sealsHtml = () => { const lg = M.S.settings.logos||{}; const st = (k) => `style="--ls:${M.logoScale(k)}"`;
  return {l: lg.deped ? `<img class="seal" ${st('deped')} src="${lg.deped}" alt="DepEd seal">` : '<span class="seal"></span>', r: lg.school ? `<img class="seal" ${st('school')} src="${lg.school}" alt="School seal">` : '<span class="seal"></span>'}; };
M.printHeader = (title) => {
  const s = M.S.settings; const sl = M.sealsHtml();
  return `<div class="p-headrow">${sl.l}<div class="p-head"><div>Republic of the Philippines</div><div class="b">Department of Education</div><div>${M.esc(s.region)}</div><div class="b">${M.esc(s.school)}</div><div>${M.esc(s.address)}</div></div>${sl.r}</div><div class="p-title">${M.esc(title)}</div>`;
};
M.headTitle = () => { const t = (M.S.settings.headTitle||'').trim(); return !t || /^school head$/i.test(t) ? 'School Principal II' : t; };
M.printSign = (c, left='Prepared by:', right='Noted by:') => { const s = M.S.settings; return `<div class="p-sign"><div>${left}<div class="nm">${M.esc(c.adviser)}</div><div>Class Adviser</div></div><div>${right}<div class="nm">${M.esc(c.head||s.head)}</div><div>${M.esc(M.headTitle())}</div></div></div>`; };
/* ---------------- printing: every printout uses 0.3 in margins on all sides ---------------- */
M.PRINT_MARGIN_IN = 0.3; M.PRINT_MARGIN_MM = 7.62;
M.PAPERS = {A4:[210, 297], A5:[148, 210], FOLIO:[215.9, 330.2], LEGAL:[215.9, 355.6], LETTER:[215.9, 279.4]};
// "@page{size:A4 landscape;margin:7mm}" → paper size in mm + orientation (margins come from M.PRINT_MARGIN_IN)
const parsePage = (pageCss) => { const m = String(pageCss || '').match(/size:\s*([^;}]+)/i); const sz = m ? m[1].trim() : 'A4';
  let w, h; const mm = sz.match(/([\d.]+)\s*(mm|in)\s+([\d.]+)\s*(mm|in)/i);
  if(mm){ w = +mm[1] * (mm[2] === 'in' ? 25.4 : 1); h = +mm[3] * (mm[4] === 'in' ? 25.4 : 1); }
  else { const key = (sz.match(/A4|A5|letter|legal|folio/i) || ['A4'])[0].toUpperCase(); [w, h] = M.PAPERS[key] || M.PAPERS.A4; if(/landscape/i.test(sz)) [w, h] = [h, w]; }
  return {w, h}; };
// Month picker that works in every browser (Safari on Mac has no <input type="month">): ‹ [select] › — the select keeps the id and its value is YYYY-MM
M.monthInput = (id, ym, style = '') => { ym = ym || M.today().slice(0, 7); const [ty, tm] = M.today().slice(0, 7).split('-').map(Number); const opts = [];
  for(let k = -30; k <= 4; k++){ const d = new Date(ty, tm - 1 + k, 1); opts.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); }
  if(!opts.includes(ym)) opts.push(ym); opts.sort();
  return `<span class="mpick" style="${style}"><button type="button" class="icon-btn" data-mstep="-1" title="Previous month">‹</button><select class="input" id="${id}">${opts.map(o => `<option value="${o}" ${o === ym ? 'selected' : ''}>${M.monthName(o)}</option>`).join('')}</select><button type="button" class="icon-btn" data-mstep="1" title="Next month">›</button></span>`; };
document.addEventListener('click', e => { const b = e.target.closest('.mpick [data-mstep]'); if(!b) return; const sel = b.parentElement.querySelector('select'); const i = sel.selectedIndex + +b.dataset.mstep;
  if(i < 0 || i >= sel.options.length) return; sel.selectedIndex = i; sel.dispatchEvent(new Event('change', {bubbles: true})); });
M.pageCss = (paper = 'A4', landscape = false) => { let [w, h] = M.PAPERS[paper] || M.PAPERS.A4; if(landscape) [w, h] = [h, w]; return `@page{size:${w}mm ${h}mm;margin:0.3in}`; };
// Safari (and some printers) print A4 layouts on US Letter, or add their own margins. Page boxes are therefore sized
// to fit BOTH A4 and Letter inside the print margins — so a sheet never spills onto a blank second page.
M.SAFE_LETTER = true;
M.printableMm = (pageCss) => { const p = parsePage(pageCss); let w = p.w, h = p.h;
  if(M.SAFE_LETTER && Math.abs(Math.min(w, h) - 210) < 1 && Math.abs(Math.max(w, h) - 297) < 1){ const land = w > h; w = Math.min(w, land ? 279.4 : 215.9); h = Math.min(h, land ? 215.9 : 279.4); }
  return [w - 2*M.PRINT_MARGIN_MM, h - 2*M.PRINT_MARGIN_MM]; };
// measure html exactly as it will print (print styles also apply to the hidden #printArea)
M.measurePrint = (html, widthMm) => { const a = $('#printArea'); const old = a.innerHTML; a.innerHTML = html; a.style.width = widthMm + 'mm'; a.classList.add('measuring');
  const r = {w: a.scrollWidth, h: a.scrollHeight}; a.classList.remove('measuring'); a.style.width = ''; a.innerHTML = old; return r; };
// print on one page: shrink the content to the printable area when it is too big
M.doPrintFit = (html, size = 'A4 landscape') => {
  const css = `@page{size:${size}}`; const [W, H] = M.printableMm(css); const px = 96 / 25.4;
  const m = M.measurePrint(html, W); const sw = Math.max(m.w, W*px);
  const k = Math.min(1, (W*px) / sw, (H*px - 3) / m.h);
  M.doPrint(`<div class="fitbox" style="width:${W}mm;height:${H - 0.5}mm;overflow:hidden"><div style="width:${sw}px;transform:scale(${k.toFixed(4)});transform-origin:0 0">${html}</div></div>`, css, {noFit:true});
};
// A4 pages (inside the print margins) holding 4 or 2 equal cells; each cell's content is designed at designW × designH mm and scaled to fit
M.quadPages = function(cells, designW, designH, per = 4, paper = 'A4', o = {}){
  const [PW, PH] = M.printableMm(M.pageCss(paper)); const pw = Math.floor(PW) - 0.5, ph = Math.floor(PH) - 0.5;
  const cw = per === 4 ? pw / 2 : pw, ch = ph / 2; const pad = o.pad != null ? o.pad : 1.2; const px = 96 / 25.4;
  const pos = per === 4 ? [[0,0],[cw,0],[0,ch],[cw,ch]] : [[0,0],[0,ch]];
  // every cell is scaled to fit its quarter (or half) and centred in it — nothing can run past the cut lines
  const cell = (html, j) => { let h = designH;
    if(o.measure){ const m = M.measurePrint(`<div style="width:${designW}mm">${html}</div>`, designW); h = Math.max(designH, m.h / px); }
    const k = Math.min(1, (cw - pad * 2) / designW, (ch - pad * 2) / h);
    const left = pos[j][0] + (cw - designW * k) / 2, top = pos[j][1] + (o.top ? pad : (ch - h * k) / 2);
    return `<div class="quad-cell" style="left:${left.toFixed(2)}mm;top:${top.toFixed(2)}mm;width:${(designW * k).toFixed(2)}mm;height:${(h * k).toFixed(2)}mm"><div style="width:${designW}mm;height:${h.toFixed(2)}mm;transform:scale(${k.toFixed(4)});transform-origin:0 0">${html}</div></div>`; };
  const pages = [];
  for(let i=0;i<cells.length;i+=per){ const chunk = cells.slice(i, i+per);
    pages.push(`<div class="quad-page" style="width:${pw}mm;height:${ph}mm">${per === 4 ? `<i class="cut v" style="left:${cw}mm"></i>` : ''}<i class="cut h" style="top:${ch}mm"></i>${chunk.map(cell).join('')}</div>`); }
  return pages.join('');
};
// printouts: learner names in bold, LRNs in red (every class roster + every class record roster is recognised)
M.emphRe = () => { const names = new Set(); const add = (n) => { n = String(n || '').trim().replace(/\s+/g, ' '); if(n.length >= 5 && /[a-z]/i.test(n)) names.add(n); };
  (M.S.classes || []).forEach(c => (c.learners || []).forEach(l => { add(l.name); const [last, rest] = String(l.name || '').split(','); if(rest && rest.trim()){ add(rest.trim() + ' ' + last.trim()); } }));
  (M.S.ecr || []).forEach(E => { Object.values(E.terms || {}).forEach(T => (T.learners || []).forEach(x => add(x.name))); const R = E.model && E.model.roster; if(R) [...(R.M || []), ...(R.F || [])].forEach(add); });
  const key = names.size + ':' + [...names].join('|').length; if(M.emphRe.k === key) return M.emphRe.re;
  const rx = (n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s*,\s*/g, ',\\s*').replace(/ /g, '\\s+');
  const list = [...names].sort((a, b) => b.length - a.length).map(rx);
  M.emphRe.k = key; M.emphRe.re = new RegExp(`${list.length ? `(${list.join('|')})|` : ''}(\\b\\d{12}\\b)`, 'gi'); if(!list.length) M.emphRe.re = new RegExp('((?!))|(\\b\\d{12}\\b)', 'g'); return M.emphRe.re; };
M.emphPrint = (html) => { if(!html || M.S.settings.emphPrint === false) return html;
  const re = M.emphRe(); const t = document.createElement('template'); t.innerHTML = html;
  const w = document.createTreeWalker(t.content, NodeFilter.SHOW_TEXT); const nodes = []; let n;
  while((n = w.nextNode())){ const pe = n.parentElement; if(!pe || /^(STYLE|SCRIPT|TEXTAREA)$/.test(pe.tagName) || pe.closest('.p-nm,.p-lrn,.no-emph')) continue; re.lastIndex = 0; if(re.test(n.nodeValue)) nodes.push(n); }
  nodes.forEach(nd => { const s = nd.nodeValue; const f = document.createDocumentFragment(); let last = 0; re.lastIndex = 0; let m;
    while((m = re.exec(s))){ if(!m[0]){ re.lastIndex++; continue; } if(m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
      const e = document.createElement(m[2] ? 'span' : 'b'); e.className = m[2] ? 'p-lrn' : 'p-nm'; e.textContent = m[0]; f.appendChild(e); last = m.index + m[0].length; }
    if(last < s.length) f.appendChild(document.createTextNode(s.slice(last))); nd.parentNode.replaceChild(f, nd); });
  return nodes.length ? t.innerHTML : html; };
// every printout is shown and printed at ~94% inside its page box, so nothing ever touches or crosses the paper's edge
M.SAFE_K = 0.94;
M.safePages = (html) => { html = M.emphPrint(html); if(!/class="(?:fitbox|quad-page)/.test(html)) return html;
  const d = document.createElement('div'); d.innerHTML = html;
  M.$$('.fitbox, .quad-page', d).forEach(p => { if(p.dataset.safe || p.parentElement.closest('.fitbox, .quad-page')) return; p.dataset.safe = '1';
    const w = document.createElement('div'); w.className = 'safe-k ' + (p.classList.contains('fitbox') ? 'sk-top' : 'sk-mid'); w.style.transform = `scale(${M.SAFE_K})`;
    while(p.firstChild) w.appendChild(p.firstChild); p.appendChild(w); });
  return d.innerHTML; };
M.doPrint = (html, pageCss, opts = {}) => {
  const mg = opts.margin != null ? opts.margin : M.PRINT_MARGIN_IN;   // inches (0.3 in on every printout)
  const p = parsePage(pageCss); const css = `@page{size:${p.w.toFixed(1)}mm ${p.h.toFixed(1)}mm;margin:${mg}in}`;
  html = M.emphPrint(html);
  // anything wider than the printable width is zoomed down so it never runs off the paper
  if(!opts.noFit){ const W = p.w - 2*mg*25.4; const m = M.measurePrint(html, W); const k = Math.min(1, (W * 96 / 25.4) / m.w) * (opts.safe === false ? 1 : M.SAFE_K); if(k < 0.995) html = `<div class="pzoom" style="zoom:${Math.max(0.3, k).toFixed(4)}">${html}</div>`; }
  else if(opts.safe !== false) html = M.safePages(html);
  $('#printArea').innerHTML = html;
  $('#pageStyle').textContent = css;
  setTimeout(() => window.print(), 80);
};

/* ---------------- NEW tags: shown on new functions until you open / tap them ---------------- */
M.newTag = (id) => ((M.S.settings.seenNew || {})[id]) ? '' : `<span class="new-tag" data-newid="${id}">NEW</span>`;
M.markSeen = (ids) => { const s = M.S.settings; s.seenNew = s.seenNew || {}; let ch = false; ids.forEach(id => { if(!s.seenNew[id]){ s.seenNew[id] = M.today(); ch = true; } }); if(ch) M.save(); };
document.addEventListener('click', e => {
  const host = e.target.closest('a,button,label,summary,select,[data-new-host]'); if(!host) return;
  const tags = [...host.querySelectorAll('.new-tag')]; if(host.classList && host.classList.contains('new-tag')) tags.push(host);
  if(!tags.length) return; M.markSeen(tags.map(t => t.dataset.newid)); tags.forEach(t => t.remove());
}, true);
M.NAV_NEW = {assess:'rx-exam', reading:'nav-reading-hub', gatepass:'nav-gatepass'};
M.NAV_GROUPS = {analytics:{label:'Analytics', icon:'analysis', newId:'nav-analytics'}, funds:{label:'Funds', icon:'wallet', newId:'nav-funds'}};

/* ---------------- router ---------------- */
M.applyTheme = () => { const t = M.S.settings.theme; if(t==='auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  document.body.classList.toggle('xmas', M.S.settings.xmas !== false); };
M.renderNav = (active) => {
  const link = (v, sub) => `<a href="#${v.id}" class="${v.id===active?'active':''} ${sub?'sub':''}">${M.ico(v.icon)}<span>${v.label}</span>${M.NAV_NEW[v.id] ? M.newTag(M.NAV_NEW[v.id]) : ''}</a>`;
  const ui = M.S.ui || {}; const done = new Set(); let html = '';
  M.NAV.forEach(v => { if(v.hidden) return; if(!v.group){ html += link(v); return; } if(done.has(v.group)) return; done.add(v.group);
    const G = M.NAV_GROUPS[v.group]; const kids = M.NAV.filter(x => x.group === v.group); const hasActive = kids.some(x => x.id === active);
    const open = hasActive || (ui.navOpen || {})[v.group];
    html += `<div class="nav-group ${open?'open':''} ${hasActive?'has-active':''}"><button type="button" class="nav-parent" data-group="${v.group}" aria-expanded="${open?'true':'false'}">${M.ico(G.icon)}<span>${G.label}</span>${M.newTag(G.newId)}<i class="chev">›</i></button><div class="nav-kids">${kids.map(x => link(x, true)).join('')}</div></div>`; });
  $('#nav').innerHTML = html;
  M.$$('#nav .nav-parent').forEach(b => b.onclick = () => { const g = b.dataset.group; const box = b.parentElement; const o = !box.classList.contains('open');
    box.classList.toggle('open', o); b.setAttribute('aria-expanded', o); M.S.ui.navOpen = Object.assign({}, M.S.ui.navOpen, {[g]: o}); M.save(); });
  const inMore = !M.TABBAR.includes(active);
  $('#tabbar').innerHTML = M.TABBAR.map(id => { const v = M.NAV.find(x=>x.id===id); return `<a href="#${v.id}" class="${v.id===active?'active':''}">${M.ico(v.icon)}<span>${v.label}</span></a>`; }).join('') +
    `<a href="#" id="moreBtn" class="${inMore?'active':''}">${M.ico('more')}<span>More</span></a>`;
  $('#moreBtn').onclick = (e) => { e.preventDefault();
    M.modal('More', `<div class="list">${M.NAV.filter(v=>!v.hidden && !M.TABBAR.includes(v.id)).map(v=>`<a class="item" href="#${v.id}" style="text-decoration:none;color:inherit">${M.ico(v.icon,'width:22px;height:22px;color:var(--green)')}<div class="grow"><div class="title">${v.group ? M.NAV_GROUPS[v.group].label + ' · ' : ''}${v.label}</div><div class="tiny muted">${v.eyebrow}</div></div></a>`).join('')}</div>`,
      b => M.$$('a', b).forEach(a => a.addEventListener('click', () => M.closeModal()))); };
};
M.renderClassSelect = () => {
  $('#classSelect').innerHTML = M.S.classes.map(c => `<option value="${c.id}" ${c.id===M.S.activeClassId?'selected':''}>${M.esc(M.className(c))} · ${M.esc(c.sy)}</option>`).join('');
};
M.route = () => {
  if(M.onLeave){ try { M.onLeave(); } catch(e){} M.onLeave = null; }
  const parts = (location.hash||'#home').slice(1).split('/');
  const v = M.NAV.find(x=>x.id===parts[0]) || M.NAV[0];
  M.renderNav(v.id); M.renderClassSelect();
  $('#viewEyebrow').textContent = v.eyebrow;
  $('#viewTitle').textContent = v.title;
  const el = $('#view'); el.innerHTML = '';
  (M.views[v.id] || M.views.home)(el, parts.slice(1));
  window.scrollTo(0,0);
};
/* ---------------- Friday 3:00 PM "Back up everything" reminder ---------------- */
// the latest Friday 15:00 that has already passed
M.lastFriday3pm = (now = new Date()) => { const d = new Date(now); d.setHours(15, 0, 0, 0); const back = (d.getDay() - 5 + 7) % 7; d.setDate(d.getDate() - back); if(d > now) d.setDate(d.getDate() - 7); return d; };
M.backupReminder = () => {
  const check = () => { const st = M.S.settings; if(st.fridayReminder === false) return;
    const due = M.lastFriday3pm(); const last = st.lastBackup ? new Date(st.lastBackup) : null;
    if(last && last >= due) return;                                        // already backed up since Friday 3 PM
    if(st.reminderSnooze && new Date(st.reminderSnooze) > new Date()) return;
    if(st.reminderSkip === due.toISOString()) return;
    if(!$('#modalWrap').hidden) return;                                    // do not interrupt an open window
    if(document.hidden && 'Notification' in window && Notification.permission === 'granted' && st.reminderNotified !== due.toISOString()){
      try { new Notification('MASTRO · Friday backup', {body:'It is past 3:00 PM on Friday — back up everything to your private Drive folder.', icon:'icons/brand.png'}); } catch(e){}
      st.reminderNotified = due.toISOString(); M.save(); return; }
    if(document.hidden) return;
    M.modal('🗓️ Friday backup time', `<div class="row" style="gap:14px;align-items:flex-start">${M.ico('save','width:40px;height:40px;color:var(--gold)')}<div class="grow">
      <p style="margin-top:0">It's past <b>3:00 PM on Friday</b>. Back up everything — grades, attendance, ECRs, reading records, templates and documents — and save the file in your <b>private</b> Drive folder.</p>
      <p class="small muted">${last ? 'Last full backup: ' + last.toLocaleString() : 'You have no full backup yet.'}</p></div></div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px">${'Notification' in window && Notification.permission === 'default' ? '<button class="btn sm" id="rmN">🔔 Also notify me</button>' : ''}<span class="spacer"></span>
      <button class="btn sm" id="rmL">Remind me in 1 hour</button><button class="btn sm" id="rmS">Skip this week</button><button class="btn primary" id="rmB">${M.ico('download')} Back up everything</button></div>`, b => {
      $('#rmL', b).onclick = () => { st.reminderSnooze = new Date(Date.now() + 36e5).toISOString(); M.save(); M.closeModal(); };
      $('#rmS', b).onclick = () => { st.reminderSkip = due.toISOString(); M.save(); M.closeModal(); };
      $('#rmB', b).onclick = () => { M.closeModal(); if(M.backupAll) M.backupAll(); };
      if($('#rmN', b)) $('#rmN', b).onclick = () => Notification.requestPermission().then(p => M.toast(p === 'granted' ? 'Notifications on for the Friday reminder' : 'Notifications not allowed'));
    });
  };
  setTimeout(check, 2500); setInterval(check, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) setTimeout(check, 800); });
};
/* ---------------- live day · date · time (top right, always visible) ---------------- */
// themes: switch any time from the palette button (top bar) or Settings → Appearance
M.THEMES = [['light','Light · forest & gold'],['glass','Glass · sunset gradient'],['aurora','Aurora · indigo & pink glass'],['fluent','Fluent · soft sky glass'],['dark','Dark'],['auto','Match device']];
M.themeMenu = () => { const cur = M.S.settings.theme || 'auto';
  M.modal('Theme', `<div class="theme-pick">${M.THEMES.map(([k, t]) => `<button class="theme-opt ${k === cur ? 'on' : ''}" data-th="${k}"><span class="th-sw th-${k}"></span><span>${t}</span></button>`).join('')}</div>`, b => {
    M.$$('[data-th]', b).forEach(x => x.onclick = () => { M.S.settings.theme = x.dataset.th; M.save(); M.applyTheme(); M.closeModal(); const sel = document.querySelector('[data-s="theme"]'); if(sel) sel.value = x.dataset.th; M.toast('Theme: ' + x.textContent.trim()); }); }); };
document.addEventListener('click', e => { if(e.target.closest('#themeBtn')) M.themeMenu(); });
M.liveClock = () => { const d0 = $('#lcDay'), d1 = $('#lcDate'), d2 = $('#lcTime'); if(!d0) return;
  const tick = () => { const n = new Date(); d0.textContent = n.toLocaleDateString(undefined, {weekday:'long'}); d1.textContent = n.toLocaleDateString(undefined, {month:'long', day:'numeric', year:'numeric'});
    d2.textContent = n.toLocaleTimeString([], {hour:'numeric', minute:'2-digit', second:'2-digit'}); };
  tick(); setInterval(tick, 1000);
  // keeps floating in the top-right corner when the page scrolls
  const fl = () => document.body.classList.toggle('lc-float', window.scrollY > 90); window.addEventListener('scroll', fl, {passive:true}); fl(); };
M.boot = () => {
  M.load(); M.applyTheme();
  $('#classSelect').onchange = e => { M.S.activeClassId = e.target.value; M.save(); M.route(); };
  $('#modalClose').onclick = M.closeModal;
  $('#modalWrap').onclick = e => { if(e.target.id==='modalWrap') M.closeModal(); };
  document.addEventListener('keydown', e => { if(e.key==='Escape' && !$('#modalWrap').hidden) M.closeModal(); });
  window.addEventListener('hashchange', M.route);
  const setT = (id, t) => { const e = document.getElementById(id); if(e) e.textContent = t; };
  setT('verChip', 'v' + M.VERSION.n); setT('verDate', M.VERSION.label); setT('devName', M.DEV.name); setT('devOrg', M.DEV.org);
  const net = () => { const p = $('#netPill'); p.textContent = navigator.onLine ? 'Online · works offline too' : 'Offline mode'; p.classList.toggle('off', !navigator.onLine); };
  window.addEventListener('online', net); window.addEventListener('offline', net); net();
  M.route();
  M.backupReminder();
  M.liveClock();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(()=>{});
};
})();
