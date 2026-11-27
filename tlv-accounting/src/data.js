/* ===== Data bank: businesses, trial balances and statement generator ===== */
const BUSINESSES = [
  {
    id: 'brightwell', name: 'Brightwell Bakery', owner: 'Amira Okafor', kind: 'sole',
    blurb: 'Sole trader running a high-street bakery and café. Good first set: one owner, drawings, two non-current assets and all six period-end adjustments.',
    ye: '31 March 2026', yeShort: '31/03/26', start: '1 April 2025',
    tb: [
      ['Sales', 'sales', 0, 186400],
      ['Sales returns', 'salesReturns', 1400, 0],
      ['Purchases', 'purchases', 92300, 0],
      ['Purchases returns', 'purchasesReturns', 0, 900],
      ['Carriage inwards', 'carriageIn', 1150, 0],
      ['Inventory at 1 April 2025', 'openingInventory', 8200, 0],
      ['Wages and salaries', 'expense', 38600, 0],
      ['Rent and rates', 'expense', 12000, 0],
      ['Light and heat', 'expense', 4350, 0],
      ['Insurance', 'expense', 2400, 0],
      ['Motor expenses', 'expense', 3150, 0],
      ['General expenses', 'expense', 1870, 0],
      ['Discounts allowed', 'expense', 620, 0],
      ['Discounts received', 'otherIncome', 0, 480],
      ['Loan interest', 'financeCost', 900, 0],
      ['Equipment at cost', 'ncaCost', 24000, 0, 'eq'],
      ['Equipment: accumulated depreciation', 'accDep', 0, 9600, 'eq'],
      ['Motor vehicle at cost', 'ncaCost', 18000, 0, 'mv'],
      ['Motor vehicle: accumulated depreciation', 'accDep', 0, 7200, 'mv'],
      ['Trade receivables', 'receivables', 9850, 0],
      ['Allowance for doubtful debts', 'allowance', 0, 300],
      ['Bank', 'bank', 6320, 0],
      ['Cash', 'cash', 480, 0],
      ['Trade payables', 'payables', 0, 7640],
      ['VAT', 'currentLiab', 0, 2150],
      ['Bank loan (repayable 2030)', 'ncl', 0, 15000],
      ['Capital', 'capital', 0, 16920],
      ['Drawings', 'drawings', 21000, 0],
    ],
    adj: {
      closingInventory: 9400,
      depreciation: [
        { key: 'eq', label: 'Equipment', method: 'SL', rate: 0.20, text: 'Equipment is depreciated at 20% per year straight line (on cost).' },
        { key: 'mv', label: 'Motor vehicle', method: 'RB', rate: 0.25, text: 'The motor vehicle is depreciated at 25% per year reducing balance.' },
      ],
      accruals: [{ acc: 'Light and heat', amt: 450, text: 'An electricity bill of £450 for March 2026 has not been recorded.' }],
      prepayments: [{ acc: 'Insurance', amt: 600, text: 'Insurance of £600 relates to April to June 2026.' }],
      irrecoverable: { amt: 350, text: 'A customer owing £350 has ceased trading. Write the debt off.' },
      allowanceRate: 0.03,
    },
  },
  {
    id: 'northgate', name: 'Northgate Cycles Ltd', owner: 'Directors: T. Mensah and R. Kowalski', kind: 'ltd',
    blurb: 'Private limited company selling and repairing bikes. Adds share capital, retained earnings, dividends and corporation tax.',
    ye: '31 December 2025', yeShort: '31/12/25', start: '1 January 2025',
    tb: [
      ['Sales', 'sales', 0, 412600],
      ['Sales returns', 'salesReturns', 3200, 0],
      ['Purchases', 'purchases', 218400, 0],
      ['Purchases returns', 'purchasesReturns', 0, 2100],
      ['Carriage inwards', 'carriageIn', 2800, 0],
      ['Inventory at 1 January 2025', 'openingInventory', 31500, 0],
      ['Wages and salaries', 'expense', 64300, 0],
      ["Directors' remuneration", 'expense', 36000, 0],
      ['Rent', 'expense', 18000, 0],
      ['Utilities', 'expense', 7450, 0],
      ['Insurance', 'expense', 4800, 0],
      ['Advertising', 'expense', 6900, 0],
      ['Office expenses', 'expense', 3280, 0],
      ['Bank charges', 'expense', 1140, 0],
      ['Loan interest', 'financeCost', 2400, 0],
      ['Premises at cost', 'ncaCost', 180000, 0, 'pr'],
      ['Premises: accumulated depreciation', 'accDep', 0, 21600, 'pr'],
      ['Fixtures and fittings at cost', 'ncaCost', 42000, 0, 'ff'],
      ['Fixtures and fittings: accumulated depreciation', 'accDep', 0, 16800, 'ff'],
      ['Vehicles at cost', 'ncaCost', 36000, 0, 've'],
      ['Vehicles: accumulated depreciation', 'accDep', 0, 14400, 've'],
      ['Trade receivables', 'receivables', 38700, 0],
      ['Allowance for doubtful debts', 'allowance', 0, 1500],
      ['Bank', 'bank', 12860, 0],
      ['Trade payables', 'payables', 0, 27350],
      ['VAT', 'currentLiab', 0, 6840],
      ['Bank loan (repayable 2032)', 'ncl', 0, 40000],
      ['Ordinary share capital (£1 shares)', 'shareCapital', 0, 150000],
      ['Retained earnings at 1 January 2025', 'retained', 0, 31540],
      ['Dividends paid', 'dividends', 15000, 0],
    ],
    adj: {
      closingInventory: 34200,
      depreciation: [
        { key: 'pr', label: 'Premises', method: 'SL', rate: 0.02, text: 'Premises are depreciated at 2% per year straight line.' },
        { key: 'ff', label: 'Fixtures and fittings', method: 'RB', rate: 0.15, text: 'Fixtures and fittings are depreciated at 15% per year reducing balance.' },
        { key: 've', label: 'Vehicles', method: 'SL', rate: 0.20, text: 'Vehicles are depreciated at 20% per year straight line.' },
      ],
      accruals: [{ acc: 'Utilities', amt: 640, text: 'Utilities of £640 for December are owed.' }],
      prepayments: [{ acc: 'Rent', amt: 3000, text: 'Rent of £3,000 paid in December covers January to March 2026.' }],
      irrecoverable: { amt: 900, text: 'A debt of £900 is irrecoverable and must be written off.' },
      allowanceRate: 0.04,
      taxRate: 0.19,
    },
  },
  {
    id: 'fernhill', name: 'Fernhill Florists', owner: 'Partners: Callum Reid and Aisha Begum', kind: 'partnership',
    blurb: 'Two-partner florist. Practise the appropriation account: interest on capital, a partner salary and a profit-sharing ratio.',
    ye: '30 June 2026', yeShort: '30/06/26', start: '1 July 2025',
    tb: [
      ['Sales', 'sales', 0, 158900],
      ['Purchases', 'purchases', 71250, 0],
      ['Inventory at 1 July 2025', 'openingInventory', 4600, 0],
      ['Wages', 'expense', 21400, 0],
      ['Rent', 'expense', 9600, 0],
      ['Electricity', 'expense', 2880, 0],
      ['Van expenses', 'expense', 3420, 0],
      ['Advertising', 'expense', 1950, 0],
      ['Telephone', 'expense', 1140, 0],
      ['Sundry expenses', 'expense', 780, 0],
      ['Delivery van at cost', 'ncaCost', 22000, 0, 'van'],
      ['Delivery van: accumulated depreciation', 'accDep', 0, 8800, 'van'],
      ['Shop fittings at cost', 'ncaCost', 15000, 0, 'sf'],
      ['Shop fittings: accumulated depreciation', 'accDep', 0, 6000, 'sf'],
      ['Trade receivables', 'receivables', 3200, 0],
      ['Bank', 'bank', 14010, 0],
      ['Trade payables', 'payables', 0, 5180],
      ['Capital account: Reid', 'pCapital', 0, 15000, 'Reid'],
      ['Capital account: Begum', 'pCapital', 0, 10000, 'Begum'],
      ['Current account: Reid', 'pCurrent', 0, 1200, 'Reid'],
      ['Current account: Begum', 'pCurrent', 0, 650, 'Begum'],
      ['Drawings: Reid', 'pDrawings', 18000, 0, 'Reid'],
      ['Drawings: Begum', 'pDrawings', 16500, 0, 'Begum'],
    ],
    adj: {
      closingInventory: 5100,
      depreciation: [
        { key: 'van', label: 'Delivery van', method: 'RB', rate: 0.25, text: 'The van is depreciated at 25% per year reducing balance.' },
        { key: 'sf', label: 'Shop fittings', method: 'SL', rate: 0.10, text: 'Shop fittings are depreciated at 10% per year straight line.' },
      ],
      accruals: [{ acc: 'Telephone', amt: 160, text: 'A telephone bill of £160 for June is unpaid and unrecorded.' }],
      prepayments: [{ acc: 'Rent', amt: 800, text: 'Rent includes £800 paid in advance for July 2026.' }],
    },
    partnership: {
      partners: ['Reid', 'Begum'], ratio: { Reid: 3, Begum: 2 }, ioc: 0.05, salary: { Begum: 8000 },
      text: 'Partnership agreement: interest on capital at 5% per year; Begum receives a salary of £8,000; residual profit shared Reid 3 : Begum 2.',
    },
  },
];

