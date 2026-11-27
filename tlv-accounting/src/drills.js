/* ===== Ledger skills drills (randomised) ===== */
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const money = (a, b, step = 10) => rnd(a / step, b / step) * step;
const NAMES_C = ['J Patel', 'K Osei', 'Lin\'s Café', 'M Kowalczyk', 'A Hussain', 'Greenway School', 'R Adebayo', 'S Murphy'];
const NAMES_S = ['Flour Mills Ltd', 'Wright Packaging', 'Bakeware Direct', 'Ellis Electrical', 'Kaur Wholesale', 'Northern Paper Co'];

const DE_ACCOUNTS = ['Bank', 'Cash', 'Capital', 'Drawings', 'Sales', 'Purchases', 'Sales returns', 'Purchases returns', 'Trade receivables', 'Trade payables', 'Rent', 'Wages', 'Motor vehicles', 'Equipment', 'Bank loan', 'Loan interest', 'Electricity', 'Discounts allowed', 'Discounts received', 'Rent received', 'Insurance', 'Irrecoverable debts', 'Motor expenses', 'Advertising'];
const DE_T = [
  ['The owner pays £{a} of their own money into the business bank account.', 'Bank', 'Capital'],
  ['Bought goods for resale on credit from {s}, £{a}.', 'Purchases', 'Trade payables'],
  ['Sold goods on credit to {c}, £{a}.', 'Trade receivables', 'Sales'],
  ['Cash sales of £{a} paid straight into the bank.', 'Bank', 'Sales'],
  ['Paid rent of £{a} by bank transfer.', 'Rent', 'Bank'],
  ['Paid wages of £{a} from the bank.', 'Wages', 'Bank'],
  ['{c} returned goods worth £{a}.', 'Sales returns', 'Trade receivables'],
  ['Returned faulty goods worth £{a} to {s}.', 'Trade payables', 'Purchases returns'],
  ['Received £{a} from {c} by BACS in settlement of their account.', 'Bank', 'Trade receivables'],
  ['Paid {s} £{a} by bank transfer.', 'Trade payables', 'Bank'],
  ['Bought a delivery van for £{a}, paying from the bank.', 'Motor vehicles', 'Bank'],
  ['Bought equipment on credit from {s} for £{a}.', 'Equipment', 'Trade payables'],
  ['The owner withdrew £{a} from the bank for personal use.', 'Drawings', 'Bank'],
  ['Took out a bank loan of £{a}, paid into the business account.', 'Bank', 'Bank loan'],
  ['Paid loan interest of £{a} from the bank.', 'Loan interest', 'Bank'],
  ['Paid the electricity bill of £{a} by direct debit.', 'Electricity', 'Bank'],
  ['Allowed {c} a prompt payment discount of £{a}.', 'Discounts allowed', 'Trade receivables'],
  ['{s} allowed a prompt payment discount of £{a}.', 'Trade payables', 'Discounts received'],
  ['Received rent of £{a} from a tenant for part of the premises.', 'Bank', 'Rent received'],
  ['Paid insurance of £{a} in cash.', 'Insurance', 'Cash'],
  ['Wrote off £{a} owed by {c} as irrecoverable.', 'Irrecoverable debts', 'Trade receivables'],
  ['Withdrew £{a} from the bank for the office cash float.', 'Cash', 'Bank'],
  ['Paid for fuel for the van, £{a}, from the bank.', 'Motor expenses', 'Bank'],
  ['The owner took goods costing £{a} for personal use.', 'Drawings', 'Purchases'],
  ['Paid £{a} for a newspaper advert by debit card.', 'Advertising', 'Bank'],
];

