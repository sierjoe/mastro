/* MASTRO service worker — caches the app so it opens without internet.
   When you update files on GitHub, change VERSION so devices pick up the new copy. */
const VERSION = 'mastro-v6.31.0';
const FILES = ['./','./index.html','./css/style.css','./js/seed.js','./js/core.js','./js/views-main.js','./js/attendance.js','./js/forms.js','./js/sf1.js','./js/items.js','./js/xlsxview.js','./js/templates.js','./js/sf78.js','./js/classes.js','./js/ecredit.js','./js/reading.js','./js/philiri.js','./js/classtools.js','./js/reqslips.js','./js/anecdotal.js','./js/calendar.js','./js/sf10req.js','./templates/SF10_Request_Template.docx','./templates/RPC_English.jpg','./templates/RPC_Filipino.jpg','./icons/bulig.png','./icons/bulig-mark.png','./js/bowdata.js','./js/tests.js','./js/assess.js','./js/omr.js','./js/asheet.js','./js/scan.js','./js/rxexam.js','./js/itemsheet.js','./js/funds.js','./js/planner.js','./js/bulighub.js','./js/hubplay.js','./js/hub-l3.js','./js/hub-l4.js','./js/hub-l5.js','./js/hub-l6.js','./js/hub-l7.js','./js/bulrms.js','./js/gatepass.js','./templates/BULIG_RMS_Template.xlsm','./templates/R10_AnswerSheet_50.png','./templates/R10_AnswerSheet_G7.png','./templates/R10_AnswerSheet_G9.png',
  './vendor/xlsx.full.min.js','./vendor/html2canvas.min.js','./vendor/jspdf.umd.min.js','./vendor/jszip.min.js','./vendor/qrcode.js','./vendor/jsQR.js','./vendor/pdf.min.js','./vendor/pdf.worker.min.js',
  './templates/SF9_Report_Card_Template.xlsx','./templates/ECR_Template.xlsx','./templates/SF4_Template.xlsx','./templates/SF5_Template.xlsx','./templates/SF7_Template.xlsx','./templates/SF8_Template.xlsx','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/brand.png','./icons/favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match('./index.html'))));
});