/* Two-year summarised company data for ratios and the statement of cash flows */
const HARBOUR = {
  name: 'Harbour Tech Supplies Ltd', years: ['2025', '2024'],
  spl: [
    ['Revenue (all on credit)', 840000, 760000],
    ['Cost of sales', -520800, -456000],
    ['Gross profit', 319200, 304000, 'sub'],
    ['Distribution costs', -98500, -90200],
    ['Administrative expenses', -121700, -112800],
    ['Operating profit', 99000, 101000, 'sub'],
    ['Finance costs', -9600, -6000],
    ['Profit before tax', 89400, 95000, 'sub'],
    ['Tax', -22350, -23750],
    ['Profit for the year', 67050, 71250, 'tot'],
  ],
  sfp: [
    ['Non-current assets (carrying amount)', 486000, 410000],
    ['Inventory', 74000, 62000],
    ['Trade receivables', 112400, 88300],
    ['Cash at bank', 17250, 31500],
    ['Total current assets', 203650, 181800, 'sub'],
    ['Trade payables', 81300, 64100],
    ['Tax payable', 22350, 23750],
    ['Total current liabilities', 103650, 87850, 'sub'],
    ['Net current assets', 100000, 93950, 'sub'],
    ['Bank loans (non-current)', 120000, 75000],
    ['Net assets', 466000, 428950, 'tot'],
    ['Ordinary share capital', 250000, 250000],
    ['Retained earnings', 216000, 178950],
    ['Total equity', 466000, 428950, 'tot'],
  ],
  notes: [
    'Credit purchases: 2025 £532,800; 2024 £460,000.',
    'Inventory at the start of 2024 was £58,000.',
    'Depreciation charged in 2025: £52,000. Non-current assets bought in 2025: £128,000. No disposals.',
    'Dividends paid: 2025 £30,000; 2024 £25,000. Interest paid equals finance costs. Tax paid in 2025 was the £23,750 owed at the end of 2024.',
    'A new bank loan of £45,000 was taken out in 2025.',
  ],
};

