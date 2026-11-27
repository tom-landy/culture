/* ===== Sage 50-style accounts practice ===== */
const SAGE_CO = {
  name: 'Pennine Outdoor Gear Ltd',
  nominals: [
    ['0030', 'Office equipment'], ['0031', 'Office equipment depreciation'], ['0050', 'Motor vehicles'], ['0051', 'Motor vehicles depreciation'],
    ['1001', 'Stock'], ['1100', 'Debtors control account'], ['1103', 'Prepayments'], ['1200', 'Bank current account'], ['1210', 'Bank deposit account'], ['1230', 'Petty cash'],
    ['2100', 'Creditors control account'], ['2109', 'Accruals'], ['2200', 'Sales tax control account'], ['2201', 'Purchase tax control account'], ['2300', 'Loans'],
    ['3000', 'Ordinary shares'], ['3200', 'Profit and loss account'],
    ['4000', 'Sales: tents'], ['4001', 'Sales: clothing'], ['4002', 'Sales: footwear'], ['4900', 'Miscellaneous income'],
    ['5000', 'Materials purchased'], ['6201', 'Advertising'], ['7000', 'Gross wages'], ['7100', 'Rent'], ['7200', 'Electricity'], ['7300', 'Fuel and oil'],
    ['7500', 'Office stationery'], ['7502', 'Telephone'], ['7900', 'Bank charges'], ['8000', 'Depreciation'], ['8100', 'Bad debt write off'],
  ],
  banks: ['1200', '1210', '1230'],
  customers: [
    ['ADV001', 'Adventure Hub Ltd', '14 Market St, Keswick', 5000], ['CRA001', 'Crag & Peak Climbing', 'Unit 3, Mill Lane, Settle', 3000], ['HIL001', 'Hillside Scouts Group', 'Scout Hut, Ash Rd, Skipton', 1500],
    ['LAK001', 'Lakeland Trails Co', '2 Lake Rd, Windermere', 8000], ['SUM001', 'Summit Schools Trust', 'Summit House, Kendal', 6000],
  ],
  suppliers: [
    ['ALP001', 'Alpine Textiles Ltd', 'Bradford'], ['BRO001', 'Brown & Lee Footwear', 'Northampton'], ['NOR001', 'Northern Tents Ltd', 'Preston'], ['OFF001', 'OfficeWorld Supplies', 'Leeds'],
  ],
  openingNominal: { '0030': 8400, '0031': -2100, '0050': 22000, '0051': -5500, '1001': 18600, '1100': 10320, '1200': 23876, '1210': 20000, '1230': 150, '2100': -14226, '2200': -6420, '2201': 3980, '2300': -15000, '3000': -40000, '3200': -12000, '4000': -64300, '4001': -48750, '4002': -31200, '5000': 82400, '6201': 2340, '7000': 34500, '7100': 7500, '7200': 1860, '7300': 1940, '7500': 640, '7502': 780, '7900': 210 },
  openingCust: [['ADV001', '2026-09-12', '1041', 2880], ['ADV001', '2026-10-08', '1052', 1560], ['CRA001', '2026-07-28', '1038', 1200], ['HIL001', '2026-09-30', '1049', 720], ['LAK001', '2026-10-20', '1055', 3960]],
  openingSupp: [['ALP001', '2026-10-15', 'A-7781', 4200], ['BRO001', '2026-10-02', 'BL-2290', 2640], ['NOR001', '2026-09-25', 'NT-551', 5280], ['NOR001', '2026-10-22', 'NT-563', 1920], ['OFF001', '2026-10-18', 'OW-9013', 186]],
};
const TAXC = { T0: 0, T1: 0.2, T2: 0, T5: 0.05, T9: 0 };
const TAXN = { T0: 'Zero rated', T1: 'Standard 20%', T2: 'Exempt', T5: 'Reduced 5%', T9: 'Outside scope' };

