const norm = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// characters OCR often confuses
const fold = s => norm(s).replace(/O/g,'0').replace(/[IL]/g,'1').replace(/B/g,'8').replace(/S/g,'5').replace(/Z/g,'2');
function distance(a, b) {
  let prev = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j-1] + 1, prev[j-1] + (a[i-1] !== b[j-1]));
    prev = cur;
  }
  return prev[b.length];
}
const words = s => (s || '').toLowerCase().match(/[a-z]{4,}|\d+/g) || [];
const sameProduct = (a, b) => { const x = words(a), y = new Set(words(b)); return x.length > 0 && x.filter(w => y.has(w)).length / x.length >= 0.5; };
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
// accepts 05/2029 and May-2029
const month = s => { const m = (s || '').trim().toLowerCase().match(/(\d{1,2}|[a-z]{3,9})\s*[\/.\- ]\s*(\d{4}|\d{2})$/); if (!m) return ''; const n = +m[1] || MONTHS.indexOf(m[1].slice(0, 3)) + 1; return n ? `${n}/${m[2].slice(-2)}` : ''; };

function check(q, ledger) {
  const b = norm(q.batch);
  if (b.length < 3) return { verdict: 'UNREAD' };
  const exact = ledger.filter(r => norm(r.batch) === b);
  for (const r of exact) {
    const expiryClash = month(q.expiry) && month(r.expiry) && month(q.expiry) !== month(r.expiry);
    if (sameProduct(q.product, r.product) && !expiryClash) return { verdict: 'MATCH', row: r };
  }
  if (exact.length) return { verdict: 'NEAR', row: exact[0] };
  const near = ledger.find(r => fold(r.batch) === fold(b) || (b.length >= 5 && distance(norm(r.batch), b) === 1));
  return near ? { verdict: 'NEAR', row: near } : { verdict: 'NOT' };
}
if (typeof module !== 'undefined') module.exports = { check };