/* ---------- statement generator ---------- */
const SPL_TYPES = ['sales', 'salesReturns', 'purchases', 'purchasesReturns', 'carriageIn', 'openingInventory', 'closingInvSPL', 'expense', 'financeCost', 'otherIncome', 'depExp', 'irrec', 'allowAdj', 'taxCharge'];
const r0 = x => Math.round(x);

function prepareBusiness(biz) {
  const rows = biz.tb.map(([name, type, dr, cr, key]) => ({ name, type, key, tbDr: dr, tbCr: cr, adjDr: 0, adjCr: 0 }));
  const find = n => rows.find(r => r.name === n);
  const byType = t => rows.filter(r => r.type === t);
  const add = (name, type, key) => { let r = find(name); if (!r) { r = { name, type, key, tbDr: 0, tbCr: 0, adjDr: 0, adjCr: 0, added: true }; rows.push(r); } return r; };
  const A = biz.adj || {}; const notes = []; const journals = [];
  const jnl = (dr, cr, amt, why) => { journals.push({ dr, cr, amt, why }); };

  if (A.closingInventory) {
    add('Closing inventory: SFP', 'closingInvSFP').adjDr += A.closingInventory;
    add('Closing inventory: SPL', 'closingInvSPL').adjCr += A.closingInventory;
    notes.push(`Inventory at ${biz.ye} was valued at £${fmt(A.closingInventory)}.`);
    jnl('Closing inventory: SFP', 'Closing inventory: SPL', A.closingInventory, 'Record closing inventory');
  }
  const dep = {};
  (A.depreciation || []).forEach(d => {
    const cost = rows.find(r => r.type === 'ncaCost' && r.key === d.key).tbDr;
    const accRow = rows.find(r => r.type === 'accDep' && r.key === d.key);
    const base = d.method === 'SL' ? cost : cost - accRow.tbCr;
    const charge = r0(base * d.rate);
    dep[d.key] = { charge, cost, accOld: accRow.tbCr, base, ...d };
    add('Depreciation: ' + d.label, 'depExp', d.key).adjDr += charge;
    accRow.adjCr += charge;
    notes.push(d.text);
    jnl('Depreciation: ' + d.label, accRow.name, charge, `${d.method === 'SL' ? 'Straight line' : 'Reducing balance'}: £${fmt(base)} × ${d.rate * 100}%`);
  });
  (A.accruals || []).forEach(a => { find(a.acc).adjDr += a.amt; add('Accruals', 'accruals').adjCr += a.amt; notes.push(a.text); jnl(a.acc, 'Accruals', a.amt, 'Accrued expense'); });
  (A.prepayments || []).forEach(a => { find(a.acc).adjCr += a.amt; add('Prepayments', 'prepayments').adjDr += a.amt; notes.push(a.text); jnl('Prepayments', a.acc, a.amt, 'Prepaid expense'); });
  let irrec = 0;
  if (A.irrecoverable) { irrec = A.irrecoverable.amt; add('Irrecoverable debts', 'irrec').adjDr += irrec; byType('receivables')[0].adjCr += irrec; notes.push(A.irrecoverable.text); jnl('Irrecoverable debts', 'Trade receivables', irrec, 'Write off'); }
  let allowance = null;
  if (A.allowanceRate !== undefined) {
    const rec = byType('receivables')[0].tbDr - irrec; const old = byType('allowance')[0].tbCr; const nw = r0(rec * A.allowanceRate); const diff = nw - old;
    allowance = { rec, old, nw, diff };
    notes.push(`The allowance for doubtful debts is to be ${A.allowanceRate * 100}% of trade receivables (after any write-offs).`);
    const adjRow = add('Allowance for doubtful debts: adjustment', 'allowAdj');
    if (diff > 0) { adjRow.adjDr += diff; byType('allowance')[0].adjCr += diff; jnl(adjRow.name, 'Allowance for doubtful debts', diff, `Increase: £${fmt(nw)} − £${fmt(old)}`); }
    else if (diff < 0) { adjRow.adjCr += -diff; byType('allowance')[0].adjDr += -diff; jnl('Allowance for doubtful debts', adjRow.name, -diff, `Decrease: £${fmt(old)} − £${fmt(nw)}`); }
  }
  const net = r => r.tbDr - r.tbCr + r.adjDr - r.adjCr;
  const sum = (types, sign = 1) => rows.filter(r => types.includes(r.type)).reduce((s, r) => s + sign * net(r), 0);

  // profit before tax
  const revenue = -sum(['sales']) - sum(['salesReturns']);
  const cos = sum(['openingInventory', 'purchases', 'purchasesReturns', 'carriageIn', 'closingInvSPL']);
  const gp = revenue - cos;
  let tax = 0, taxRow = null;
  const opEx = rows.filter(r => ['expense', 'depExp', 'irrec', 'allowAdj'].includes(r.type));
  const otherInc = rows.filter(r => r.type === 'otherIncome');
  const fin = rows.filter(r => r.type === 'financeCost');
  const pbtCalc = () => gp - otherInc.reduce((s, r) => s + net(r), 0) - opEx.reduce((s, r) => s + net(r), 0) - fin.reduce((s, r) => s + net(r), 0);
  const pbt = pbtCalc();
  if (A.taxRate) { tax = r0(pbt * A.taxRate); add('Corporation tax charge', 'taxCharge').adjDr += tax; add('Corporation tax payable', 'taxPayable').adjCr += tax; notes.push(`Corporation tax of ${A.taxRate * 100}% of profit before tax (to the nearest £) is to be provided.`); jnl('Corporation tax charge', 'Corporation tax payable', tax, `${A.taxRate * 100}% × £${fmt(pbt)}`); }
  const profit = pbt - tax;

  // ETB extension
  rows.forEach(r => { const n = net(r); r.adjBal = n; const spl = SPL_TYPES.includes(r.type); r.splDr = spl && n > 0 ? n : 0; r.splCr = spl && n < 0 ? -n : 0; r.sfpDr = !spl && n > 0 ? n : 0; r.sfpCr = !spl && n < 0 ? -n : 0; });
  const tot = k => rows.reduce((s, r) => s + r[k], 0);

  return { biz, rows, notes, journals, dep, allowance, revenue, cos, gp, pbt, tax, profit, net, find, byType, tot, irrec };
}

