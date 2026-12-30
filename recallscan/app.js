const $ = id => document.getElementById(id);
const TEXT = {
  MATCH: { title: 'MATCH: HOLD', en: 'This batch is in a drug alert. Do not dispense. Put it in the hold tray and get it reviewed.', hi: 'यह बैच दवा चेतावनी सूची में है। इसे न दें। इसे अलग रखें और जाँच करवाएँ।', mr: 'ही बॅच औषध इशारा यादीत आहे. ती देऊ नका. वेगळी ठेवा आणि तपासणी करून घ्या.' },
  NEAR: { title: 'NEAR MATCH: CHECK', en: 'This is close to an alert entry. Check the pack by hand before dispensing.', hi: 'यह चेतावनी सूची की एक प्रविष्टि से मिलता-जुलता है। देने से पहले पैक की खुद जाँच करें।', mr: 'हे इशारा यादीतील नोंदीशी मिळतेजुळते आहे. देण्यापूर्वी पॅक स्वतः तपासा.' },
  NOT: { title: 'NOT LISTED', en: 'Not in our alert list. This does not mean it is safe.', hi: 'यह हमारी चेतावनी सूची में नहीं है। इसका मतलब यह नहीं कि दवा सुरक्षित है।', mr: 'हे आमच्या इशारा यादीत नाही. याचा अर्थ औषध सुरक्षित आहे असा नाही.' },
  UNREAD: { title: 'BATCH NOT READ', en: 'Type the batch number and check again.', hi: 'बैच नंबर लिखें और फिर से जाँचें।', mr: 'बॅच क्रमांक लिहा आणि पुन्हा तपासा.' }
};
let ledger = null, last = null, worker = null;
const getLog = () => { try { return JSON.parse(localStorage.getItem('log')) || []; } catch { return []; } };
function drawLog() {
  $('log').replaceChildren(...getLog().map(e => { const tr = document.createElement('tr');
    [e.time, e.batch, e.verdict].forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.append(td); }); return tr; }));
}
function speak() {
  if (!last || !window.speechSynthesis) return;
  const lang = $('lang').value, u = new SpeechSynthesisUtterance(TEXT[last][lang]);
  u.lang = lang + '-IN'; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
$('speak').onclick = speak;
$('check').onclick = () => {
  if (!ledger) return alert('Alert data is not loaded.');
  const q = { product: $('product').value, batch: $('batch').value, expiry: $('expiry').value };
  const { verdict, row } = check(q, ledger.records); last = verdict;
  $('result').className = verdict; $('result').style.display = 'block';
  $('verdict').textContent = TEXT[verdict].title; $('advice').textContent = TEXT[verdict][$('lang').value];
  $('detail').textContent = row ? `Alert entry: ${row.product} | ${row.maker} | batch ${row.batch} | ${row.source}` : '';
  try { localStorage.setItem('log', JSON.stringify([{ time: new Date().toLocaleString('en-IN'), batch: q.batch, verdict }, ...getLog()].slice(0, 50))); } catch {}
  drawLog(); speak(); $('result').scrollIntoView({ behavior: 'smooth' });
};
$('photo').onchange = async e => {
  const file = e.target.files[0]; if (!file) return;
  $('preview').src = URL.createObjectURL(file);
  ['product','batch','expiry'].forEach(i => $(i).value = ''); $('result').style.display = 'none';
  $('ocr').textContent = 'Reading text…';
  try {
    const at = p => new URL(p, location.href).href;
    worker = worker || await Tesseract.createWorker('eng', 1, { workerPath: at('vendor/worker.min.js'), corePath: at('vendor/core'), langPath: at('vendor/lang') });
    const { data: { text } } = await worker.recognize(file);
    const b = text.match(/(?:B\.?\s*No|Batch(?:\s*No)?|LOT)\s*[.:\-]*\s*([A-Z0-9][A-Z0-9\-\/]{2,})/i);
    const x = text.match(/EXP(?:IRY)?(?:\s*DATE)?\s*[.:\-]*\s*((?:\d{1,2}|[A-Z]{3,9})\s*[\/.\-]\s*\d{2,4})/i);
    const line = text.split('\n').find(l => /\d+\s*mg|tablets|capsules|syrup|injection/i.test(l));
    $('batch').value = b ? b[1] : ''; $('expiry').value = x ? x[1] : ''; $('product').value = line ? line.trim() : '';
    $('ocr').textContent = 'Check every field against the pack, then press Check.';
  } catch (err) { console.error(err); $('ocr').textContent = 'Could not read the photo. Type the details.'; }
  e.target.value = '';
};
$('export').onclick = () => {
  const csv = ['time,batch,verdict', ...getLog().map(e => [e.time, e.batch, e.verdict].map(v => `"${String(v).replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")}"`).join(','))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'quarantine_log.csv'; a.click();
};
const loaded = fetch('ledger.json').then(r => r.json()).then(d => { ledger = d; $('status').textContent = `${d.label} · ${d.records.length} entries · updated ${d.updated}`; });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
  Promise.all([loaded, navigator.serviceWorker.ready]).then(() => $('status').textContent += ' · Offline ready');
}
drawLog();