/* scenarios: docs shown to students; answer = transactions that represent the correct postings */
const SAGE_SCEN = [
  {
    id: 's1', title: 'Week 1: sales invoices and a credit note', date: '2026-11-06', spec: ['S1.2', 'S1.5', 'K1.2.1'],
    intro: 'Post these sales documents using Customers → Batch invoice and Batch credit. Use 4000 for tents, 4001 for clothing and 4002 for footwear. Children\'s clothing is zero rated (T0).',
    docs: [
      { t: 'Sales invoice', no: '1060', date: '02/11/2026', to: 'Adventure Hub Ltd (ADV001)', lines: [['12 × Ridge 2 tent @ £95.00', 1140]], vat: 228 },
      { t: 'Sales invoice', no: '1061', date: '03/11/2026', to: 'Summit Schools Trust (SUM001)', lines: [['30 × adult waterproof jacket @ £42.00', 1260]], vat: 252 },
      { t: 'Sales invoice', no: '1062', date: '04/11/2026', to: 'Lakeland Trails Co (LAK001)', lines: [['20 × Trail boot @ £58.00', 1160], ['5 × Trek 4 tent @ £180.00', 900]], vat: 412 },
      { t: 'Sales invoice', no: '1063', date: '05/11/2026', to: 'Hillside Scouts Group (HIL001)', lines: [["15 × children's waterproof @ £24.00 (zero rated)", 360]], vat: 0 },
      { t: 'Credit note', no: 'CN107', date: '06/11/2026', to: 'Adventure Hub Ltd (ADV001)', lines: [['2 × Ridge 2 tent returned damaged', 190]], vat: 38 },
    ],
    answer: [
      { type: 'SI', acc: 'ADV001', date: '2026-11-02', ref: '1060', nc: '4000', details: 'Ridge 2 tents', net: 1140, tc: 'T1', vat: 228 },
      { type: 'SI', acc: 'SUM001', date: '2026-11-03', ref: '1061', nc: '4001', details: 'Waterproof jackets', net: 1260, tc: 'T1', vat: 252 },
      { type: 'SI', acc: 'LAK001', date: '2026-11-04', ref: '1062', nc: '4002', details: 'Trail boots', net: 1160, tc: 'T1', vat: 232 },
      { type: 'SI', acc: 'LAK001', date: '2026-11-04', ref: '1062', nc: '4000', details: 'Trek 4 tents', net: 900, tc: 'T1', vat: 180 },
      { type: 'SI', acc: 'HIL001', date: '2026-11-05', ref: '1063', nc: '4001', details: "Children's waterproofs", net: 360, tc: 'T0', vat: 0 },
      { type: 'SC', acc: 'ADV001', date: '2026-11-06', ref: 'CN107', nc: '4000', details: 'Damaged tents returned', net: 190, tc: 'T1', vat: 38 },
    ],
    questions: [
      { q: 'Balance on 1100 Debtors control account', fn: S => S.nom('1100') },
      { q: 'Balance owed by Adventure Hub Ltd', fn: S => S.custBal('ADV001') },
      { q: 'Balance on 2200 Sales tax control (as a positive figure)', fn: S => -S.nom('2200') },
    ],
  },
  {
    id: 's2', title: 'Week 2: supplier invoices and a credit note', date: '2026-11-13', spec: ['S1.2', 'S1.5'],
    intro: 'Post these purchase documents using Suppliers → Batch invoice and Batch credit. Stock bought for resale goes to 5000. Check the nominal code of every line: not everything is stock.',
    docs: [
      { t: 'Purchase invoice', no: 'NT-578', date: '09/11/2026', to: 'From Northern Tents Ltd (NOR001)', lines: [['40 × Ridge 2 tent @ £90.00', 3600]], vat: 720 },
      { t: 'Purchase invoice', no: 'A-7802', date: '10/11/2026', to: 'From Alpine Textiles Ltd (ALP001)', lines: [['Waterproof jackets, assorted', 2150]], vat: 430 },
      { t: 'Purchase invoice', no: 'BL-2311', date: '11/11/2026', to: 'From Brown & Lee Footwear (BRO001)', lines: [['32 × Trail boot @ £57.50', 1840]], vat: 368 },
      { t: 'Purchase invoice', no: 'OW-9047', date: '12/11/2026', to: 'From OfficeWorld Supplies (OFF001)', lines: [['Copier paper and toner', 85], ['Laser printer (office use)', 340]], vat: 85 },
      { t: 'Supplier credit note', no: 'NT-C88', date: '13/11/2026', to: 'From Northern Tents Ltd (NOR001)', lines: [['Faulty tent poles returned', 240]], vat: 48 },
    ],
    answer: [
      { type: 'PI', acc: 'NOR001', date: '2026-11-09', ref: 'NT-578', nc: '5000', details: 'Ridge 2 tents', net: 3600, tc: 'T1', vat: 720 },
      { type: 'PI', acc: 'ALP001', date: '2026-11-10', ref: 'A-7802', nc: '5000', details: 'Jackets', net: 2150, tc: 'T1', vat: 430 },
      { type: 'PI', acc: 'BRO001', date: '2026-11-11', ref: 'BL-2311', nc: '5000', details: 'Trail boots', net: 1840, tc: 'T1', vat: 368 },
      { type: 'PI', acc: 'OFF001', date: '2026-11-12', ref: 'OW-9047', nc: '7500', details: 'Paper and toner', net: 85, tc: 'T1', vat: 17 },
      { type: 'PI', acc: 'OFF001', date: '2026-11-12', ref: 'OW-9047', nc: '0030', details: 'Laser printer', net: 340, tc: 'T1', vat: 68 },
      { type: 'PC', acc: 'NOR001', date: '2026-11-13', ref: 'NT-C88', nc: '5000', details: 'Faulty poles', net: 240, tc: 'T1', vat: 48 },
    ],
    questions: [
      { q: 'Balance on 2100 Creditors control account (as a positive figure)', fn: S => -S.nom('2100') },
      { q: 'Balance owed to Northern Tents Ltd', fn: S => S.suppBal('NOR001') },
      { q: 'Balance on 0030 Office equipment', fn: S => S.nom('0030') },
    ],
  },
  {
    id: 's3', title: 'Week 3: receipts, payments and petty cash', date: '2026-11-20', spec: ['S1.2', 'S1.4', 'S1.5'],
    intro: 'Use Bank → Customer receipt and Supplier payment (allocate each amount to the right invoice), Bank payment, Bank receipt and Transfer. Rent is exempt (T2). Electricity and the display-space income are standard rated: the amounts shown are gross, so enter the net figure.',
    docs: [
      { t: 'Remittance advice', no: 'BACS', date: '16/11/2026', to: 'From Crag & Peak Climbing (CRA001)', lines: [['Payment of invoice 1038', 1200]], total: true },
      { t: 'Cheque received', no: '004417', date: '17/11/2026', to: 'From Adventure Hub Ltd (ADV001)', lines: [['Invoices 1041 and 1052', 4440]], total: true },
      { t: 'Remittance advice', no: 'BACS', date: '18/11/2026', to: 'From Lakeland Trails Co (LAK001)', lines: [['Part payment of invoice 1055', 2000]], total: true },
      { t: 'BACS payment', no: 'PAY-311', date: '19/11/2026', to: 'To Northern Tents Ltd (NOR001)', lines: [['Invoice NT-551', 5280]], total: true },
      { t: 'BACS payment', no: 'PAY-312', date: '19/11/2026', to: 'To Brown & Lee Footwear (BRO001)', lines: [['Invoice BL-2290', 2640]], total: true },
      { t: 'Standing order', no: 'SO', date: '20/11/2026', to: 'Rent to Kendal Estates (7100)', lines: [['November rent (exempt)', 2500]], total: true },
      { t: 'Direct debit', no: 'DD', date: '20/11/2026', to: 'Electricity: GridPower (7200)', lines: [['Electricity, gross incl. 20% VAT', 312]], total: true },
      { t: 'Bank receipt', no: 'BR', date: '20/11/2026', to: 'Display-space rental (4900)', lines: [['Gross incl. 20% VAT', 180]], total: true },
      { t: 'Petty cash top-up', no: 'TRF1', date: '20/11/2026', to: 'Transfer 1200 → 1230', lines: [['Restore petty cash imprest', 85]], total: true },
    ],
    answer: [
      { type: 'SR', acc: 'CRA001', bank: '1200', date: '2026-11-16', ref: 'BACS', amount: 1200, alloc: { 'OB:CRA001:1038': 1200 } },
      { type: 'SR', acc: 'ADV001', bank: '1200', date: '2026-11-17', ref: '004417', amount: 4440, alloc: { 'OB:ADV001:1041': 2880, 'OB:ADV001:1052': 1560 } },
      { type: 'SR', acc: 'LAK001', bank: '1200', date: '2026-11-18', ref: 'BACS', amount: 2000, alloc: { 'OB:LAK001:1055': 2000 } },
      { type: 'PP', acc: 'NOR001', bank: '1200', date: '2026-11-19', ref: 'PAY-311', amount: 5280, alloc: { 'OB:NOR001:NT-551': 5280 } },
      { type: 'PP', acc: 'BRO001', bank: '1200', date: '2026-11-19', ref: 'PAY-312', amount: 2640, alloc: { 'OB:BRO001:BL-2290': 2640 } },
      { type: 'BP', bank: '1200', date: '2026-11-20', ref: 'SO', nc: '7100', details: 'November rent', net: 2500, tc: 'T2', vat: 0 },
      { type: 'BP', bank: '1200', date: '2026-11-20', ref: 'DD', nc: '7200', details: 'Electricity', net: 260, tc: 'T1', vat: 52 },
      { type: 'BR', bank: '1200', date: '2026-11-20', ref: 'BR', nc: '4900', details: 'Display space', net: 150, tc: 'T1', vat: 30 },
      { type: 'TR', from: '1200', to: '1230', date: '2026-11-20', ref: 'TRF1', amount: 85 },
    ],
    questions: [
      { q: 'Balance on 1200 Bank current account', fn: S => S.nom('1200') },
      { q: 'Amount still owed by Lakeland Trails Co', fn: S => S.custBal('LAK001') },
      { q: 'Aged debtors: total in the 31-60 days column', fn: S => S.aged('cust').tot.b1 },
    ],
  },
  {
    id: 's4', title: 'Week 4: month-end journals and a bad debt', date: '2026-11-30', spec: ['S1.3', 'S2.2', 'S1.5'],
    intro: 'Post these using Company → Journal, and Customers → Write off. Every journal must balance before it will save.',
    docs: [
      { t: 'Journal request', no: 'JNL-01', date: '30/11/2026', to: 'Monthly depreciation', lines: [['Office equipment (Dr 8000 / Cr 0031)', 140], ['Motor vehicles (Dr 8000 / Cr 0051)', 450]], total: true },
      { t: 'Journal request', no: 'JNL-02', date: '30/11/2026', to: 'Accrual', lines: [['Telephone bill for November not yet received', 95]], total: true },
      { t: 'Journal request', no: 'JNL-03', date: '30/11/2026', to: 'Prepayment', lines: [['Rent paid includes December: £1,250 prepaid', 1250]], total: true },
      { t: 'Journal request', no: 'JNL-04', date: '30/11/2026', to: 'Error correction', lines: [['Fuel posted to 7500 Office stationery in error', 120]], total: true },
      { t: 'Memo', no: 'WO-01', date: '30/11/2026', to: 'Hillside Scouts Group (HIL001)', lines: [['Group has closed. Write off invoice 1049 as a bad debt', 720]], total: true },
    ],
    answer: [
      { type: 'JN', date: '2026-11-30', ref: 'JNL-01', lines: [{ nc: '8000', dr: 590, details: 'Depreciation' }, { nc: '0031', cr: 140, details: 'Office equipment dep' }, { nc: '0051', cr: 450, details: 'Motor vehicles dep' }] },
      { type: 'JN', date: '2026-11-30', ref: 'JNL-02', lines: [{ nc: '7502', dr: 95, details: 'Telephone accrual' }, { nc: '2109', cr: 95, details: 'Telephone accrual' }] },
      { type: 'JN', date: '2026-11-30', ref: 'JNL-03', lines: [{ nc: '1103', dr: 1250, details: 'Rent prepaid' }, { nc: '7100', cr: 1250, details: 'Rent prepaid' }] },
      { type: 'JN', date: '2026-11-30', ref: 'JNL-04', lines: [{ nc: '7300', dr: 120, details: 'Correct fuel' }, { nc: '7500', cr: 120, details: 'Correct fuel' }] },
      { type: 'WO', acc: 'HIL001', date: '2026-11-30', ref: 'WO-01', amount: 720, alloc: { 'OB:HIL001:1049': 720 } },
    ],
    questions: [
      { q: 'Balance on 8000 Depreciation', fn: S => S.nom('8000') },
      { q: 'Balance on 7100 Rent', fn: S => S.nom('7100') },
      { q: 'Balance on 1100 Debtors control account', fn: S => S.nom('1100') },
    ],
  },
  { id: 'free', title: 'Free practice (no checking)', date: '2026-11-30', spec: ['S1.5'], intro: 'An open copy of the company. Post anything you like and use the reports to see the effect. Use this to practise for your own case studies.', docs: [], answer: [], questions: [] },
];