/* Build statement lines. Each line: {label, col:1|2, v, cls, key}. */
function buildSPL(P) {
  const { biz, rows, net } = P; const L = [];
  const line = (label, v, col = 2, cls = '', key) => L.push({ label, v, col, cls, key });
  const one = t => rows.find(r => r.type === t);
  const sales = -net(one('sales')); const sr = one('salesReturns') ? net(one('salesReturns')) : 0;
  if (sr) { line('Sales revenue', sales, 1, '', 'sales'); line('Less: sales returns', -sr, 1, 'ul', 'sr'); line('Net revenue', P.revenue, 2, 'sub', 'rev'); }
  else line('Revenue', P.revenue, 2, 'sub', 'rev');
  line('Cost of sales', null, 0, 'head');
  const oi = one('openingInventory'); line('Opening inventory', net(oi), 1, 'ind', 'oi');
  line('Purchases', net(one('purchases')), 1, 'ind', 'pur');
  if (one('purchasesReturns')) line('Less: purchases returns', net(one('purchasesReturns')), 1, 'ind', 'pr');
  if (one('carriageIn')) line('Carriage inwards', net(one('carriageIn')), 1, 'ind', 'ci');
  line('Less: closing inventory', net(one('closingInvSPL')), 1, 'ind ul', 'cinv');
  line('Cost of sales', -P.cos, 2, 'ul', 'cos');
  line('Gross profit', P.gp, 2, 'sub', 'gp');
  const oiRows = rows.filter(r => r.type === 'otherIncome' || (r.type === 'allowAdj' && net(r) < 0));
  oiRows.forEach(r => line('Add: ' + (r.type === 'allowAdj' ? 'decrease in allowance for doubtful debts' : r.name.toLowerCase()), -net(r), 2, '', 'inc:' + r.name));
  line('Less: expenses', null, 0, 'head');
  const isLtd = biz.kind === 'ltd';
  const exRows = rows.filter(r => ['expense', 'depExp', 'irrec'].includes(r.type) || (r.type === 'allowAdj' && net(r) > 0) || (!isLtd && r.type === 'financeCost'));
  exRows.forEach(r => line(r.type === 'allowAdj' ? 'Increase in allowance for doubtful debts' : r.name, net(r), 1, 'ind', 'ex:' + r.name));
  const totalEx = exRows.reduce((s, r) => s + net(r), 0);
  if (L.length) L[L.length - 1].cls += ' ul';
  line('Total expenses', -totalEx, 2, 'ul', 'tex');
  if (isLtd) {
    const op = P.gp + oiRows.reduce((s, r) => s - net(r), 0) - totalEx;
    line('Operating profit', op, 2, 'sub', 'op');
    rows.filter(r => r.type === 'financeCost').forEach(r => line('Finance costs: ' + r.name.toLowerCase(), -net(r), 2, '', 'fc'));
    line('Profit before tax', P.pbt, 2, 'sub', 'pbt');
    line('Tax', -P.tax, 2, 'ul', 'tax');
    line('Profit for the year', P.profit, 2, 'tot', 'pfy');
  } else line(P.profit >= 0 ? 'Profit for the year' : 'Loss for the year', P.profit, 2, 'tot', 'pfy');
  return L;
}