const CLASSIFY = [
  ['Bank (in funds)', 'Asset', 'Dr', 'SFP'], ['Bank overdraft', 'Liability', 'Cr', 'SFP'], ['Trade receivables', 'Asset', 'Dr', 'SFP'], ['Trade payables', 'Liability', 'Cr', 'SFP'],
  ['Inventory (closing)', 'Asset', 'Dr', 'SFP'], ['Motor vehicles', 'Asset', 'Dr', 'SFP'], ['Accumulated depreciation', 'Asset (contra)', 'Cr', 'SFP'], ['Prepayments', 'Asset', 'Dr', 'SFP'],
  ['Accruals', 'Liability', 'Cr', 'SFP'], ['Bank loan (5 years)', 'Liability', 'Cr', 'SFP'], ['VAT owed to HMRC', 'Liability', 'Cr', 'SFP'], ['Capital', 'Capital', 'Cr', 'SFP'],
  ['Drawings', 'Capital (reduction)', 'Dr', 'SFP'], ['Share capital', 'Capital', 'Cr', 'SFP'], ['Retained earnings', 'Capital', 'Cr', 'SFP'], ['Sales', 'Income', 'Cr', 'SPL'],
  ['Purchases', 'Expense', 'Dr', 'SPL'], ['Sales returns', 'Income (reduction)', 'Dr', 'SPL'], ['Purchases returns', 'Expense (reduction)', 'Cr', 'SPL'], ['Discounts allowed', 'Expense', 'Dr', 'SPL'],
  ['Discounts received', 'Income', 'Cr', 'SPL'], ['Rent received', 'Income', 'Cr', 'SPL'], ['Wages', 'Expense', 'Dr', 'SPL'], ['Depreciation charge', 'Expense', 'Dr', 'SPL'],
  ['Carriage inwards', 'Expense', 'Dr', 'SPL'], ['Irrecoverable debts', 'Expense', 'Dr', 'SPL'], ['Loan interest', 'Expense', 'Dr', 'SPL'], ['Goodwill', 'Asset', 'Dr', 'SFP'],
  ['Allowance for doubtful debts', 'Asset (contra)', 'Cr', 'SFP'], ['Petty cash', 'Asset', 'Dr', 'SFP'], ['PAYE and NIC owed', 'Liability', 'Cr', 'SFP'], ['Interest received', 'Income', 'Cr', 'SPL'],
];
const CLASS_OPTS = ['Asset', 'Asset (contra)', 'Liability', 'Capital', 'Capital (reduction)', 'Income', 'Income (reduction)', 'Expense', 'Expense (reduction)'];

const EQN = [
  ['The owner introduces £{a} capital into the bank.', 1, 0, 1], ['Buys equipment on credit for £{a}.', 1, 1, 0], ['Pays a supplier £{a} from the bank.', -1, -1, 0], ['Buys inventory for £{a}, paying from the bank.', 0, 0, 0],
  ['The owner withdraws £{a} for personal use.', -1, 0, -1], ['Takes out a loan of £{a}.', 1, 1, 0], ['Pays an expense of £{a} from the bank.', -1, 0, -1], ['Receives £{a} from a credit customer.', 0, 0, 0],
  ['Earns £{a} of fees, received in cash.', 1, 0, 1], ['Repays £{a} of the bank loan.', -1, -1, 0],
];

const ERRORS = [
  { d: 'A cash sale of £{a} was not recorded at all.', type: 'Omission', dr: 'Bank', cr: 'Sales', sus: false },
  { d: 'A sale on credit of £{a} to J Patel was debited to K Patel\'s account.', type: 'Commission', dr: 'J Patel', cr: 'K Patel', sus: false },
  { d: 'Repairs to the van of £{a} were debited to the Motor vehicles account.', type: 'Principle', dr: 'Motor expenses', cr: 'Motor vehicles', sus: false },
  { d: 'A purchase invoice for £{a} was entered in both accounts as £{b} (the correct figure is £{a}).', type: 'Original entry', dr: 'Purchases', cr: 'Trade payables', sus: false, diff: true },
  { d: 'Rent paid of £{a} was debited to the bank and credited to rent.', type: 'Reversal of entries', dr: 'Rent', cr: 'Bank', sus: false, double: true },
  { d: 'Wages of £{a} were credited to the bank but not posted to the Wages account.', type: 'One-sided (suspense)', dr: 'Wages', cr: 'Suspense', sus: true },
  { d: 'The sales day book was undercast by £{a}.', type: 'Casting (suspense)', dr: 'Suspense', cr: 'Sales', sus: true },
  { d: 'Discounts allowed of £{a} were credited to the Discounts allowed account (the customer\'s account was correct).', type: 'Two credits (suspense)', dr: 'Discounts allowed', cr: 'Suspense', sus: true, double: true },
  { d: 'Insurance of £{a} was debited to the Rent account.', type: 'Commission', dr: 'Insurance', cr: 'Rent', sus: false },
  { d: 'The owner\'s personal holiday of £{a} was paid from the business bank and debited to Travel expenses.', type: 'Principle', dr: 'Drawings', cr: 'Travel expenses', sus: false },
];
const ERR_TYPES = ['Omission', 'Commission', 'Principle', 'Original entry', 'Reversal of entries', 'Compensating', 'One-sided (suspense)', 'Casting (suspense)', 'Two credits (suspense)'];
const ERR_ACCS = ['Bank', 'Sales', 'Purchases', 'Trade payables', 'J Patel', 'K Patel', 'Motor expenses', 'Motor vehicles', 'Rent', 'Wages', 'Suspense', 'Discounts allowed', 'Insurance', 'Drawings', 'Travel expenses'];