/* ----- ledger engine ----- */
function sageEngine(txns, reportDate) {
  const CO = SAGE_CO; const nomBal = { ...CO.openingNominal };
  const items = { cust: {}, supp: {} }; // per account list of {id, type, date, ref, details, amt (positive = owed), paid}
  const audit = [];
  CO.openingCust.forEach(([acc, date, ref, amt]) => (items.cust[acc] = items.cust[acc] || []).push({ id: `OB:${acc}:${ref}`, type: 'SI', date, ref, details: 'Opening balance', amt, paid: 0 }));
  CO.openingSupp.forEach(([acc, date, ref, amt]) => (items.supp[acc] = items.supp[acc] || []).push({ id: `OB:${acc}:${ref}`, type: 'PI', date, ref, details: 'Opening balance', amt, paid: 0 }));
  const P = (nc, amt) => { nomBal[nc] = (nomBal[nc] || 0) + amt; };
  const r2 = x => Math.round(x * 100) / 100;
  txns.forEach((t, i) => {
    const no = i + 1; t.no = no; const id = 'T' + no;
    const gross = r2((t.net || 0) + (t.vat || 0));
    switch (t.type) {
      case 'SI': P('1100', gross); P(t.nc, -t.net); P('2200', -t.vat); (items.cust[t.acc] = items.cust[t.acc] || []).push({ id, type: 'SI', date: t.date, ref: t.ref, details: t.details, amt: gross, paid: 0 }); break;
      case 'SC': P('1100', -gross); P(t.nc, t.net); P('2200', t.vat); (items.cust[t.acc] = items.cust[t.acc] || []).push({ id, type: 'SC', date: t.date, ref: t.ref, details: t.details, amt: -gross, paid: 0 }); break;
      case 'PI': P('2100', -gross); P(t.nc, t.net); P('2201', t.vat); (items.supp[t.acc] = items.supp[t.acc] || []).push({ id, type: 'PI', date: t.date, ref: t.ref, details: t.details, amt: gross, paid: 0 }); break;
      case 'PC': P('2100', gross); P(t.nc, -t.net); P('2201', -t.vat); (items.supp[t.acc] = items.supp[t.acc] || []).push({ id, type: 'PC', date: t.date, ref: t.ref, details: t.details, amt: -gross, paid: 0 }); break;
      case 'SR': case 'PP': case 'WO': {
        const led = t.type === 'PP' ? 'supp' : 'cust'; const list = items[led][t.acc] = items[led][t.acc] || [];
        let allocated = 0; for (const k in t.alloc || {}) { const it = list.find(x => x.id === k); if (it) { it.paid = r2(it.paid + t.alloc[k]); allocated += t.alloc[k]; } }
        const rest = r2(t.amount - allocated);
        if (rest > 0.004) list.push({ id, type: t.type === 'PP' ? 'PA' : 'SA', date: t.date, ref: t.ref, details: 'Payment on account', amt: -rest, paid: 0 });
        if (t.type === 'SR') { P(t.bank, t.amount); P('1100', -t.amount); }
        else if (t.type === 'PP') { P(t.bank, -t.amount); P('2100', t.amount); }
        else { P('8100', t.amount); P('1100', -t.amount); }
        break;
      }
      case 'BP': P(t.bank, -gross); P(t.nc, t.net); P('2201', t.vat); break;
      case 'BR': P(t.bank, gross); P(t.nc, -t.net); P('2200', -t.vat); break;
      case 'TR': P(t.from, -t.amount); P(t.to, t.amount); break;
      case 'JN': t.lines.forEach(l => P(l.nc, (l.dr || 0) - (l.cr || 0))); break;
    }
    audit.push(t);
  });
  for (const k in nomBal) nomBal[k] = r2(nomBal[k]);
  const outstanding = (led, acc) => (items[led][acc] || []).map(x => ({ ...x, os: r2(x.amt - x.paid) })).filter(x => Math.abs(x.os) > 0.004);
  const bal = (led, acc) => r2(outstanding(led, acc).reduce((s, x) => s + x.os, 0));
  const days = (d) => Math.round((new Date(reportDate) - new Date(d)) / 86400000);
  function aged(led) {
    const list = led === 'cust' ? CO.customers : CO.suppliers; const rows = []; const tot = { bal: 0, cur: 0, b1: 0, b2: 0, b3: 0, b4: 0 };
    list.forEach(([code, name]) => {
      const r = { code, name, bal: 0, cur: 0, b1: 0, b2: 0, b3: 0, b4: 0 };
      outstanding(led, code).forEach(x => { const d = days(x.date); const k = d <= 30 ? 'cur' : d <= 60 ? 'b1' : d <= 90 ? 'b2' : 'b4'; r[k] = r2(r[k] + x.os); r.bal = r2(r.bal + x.os); });
      if (Math.abs(r.bal) > 0.004) { rows.push(r); for (const k in tot) tot[k] = r2(tot[k] + r[k]); }
    });
    return { rows, tot };
  }
  function vatReturn() {
    let b1 = 0, b4 = 0, b6 = 0, b7 = 0;
    txns.forEach(t => {
      const n = t.net || 0, v = t.vat || 0, out = t.tc !== 'T9';
      if (t.type === 'SI' || t.type === 'BR') { b1 += v; if (out) b6 += n; }
      if (t.type === 'SC') { b1 -= v; if (out) b6 -= n; }
      if (t.type === 'PI' || t.type === 'BP') { b4 += v; if (out) b7 += n; }
      if (t.type === 'PC') { b4 -= v; if (out) b7 -= n; }
    });
    return { b1: r2(b1), b2: 0, b3: r2(b1), b4: r2(b4), b5: r2(b1 - b4), b6: r2(b6), b7: r2(b7), b8: 0, b9: 0 };
  }
  function activity(nc) {
    const rows = []; txns.forEach(t => {
      const gross = r2((t.net || 0) + (t.vat || 0)); const add = (amt, details) => { if (Math.abs(amt) > 0.004) rows.push({ no: t.no, type: t.type, date: t.date, ref: t.ref, details, amt }); };
      const d = t.details || (t.acc ? t.acc : '');
      switch (t.type) {
        case 'SI': if (nc === '1100') add(gross, t.acc); if (nc === t.nc) add(-t.net, d); if (nc === '2200') add(-t.vat, d); break;
        case 'SC': if (nc === '1100') add(-gross, t.acc); if (nc === t.nc) add(t.net, d); if (nc === '2200') add(t.vat, d); break;
        case 'PI': if (nc === '2100') add(-gross, t.acc); if (nc === t.nc) add(t.net, d); if (nc === '2201') add(t.vat, d); break;
        case 'PC': if (nc === '2100') add(gross, t.acc); if (nc === t.nc) add(-t.net, d); if (nc === '2201') add(-t.vat, d); break;
        case 'SR': if (nc === t.bank) add(t.amount, 'Receipt ' + t.acc); if (nc === '1100') add(-t.amount, 'Receipt ' + t.acc); break;
        case 'PP': if (nc === t.bank) add(-t.amount, 'Payment ' + t.acc); if (nc === '2100') add(t.amount, 'Payment ' + t.acc); break;
        case 'WO': if (nc === '8100') add(t.amount, 'Write off ' + t.acc); if (nc === '1100') add(-t.amount, 'Write off ' + t.acc); break;
        case 'BP': if (nc === t.bank) add(-gross, d); if (nc === t.nc) add(t.net, d); if (nc === '2201') add(t.vat, d); break;
        case 'BR': if (nc === t.bank) add(gross, d); if (nc === t.nc) add(-t.net, d); if (nc === '2200') add(-t.vat, d); break;
        case 'TR': if (nc === t.from) add(-t.amount, 'Transfer to ' + t.to); if (nc === t.to) add(t.amount, 'Transfer from ' + t.from); break;
        case 'JN': t.lines.forEach(l => { if (l.nc === nc) add((l.dr || 0) - (l.cr || 0), l.details || 'Journal'); }); break;
      }
    });
    return { open: CO.openingNominal[nc] || 0, rows };
  }
  return { nom: nc => nomBal[nc] || 0, nomBal, custBal: a => bal('cust', a), suppBal: a => bal('supp', a), outstanding, aged, audit, vatReturn, activity, days };
}