function buildAppropriation(P) {
  const pt = P.biz.partnership; if (!pt) return null;
  const caps = {}, cur = {}, draw = {};
  P.rows.forEach(r => { if (r.type === 'pCapital') caps[r.key] = r.tbCr; if (r.type === 'pCurrent') cur[r.key] = r.tbCr - r.tbDr; if (r.type === 'pDrawings') draw[r.key] = r.tbDr; });
  const ioc = {}, sal = {}, share = {};
  let rem = P.profit; const L = [];
  L.push({ label: 'Profit for the year', v: P.profit, col: 2, cls: 'sub', key: 'pfy' });
  L.push({ label: 'Less: appropriations', v: null, col: 0, cls: 'head' });
  pt.partners.forEach(p => { if (pt.salary[p]) { sal[p] = pt.salary[p]; rem -= sal[p]; L.push({ label: `Salary: ${p}`, v: sal[p], col: 1, cls: 'ind', key: 'sal:' + p }); } });
  pt.partners.forEach(p => { ioc[p] = r0(caps[p] * pt.ioc); rem -= ioc[p]; L.push({ label: `Interest on capital: ${p}`, v: ioc[p], col: 1, cls: 'ind', key: 'ioc:' + p }); });
  L[L.length - 1].cls += ' ul';
  L.push({ label: 'Residual profit to share', v: rem, col: 2, cls: 'sub', key: 'res' });
  const tr = pt.partners.reduce((s, p) => s + pt.ratio[p], 0);
  pt.partners.forEach((p, i) => { share[p] = i === pt.partners.length - 1 ? rem - pt.partners.slice(0, -1).reduce((s, q) => s + share[q], 0) : r0(rem * pt.ratio[p] / tr); L.push({ label: `Share of profit: ${p} (${pt.ratio[p]}/${tr})`, v: share[p], col: 1, cls: 'ind', key: 'sh:' + p }); });
  const closing = {}; pt.partners.forEach(p => closing[p] = cur[p] + (sal[p] || 0) + ioc[p] + share[p] - draw[p]);
  return { L, caps, cur, draw, ioc, sal, share, closing, rem };
}