/* quick calculations */
const CALC = [
  () => { const g = money(120, 6000, 6); return { q: `An invoice total is £${fmt(g, 2)} including VAT at 20%. How much is the VAT?`, a: g / 6, dp: 2, how: `£${fmt(g, 2)} ÷ 6 = £${fmt(g / 6, 2)}` }; },
  () => { const g = money(120, 6000, 12); return { q: `A gross amount is £${fmt(g, 2)} including 20% VAT. What is the net amount?`, a: g / 1.2, dp: 2, how: `£${fmt(g, 2)} ÷ 1.2 = £${fmt(g / 1.2, 2)}` }; },
  () => { const n = rnd(5, 40), p = rnd(8, 60), td = pick([5, 10, 15, 20]); const list = n * p, net = list * (1 - td / 100); return { q: `${n} items at £${p} each. Trade discount ${td}%. VAT 20%. What is the invoice total?`, a: net * 1.2, dp: 2, how: `List £${fmt(list, 2)} − ${td}% = £${fmt(net, 2)}; + VAT £${fmt(net * 0.2, 2)} = £${fmt(net * 1.2, 2)}` }; },
  () => { const net = money(400, 5000, 10), ppd = pick([2, 2.5, 3, 5]); const disc = net * ppd / 100; return { q: `An invoice is for £${fmt(net, 2)} net plus VAT. The customer takes a ${ppd}% prompt payment discount. What is the net amount of the credit note issued for the discount?`, a: disc, dp: 2, how: `£${fmt(net, 2)} × ${ppd}% = £${fmt(disc, 2)} (VAT on the credit note is £${fmt(disc * 0.2, 2)})` }; },
  () => { const c = money(2000, 40000, 500), r = pick([10, 20, 25, 33]); return { q: `Equipment costs £${fmt(c)} and is depreciated at ${r}% straight line. What is the annual charge?`, a: c * r / 100, dp: 0, how: `£${fmt(c)} × ${r}% = £${fmt(c * r / 100)}` }; },
  () => { const c = money(10000, 40000, 1000), r = pick([20, 25, 30, 40]); const y1 = c * r / 100, y2 = (c - y1) * r / 100; return { q: `A vehicle costs £${fmt(c)}. Reducing balance at ${r}%. What is the depreciation charge in year 2?`, a: y2, dp: 2, how: `Year 1: £${fmt(y1, 2)}. Year 2: (£${fmt(c)} − £${fmt(y1, 2)}) × ${r}% = £${fmt(y2, 2)}` }; },
  () => { const c = money(8000, 40000, 1000), res = money(500, 4000, 500), life = rnd(3, 8); return { q: `An asset costs £${fmt(c)}, residual value £${fmt(res)}, useful life ${life} years. Straight line charge per year?`, a: (c - res) / life, dp: 2, how: `(£${fmt(c)} − £${fmt(res)}) ÷ ${life} = £${fmt((c - res) / life, 2)}` }; },
  () => { const amt = money(1200, 6000, 120), m = pick(['1 April', '1 July', '1 October']); const mm = { '1 April': 3, '1 July': 6, '1 October': 9 }[m]; const pre = amt * mm / 12; return { q: `Insurance of £${fmt(amt)} was paid on ${m} for the following 12 months. The year ends 31 December. What is the prepayment?`, a: pre, dp: 2, how: `${mm} of the 12 months fall into next year: ${mm}/12 × £${fmt(amt)} = £${fmt(pre, 2)}` }; },
  () => { const paid = money(1000, 4000, 50), owed = money(100, 600, 10); return { q: `Electricity paid in the year was £${fmt(paid)}. A bill of £${fmt(owed)} for the last month is unpaid. What is the charge in the SPL?`, a: paid + owed, dp: 0, how: `£${fmt(paid)} + accrual £${fmt(owed)} = £${fmt(paid + owed)}` }; },
  () => { const rec = money(8000, 40000, 100), id = money(100, 900, 10), pct = pick([2, 3, 4, 5]), old = money(200, 1200, 10); const nw = Math.round((rec - id) * pct / 100); return { q: `Trade receivables are £${fmt(rec)} before writing off £${fmt(id)}. The allowance is ${pct}% of receivables and was £${fmt(old)} last year. What is the change in the allowance? (Enter a decrease as negative.)`, a: nw - old, dp: 0, how: `New allowance (£${fmt(rec)} − £${fmt(id)}) × ${pct}% = £${fmt(nw)}; change = £${fmt(nw)} − £${fmt(old)} = ${nw - old}` }; },
  () => { const cost = rnd(20, 200), mu = pick([20, 25, 40, 50, 60]); return { q: `An item costs £${cost}. The business adds a ${mu}% mark-up. What is the selling price?`, a: cost * (1 + mu / 100), dp: 2, how: `£${cost} × ${1 + mu / 100} = £${fmt(cost * (1 + mu / 100), 2)}` }; },
  () => { const sp = rnd(30, 200), m = pick([20, 25, 30, 40]); const cost = sp * (1 - m / 100); return { q: `An item sells for £${sp} with a gross margin of ${m}%. What did it cost?`, a: cost, dp: 2, how: `£${sp} × (1 − ${m}%) = £${fmt(cost, 2)}` }; },
  () => { const ca = money(20000, 90000, 500), inv = money(5000, 20000, 500), cl = money(10000, 50000, 500); return { q: `Current assets £${fmt(ca)} (including inventory £${fmt(inv)}). Current liabilities £${fmt(cl)}. What is the quick ratio? (2 dp)`, a: (ca - inv) / cl, dp: 2, how: `(£${fmt(ca)} − £${fmt(inv)}) ÷ £${fmt(cl)} = ${((ca - inv) / cl).toFixed(2)}` }; },
  () => { const r = money(5000, 60000, 100), s = money(60000, 500000, 1000); return { q: `Trade receivables £${fmt(r)}, credit sales £${fmt(s)}. Receivables collection period in days? (1 dp)`, a: r / s * 365, dp: 1, how: `£${fmt(r)} ÷ £${fmt(s)} × 365 = ${(r / s * 365).toFixed(1)} days` }; },
  () => { const hrs = rnd(140, 175), ot = rnd(0, 15), rate = rnd(1150, 2200) / 100; return { q: `An employee works ${hrs} basic hours and ${ot} overtime hours at time and a half. The rate is £${rate.toFixed(2)}. What is gross pay?`, a: hrs * rate + ot * rate * 1.5, dp: 2, how: `${hrs} × £${rate.toFixed(2)} + ${ot} × £${(rate * 1.5).toFixed(2)} = £${fmt(hrs * rate + ot * rate * 1.5, 2)}` }; },
  () => { const g = money(1500, 4000, 25); return { q: `Monthly gross pay is £${fmt(g, 2)}. Employee NIC is 8% above £1,048 a month. How much NIC?`, a: Math.max(0, (g - 1048) * 0.08), dp: 2, how: `(£${fmt(g, 2)} − £1,048) × 8% = £${fmt((g - 1048) * 0.08, 2)}` }; },
  () => { const fc = money(20000, 90000, 1000), sp = rnd(25, 90), vc = Math.round(sp * (rnd(40, 70) / 100)); return { q: `Fixed costs £${fmt(fc)}. Selling price £${sp}, variable cost £${vc} per unit. Break-even point in units? (round up)`, a: Math.ceil(fc / (sp - vc)), dp: 0, how: `£${fmt(fc)} ÷ £${sp - vc} = ${(fc / (sp - vc)).toFixed(2)} → ${Math.ceil(fc / (sp - vc))} units` }; },
];