/* ----- UI ----- */
const SageUI = (() => {
  let host, scen, txns, module = 'customers', view = null;
  const nomName = c => (SAGE_CO.nominals.find(n => n[0] === c) || [, '?'])[1];
  const cName = c => (SAGE_CO.customers.find(n => n[0] === c) || [, '?'])[1];
  const sName = c => (SAGE_CO.suppliers.find(n => n[0] === c) || [, '?'])[1];
  const m2 = n => (n === null || n === undefined || n === '') ? '' : Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dShow = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
  const dParse = s => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec((s || '').trim()); if (!m) return null; let y = +m[3]; if (y < 100) y += 2000; return `${y}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`; };
  const key = () => 'tlv.sage.' + scen.id;
  const save = () => { try { localStorage.setItem(key(), JSON.stringify(txns)); } catch (e) { } };
  const load = () => { try { return JSON.parse(localStorage.getItem(key()) || '[]'); } catch (e) { return []; } };
  const E = () => sageEngine(txns, scen.date);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const MODULES = {
    customers: { label: 'Customers', ico: '👥', tasks: [['batchSI', 'Batch invoice'], ['batchSC', 'Batch credit'], ['receipt', 'Customer receipt'], ['writeoff', 'Write off'], ['agedC', 'Aged debtors']] },
    suppliers: { label: 'Suppliers', ico: '🚚', tasks: [['batchPI', 'Batch invoice'], ['batchPC', 'Batch credit'], ['payment', 'Supplier payment'], ['agedS', 'Aged creditors']] },
    company: { label: 'Company', ico: '🏢', tasks: [['journal', 'Journal'], ['activity', 'Nominal activity'], ['tb', 'Trial balance'], ['vat', 'VAT return']] },
    bank: { label: 'Bank', ico: '🏦', tasks: [['bankBP', 'Bank payment'], ['bankBR', 'Bank receipt'], ['receipt', 'Customer receipt'], ['payment', 'Supplier payment'], ['transfer', 'Transfer']] },
    reports: { label: 'Reports', ico: '📊', tasks: [['tb', 'Period trial balance'], ['activity', 'Nominal activity'], ['agedC', 'Aged debtors'], ['agedS', 'Aged creditors'], ['audit', 'Audit trail'], ['vat', 'VAT return']] },
  };

  function mount(el, scenId) {
    host = el; scen = SAGE_SCEN.find(s => s.id === scenId) || SAGE_SCEN[0]; txns = load(); module = 'customers'; view = null; draw();
  }
  function draw() {
    const e = E();
    host.innerHTML = `<div class="sage">
      <div class="sg-title"><span>${esc(SAGE_CO.name)}: Accounts <i>(practice copy)</i></span><span class="sg-wbtn">_ ▢ ✕</span></div>
      <div class="sg-menu"><span>File</span><span>Edit</span><span>View</span><span>Modules</span><span>Settings</span><span>Tools</span><span>Favourites</span><span>Help</span></div>
      <div class="sg-body">
        <aside class="sg-nav">
          <div class="sg-navh">${MODULES[module].label}</div>
          <div class="sg-tasks"><div class="sg-tlab">Tasks</div>${MODULES[module].tasks.map(([k, l]) => `<a href="#" data-task="${k}">› ${l}</a>`).join('')}</div>
          <div class="sg-mods">${Object.entries(MODULES).map(([k, m]) => `<button class="${k === module ? 'on' : ''}" data-mod="${k}"><span>${m.ico}</span> ${m.label}</button>`).join('')}</div>
        </aside>
        <section class="sg-main">${mainView(e)}</section>
      </div>
      <div class="sg-status"><span>User: STUDENT</span><span>${dShow(scen.date)}</span><span>Financial year: Jan 2026</span><span>${txns.length} transactions posted</span></div>
      <div class="sg-modal hidden"></div>
    </div>`;
    host.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { module = b.dataset.mod; view = null; draw(); });
    host.querySelectorAll('[data-task]').forEach(a => a.onclick = ev => { ev.preventDefault(); openTask(a.dataset.task); });
    host.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => openTask(b.dataset.tool));
    host.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { view = { kind: 'activity', nc: b.dataset.act }; draw(); });
    host.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (await ask('Delete transaction ' + b.dataset.del + '? (In real Sage you would reverse it with a correcting entry, which keeps the audit trail.)')) { txns.splice(+b.dataset.del - 1, 1); save(); draw(); onPost(); } });
    const sel = host.querySelector('#sg-nc'); if (sel) sel.onchange = () => { view = { kind: 'activity', nc: sel.value }; draw(); };
    host.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { view = null; draw(); });
  }
  function toolbar(items) { return `<div class="sg-tool">${items.map(([k, l, ic]) => `<button data-tool="${k}"><span>${ic}</span>${l}</button>`).join('')}</div>`; }
  function mainView(e) {
    if (view) return reportView(view, e);
    if (module === 'customers') return toolbar([['batchSI', 'Invoice', '🧾'], ['batchSC', 'Credit', '↩'], ['receipt', 'Receipt', '💷'], ['writeoff', 'Write off', '✂'], ['agedC', 'Aged', '⏳']]) +
      `<div class="sg-gridwrap"><table class="sg-grid"><thead><tr><th>A/C</th><th>Name</th><th>Address</th><th class="n">Balance</th><th class="n">Credit limit</th></tr></thead><tbody>${SAGE_CO.customers.map(([c, n, a, l]) => { const b = e.custBal(c); return `<tr><td>${c}</td><td>${n}</td><td>${a}</td><td class="n${b > l ? ' over' : ''}">${m2(b)}</td><td class="n">${m2(l)}</td></tr>`; }).join('')}</tbody></table></div>`;
    if (module === 'suppliers') return toolbar([['batchPI', 'Invoice', '🧾'], ['batchPC', 'Credit', '↩'], ['payment', 'Payment', '💷'], ['agedS', 'Aged', '⏳']]) +
      `<div class="sg-gridwrap"><table class="sg-grid"><thead><tr><th>A/C</th><th>Name</th><th>Town</th><th class="n">Balance</th></tr></thead><tbody>${SAGE_CO.suppliers.map(([c, n, a]) => `<tr><td>${c}</td><td>${n}</td><td>${a}</td><td class="n">${m2(e.suppBal(c))}</td></tr>`).join('')}</tbody></table></div>`;
    if (module === 'company') return toolbar([['journal', 'Journal', '📓'], ['tb', 'Trial bal.', '⚖'], ['activity', 'Activity', '🔎'], ['vat', 'VAT', '％']]) +
      `<div class="sg-gridwrap"><table class="sg-grid"><thead><tr><th>N/C</th><th>Name</th><th class="n">Debit</th><th class="n">Credit</th><th></th></tr></thead><tbody>${SAGE_CO.nominals.map(([c, n]) => { const b = e.nom(c); return `<tr><td>${c}</td><td>${n}</td><td class="n">${b > 0 ? m2(b) : ''}</td><td class="n">${b < 0 ? m2(-b) : ''}</td><td><button class="sg-mini" data-act="${c}">Activity</button></td></tr>`; }).join('')}</tbody></table></div>`;
    if (module === 'bank') return toolbar([['bankBP', 'Payment', '➖'], ['bankBR', 'Receipt', '➕'], ['receipt', 'Cust. receipt', '💷'], ['payment', 'Supp. payment', '💸'], ['transfer', 'Transfer', '⇄']]) +
      `<div class="sg-gridwrap"><table class="sg-grid"><thead><tr><th>A/C</th><th>Name</th><th class="n">Balance</th><th></th></tr></thead><tbody>${SAGE_CO.banks.map(c => `<tr><td>${c}</td><td>${nomName(c)}</td><td class="n">${m2(e.nom(c))}</td><td><button class="sg-mini" data-act="${c}">Activity</button></td></tr>`).join('')}</tbody></table></div>`;
    if (module === 'reports') return toolbar([['tb', 'Trial balance', '⚖'], ['activity', 'Nominal activity', '🔎'], ['agedC', 'Aged debtors', '⏳'], ['agedS', 'Aged creditors', '⏳'], ['audit', 'Audit trail', '🧾'], ['vat', 'VAT return', '％']]) + `<p class="sg-pad">Choose a report. Reports are dated ${dShow(scen.date)}.</p>`;
    return '';
  }
  function reportHead(t) { return `<div class="sg-rhead"><button class="sg-mini" data-back>← Back</button><b>${t}</b><span>${esc(SAGE_CO.name)} · Date: ${dShow(scen.date)}</span></div>`; }
  function reportView(v, e) {
    if (v.kind === 'tb') {
      let d = 0, c = 0; const rows = SAGE_CO.nominals.map(([n, nm]) => { const b = e.nom(n); if (Math.abs(b) < 0.005) return ''; if (b > 0) d += b; else c -= b; return `<tr><td>${n}</td><td>${nm}</td><td class="n">${b > 0 ? m2(b) : ''}</td><td class="n">${b < 0 ? m2(-b) : ''}</td></tr>`; }).join('');
      return reportHead('Period trial balance') + `<div class="sg-gridwrap"><table class="sg-grid rep"><thead><tr><th>N/C</th><th>Name</th><th class="n">Debit</th><th class="n">Credit</th></tr></thead><tbody>${rows}<tr class="tot"><td></td><td>Totals:</td><td class="n">${m2(d)}</td><td class="n">${m2(c)}</td></tr></tbody></table></div>`;
    }
    if (v.kind === 'activity') {
      const nc = v.nc || '1200'; const a = e.activity(nc); let run = a.open;
      return reportHead('Nominal activity') + `<div class="sg-pad">N/C: <select id="sg-nc">${SAGE_CO.nominals.map(([c, n]) => `<option value="${c}" ${c === nc ? 'selected' : ''}>${c} ${n}</option>`).join('')}</select></div>
        <div class="sg-gridwrap"><table class="sg-grid rep"><thead><tr><th>No</th><th>Type</th><th>Date</th><th>Ref</th><th>Details</th><th class="n">Debit</th><th class="n">Credit</th><th class="n">Balance</th></tr></thead><tbody>
        <tr><td></td><td></td><td></td><td>O/BAL</td><td>Opening balance</td><td class="n">${a.open > 0 ? m2(a.open) : ''}</td><td class="n">${a.open < 0 ? m2(-a.open) : ''}</td><td class="n">${m2(a.open)}</td></tr>
        ${a.rows.map(r => { run += r.amt; return `<tr><td>${r.no}</td><td>${r.type}</td><td>${dShow(r.date)}</td><td>${esc(r.ref)}</td><td>${esc(r.details)}</td><td class="n">${r.amt > 0 ? m2(r.amt) : ''}</td><td class="n">${r.amt < 0 ? m2(-r.amt) : ''}</td><td class="n">${m2(run)}</td></tr>`; }).join('')}
        </tbody></table></div>`;
    }
    if (v.kind === 'agedC' || v.kind === 'agedS') {
      const A = e.aged(v.kind === 'agedC' ? 'cust' : 'supp');
      return reportHead(v.kind === 'agedC' ? 'Aged debtors analysis' : 'Aged creditors analysis') + `<div class="sg-gridwrap"><table class="sg-grid rep"><thead><tr><th>A/C</th><th>Name</th><th class="n">Balance</th><th class="n">Current</th><th class="n">31-60 days</th><th class="n">61-90 days</th><th class="n">Older</th></tr></thead><tbody>
        ${A.rows.map(r => `<tr><td>${r.code}</td><td>${r.name}</td><td class="n">${m2(r.bal)}</td><td class="n">${m2(r.cur)}</td><td class="n">${m2(r.b1)}</td><td class="n">${m2(r.b2)}</td><td class="n">${m2(r.b4)}</td></tr>`).join('')}
        <tr class="tot"><td></td><td>Totals:</td><td class="n">${m2(A.tot.bal)}</td><td class="n">${m2(A.tot.cur)}</td><td class="n">${m2(A.tot.b1)}</td><td class="n">${m2(A.tot.b2)}</td><td class="n">${m2(A.tot.b4)}</td></tr></tbody></table></div>
        <p class="sg-pad small">Days are counted from the invoice date to ${dShow(scen.date)}. Older = over 90 days: chase these first and consider an allowance for doubtful debts.</p>`;
    }
    if (v.kind === 'audit') {
      return reportHead('Audit trail') + `<div class="sg-gridwrap"><table class="sg-grid rep"><thead><tr><th>No</th><th>Type</th><th>A/C</th><th>N/C</th><th>Date</th><th>Ref</th><th>Details</th><th class="n">Net</th><th class="n">Tax</th><th>T/C</th><th></th></tr></thead><tbody>
        ${txns.map(t => { const ac = t.acc || t.bank || t.from || ''; const nc = t.nc || (t.type === 'JN' ? t.lines.map(l => l.nc).join(', ') : t.type === 'TR' ? t.to : t.type === 'WO' ? '8100' : t.bank || ''); const net = t.net ?? t.amount ?? t.lines?.reduce((s, l) => s + (l.dr || 0), 0); return `<tr><td>${t.no}</td><td>${t.type}</td><td>${ac}</td><td>${nc}</td><td>${dShow(t.date)}</td><td>${esc(t.ref)}</td><td>${esc(t.details || '')}</td><td class="n">${m2(net)}</td><td class="n">${t.vat !== undefined ? m2(t.vat) : ''}</td><td>${t.tc || ''}</td><td><button class="sg-mini" data-del="${t.no}">Delete</button></td></tr>`; }).join('') || '<tr><td colspan="11">No transactions posted yet.</td></tr>'}
        </tbody></table></div><p class="sg-pad small">Types: SI sales invoice, SC sales credit, PI purchase invoice, PC purchase credit, SR sales receipt, PP purchase payment, BP bank payment, BR bank receipt, TR transfer, JN journal, WO write off.</p>`;
    }
    if (v.kind === 'vat') {
      const b = e.vatReturn(); const L = [['1', 'VAT due on sales and other outputs', b.b1], ['2', 'VAT due on acquisitions', b.b2], ['3', 'Total VAT due', b.b3], ['4', 'VAT reclaimed on purchases and other inputs', b.b4], ['5', 'Net VAT to pay to HMRC or reclaim', b.b5], ['6', 'Total value of sales excluding VAT', b.b6], ['7', 'Total value of purchases excluding VAT', b.b7]];
      return reportHead('VAT return: transactions posted in this practice period') + `<div class="sg-gridwrap"><table class="sg-grid rep"><tbody>${L.map(([n, l, v]) => `<tr><td style="width:60px">Box ${n}</td><td>${l}</td><td class="n">${m2(v)}</td></tr>`).join('')}</tbody></table></div><p class="sg-pad small">Only transactions you have posted are included (opening balances are not). Exempt (T2) and zero-rated (T0) items appear in boxes 6 and 7; outside-scope (T9) items do not.</p>`;
    }
    return '';
  }

  /* ---- entry windows ---- */
  function modal(title, body, onSave, saveLabel = 'Save') {
    const md = host.querySelector('.sg-modal'); md.classList.remove('hidden');
    md.innerHTML = `<div class="sg-win" role="dialog" aria-label="${esc(title)}"><div class="sg-wt"><span>${esc(title)}</span><button class="sg-x" aria-label="Close">✕</button></div><div class="sg-wb">${body}</div><div class="sg-wf"><span class="sg-err"></span><span class="spacer"></span>${onSave ? `<button class="sg-btn pri" data-save>${saveLabel}</button>` : ''}<button class="sg-btn" data-close>Close</button></div></div>`;
    const close = () => { md.classList.add('hidden'); md.innerHTML = ''; };
    md.querySelector('.sg-x').onclick = close; md.querySelector('[data-close]').onclick = close;
    if (onSave) md.querySelector('[data-save]').onclick = () => { const err = onSave(md); if (err) md.querySelector('.sg-err').textContent = err; else { close(); save(); draw(); onPost(); } };
    return md;
  }
  const opts = (list, sel, blank = true) => (blank ? '<option value=""></option>' : '') + list.map(([v, l]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${v}${l ? ' ' + esc(l) : ''}</option>`).join('');
  const ncOpts = sel => opts(SAGE_CO.nominals, sel);
  const tcOpts = sel => Object.keys(TAXC).map(t => `<option value="${t}" ${t === (sel || 'T1') ? 'selected' : ''}>${t} ${TAXC[t] * 100}%</option>`).join('');
  const bankOpts = sel => opts(SAGE_CO.banks.map(c => [c, nomName(c)]), sel || '1200', false);

  function openTask(k) {
    if (['tb', 'agedC', 'agedS', 'audit', 'vat', 'activity'].includes(k)) { view = { kind: k }; draw(); return; }
    if (k.startsWith('batch')) return batch(k.slice(5));
    if (k === 'bankBP' || k === 'bankBR') return bankBatch(k.slice(4));
    if (k === 'receipt' || k === 'payment' || k === 'writeoff') return allocWin(k);
    if (k === 'journal') return journal();
    if (k === 'transfer') return transfer();
  }

  function batch(type) {
    const isS = type === 'SI' || type === 'SC'; const accs = isS ? SAGE_CO.customers : SAGE_CO.suppliers;
    const title = { SI: 'Batch customer invoices', SC: 'Batch customer credits', PI: 'Batch supplier invoices', PC: 'Batch supplier credits' }[type];
    const row = () => `<tr><td><select data-f="acc">${opts(accs.map(a => [a[0], '']))}</select><div class="sg-nm" data-nm></div></td><td><input data-f="date" value="${dShow(scen.date)}" size="9"></td><td><input data-f="ref" size="7"></td><td><select data-f="nc">${ncOpts(isS ? '4000' : '5000')}</select></td><td><input data-f="details" size="12"></td><td><input data-f="net" class="n" size="8" inputmode="decimal"></td><td><select data-f="tc">${tcOpts('T1')}</select></td><td><input data-f="vat" class="n" size="7" inputmode="decimal"></td></tr>`;
    const md = modal(title, `<div class="sg-tots">Total net: <b data-tn>0.00</b> · VAT: <b data-tv>0.00</b> · Gross: <b data-tg>0.00</b></div><div class="sg-gridwrap"><table class="sg-grid ent"><thead><tr><th>A/C</th><th>Date</th><th>Ref</th><th>N/C</th><th>Details</th><th class="n">Net</th><th>T/C</th><th class="n">VAT</th></tr></thead><tbody>${row().repeat(6)}</tbody></table></div><button class="sg-mini" data-addrow>+ Add row</button><p class="small sg-pad">VAT is calculated when you leave the Net box; you can overwrite it. Each line of a multi-line invoice is a separate row with the same reference.</p>`, md => {
      const out = []; let err = null;
      md.querySelectorAll('tbody tr').forEach((tr, i) => {
        const g = f => tr.querySelector(`[data-f=${f}]`).value.trim(); if (!g('acc') && !g('net')) return;
        const date = dParse(g('date')); const net = parseFloat(g('net')); const vat = parseFloat(g('vat') || '0');
        if (!g('acc')) err = `Row ${i + 1}: choose an account.`; else if (!date) err = `Row ${i + 1}: date must be dd/mm/yyyy.`; else if (!g('nc')) err = `Row ${i + 1}: choose a nominal code.`; else if (!(net > 0)) err = `Row ${i + 1}: enter a positive net amount.`;
        out.push({ type, acc: g('acc'), date, ref: g('ref'), nc: g('nc'), details: g('details'), net: Math.round(net * 100) / 100, tc: g('tc'), vat: Math.round(vat * 100) / 100 });
      });
      if (err) return err; if (!out.length) return 'Nothing to save.'; txns.push(...out);
    });
    wireRows(md, isS ? cName : sName);
    md.querySelector('[data-addrow]').onclick = () => { md.querySelector('tbody').insertAdjacentHTML('beforeend', row()); wireRows(md, isS ? cName : sName); };
  }
  function wireRows(md, nameFn) {
    const tot = () => { let n = 0, v = 0; md.querySelectorAll('tbody tr').forEach(tr => { n += parseFloat(tr.querySelector('[data-f=net]')?.value) || 0; v += parseFloat(tr.querySelector('[data-f=vat]')?.value) || 0; }); const s = (k, x) => { const e = md.querySelector(k); if (e) e.textContent = m2(x); }; s('[data-tn]', n); s('[data-tv]', v); s('[data-tg]', n + v); };
    md.querySelectorAll('tbody tr').forEach(tr => {
      const acc = tr.querySelector('[data-f=acc]'), net = tr.querySelector('[data-f=net]'), tc = tr.querySelector('[data-f=tc]'), vat = tr.querySelector('[data-f=vat]'), nm = tr.querySelector('[data-nm]');
      if (acc && nm) acc.onchange = () => { nm.textContent = acc.value ? nameFn(acc.value) : ''; };
      const calc = () => { const n = parseFloat(net.value); vat.value = isNaN(n) ? '' : (Math.round(n * TAXC[tc.value] * 100) / 100).toFixed(2); tot(); };
      net.onchange = calc; tc.onchange = calc; vat.oninput = tot; net.oninput = tot;
    });
  }
  function bankBatch(type) {
    const row = () => `<tr><td><select data-f="bank">${bankOpts()}</select></td><td><input data-f="date" value="${dShow(scen.date)}" size="9"></td><td><input data-f="ref" size="7"></td><td><select data-f="nc">${ncOpts('')}</select></td><td><input data-f="details" size="12"></td><td><input data-f="net" class="n" size="8" inputmode="decimal"></td><td><select data-f="tc">${tcOpts('T1')}</select></td><td><input data-f="vat" class="n" size="7" inputmode="decimal"></td></tr>`;
    const md = modal(type === 'BP' ? 'Bank payments' : 'Bank receipts', `<div class="sg-tots">Total net: <b data-tn>0.00</b> · VAT: <b data-tv>0.00</b> · Gross: <b data-tg>0.00</b></div><div class="sg-gridwrap"><table class="sg-grid ent"><thead><tr><th>Bank</th><th>Date</th><th>Ref</th><th>N/C</th><th>Details</th><th class="n">Net</th><th>T/C</th><th class="n">Tax</th></tr></thead><tbody>${row().repeat(4)}</tbody></table></div><p class="small sg-pad">Use this for payments and receipts that do <b>not</b> involve a credit customer or supplier account (e.g. rent, wages, cash sales). Enter the <b>net</b> amount.</p>`, md => {
      const out = []; let err = null;
      md.querySelectorAll('tbody tr').forEach((tr, i) => { const g = f => tr.querySelector(`[data-f=${f}]`).value.trim(); if (!g('net')) return; const date = dParse(g('date')); const net = parseFloat(g('net'));
        if (!date) err = `Row ${i + 1}: date must be dd/mm/yyyy.`; else if (!g('nc')) err = `Row ${i + 1}: choose a nominal code.`; else if (!(net > 0)) err = `Row ${i + 1}: enter a positive amount.`;
        out.push({ type, bank: g('bank'), date, ref: g('ref'), nc: g('nc'), details: g('details'), net: Math.round(net * 100) / 100, tc: g('tc'), vat: Math.round((parseFloat(g('vat')) || 0) * 100) / 100 }); });
      if (err) return err; if (!out.length) return 'Nothing to save.'; txns.push(...out);
    });
    wireRows(md);
  }
  function allocWin(kind) {
    const isC = kind !== 'payment'; const accs = isC ? SAGE_CO.customers : SAGE_CO.suppliers; const led = isC ? 'cust' : 'supp';
    const title = kind === 'receipt' ? 'Customer receipt' : kind === 'payment' ? 'Supplier payment' : 'Write off customer invoices (bad debt)';
    const md = modal(title, `<div class="sg-form">
        ${kind !== 'writeoff' ? `<label>Bank <select data-f="bank">${bankOpts()}</select></label>` : ''}
        <label>Account <select data-f="acc">${opts(accs.map(a => [a[0], a[1]]))}</select></label>
        <label>Date <input data-f="date" value="${dShow(scen.date)}" size="10"></label>
        <label>Reference <input data-f="ref" size="10"></label>
        ${kind !== 'writeoff' ? `<label>Amount <input data-f="amount" class="n" size="10" inputmode="decimal"></label>` : ''}
      </div><div class="sg-gridwrap"><table class="sg-grid ent"><thead><tr><th>Type</th><th>Date</th><th>Ref</th><th>Details</th><th class="n">Outstanding</th><th class="n">${kind === 'writeoff' ? 'Write off' : kind === 'receipt' ? 'Receipt' : 'Payment'}</th><th></th></tr></thead><tbody data-items><tr><td colspan="7">Choose an account.</td></tr></tbody></table></div>
      <div class="sg-tots">Analysis total: <b data-at>0.00</b></div>`, md => {
      const g = f => md.querySelector(`[data-f=${f}]`)?.value.trim(); const acc = g('acc'); const date = dParse(g('date'));
      if (!acc) return 'Choose an account.'; if (!date) return 'Date must be dd/mm/yyyy.';
      const alloc = {}; let at = 0; md.querySelectorAll('[data-alloc]').forEach(i => { const v = parseFloat(i.value); if (v > 0) { const os = parseFloat(i.dataset.os); if (v > os + 0.004) at = NaN; alloc[i.dataset.alloc] = Math.round(v * 100) / 100; at += v; } });
      if (isNaN(at)) return 'You cannot allocate more than is outstanding on an item.';
      let amount = kind === 'writeoff' ? at : parseFloat(g('amount')); if (kind !== 'writeoff' && isNaN(amount)) amount = at;
      if (!(amount > 0)) return 'Enter an amount, or allocate against items.'; if (at > amount + 0.004) return 'Allocations are more than the amount.';
      txns.push({ type: kind === 'receipt' ? 'SR' : kind === 'payment' ? 'PP' : 'WO', acc, bank: g('bank'), date, ref: g('ref'), amount: Math.round(amount * 100) / 100, alloc });
    });
    const fill = () => {
      const acc = md.querySelector('[data-f=acc]').value; const tb = md.querySelector('[data-items]'); if (!acc) return;
      const its = E().outstanding(led, acc).filter(x => x.os > 0);
      tb.innerHTML = its.map(x => `<tr><td>${x.type}</td><td>${dShow(x.date)}</td><td>${esc(x.ref)}</td><td>${esc(x.details || '')}</td><td class="n">${m2(x.os)}</td><td><input class="n" size="8" data-alloc="${x.id}" data-os="${x.os}" inputmode="decimal"></td><td><button class="sg-mini" data-full="${x.id}">${kind === 'writeoff' ? 'Write off' : 'Pay in full'}</button></td></tr>`).join('') || '<tr><td colspan="7">No outstanding invoices.</td></tr>';
      const at = () => { let s = 0; tb.querySelectorAll('[data-alloc]').forEach(i => s += parseFloat(i.value) || 0); md.querySelector('[data-at]').textContent = m2(s); };
      tb.querySelectorAll('[data-full]').forEach(b => b.onclick = () => { const i = tb.querySelector(`[data-alloc="${b.dataset.full}"]`); i.value = (+i.dataset.os).toFixed(2); at(); });
      tb.querySelectorAll('[data-alloc]').forEach(i => i.oninput = at);
    };
    md.querySelector('[data-f=acc]').onchange = fill;
  }
  function journal() {
    const row = () => `<tr><td><select data-f="nc">${ncOpts('')}</select><div class="sg-nm" data-nm></div></td><td><input data-f="details" size="18"></td><td><input data-f="dr" class="n" size="8" inputmode="decimal"></td><td><input data-f="cr" class="n" size="8" inputmode="decimal"></td></tr>`;
    const md = modal('Journals', `<div class="sg-form"><label>Reference <input data-f="ref" size="10"></label><label>Date <input data-f="date" value="${dShow(scen.date)}" size="10"></label><span class="sg-tots">Balance: <b data-jb>0.00</b></span></div><div class="sg-gridwrap"><table class="sg-grid ent"><thead><tr><th>N/C</th><th>Details</th><th class="n">Debit</th><th class="n">Credit</th></tr></thead><tbody>${row().repeat(5)}</tbody></table></div><button class="sg-mini" data-addrow>+ Add row</button>`, md => {
      const date = dParse(md.querySelector('[data-f=date]').value); if (!date) return 'Date must be dd/mm/yyyy.';
      const lines = []; let d = 0, c = 0, err = null;
      md.querySelectorAll('tbody tr').forEach((tr, i) => { const nc = tr.querySelector('[data-f=nc]').value, dr = parseFloat(tr.querySelector('[data-f=dr]').value) || 0, cr = parseFloat(tr.querySelector('[data-f=cr]').value) || 0; if (!dr && !cr) return; if (!nc) err = `Row ${i + 1}: choose a nominal code.`; if (dr && cr) err = `Row ${i + 1}: a line is either a debit or a credit.`; d += dr; c += cr; const l = { nc, details: tr.querySelector('[data-f=details]').value }; if (dr) l.dr = dr; if (cr) l.cr = cr; lines.push(l); });
      if (err) return err; if (!lines.length) return 'Nothing to save.'; if (Math.abs(d - c) > 0.004) return `The journal does not balance (difference ${m2(d - c)}).`;
      txns.push({ type: 'JN', date, ref: md.querySelector('[data-f=ref]').value, lines, details: lines[0].details });
    });
    const wire = () => md.querySelectorAll('tbody tr').forEach(tr => { const nc = tr.querySelector('[data-f=nc]'); nc.onchange = () => tr.querySelector('[data-nm]').textContent = nc.value ? nomName(nc.value) : ''; tr.querySelectorAll('[data-f=dr],[data-f=cr]').forEach(i => i.oninput = () => { let s = 0; md.querySelectorAll('tbody tr').forEach(r => s += (parseFloat(r.querySelector('[data-f=dr]').value) || 0) - (parseFloat(r.querySelector('[data-f=cr]').value) || 0)); md.querySelector('[data-jb]').textContent = m2(s); }); });
    wire(); md.querySelector('[data-addrow]').onclick = () => { md.querySelector('tbody').insertAdjacentHTML('beforeend', row()); wire(); };
  }
  function transfer() {
    modal('Bank transfer', `<div class="sg-form col"><label>Account from <select data-f="from">${bankOpts('1200')}</select></label><label>Account to <select data-f="to">${bankOpts('1230')}</select></label><label>Reference <input data-f="ref" size="10"></label><label>Date <input data-f="date" value="${dShow(scen.date)}" size="10"></label><label>Amount <input data-f="amount" class="n" size="10" inputmode="decimal"></label></div>`, md => {
      const g = f => md.querySelector(`[data-f=${f}]`).value.trim(); const date = dParse(g('date')), amt = parseFloat(g('amount'));
      if (g('from') === g('to')) return 'Choose two different accounts.'; if (!date) return 'Date must be dd/mm/yyyy.'; if (!(amt > 0)) return 'Enter an amount.';
      txns.push({ type: 'TR', from: g('from'), to: g('to'), date, ref: g('ref'), amount: Math.round(amt * 100) / 100 });
    });
  }

  let onPost = () => {};
  function check() {
    const mine = E(), exp = sageEngine(JSON.parse(JSON.stringify(scen.answer)), scen.date);
    const out = [];
    SAGE_CO.nominals.forEach(([c, n]) => { const a = mine.nom(c), b = exp.nom(c); if (Math.abs(a - b) > 0.004) out.push(`${c} ${n}: yours ${m2(a)}, expected ${m2(b)}`); });
    SAGE_CO.customers.forEach(([c, n]) => { const a = mine.custBal(c), b = exp.custBal(c); if (Math.abs(a - b) > 0.004) out.push(`Customer ${c} ${n}: yours ${m2(a)}, expected ${m2(b)}`); });
    SAGE_CO.suppliers.forEach(([c, n]) => { const a = mine.suppBal(c), b = exp.suppBal(c); if (Math.abs(a - b) > 0.004) out.push(`Supplier ${c} ${n}: yours ${m2(a)}, expected ${m2(b)}`); });
    if (!out.length) { // allocations
      ['cust', 'supp'].forEach(led => (led === 'cust' ? SAGE_CO.customers : SAGE_CO.suppliers).forEach(([c]) => { const a = mine.outstanding(led, c).map(x => x.ref + ':' + x.os).sort().join(), b = exp.outstanding(led, c).map(x => x.ref + ':' + x.os).sort().join(); if (a !== b) out.push(`${c}: balance is right but the money is allocated to the wrong invoice(s). Check the aged report.`); }));
    }
    return { ok: out.length === 0, issues: out, exp };
  }
  function reset() { txns = []; save(); draw(); }
  function postAnswer() { txns = JSON.parse(JSON.stringify(scen.answer)); save(); draw(); }
  return { mount, check, reset, postAnswer, setOnPost(f) { onPost = f; }, engine: () => E(), get txns() { return txns; } };
})();