function buildSFP(P) {
  const { biz, rows, net } = P; const L = []; const line = (label, v, col = 2, cls = '', key) => L.push({ label, v, col, cls, key });
  // NCA
  line('Non-current assets', null, 0, 'head');
  L.push({ hdr3: true });
  let nbvTot = 0;
  rows.filter(r => r.type === 'ncaCost').forEach(r => { const acc = rows.find(x => x.type === 'accDep' && x.key === r.key); const cost = net(r), ad = -net(acc), nbv = cost - ad; nbvTot += nbv; L.push({ label: r.name.replace(' at cost', ''), cost, ad, v: nbv, col: 2, cls: 'ind', key: 'nca:' + r.key, three: true }); });
  L[L.length - 1].cls += ' ul';
  line('Total non-current assets', nbvTot, 2, 'sub', 'tnca');
  line('Current assets', null, 0, 'head');
  const inv = net(rows.find(r => r.type === 'closingInvSFP')); line('Inventory', inv, 1, 'ind', 'inv');
  const rec = net(rows.find(r => r.type === 'receivables')); const al = rows.find(r => r.type === 'allowance');
  let ca = inv;
  if (al) { line('Trade receivables', rec, 1, 'ind', 'rec'); line('Less: allowance for doubtful debts', net(al), 1, 'ind', 'all'); line('Net trade receivables', rec + net(al), 1, 'ind', 'nrec'); ca += rec + net(al); }
  else { line('Trade receivables', rec, 1, 'ind', 'rec'); ca += rec; }
  const pre = rows.find(r => r.type === 'prepayments'); if (pre) { line('Prepayments', net(pre), 1, 'ind', 'pre'); ca += net(pre); }
  const bank = rows.find(r => r.type === 'bank'); if (bank && net(bank) > 0) { line('Bank', net(bank), 1, 'ind', 'bank'); ca += net(bank); }
  const cash = rows.find(r => r.type === 'cash'); if (cash) { line('Cash', net(cash), 1, 'ind', 'cash'); ca += net(cash); }
  L[L.length - 1].cls += ' ul';
  line('Total current assets', ca, 1, 'sub', 'tca');
  line('Current liabilities', null, 0, 'head');
  let cl = 0;
  rows.filter(r => ['payables', 'accruals', 'currentLiab', 'taxPayable'].includes(r.type) || (r.type === 'bank' && net(r) < 0)).forEach(r => { const v = -net(r); cl += v; line(r.type === 'bank' ? 'Bank overdraft' : r.name, v, 1, 'ind', 'cl:' + r.name); });
  L[L.length - 1].cls += ' ul';
  line('Total current liabilities', cl, 1, 'sub', 'tcl');
  line('Net current assets', ca - cl, 2, 'sub ul', 'nca');
  const ncl = rows.filter(r => r.type === 'ncl');
  let nclT = 0;
  if (ncl.length) { line('Non-current liabilities', null, 0, 'head'); ncl.forEach(r => { nclT += -net(r); line(r.name, -net(r), 2, 'ind ul', 'ncl:' + r.name); }); }
  const netAssets = nbvTot + ca - cl - nclT;
  line('Net assets', netAssets, 2, 'tot', 'na');
  let equity = 0;
  if (biz.kind === 'sole') {
    line('Financed by: capital', null, 0, 'head');
    const cap = -net(rows.find(r => r.type === 'capital')), dr = net(rows.find(r => r.type === 'drawings'));
    line('Opening capital', cap, 2, 'ind', 'ocap'); line('Add: profit for the year', P.profit, 2, 'ind', 'ppfy'); line('Less: drawings', -dr, 2, 'ind ul', 'draw');
    equity = cap + P.profit - dr; line('Closing capital', equity, 2, 'tot', 'ccap');
  } else if (biz.kind === 'ltd') {
    line('Equity', null, 0, 'head');
    const sc = -net(rows.find(r => r.type === 'shareCapital')), re = -net(rows.find(r => r.type === 'retained')), dv = net(rows.find(r => r.type === 'dividends'));
    line('Ordinary share capital', sc, 2, 'ind', 'sc'); line('Retained earnings', re + P.profit - dv, 2, 'ind ul', 're');
    equity = sc + re + P.profit - dv; line('Total equity', equity, 2, 'tot', 'eq');
  } else {
    const ap = buildAppropriation(P);
    line('Capital accounts', null, 0, 'head');
    let ct = 0; biz.partnership.partners.forEach(p => { ct += ap.caps[p]; line(p, ap.caps[p], 1, 'ind', 'cap:' + p); }); L[L.length - 1].cls += ' ul';
    line('', ct, 2, '', 'tcap');
    line('Current accounts', null, 0, 'head');
    let cu = 0; biz.partnership.partners.forEach(p => { cu += ap.closing[p]; line(p, ap.closing[p], 1, 'ind', 'cur:' + p); }); L[L.length - 1].cls += ' ul';
    line('', cu, 2, 'ul', 'tcur');
    equity = ct + cu; line('Total capital and current accounts', equity, 2, 'tot', 'eq');
  }
  return { L, netAssets, equity, nbvTot, ca, cl, nclT };
}