/* simple progress store */
const Store = {
  get(k, d) { try { const v = localStorage.getItem('tlv.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('tlv.' + k, JSON.stringify(v)); } catch (e) { } },
};
function bumpScore(key, ok) { const s = Store.get('score.' + key, { n: 0, ok: 0 }); s.n++; if (ok) s.ok++; Store.set('score.' + key, s); return s; }

const DRILLS = [
  { id: 'dc', title: 'Debit or credit?', spec: '13.4.1, 1.4.1', desc: 'A transaction appears. Choose the account to debit and the account to credit.' },
  { id: 'classify', title: 'Classify the account', spec: '1.4.3, K1.1', desc: 'Is it an asset, liability, capital, income or expense? Which side is its balance? Which statement does it go in?' },
  { id: 'eqn', title: 'Accounting equation', spec: '13.4.2', desc: 'Work out the new assets, liabilities and capital after each transaction.' },
  { id: 'taccount', title: 'Balance the T-account', spec: 'S1.2.1, K1.2.2', desc: 'Total both sides, find the balance carried down and brought down.' },
  { id: 'errors', title: 'Errors and correcting journals', spec: 'S1.3.2, S1.3.4', desc: 'Name the error, decide whether it affects the suspense account, and write the journal.' },
  { id: 'calc', title: 'Quick calculations', spec: 'S2.2.1, K3.1, K4.1, K5.3', desc: 'VAT, discounts, depreciation, accruals, prepayments, mark-up, ratios, pay and break-even. New numbers every time.' },
];

function renderDrill(host, id) {
  const fill = s => s.replace('{a}', '__A__');
  const scoreLine = () => { const s = Store.get('score.' + id, { n: 0, ok: 0 }); return `<span class="chip">${s.ok} / ${s.n} correct so far</span>`; };
  const nextBtn = `<button class="btn" data-next>Next question →</button>`;
  const shell = (body) => { host.innerHTML = `<div class="drill card"><div class="row"><h3 style="margin:0">${DRILLS.find(d => d.id === id).title}</h3><span class="spacer"></span>${scoreLine()}</div><div data-body style="margin-top:12px">${body}</div><div data-fb style="margin-top:10px"></div></div>`; host.querySelectorAll('[data-next]').forEach(b => b.onclick = () => renderDrill(host, id)); };
  const fb = (ok, msg) => { host.querySelector('[data-fb]').innerHTML = `<div class="callout ${ok ? '' : 'warn'}"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${msg}</div>${nextBtn}`; host.querySelector('[data-fb] [data-next]').onclick = () => renderDrill(host, id); const sc = host.querySelector('.chip'); bumpScore(id, ok); if (sc) sc.outerHTML = scoreLine(); };
  const opts = (arr) => '<option value="">Choose…</option>' + arr.map(a => `<option>${a}</option>`).join('');

  if (id === 'dc') {
    const [t, dr, cr] = pick(DE_T); const a = money(50, 9000, 10);
    const text = t.replace('{a}', fmt(a)).replace('{c}', pick(NAMES_C)).replace('{s}', pick(NAMES_S));
    const accs = [...DE_ACCOUNTS].sort();
    shell(`<p style="font-size:17px">${text}</p><div class="row"><label class="fld">Debit<select data-dr>${opts(accs)}</select></label><label class="fld">Credit<select data-cr>${opts(accs)}</select></label><button class="btn" data-chk style="align-self:flex-end">Check</button></div>`);
    host.querySelector('[data-chk]').onclick = () => { const d = host.querySelector('[data-dr]'), c = host.querySelector('[data-cr]'); const ok = d.value === dr && c.value === cr; d.className = d.value === dr ? 'right' : 'wrong'; c.className = c.value === cr ? 'right' : 'wrong'; fb(ok, `Dr <b>${dr}</b>, Cr <b>${cr}</b> £${fmt(a)}.`); };
  }
  if (id === 'classify') {
    const [n, cls, side, st] = pick(CLASSIFY);
    shell(`<p style="font-size:20px;font-weight:700">${n}</p><div class="row"><label class="fld">Type<select data-cl>${opts(CLASS_OPTS)}</select></label><label class="fld">Normal balance<select data-sd>${opts(['Dr', 'Cr'])}</select></label><label class="fld">Statement<select data-st>${opts(['SPL', 'SFP'])}</select></label><button class="btn" data-chk style="align-self:flex-end">Check</button></div>`);
    host.querySelector('[data-chk]').onclick = () => { const f = [['[data-cl]', cls], ['[data-sd]', side], ['[data-st]', st]]; let ok = true; f.forEach(([s, v]) => { const e = host.querySelector(s); const r = e.value === v; e.className = r ? 'right' : 'wrong'; if (!r) ok = false; }); fb(ok, `${n}: <b>${cls}</b>, <b>${side}</b> balance, shown in the <b>${st === 'SPL' ? 'statement of profit or loss' : 'statement of financial position'}</b>.`); };
  }
  if (id === 'eqn') {
    let A = money(20000, 60000, 1000), L = money(5000, 15000, 500); let C = A - L;
    const [t, da, dl, dc] = pick(EQN); const a = money(200, 5000, 50);
    shell(`<p>Before: <b>Assets £${fmt(A)}</b> = Liabilities £${fmt(L)} + Capital £${fmt(C)}</p><p style="font-size:17px">${t.replace('{a}', fmt(a))}</p><div class="row"><label class="fld">Assets £<input data-a inputmode="decimal"></label><label class="fld">Liabilities £<input data-l inputmode="decimal"></label><label class="fld">Capital £<input data-c inputmode="decimal"></label><button class="btn" data-chk style="align-self:flex-end">Check</button></div>`);
    host.querySelector('[data-chk]').onclick = () => { const want = { '[data-a]': A + da * a, '[data-l]': L + dl * a, '[data-c]': C + dc * a }; let ok = true; for (const s in want) { const e = host.querySelector(s); const v = parseFloat(e.value.replace(/[,£]/g, '')); const r = Math.abs(v - want[s]) < 0.5; e.className = r ? 'right' : 'wrong'; if (!r) ok = false; } fb(ok, `Assets £${fmt(want['[data-a]'])} = Liabilities £${fmt(want['[data-l]'])} + Capital £${fmt(want['[data-c]'])}.`); };
  }
  if (id === 'taccount') {
    const acc = pick([['Bank', 'Dr'], ['Trade receivables', 'Dr'], ['Trade payables', 'Cr'], ['Electricity', 'Dr'], ['Sales', 'Cr']]);
    const pool = { Bank: [['Capital', 'Dr'], ['Sales', 'Dr'], ['J Patel', 'Dr'], ['Rent', 'Cr'], ['Wages', 'Cr'], ['Purchases', 'Cr'], ['Drawings', 'Cr']], 'Trade receivables': [['Sales', 'Dr'], ['Sales', 'Dr'], ['Bank', 'Cr'], ['Sales returns', 'Cr'], ['Discounts allowed', 'Cr']], 'Trade payables': [['Bank', 'Dr'], ['Purchases returns', 'Dr'], ['Purchases', 'Cr'], ['Purchases', 'Cr'], ['Equipment', 'Cr']], Electricity: [['Bank', 'Dr'], ['Bank', 'Dr'], ['Bank', 'Dr']], Sales: [['Bank', 'Cr'], ['Trade receivables', 'Cr'], ['Trade receivables', 'Cr'], ['Bank', 'Cr']] }[acc[0]];
    const lines = []; const n = rnd(3, 5); for (let i = 0; i < n; i++) { const [nm, sd] = pick(pool); lines.push({ nm, sd, a: money(100, 4000, 10), d: `${rnd(1, 28)} Mar` }); }
    if (acc[0] === 'Bank' && !lines.some(l => l.sd === 'Dr')) lines.push({ nm: 'Capital', sd: 'Dr', a: 5000, d: '1 Mar' });
    lines.sort((x, y) => parseInt(x.d) - parseInt(y.d));
    const dr = lines.filter(l => l.sd === 'Dr').reduce((s, l) => s + l.a, 0), cr = lines.filter(l => l.sd === 'Cr').reduce((s, l) => s + l.a, 0);
    const bal = Math.abs(dr - cr), cdSide = dr >= cr ? 'Cr' : 'Dr', bdSide = cdSide === 'Cr' ? 'Dr' : 'Cr', tot = Math.max(dr, cr);
    const side = s => lines.filter(l => l.sd === s).map(l => `<div class="tl"><span>${l.d} ${l.nm}</span><span>${fmt(l.a)}</span></div>`).join('');
    shell(`<div class="tacc-title">${acc[0]}</div><div class="tacc"><div><div class="small muted">Dr</div>${side('Dr')}</div><div><div class="small muted">Cr</div>${side('Cr')}</div></div>
      <div class="row"><label class="fld">Balance c/d £<input data-bal inputmode="decimal"></label><label class="fld">c/d goes on the<select data-cd>${opts(['Dr', 'Cr'])}</select></label><label class="fld">Total of each side £<input data-tot inputmode="decimal"></label><label class="fld">b/d on 1 Apr goes on the<select data-bd>${opts(['Dr', 'Cr'])}</select></label><button class="btn" data-chk style="align-self:flex-end">Check</button></div>`);
    host.querySelector('[data-chk]').onclick = () => { let ok = true; const chk = (s, v, num) => { const e = host.querySelector(s); const r = num ? Math.abs(parseFloat(e.value.replace(/[,£]/g, '')) - v) < 0.5 : e.value === v; e.className = r ? 'right' : 'wrong'; if (!r) ok = false; }; chk('[data-bal]', bal, 1); chk('[data-cd]', cdSide); chk('[data-tot]', tot, 1); chk('[data-bd]', bdSide); fb(ok, `Debits £${fmt(dr)}, credits £${fmt(cr)}. Balance c/d £${fmt(bal)} on the ${cdSide} side; both sides total £${fmt(tot)}; balance b/d £${fmt(bal)} on the ${bdSide} side (a ${bdSide === 'Dr' ? 'debit' : 'credit'} balance).`); };
  }
  if (id === 'errors') {
    const e = pick(ERRORS); const a = money(100, 2000, 10); let b = a; if (e.diff) { const s = String(a); b = +(s.length > 2 ? s[0] + s[2] + s[1] + s.slice(3) : a + 90); if (b === a) b = a + 90; }
    const amt = e.diff ? Math.abs(a - b) : e.double ? a * 2 : a;
    let dr = e.dr, cr = e.cr; if (e.diff && b > a) { dr = 'Trade payables'; cr = 'Purchases'; }
    shell(`<p style="font-size:17px">${e.d.replaceAll('{a}', fmt(a)).replace('{b}', fmt(b))}</p><div class="row"><label class="fld">Type of error<select data-ty>${opts(ERR_TYPES)}</select></label><label class="fld">Affects suspense?<select data-su>${opts(['Yes', 'No'])}</select></label></div>
      <p class="small muted" style="margin-top:10px">Correcting journal</p><div class="row"><label class="fld">Debit<select data-dr>${opts(ERR_ACCS)}</select></label><label class="fld">Credit<select data-cr>${opts(ERR_ACCS)}</select></label><label class="fld">Amount £<input data-am inputmode="decimal"></label><button class="btn" data-chk style="align-self:flex-end">Check</button></div>`);
    host.querySelector('[data-chk]').onclick = () => { let ok = true; const c = (s, v) => { const el = host.querySelector(s); const r = s === '[data-am]' ? Math.abs(parseFloat(el.value.replace(/[,£]/g, '')) - v) < 0.5 : el.value === v; el.className = r ? 'right' : 'wrong'; if (!r) ok = false; }; c('[data-ty]', e.type); c('[data-su]', e.sus ? 'Yes' : 'No'); c('[data-dr]', dr); c('[data-cr]', cr); c('[data-am]', amt);
      fb(ok, `${e.type}. ${e.sus ? 'It affects the suspense account.' : 'Debits still equal credits, so the trial balance would still balance.'} Journal: Dr ${dr} £${fmt(amt)}, Cr ${cr} £${fmt(amt)}.${e.double ? ' The amount is doubled: one entry to cancel the wrong posting, one to make the right one.' : ''}${e.diff ? ' Only the difference is corrected.' : ''}`); };
  }
  if (id === 'calc') {
    const Q = pick(CALC)();
    shell(`<p style="font-size:17px">${Q.q}</p><div class="row"><label class="fld">Answer<input data-ans inputmode="decimal" style="width:160px"></label><button class="btn" data-chk style="align-self:flex-end">Check</button></div>`);
    const go = () => { const el = host.querySelector('[data-ans]'); const v = parseFloat(el.value.replace(/[,£]/g, '')); const tol = Q.dp === 0 ? 0.5 : Q.dp === 1 ? 0.05 : 0.01; const ok = Math.abs(v - Q.a) <= tol + 1e-9; el.className = ok ? 'right' : 'wrong'; fb(ok, Q.how); };
    host.querySelector('[data-chk]').onclick = go; host.querySelector('[data-ans]').onkeydown = e => { if (e.key === 'Enter') go(); };
  }
}