function buildSOCE(P) {
  if (P.biz.kind !== 'ltd') return null;
  const sc = -P.net(P.rows.find(r => r.type === 'shareCapital')), re = -P.net(P.rows.find(r => r.type === 'retained')), dv = P.net(P.rows.find(r => r.type === 'dividends'));
  return { sc, re, dv, pfy: P.profit, reEnd: re + P.profit - dv };
}

/* ratios for Harbour */
function harbourRatios() {
  const g = (sheet, label, i) => sheet.find(r => r[0] === label)[i];
  const out = [];
  [1, 2].forEach(i => {
    const S = l => g(HARBOUR.spl, l, i), F = l => g(HARBOUR.sfp, l, i);
    const rev = S('Revenue (all on credit)'), gp = S('Gross profit'), op = S('Operating profit'), cos = -S('Cost of sales'), fc = -S('Finance costs');
    const ce = F('Total equity') + F('Bank loans (non-current)');
    const avgInv = i === 1 ? (74000 + 62000) / 2 : (62000 + 58000) / 2;
    const purch = i === 1 ? 532800 : 460000;
    out.push({
      gpm: gp / rev * 100, opm: op / rev * 100, roce: op / ce * 100,
      cur: F('Total current assets') / F('Total current liabilities'), quick: (F('Total current assets') - F('Inventory')) / F('Total current liabilities'),
      recDays: F('Trade receivables') / rev * 365, payDays: F('Trade payables') / purch * 365, invDays: avgInv / cos * 365, invTurn: cos / avgInv,
      ncaTurn: rev / F('Non-current assets (carrying amount)'), gearing: F('Bank loans (non-current)') / ce * 100, intCover: op / fc, ce,
    });
  });
  return out;
}

/* other datasets used across the site */
const BANKREC = {
  business: 'Brightwell Bakery', month: 'March 2026', open: 4210,
  cbDr: [['3 Mar', 'Cash and card sales', 1860], ['10 Mar', 'J Patel (customer)', 2340], ['24 Mar', 'Cash and card sales', 1420], ['30 Mar', 'K Osei (customer)', 980]],
  cbCr: [['5 Mar', '100231 Flour Mills Ltd', 2150], ['12 Mar', '100232 Rent', 1000], ['19 Mar', '100233 Wright Packaging', 640], ['28 Mar', '100234 Ellis Electrical', 385], ['29 Mar', '100235 Bakeware Direct', 720]],
  stmt: [['1 Mar', 'Balance brought forward', null, null, 4210], ['3 Mar', 'Counter credit', 0, 1860], ['6 Mar', 'Cheque 100231', 2150, 0], ['10 Mar', 'Counter credit', 0, 2340], ['14 Mar', 'Cheque 100232', 1000, 0], ['15 Mar', 'DD Business rates', 310, 0], ['21 Mar', 'Cheque 100233', 640, 0], ['24 Mar', 'Counter credit', 0, 1420], ['26 Mar', "BACS Lin's Café (customer)", 0, 1150], ['31 Mar', 'Bank charges', 42, 0]],
};
const SLCA = {
  business: 'Northgate Cycles Ltd', date: '31 January 2026', slca: 18640,
  list: [['Ardent Racing Club', 4320], ['Bike Hub Leeds', 2875], ['Cycle Sense Ltd', 5140], ['Dales MTB Tours', 1960], ['Eastfield Academy', 2320]],
  errors: [
    'The sales day book total for January was overcast by £300.',
    'An irrecoverable debt of £420 was written off in the customer account but not in the control account.',
    'Discounts allowed of £75 were posted to the customer account but not to the control account.',
    'The balance of £1,230 owed by Fenwick Cycles was left off the list of customer balances.',
  ],
};
const VARIANCE = {
  product: 'Trail bottle cage', budgetUnits: 4000, stdPrice: 18, stdKg: 0.5, stdKgPrice: 6, stdHrs: 0.25, stdRate: 14,
  actUnits: 4300, actPrice: 17.5, actKg: 2240, actMatCost: 12992, actHrs: 1120, actLabCost: 16240,
};
const CASHFLOW = {
  business: 'Northgate Cycles Ltd', open: 12860, months: ['January', 'February', 'March'],
  sales: { Nov: 42000, Dec: 38000, Jan: 30000, Feb: 34000, Mar: 45000 },
  purchases: { Dec: 22000, Jan: 18000, Feb: 21000, Mar: 26000 },
  wages: 6500, rentQ: 4500, loan: 1000, equipment: 9000, vat: 6840,
};

function fmt(n, dp = 0) { if (n === null || n === undefined || n === '') return ''; const neg = n < 0; const s = Math.abs(n).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }); return neg ? '(' + s + ')' : s; }
