/* ===== Spreadsheet practice tasks ===== */
/* helpers to build sheet models */
function M(cols, rows, widths) { return { cols, rows, widths, cells: {} }; }
function put(m, a, v, p = {}) { m.cells[a] = { v, ...p }; return a; }
function given(m, a, v, p = {}) { return put(m, a, v, { lock: true, ...p }); }
function ans(m, a, p = {}) { return put(m, a, '', { ans: true, f: 'int', ...p }); }
const C = SS.colName;

/* place a trial balance in A:C starting at row r (1-based). returns {T: name->addr of balance, end:last row, rows:{name:row}} */
function placeTB(m, rows, r = 1, opts = {}) {
  given(m, `A${r}`, opts.title || 'Trial balance', { b: true });
  given(m, `B${r}`, 'Dr £', { b: true, al: 'r' }); given(m, `C${r}`, 'Cr £', { b: true, al: 'r' });
  const T = {}, R = {}; let i = r + 1;
  rows.forEach(x => { const [name, , dr, cr] = x; given(m, `A${i}`, name); if (dr) given(m, `B${i}`, dr, { f: 'int' }); if (cr) given(m, `C${i}`, cr, { f: 'int' }); T[name] = dr ? `B${i}` : `C${i}`; R[name] = i; i++; });
  if (opts.totals !== false) { given(m, `A${i}`, 'Totals', { b: true }); given(m, `B${i}`, `=SUM(B${r + 1}:B${i - 1})`, { f: 'int', b: true, dul: true }); given(m, `C${i}`, `=SUM(C${r + 1}:C${i - 1})`, { f: 'int', b: true, dul: true }); }
  return { T, R, end: i };
}
function notesHTML(list) { return '<ol>' + list.map(n => `<li>${n}</li>`).join('') + '</ol>'; }

/* expression (no '=') for the adjusted signed balance (Dr +) of a prepared row, using TB cell refs */
function adjExpr(P, row, T) {
  const A = P.biz.adj || {}; const parts = [];
  if (!row.added) parts.push(row.tbDr ? T[row.name] : `-${T[row.name]}`);
  (A.accruals || []).filter(a => a.acc === row.name).forEach(a => parts.push(`+${a.amt}`));
  (A.prepayments || []).filter(a => a.acc === row.name).forEach(a => parts.push(`-${a.amt}`));
  const depF = key => { const d = P.dep[key]; const cost = T[P.rows.find(r => r.type === 'ncaCost' && r.key === key).name]; const acc = T[P.rows.find(r => r.type === 'accDep' && r.key === key).name]; return d.method === 'SL' ? `ROUND(${cost}*${d.rate},0)` : `ROUND((${cost}-${acc})*${d.rate},0)`; };
  const recRow = P.rows.find(r => r.type === 'receivables'); const alRow = P.rows.find(r => r.type === 'allowance');
  const newAl = () => `ROUND(${A.allowanceRate}*(${T[recRow.name]}${P.irrec ? '-' + P.irrec : ''}),0)`;
  switch (row.type) {
    case 'depExp': return depF(row.key);
    case 'accDep': parts.push(`-${depF(row.key)}`); break;
    case 'closingInvSPL': return `-${A.closingInventory}`;
    case 'closingInvSFP': return `${A.closingInventory}`;
    case 'accruals': return `-${(A.accruals || []).reduce((s, a) => s + a.amt, 0)}`;
    case 'prepayments': return `${(A.prepayments || []).reduce((s, a) => s + a.amt, 0)}`;
    case 'irrec': return `${P.irrec}`;
    case 'receivables': if (P.irrec) parts.push(`-${P.irrec}`); break;
    case 'allowAdj': return `${newAl()}-${T[alRow.name]}`;
    case 'allowance': return `-${newAl()}`;
  }
  return parts.join('') || '0';
}

/* Statement of profit or loss template next to the TB. cols E (label) F (inner) G (outer) */
function splTask(biz, id, title, spec) {
  return {
    id, title, group: 'Final accounts', spec, mins: 30,
    brief: () => { const P = prepareBusiness(biz); return `<p>Prepare the <b>statement of profit or loss</b> for ${biz.name} for the year ended ${biz.ye}, using the trial balance and the additional information below. Labels are given in column E. Put individual items in column F and totals in column G. Use formulas that point at the trial balance where you can.</p><h4>Additional information</h4>${notesHTML(P.notes)}<p class="small muted">Show deductions as negative numbers (e.g. <code>=-B5</code>) or subtract them in your totals. The checker accepts either sign for cost of sales, total expenses and tax.</p>`; },
    build() {
      const P = prepareBusiness(biz); const L = buildSPL(P);
      const m = M(8, Math.max(P.rows.length, L.length) + 8, [250, 82, 82, 16, 270, 90, 90, 90]);
      const { T } = placeTB(m, biz.tb);
      given(m, 'E1', biz.name, { b: true }); given(m, 'E2', `Statement of profit or loss for the year ended ${biz.ye}`, { i: true });
      const rowOf = {}; let r = 4; L.forEach(l => { rowOf[l.key] = r; l.r = r; r++; });
      const sol = {}, checks = [];
      const at = k => (L.find(l => l.key === k).col === 1 ? 'F' : 'G') + rowOf[k];
      const firstEx = L.find(l => l.key && l.key.startsWith('ex:')), lastEx = [...L].reverse().find(l => l.key && l.key.startsWith('ex:'));
      L.forEach(l => {
        given(m, `E${l.r}`, l.label, { b: l.cls.includes('sub') || l.cls.includes('tot') || l.cls.includes('head') });
        if (l.col === 0) return;
        const a = (l.col === 1 ? 'F' : 'G') + l.r;
        const k = l.key; let f;
        const rowBy = t => P.rows.find(x => x.type === t);
        if (k === 'sales') f = `=${T['Sales']}`;
        else if (k === 'sr') f = `=-${T[rowBy('salesReturns').name]}`;
        else if (k === 'rev') f = rowOf.sr ? `=SUM(F${rowOf.sales}:F${rowOf.sr})` : `=${T['Sales']}`;
        else if (k === 'oi') f = `=${T[rowBy('openingInventory').name]}`;
        else if (k === 'pur') f = `=${T['Purchases']}`;
        else if (k === 'pr') f = `=-${T[rowBy('purchasesReturns').name]}`;
        else if (k === 'ci') f = `=${T[rowBy('carriageIn').name]}`;
        else if (k === 'cinv') f = `=-${biz.adj.closingInventory}`;
        else if (k === 'cos') f = `=-SUM(F${rowOf.oi}:F${rowOf.cinv})`;
        else if (k === 'gp') f = `=G${rowOf.rev}+G${rowOf.cos}`;
        else if (k.startsWith('inc:')) { const row = P.rows.find(x => x.name === k.slice(4)); f = `=-(${adjExpr(P, row, T)})`; }
        else if (k.startsWith('ex:')) { const row = P.rows.find(x => x.name === k.slice(3)); f = `=${adjExpr(P, row, T)}`; }
        else if (k === 'tex') f = `=-SUM(F${firstEx.r}:F${lastEx.r})`;
        else if (k === 'op') f = `=SUM(G${rowOf.gp}:G${rowOf.tex})`;
        else if (k === 'fc') f = `=-${T['Loan interest']}`;
        else if (k === 'pbt') f = `=G${rowOf.op}+G${rowOf.fc}`;
        else if (k === 'tax') f = `=-ROUND(G${rowOf.pbt}*${biz.adj.taxRate},0)`;
        else if (k === 'pfy') f = biz.kind === 'ltd' ? `=G${rowOf.pbt}+G${rowOf.tax}` : `=SUM(G${rowOf.gp}:G${rowOf.tex})`;
        ans(m, a); sol[a] = f;
        const absK = ['cos', 'tex', 'tax', 'fc', 'cinv', 'pr', 'sr'];
        const isAdj = k.startsWith('ex:') && P.rows.find(x => x.name === k.slice(3)).adjDr + P.rows.find(x => x.name === k.slice(3)).adjCr > 0;
        if (['rev', 'cos', 'gp', 'tex', 'op', 'pbt', 'tax', 'pfy'].includes(k) || isAdj || k.startsWith('inc:')) checks.push({ a, label: l.label, abs: absK.includes(k) || k.startsWith('inc:') });
      });
      return { model: m, solution: sol, checks };
    },
    hints: ['Net revenue = sales − sales returns.', 'Cost of sales = opening inventory + purchases − purchases returns + carriage inwards − closing inventory.', 'Adjust expenses for accruals (add) and prepayments (subtract) before you list them.', 'Straight line depreciation uses cost. Reducing balance uses cost minus accumulated depreciation (carrying amount).', 'Discounts received is income: add it to gross profit. Discounts allowed and carriage outwards are expenses. Carriage inwards belongs in cost of sales.'],
  };
}

function sfpTask(biz, id, title, spec) {
  return {
    id, title, group: 'Final accounts', spec, mins: 30,
    brief: () => { const P = prepareBusiness(biz); return `<p>Prepare the <b>statement of financial position</b> for ${biz.name} at ${biz.ye}. The profit for the year from the statement of profit or loss is given in the sheet (cell F2). Non-current assets: cost in F, accumulated depreciation in G, carrying amount in H. Other items in G, totals in H.</p><h4>Additional information</h4>${notesHTML(P.notes)}`; },
    build() {
      const P = prepareBusiness(biz); const S = buildSFP(P); const L = S.L.filter(l => !l.hdr3);
      const m = M(8, Math.max(P.rows.length, L.length) + 9, [250, 82, 82, 16, 250, 86, 86, 90]);
      const { T } = placeTB(m, biz.tb);
      given(m, 'E1', `${biz.name}: SFP at ${biz.ye}`, { b: true });
      given(m, 'E2', 'Profit for the year (from SPL)', { i: true }); given(m, 'F2', P.profit, { f: 'int', b: true });
      if (biz.kind === 'ltd') { given(m, 'E3', 'Tax charge (from SPL)', { i: true }); given(m, 'F3', P.tax, { f: 'int', b: true }); }
      given(m, 'F4', 'Cost', { b: true, al: 'r' }); given(m, 'G4', 'Acc. dep', { b: true, al: 'r' }); given(m, 'H4', 'Carrying', { b: true, al: 'r' });
      const rowOf = {}; let r = 5; L.forEach(l => { rowOf[l.key] = r; l.r = r; r++; });
      const sol = {}, checks = [];
      const A = biz.adj; const rowBy = t => P.rows.find(x => x.type === t);
      const caKeys = L.filter(l => l.col === 1 && ['inv', 'nrec', 'pre', 'bank', 'cash'].includes(l.key) || (l.key === 'rec' && !rowBy('allowance')));
      const clKeys = L.filter(l => l.key && l.key.startsWith('cl:'));
      const ncaL = L.filter(l => l.three);
      L.forEach(l => {
        const bold = /sub|tot|head/.test(l.cls); given(m, `E${l.r}`, l.label, { b: bold });
        if (l.col === 0 || l.v === undefined) return;
        const k = l.key; const put1 = (a, f, chk, abs) => { ans(m, a); sol[a] = f; if (chk) checks.push({ a, label: l.label + (a[0] === 'G' && l.three ? ' (acc. dep)' : ''), abs }); };
        if (l.three) {
          const key = k.slice(4); const cost = P.rows.find(x => x.type === 'ncaCost' && x.key === key), acc = P.rows.find(x => x.type === 'accDep' && x.key === key);
          put1(`F${l.r}`, `=${T[cost.name]}`); put1(`G${l.r}`, `=-(${adjExpr(P, acc, T)})`, true); put1(`H${l.r}`, `=F${l.r}-G${l.r}`, true); return;
        }
        let col = l.col === 1 ? 'G' : 'H'; let f;
        if (k === 'tnca') f = `=SUM(H${ncaL[0].r}:H${ncaL[ncaL.length - 1].r})`;
        else if (k === 'inv') f = `=${A.closingInventory}`;
        else if (k === 'rec') { f = `=${adjExpr(P, rowBy('receivables'), T)}`; if (rowBy('allowance')) col = 'F'; }
        else if (k === 'all') { f = `=${adjExpr(P, rowBy('allowance'), T)}`; col = 'F'; }
        else if (k === 'nrec') f = `=F${rowOf.rec}+F${rowOf.all}`;
        else if (k === 'pre') f = `=${adjExpr(P, rowBy('prepayments'), T)}`;
        else if (k === 'bank') f = `=${T['Bank']}`;
        else if (k === 'cash') f = `=${T['Cash']}`;
        else if (k === 'tca') f = '=' + caKeys.map(x => 'G' + x.r).join('+');
        else if (k.startsWith('cl:')) { const row = P.rows.find(x => x.name === k.slice(3)); f = row.type === 'taxPayable' ? '=F3' : `=-(${adjExpr(P, row, T)})`; }
        else if (k === 'tcl') f = `=SUM(G${clKeys[0].r}:G${clKeys[clKeys.length - 1].r})`;
        else if (k === 'nca') f = `=G${rowOf.tca}-G${rowOf.tcl}`;
        else if (k.startsWith('ncl:')) f = `=${T[k.slice(4)]}`;
        else if (k === 'na') { const n = L.filter(x => x.key && x.key.startsWith('ncl:')); f = `=H${rowOf.tnca}+H${rowOf.nca}` + n.map(x => `-H${x.r}`).join(''); }
        else if (k === 'ocap') f = `=${T['Capital']}`;
        else if (k === 'ppfy') f = '=F2';
        else if (k === 'draw') f = `=-${T['Drawings']}`;
        else if (k === 'ccap') f = `=SUM(H${rowOf.ocap}:H${rowOf.draw})`;
        else if (k === 'sc') f = `=${T[rowBy('shareCapital').name]}`;
        else if (k === 're') f = `=${T[rowBy('retained').name]}+F2-${T[rowBy('dividends').name]}`;
        else if (k === 'eq') f = `=H${rowOf.sc}+H${rowOf.re}`;
        const chk = ['tnca', 'nrec', 'tca', 'tcl', 'nca', 'na', 'ccap', 're', 'eq', 'pre', 'all'].includes(k) || (k.startsWith('cl:') && /Accruals|tax/i.test(k));
        put1(col + l.r, f, chk, k === 'all');
      });
      return { model: m, solution: sol, checks };
    },
    hints: ['Carrying amount (net book value) = cost − accumulated depreciation, where accumulated depreciation includes this year\'s charge.', 'Trade receivables: take off irrecoverable debts first, then deduct the new allowance (not the old one).', 'Prepayments are a current asset. Accruals are a current liability.', 'Net current assets = current assets − current liabilities.', 'Net assets must equal the capital (or equity) section. If they do not, check you used the closing allowance and the adjusted accumulated depreciation.'],
  };
}

const TASKS = [
  {
    id: 'tb-total', title: 'Total a trial balance', group: 'Trial balance', spec: ['S1.1', '13.4.3'], mins: 5,
    brief: () => `<p>The trial balance for Brightwell Bakery has been listed but not totalled. Use <b>SUM</b> (or the <b>Σ AutoSum</b> button) to total the debit and credit columns in row 30, then show the difference in D30. A trial balance that balances has a difference of zero.</p><p class="small muted">Tip: click B30, press <kbd>Alt</kbd>+<kbd>=</kbd>, check the range, press <kbd>Enter</kbd>.</p>`,
    build() {
      const m = M(5, 32, [280, 100, 100, 110, 80]);
      const { end } = placeTB(m, BUSINESSES[0].tb, 1, { totals: false, title: 'Brightwell Bakery: trial balance at 31 March 2026' });
      given(m, `A${end}`, 'Totals', { b: true }); given(m, 'D1', 'Difference', { b: true, al: 'r' });
      const s = {}; ans(m, `B${end}`, { b: true }); ans(m, `C${end}`, { b: true }); ans(m, `D${end}`);
      s[`B${end}`] = `=SUM(B2:B${end - 1})`; s[`C${end}`] = `=SUM(C2:C${end - 1})`; s[`D${end}`] = `=B${end}-C${end}`;
      return { model: m, solution: s, checks: [{ a: `B${end}`, label: 'Debit total' }, { a: `C${end}`, label: 'Credit total' }, { a: `D${end}`, label: 'Difference' }] };
    },
    hints: ['=SUM(B2:B29) adds every cell from B2 down to B29.', 'Difference = debit total − credit total.'],
  },
  {
    id: 'tb-suspense', title: 'Errors, suspense account and revised trial balance', group: 'Trial balance', spec: ['S1.3', 'K1.3.4', 'K1.3.5'], mins: 25,
    brief: () => `<p>Kestrel Cleaning Services' trial balance did not balance, so the difference was put to a <b>suspense account</b>. These errors have now been found:</p>
      <ol><li>Motor van repairs of £450 were debited to the Motor vans account.</li><li>An electricity bill of £380 paid from the bank was entered in the cash book but not posted to the Electricity account.</li><li>The sales day book was undercast by £1,000.</li><li>Discounts received of £90 were debited to the Discounts received account instead of credited.</li></ol>
      <p>Enter the journal amounts in the adjustment columns (D and E), then work out the revised balances in F and G. Total every column in row 17. Finally, state the suspense balance after the journals in F19 (should be zero).</p>`,
    build() {
      const tb = [['Sales', 0, 95400], ['Purchases', 41200, 0], ['Wages', 22600, 0], ['Electricity', 1600, 0], ['Motor expenses', 1700, 0], ['Motor vans at cost', 18450, 0], ['Motor vans: accumulated depreciation', 0, 7200], ['Rent', 7200, 0], ['Insurance', 1350, 0], ['Discounts received', 0, 320], ['Trade receivables', 6850, 0], ['Trade payables', 0, 3940], ['Bank', 5230, 0], ['Capital', 0, 13520], ['Drawings', 15000, 0]];
      const m = M(7, 20, [250, 82, 82, 82, 82, 92, 92]);
      ['Account', 'Initial Dr', 'Initial Cr', 'Adj Dr', 'Adj Cr', 'Revised Dr', 'Revised Cr'].forEach((h, i) => given(m, C(i) + '1', h, { b: true, al: i ? 'r' : undefined }));
      let r = 2; const R = {};
      tb.forEach(([n, d, c]) => { given(m, 'A' + r, n); if (d) given(m, 'B' + r, d, { f: 'int' }); if (c) given(m, 'C' + r, c, { f: 'int' }); R[n] = r; r++; });
      given(m, 'A' + r, 'Suspense'); given(m, 'C' + r, 800, { f: 'int' }); R.Suspense = r; r++;
      const tot = r; given(m, 'A' + tot, 'Totals', { b: true });
      const s = {};
      for (let i = 2; i < tot; i++) { ['D', 'E', 'F', 'G'].forEach(c => ans(m, c + i)); s['F' + i] = `=MAX(B${i}+D${i}-C${i}-E${i},0)`; s['G' + i] = `=MAX(C${i}+E${i}-B${i}-D${i},0)`; }
      Object.assign(s, { ['D' + R['Motor expenses']]: '450', ['E' + R['Motor vans at cost']]: '450', ['D' + R['Electricity']]: '380', ['E' + R.Suspense]: '380', ['D' + R.Suspense]: '=1000+180', ['E' + R['Sales']]: '1000', ['E' + R['Discounts received']]: '180' });
      ['B', 'C', 'D', 'E', 'F', 'G'].forEach(c => { const a = c + tot; if (c === 'B' || c === 'C') given(m, a, `=SUM(${c}2:${c}${tot - 1})`, { b: true, f: 'int' }); else { ans(m, a, { b: true }); s[a] = `=SUM(${c}2:${c}${tot - 1})`; } });
      given(m, 'A19', 'Suspense balance after journals', { i: true }); ans(m, 'F19'); s.F19 = `=F${R.Suspense}-G${R.Suspense}`;
      return {
        model: m, solution: s, checks: [
          { a: 'F' + R['Electricity'], label: 'Revised electricity' }, { a: 'F' + R['Motor expenses'], label: 'Revised motor expenses' }, { a: 'F' + R['Motor vans at cost'], label: 'Revised motor vans' },
          { a: 'G' + R['Sales'], label: 'Revised sales' }, { a: 'G' + R['Discounts received'], label: 'Revised discounts received' }, { a: 'F' + tot, label: 'Revised Dr total' }, { a: 'G' + tot, label: 'Revised Cr total' }, { a: 'F19', label: 'Suspense after journals' }]
      };
    },
    hints: ['Error 1 is an error of principle: it does not affect the suspense account. Dr Motor expenses, Cr Motor vans.', 'Error 2 is one-sided: Dr Electricity £380, Cr Suspense £380.', 'Error 3: sales are £1,000 too low. Dr Suspense, Cr Sales.', 'Error 4: £90 on the wrong side means the account is £180 out. Dr Suspense £180, Cr Discounts received £180.', 'Revised Dr = MAX(initial Dr + adj Dr − initial Cr − adj Cr, 0).'],
  },
  {
    id: 'adjustments', title: 'Period-end adjustments calculator', group: 'Final accounts', spec: ['S2.2.1', 'K2.2.1'], mins: 15,
    brief: () => { const P = prepareBusiness(BUSINESSES[0]); return `<p>Before the final accounts of Brightwell Bakery can be prepared, calculate each period-end adjustment. Use formulas that refer to the trial balance.</p><h4>Additional information</h4>${notesHTML(P.notes)}`; },
    build() {
      const biz = BUSINESSES[0]; const P = prepareBusiness(biz);
      const m = M(7, 32, [270, 82, 82, 16, 300, 100, 60]);
      const { T } = placeTB(m, biz.tb);
      const qs = [
        ['Depreciation charge: equipment', adjExpr(P, P.rows.find(r => r.name === 'Depreciation: Equipment'), T)],
        ['Depreciation charge: motor vehicle', adjExpr(P, P.rows.find(r => r.name === 'Depreciation: Motor vehicle'), T)],
        ['Equipment: accumulated depreciation at year end', `-(${adjExpr(P, P.rows.find(r => r.name === 'Equipment: accumulated depreciation'), T)})`],
        ['Motor vehicle: carrying amount at year end', `${T['Motor vehicle at cost']}+(${adjExpr(P, P.rows.find(r => r.name === 'Motor vehicle: accumulated depreciation'), T)})`],
        ['Light and heat charged to SPL', adjExpr(P, P.rows.find(r => r.name === 'Light and heat'), T)],
        ['Insurance charged to SPL', adjExpr(P, P.rows.find(r => r.name === 'Insurance'), T)],
        ['Trade receivables after write-off', adjExpr(P, P.rows.find(r => r.type === 'receivables'), T)],
        ['New allowance for doubtful debts', `-(${adjExpr(P, P.rows.find(r => r.type === 'allowance'), T)})`],
        ['Change in allowance (+ increase / − decrease)', adjExpr(P, P.rows.find(r => r.type === 'allowAdj'), T)],
        ['Net trade receivables shown in the SFP', `${adjExpr(P, P.rows.find(r => r.type === 'receivables'), T)}+(${adjExpr(P, P.rows.find(r => r.type === 'allowance'), T)})`],
      ];
      given(m, 'E1', 'Adjustment', { b: true }); given(m, 'F1', 'Answer £', { b: true, al: 'r' });
      const s = {}, checks = [];
      qs.forEach(([q, f], i) => { const r = i + 2; given(m, 'E' + r, q); ans(m, 'F' + r); s['F' + r] = '=' + f; checks.push({ a: 'F' + r, label: q }); });
      return { model: m, solution: s, checks };
    },
    hints: ['Straight line: cost × rate. Reducing balance: (cost − accumulated depreciation) × rate.', 'Accrual: add to the expense. Prepayment: take off the expense.', 'Write off the irrecoverable debt before calculating the allowance.', 'Change in allowance = new allowance − old allowance (£300). A negative answer is a decrease, which is income in the SPL.'],
  },
  {
    id: 'etb', title: 'Extended trial balance', group: 'Final accounts', spec: ['13.4.3', 'S2.2.2'], mins: 40,
    brief: () => { const P = prepareBusiness(BUSINESSES[0]); return `<p>Complete the <b>extended trial balance</b> for Brightwell Bakery. Enter each adjustment in columns D (Dr) and E (Cr), then extend every line into the SPL columns (F, G) or SFP columns (H, I). Put the profit on the row provided and total every column.</p><h4>Adjustments</h4>${notesHTML(P.notes)}<p class="small muted">Useful formula: <code>=MAX(B2+D2-C2-E2,0)</code> gives a debit balance (or 0), <code>=MAX(C2+E2-B2-D2,0)</code> a credit balance. Write it once, then Fill ↓.</p>`; },
    build() {
      const biz = BUSINESSES[0]; const P = prepareBusiness(biz);
      const n = P.rows.length; const m = M(9, n + 5, [270, 78, 78, 78, 78, 78, 78, 78, 78]);
      ['Account', 'Ledger Dr', 'Ledger Cr', 'Adj Dr', 'Adj Cr', 'SPL Dr', 'SPL Cr', 'SFP Dr', 'SFP Cr'].forEach((h, i) => given(m, C(i) + '1', h, { b: true, al: i ? 'r' : undefined }));
      const s = {}; const checks = [];
      P.rows.forEach((row, i) => {
        const r = i + 2; given(m, 'A' + r, row.name); if (row.tbDr) given(m, 'B' + r, row.tbDr, { f: 'int' }); if (row.tbCr) given(m, 'C' + r, row.tbCr, { f: 'int' });
        ['D', 'E', 'F', 'G', 'H', 'I'].forEach(c => ans(m, c + r));
        if (row.adjDr) s['D' + r] = String(row.adjDr); if (row.adjCr) s['E' + r] = String(row.adjCr);
        const spl = SPL_TYPES.includes(row.type);
        s[(spl ? 'F' : 'H') + r] = `=MAX(B${r}+D${r}-C${r}-E${r},0)`; s[(spl ? 'G' : 'I') + r] = `=MAX(C${r}+E${r}-B${r}-D${r},0)`;
        if (['Light and heat', 'Insurance', 'Trade receivables', 'Allowance for doubtful debts', 'Motor vehicle: accumulated depreciation', 'Accruals', 'Prepayments'].includes(row.name)) checks.push({ a: (spl ? (row.adjBal > 0 ? 'F' : 'G') : (row.adjBal > 0 ? 'H' : 'I')) + r, label: row.name });
      });
      const pr = n + 2, tot = n + 3;
      given(m, 'A' + pr, 'Profit for the year', { b: true }); given(m, 'A' + tot, 'Totals', { b: true });
      ['D', 'E', 'F', 'G', 'H', 'I'].forEach(c => { ans(m, c + pr); ans(m, c + tot, { b: true }); s[c + tot] = `=SUM(${c}2:${c}${pr})`; });
      given(m, 'B' + tot, `=SUM(B2:B${n + 1})`, { b: true, f: 'int' }); given(m, 'C' + tot, `=SUM(C2:C${n + 1})`, { b: true, f: 'int' });
      s['F' + pr] = `=SUM(G2:G${n + 1})-SUM(F2:F${n + 1})`; s['I' + pr] = `=F${pr}`;
      checks.push({ a: 'D' + tot, label: 'Adjustments Dr total' }, { a: 'E' + tot, label: 'Adjustments Cr total' }, { a: 'F' + pr, label: 'Profit for the year (SPL Dr)' }, { a: 'I' + pr, label: 'Profit for the year (SFP Cr)' }, { a: 'G' + tot, label: 'SPL column total' }, { a: 'H' + tot, label: 'SFP column total' });
      return { model: m, solution: s, checks };
    },
    hints: ['Closing inventory has two entries: Dr Closing inventory SFP, Cr Closing inventory SPL.', 'Depreciation: Dr Depreciation expense, Cr Accumulated depreciation.', 'Accrual: Dr expense, Cr Accruals. Prepayment: Dr Prepayments, Cr expense.', 'The allowance falls from £300 to £285, so Dr Allowance £15 and Cr Allowance adjustment £15.', 'Profit = SPL credit total − SPL debit total. It goes in SPL Dr and SFP Cr so both pairs of columns balance.'],
  },
  splTask(BUSINESSES[0], 'spl-sole', 'Statement of profit or loss: sole trader', ['8.1.9', '13.4.4', 'S2.4.2']),
  sfpTask(BUSINESSES[0], 'sfp-sole', 'Statement of financial position: sole trader', ['8.1.9', '13.4.5', 'S2.4.2']),
  splTask(BUSINESSES[1], 'spl-ltd', 'Statement of profit or loss: limited company', ['13.4.4', 'S2.4.1']),
  sfpTask(BUSINESSES[1], 'sfp-ltd', 'Statement of financial position: limited company', ['13.4.5', 'S2.4.1', 'S2.2.3']),
  {
    id: 'appropriation', title: 'Partnership appropriation and current accounts', group: 'Final accounts', spec: ['S2.4.2', 'K2.4.3'], mins: 20,
    brief: () => { const P = prepareBusiness(BUSINESSES[2]); return `<p>Fernhill Florists made a profit for the year of <b>£${fmt(P.profit)}</b> (given in B3). ${BUSINESSES[2].partnership.text}</p><p>Complete the appropriation account and then each partner's current account. Capital, opening current account and drawings figures are in the sheet.</p>`; },
    build() {
      const P = prepareBusiness(BUSINESSES[2]); const ap = buildAppropriation(P);
      const m = M(5, 26, [300, 100, 100, 100, 100]); const s = {};
      given(m, 'A1', 'Fernhill Florists: appropriation account, year ended 30 June 2026', { b: true });
      given(m, 'A3', 'Profit for the year'); given(m, 'B3', P.profit, { f: 'int', b: true });
      given(m, 'A5', 'Partner data', { b: true }); given(m, 'B5', 'Reid', { b: true, al: 'r' }); given(m, 'C5', 'Begum', { b: true, al: 'r' });
      given(m, 'A6', 'Capital account'); given(m, 'B6', ap.caps.Reid, { f: 'int' }); given(m, 'C6', ap.caps.Begum, { f: 'int' });
      given(m, 'A7', 'Current account at 1 July 2025 (Cr)'); given(m, 'B7', ap.cur.Reid, { f: 'int' }); given(m, 'C7', ap.cur.Begum, { f: 'int' });
      given(m, 'A8', 'Drawings'); given(m, 'B8', ap.draw.Reid, { f: 'int' }); given(m, 'C8', ap.draw.Begum, { f: 'int' });
      given(m, 'A9', 'Salary'); given(m, 'B9', 0, { f: 'int' }); given(m, 'C9', 8000, { f: 'int' });
      given(m, 'A10', 'Profit share ratio'); given(m, 'B10', 3); given(m, 'C10', 2); given(m, 'A11', 'Interest on capital rate'); given(m, 'B11', 0.05, { f: 'pct' });
      given(m, 'A13', 'Appropriation', { b: true }); given(m, 'B13', 'Reid', { b: true, al: 'r' }); given(m, 'C13', 'Begum', { b: true, al: 'r' }); given(m, 'D13', 'Total', { b: true, al: 'r' });
      const rows = [['Interest on capital', '=B6*$B$11', '=C6*$B$11'], ['Salary', '=B9', '=C9']];
      rows.forEach(([l, fb, fc], i) => { const r = 14 + i; given(m, 'A' + r, l); ans(m, 'B' + r); ans(m, 'C' + r); ans(m, 'D' + r); s['B' + r] = fb; s['C' + r] = fc; s['D' + r] = `=B${r}+C${r}`; });
      given(m, 'A16', 'Residual profit to share'); ans(m, 'D16'); s.D16 = '=B3-D14-D15';
      given(m, 'A17', 'Share of residual profit'); ans(m, 'B17'); ans(m, 'C17'); ans(m, 'D17'); s.B17 = '=$D$16*B10/($B$10+$C$10)'; s.C17 = '=$D$16*C10/($B$10+$C$10)'; s.D17 = '=B17+C17';
      given(m, 'A18', 'Total appropriated', { b: true }); ans(m, 'B18'); ans(m, 'C18'); ans(m, 'D18'); s.B18 = '=B14+B15+B17'; s.C18 = '=C14+C15+C17'; s.D18 = '=B18+C18';
      given(m, 'A20', 'Current accounts', { b: true }); given(m, 'B20', 'Reid', { b: true, al: 'r' }); given(m, 'C20', 'Begum', { b: true, al: 'r' });
      given(m, 'A21', 'Balance b/d'); ans(m, 'B21'); ans(m, 'C21'); s.B21 = '=B7'; s.C21 = '=C7';
      given(m, 'A22', 'Add: total appropriated'); ans(m, 'B22'); ans(m, 'C22'); s.B22 = '=B18'; s.C22 = '=C18';
      given(m, 'A23', 'Less: drawings'); ans(m, 'B23'); ans(m, 'C23'); s.B23 = '=-B8'; s.C23 = '=-C8';
      given(m, 'A24', 'Balance c/d', { b: true }); ans(m, 'B24', { b: true }); ans(m, 'C24', { b: true }); s.B24 = '=SUM(B21:B23)'; s.C24 = '=SUM(C21:C23)';
      return { model: m, solution: s, checks: [{ a: 'B14', label: 'Interest on capital: Reid' }, { a: 'C14', label: 'Interest on capital: Begum' }, { a: 'D16', label: 'Residual profit' }, { a: 'B17', label: 'Share: Reid' }, { a: 'C17', label: 'Share: Begum' }, { a: 'D18', label: 'Total appropriated (= profit)' }, { a: 'B24', label: 'Reid current account c/d' }, { a: 'C24', label: 'Begum current account c/d' }] };
    },
    hints: ['Interest on capital and salaries come off profit first. What is left is shared in the ratio.', 'Use $B$11 so the rate stays fixed when you fill right.', 'Share for Reid = residual × 3 ÷ 5.', 'Total appropriated must equal the profit for the year.', 'Current account c/d = b/d + interest + salary + share − drawings.'],
  },
  {
    id: 'ratios', title: 'Ratio analysis: two years compared', group: 'Analysis', spec: ['S3.1', 'K3.1.1', '13.4.4'], mins: 25,
    brief: () => `<p>Calculate the ratios for Harbour Tech Supplies Ltd for both years. Summarised statements are in the sheet. Notes:</p><ul>${HARBOUR.notes.map(n => `<li>${n}</li>`).join('')}</ul><p>Percentages can be entered as <code>=B3/B2*100</code> (e.g. 38) or as a fraction formatted as % (0.38). Days to one decimal place are fine. Capital employed = total equity + non-current liabilities.</p>`,
    build() {
      const m = M(5, 44, [300, 100, 100, 16, 100]); const s = {}; const checks = [];
      given(m, 'A1', 'Harbour Tech Supplies Ltd', { b: true }); given(m, 'B1', '2025', { b: true, al: 'r' }); given(m, 'C1', '2024', { b: true, al: 'r' });
      let r = 2; const R = {};
      HARBOUR.spl.forEach(([l, a, b, cls]) => { given(m, 'A' + r, l, { b: !!cls }); given(m, 'B' + r, a, { f: 'int' }); given(m, 'C' + r, b, { f: 'int' }); R[l] = r; r++; });
      r++; given(m, 'A' + r, 'Statement of financial position', { b: true }); r++;
      HARBOUR.sfp.forEach(([l, a, b, cls]) => { given(m, 'A' + r, l, { b: !!cls }); given(m, 'B' + r, a, { f: 'int' }); given(m, 'C' + r, b, { f: 'int' }); R[l] = r; r++; });
      given(m, 'A' + r, 'Credit purchases'); given(m, 'B' + r, 532800, { f: 'int' }); given(m, 'C' + r, 460000, { f: 'int' }); R.purch = r; r++;
      given(m, 'A' + r, 'Opening inventory'); given(m, 'B' + r, 62000, { f: 'int' }); given(m, 'C' + r, 58000, { f: 'int' }); R.oinv = r; r++;
      r++; given(m, 'A' + r, 'Ratios', { b: true }); r++;
      const x = l => R[l];
      const defs = [
        ['Gross profit margin %', c => `=${c}${x('Gross profit')}/${c}${x('Revenue (all on credit)')}*100`, 'pct', 0.1],
        ['Operating profit margin %', c => `=${c}${x('Operating profit')}/${c}${x('Revenue (all on credit)')}*100`, 'pct', 0.1],
        ['Return on capital employed %', c => `=${c}${x('Operating profit')}/(${c}${x('Total equity')}+${c}${x('Bank loans (non-current)')})*100`, 'pct', 0.1],
        ['Current ratio (:1)', c => `=${c}${x('Total current assets')}/${c}${x('Total current liabilities')}`, 'r', 0.01],
        ['Quick (acid test) ratio (:1)', c => `=(${c}${x('Total current assets')}-${c}${x('Inventory')})/${c}${x('Total current liabilities')}`, 'r', 0.01],
        ['Trade receivables collection period (days)', c => `=${c}${x('Trade receivables')}/${c}${x('Revenue (all on credit)')}*365`, 'r', 0.15],
        ['Trade payables payment period (days)', c => `=${c}${x('Trade payables')}/${c}${R.purch}*365`, 'r', 0.15],
        ['Inventory days (average inventory)', c => `=((${c}${R.oinv}+${c}${x('Inventory')})/2)/-${c}${x('Cost of sales')}*365`, 'r', 0.15],
        ['Gearing %', c => `=${c}${x('Bank loans (non-current)')}/(${c}${x('Total equity')}+${c}${x('Bank loans (non-current)')})*100`, 'pct', 0.1],
        ['Interest cover (times)', c => `=${c}${x('Operating profit')}/-${c}${x('Finance costs')}`, 'r', 0.05],
      ];
      defs.forEach(([l, f, k, tol]) => { given(m, 'A' + r, l); ['B', 'C'].forEach(c => { ans(m, c + r, { f: 'dp2' }); s[c + r] = f(c); checks.push({ a: c + r, label: `${l} ${c === 'B' ? '2025' : '2024'}`, tol, pct: k === 'pct' }); }); r++; });
      m.rows = r + 2;
      return { model: m, solution: s, checks };
    },
    hints: ['ROCE = operating profit ÷ (equity + non-current liabilities) × 100.', 'Quick ratio leaves out inventory because it is the hardest current asset to turn into cash.', 'Cost of sales is shown as a negative, so put a minus in front when dividing by it.', 'Average inventory = (opening + closing) ÷ 2.'],
  },
  {
    id: 'cfs', title: 'Statement of cash flows (indirect method)', group: 'Analysis', spec: ['S2.2.3', '13.1.3'], mins: 25,
    brief: () => `<p>Prepare the statement of cash flows for Harbour Tech Supplies Ltd for 2025 using the indirect method. Summary figures are in the sheet. Remember: an <b>increase</b> in inventory or receivables uses cash (subtract); an <b>increase</b> in payables saves cash (add).</p><ul>${HARBOUR.notes.map(n => `<li>${n}</li>`).join('')}</ul>`,
    build() {
      const m = M(4, 34, [330, 100, 100, 100]); const s = {};
      given(m, 'A1', 'Data', { b: true }); given(m, 'B1', '2025', { b: true, al: 'r' }); given(m, 'C1', '2024', { b: true, al: 'r' });
      const d = [['Operating profit', 99000, null], ['Depreciation', 52000, null], ['Inventory', 74000, 62000], ['Trade receivables', 112400, 88300], ['Trade payables', 81300, 64100], ['Interest paid', 9600, null], ['Tax paid', 23750, null], ['Purchase of non-current assets', 128000, null], ['New bank loan', 45000, null], ['Dividends paid', 30000, null], ['Cash at bank', 17250, 31500]];
      d.forEach(([l, a, b], i) => { given(m, 'A' + (i + 2), l); given(m, 'B' + (i + 2), a, { f: 'int' }); if (b !== null) given(m, 'C' + (i + 2), b, { f: 'int' }); });
      const lines = [
        [14, 'Cash flows from operating activities', null, true], [15, 'Operating profit', '=B2'], [16, 'Add: depreciation', '=B3'], [17, '(Increase)/decrease in inventory', '=C4-B4'], [18, '(Increase)/decrease in trade receivables', '=C5-B5'], [19, 'Increase/(decrease) in trade payables', '=B6-C6'], [20, 'Cash generated from operations', '=SUM(B15:B19)', true], [21, 'Interest paid', '=-B7'], [22, 'Tax paid', '=-B8'], [23, 'Net cash from operating activities', '=SUM(B20:B22)', true],
        [25, 'Cash flows from investing activities', null, true], [26, 'Purchase of non-current assets', '=-B9'], [27, 'Net cash used in investing activities', '=B26', true],
        [29, 'Cash flows from financing activities', null, true], [30, 'New bank loan', '=B10'], [31, 'Dividends paid', '=-B11'], [32, 'Net cash from financing activities', '=B30+B31', true],
        [33, 'Net increase/(decrease) in cash', '=B23+B27+B32', true], [34, 'Check: change in cash from the SFP', '=B12-C12', true]];
      given(m, 'A13', 'Statement of cash flows for the year ended 31 December 2025', { b: true });
      lines.forEach(([r, l, f, b]) => { given(m, 'A' + r, l, { b: !!b }); if (f) { ans(m, 'B' + r, { b: !!b }); s['B' + r] = f; } });
      const checks = [[17, 'Change in inventory'], [18, 'Change in receivables'], [19, 'Change in payables'], [20, 'Cash generated from operations'], [23, 'Net cash from operating activities'], [27, 'Investing'], [32, 'Financing'], [33, 'Net change in cash'], [34, 'Change in cash from SFP']].map(([r, label]) => ({ a: 'B' + r, label }));
      m.rows = 36; return { model: m, solution: s, checks };
    },
    hints: ['Inventory rose from £62,000 to £74,000: that used £12,000 of cash, so enter −12,000.', 'Payables rose by £17,200: the business held on to cash, so add it.', 'Depreciation is added back because it reduced profit without any cash leaving.', 'Your net change in cash must equal closing cash − opening cash.'],
  },
  {
    id: 'cashforecast', title: 'Cash flow forecast', group: 'Analysis', spec: ['S3.2', 'K3.2', '8.1.7'], mins: 20,
    brief: () => `<p>Prepare a cash flow forecast for Northgate Cycles Ltd for January to March 2026.</p><ul><li>Opening bank balance on 1 January: £12,860.</li><li>40% of sales are for cash (received in the month of sale). 60% are on credit, received the month after sale.</li><li>Purchases are paid for one month after purchase.</li><li>Wages £6,500 a month. Loan repayments £1,000 a month.</li><li>Rent of £4,500 is paid quarterly in January.</li><li>New equipment costing £9,000 will be paid for in February, as will the VAT bill of £6,840.</li></ul><p>Sales and purchases data are in rows 3 and 4. Should the business arrange an overdraft? Write your answer in A26.</p>`,
    build() {
      const m = M(6, 27, [260, 90, 90, 90, 90, 90]); const s = {}; const D = CASHFLOW;
      ['', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].forEach((h, i) => given(m, C(i) + '2', h, { b: true, al: 'r' }));
      given(m, 'A1', 'Data', { b: true }); given(m, 'A3', 'Sales'); ['Nov', 'Dec', 'Jan', 'Feb', 'Mar'].forEach((k, i) => given(m, C(i + 1) + '3', D.sales[k], { f: 'int' }));
      given(m, 'A4', 'Purchases'); ['Dec', 'Jan', 'Feb', 'Mar'].forEach((k, i) => given(m, C(i + 2) + '4', D.purchases[k], { f: 'int' }));
      given(m, 'A6', 'Cash flow forecast', { b: true }); ['January', 'February', 'March'].forEach((h, i) => given(m, C(i + 1) + '6', h, { b: true, al: 'r' }));
      const F = { 8: ['=0.4*D3', '=0.4*E3', '=0.4*F3'], 9: ['=0.6*C3', '=0.6*D3', '=0.6*E3'], 10: 'SUM8:9', 13: ['=C4', '=D4', '=E4'], 14: ['=6500', '=6500', '=6500'], 15: ['=4500', '=0', '=0'], 16: ['=1000', '=1000', '=1000'], 17: ['=0', '=9000', '=0'], 18: ['=0', '=6840', '=0'], 19: 'SUM13:18', 21: 'NET', 22: ['=12860', '=B23', '=C23'], 23: 'CLOSE' };
      const labels = { 7: 'Receipts', 8: 'Cash sales', 9: 'Receipts from credit customers', 10: 'Total receipts', 12: 'Payments', 13: 'Payments to suppliers', 14: 'Wages', 15: 'Rent', 16: 'Loan repayment', 17: 'Equipment', 18: 'VAT', 19: 'Total payments', 21: 'Net cash flow', 22: 'Opening balance', 23: 'Closing balance' };
      const bold = [7, 10, 12, 19, 21, 23];
      Object.keys(labels).forEach(k => { const r = +k; given(m, 'A' + r, labels[r], { b: bold.includes(r) }); const f = F[r]; if (!f) return;
        ['B', 'C', 'D'].forEach((c, i) => { let formula = Array.isArray(f) ? f[i] : f.startsWith('SUM') ? `=SUM(${c}${f.slice(3).split(':')[0]}:${c}${f.split(':')[1]})` : f === 'NET' ? `=${c}10-${c}19` : `=${c}21+${c}22`; ans(m, c + r, { b: bold.includes(r) }); s[c + r] = formula; }); });
      given(m, 'A25', 'Overdraft needed? (type yes or no in A26)', { i: true }); put(m, 'A26', '', { ans: true });
      return { model: m, solution: s, checks: [{ a: 'B10', label: 'Jan receipts' }, { a: 'C10', label: 'Feb receipts' }, { a: 'D10', label: 'Mar receipts' }, { a: 'B19', label: 'Jan payments' }, { a: 'C19', label: 'Feb payments' }, { a: 'D19', label: 'Mar payments' }, { a: 'B23', label: 'Jan closing balance' }, { a: 'C23', label: 'Feb closing balance' }, { a: 'D23', label: 'Mar closing balance' }] };
    },
    hints: ['January credit receipts come from December sales: 60% × £38,000.', 'Purchases are paid a month later, so January pays December\'s £22,000.', 'Each month\'s opening balance is the previous month\'s closing balance.', 'The balance stays positive, but February falls to under £4,000, so a small overdraft facility would be a sensible safety net.'],
  },
  {
    id: 'bankrec', title: 'Bank reconciliation', group: 'Control procedures', spec: ['S1.4', 'K1.4.2'], mins: 20,
    brief: () => `<p>Compare Brightwell Bakery's cash book with the bank statement for March 2026 (both in the sheet). Tick off matching items in your head or with a note in column E.</p><ol><li>Update the cash book for items on the statement that are not in the cash book, and find the corrected cash book balance (B22).</li><li>Prepare the bank reconciliation statement starting from the bank statement balance (rows 24 to 28).</li></ol>`,
    build() {
      const m = M(9, 30, [200, 80, 80, 16, 70, 200, 70, 70, 80]); const s = {}; const D = BANKREC;
      given(m, 'A1', 'Cash book (bank columns): March 2026', { b: true });
      given(m, 'A2', 'Receipts (Dr)', { b: true }); given(m, 'B2', '£', { b: true, al: 'r' });
      given(m, 'A3', '1 Mar Balance b/d'); given(m, 'B3', D.open, { f: 'int' });
      D.cbDr.forEach(([d, l, a], i) => { given(m, 'A' + (4 + i), d + ' ' + l); given(m, 'B' + (4 + i), a, { f: 'int' }); });
      given(m, 'A9', 'Payments (Cr)', { b: true });
      D.cbCr.forEach(([d, l, a], i) => { given(m, 'A' + (10 + i), d + ' ' + l); given(m, 'C' + (10 + i), a, { f: 'int' }); });
      given(m, 'E1', 'Bank statement', { b: true }); ['Date', 'Details', 'Paid out', 'Paid in', 'Balance'].forEach((h, i) => given(m, C(4 + i) + '2', h, { b: true }));
      let bal = 0; D.stmt.forEach(([d, l, o, inn, b], i) => { const r = 3 + i; given(m, 'E' + r, d); given(m, 'F' + r, l); if (o) given(m, 'G' + r, o, { f: 'int' }); if (inn) given(m, 'H' + r, inn, { f: 'int' }); bal = b !== undefined ? b : bal - (o || 0) + (inn || 0); given(m, 'I' + r, bal, { f: 'int' }); });
      given(m, 'A16', 'Cash book balance before updating'); ans(m, 'B16'); s.B16 = '=SUM(B3:B7)-SUM(C10:C14)';
      given(m, 'A17', 'Add: items received by bank, not in cash book'); ans(m, 'B17'); s.B17 = '=1150';
      given(m, 'A18', 'Less: direct debit not in cash book'); ans(m, 'B18'); s.B18 = '=-310';
      given(m, 'A19', 'Less: bank charges'); ans(m, 'B19'); s.B19 = '=-42';
      given(m, 'A22', 'Corrected cash book balance', { b: true }); ans(m, 'B22', { b: true }); s.B22 = '=SUM(B16:B19)';
      given(m, 'A24', 'Bank reconciliation at 31 March 2026', { b: true });
      given(m, 'A25', 'Balance per bank statement'); ans(m, 'B25'); s.B25 = '=I12';
      given(m, 'A26', 'Add: outstanding lodgement'); ans(m, 'B26'); s.B26 = '=980';
      given(m, 'A27', 'Less: unpresented cheques'); ans(m, 'B27'); s.B27 = '=-(385+720)';
      given(m, 'A28', 'Balance per corrected cash book', { b: true }); ans(m, 'B28', { b: true }); s.B28 = '=SUM(B25:B27)';
      return { model: m, solution: s, checks: [{ a: 'B16', label: 'Cash book balance before updating' }, { a: 'B22', label: 'Corrected cash book balance' }, { a: 'B25', label: 'Bank statement balance' }, { a: 'B26', label: 'Outstanding lodgements' }, { a: 'B27', label: 'Unpresented cheques', abs: true }, { a: 'B28', label: 'Reconciled balance' }] };
    },
    hints: ['Items on the statement but not in the cash book (BACS receipt, direct debit, bank charges) go in the cash book.', 'Items in the cash book but not on the statement are timing differences: they go in the reconciliation.', 'Unpresented cheques: 100234 and 100235. Outstanding lodgement: K Osei £980.', 'The reconciled figure must equal the corrected cash book balance.'],
  },
  {
    id: 'slca', title: 'Sales ledger control account reconciliation', group: 'Control procedures', spec: ['S1.4', 'K1.2.3'], mins: 15,
    brief: () => `<p>At ${SLCA.date} the sales ledger control account (SLCA) for Northgate Cycles Ltd shows a debit balance of £${fmt(SLCA.slca)}. The list of customer balances is in the sheet. These errors have been found:</p>${notesHTML(SLCA.errors)}<p>Correct the SLCA and the list of balances. The two corrected totals should agree.</p>`,
    build() {
      const m = M(4, 22, [330, 100, 16, 100]); const s = {};
      given(m, 'A1', 'List of customer balances', { b: true });
      SLCA.list.forEach(([n, v], i) => { given(m, 'A' + (2 + i), n); given(m, 'B' + (2 + i), v, { f: 'int' }); });
      given(m, 'A7', 'Total of list'); ans(m, 'B7', { b: true }); s.B7 = '=SUM(B2:B6)';
      given(m, 'A8', 'Add: omitted balance'); ans(m, 'B8'); s.B8 = '=1230';
      given(m, 'A9', 'Corrected list total', { b: true }); ans(m, 'B9', { b: true }); s.B9 = '=B7+B8';
      given(m, 'A11', 'Sales ledger control account', { b: true });
      given(m, 'A12', 'Balance per SLCA'); given(m, 'B12', SLCA.slca, { f: 'int' });
      given(m, 'A13', 'Less: SDB overcast'); ans(m, 'B13'); s.B13 = '=-300';
      given(m, 'A14', 'Less: irrecoverable debt not posted'); ans(m, 'B14'); s.B14 = '=-420';
      given(m, 'A15', 'Less: discounts allowed not posted'); ans(m, 'B15'); s.B15 = '=-75';
      given(m, 'A16', 'Corrected SLCA balance', { b: true }); ans(m, 'B16', { b: true }); s.B16 = '=SUM(B12:B15)';
      given(m, 'A18', 'Difference (should be 0)'); ans(m, 'B18'); s.B18 = '=B16-B9';
      return { model: m, solution: s, checks: [{ a: 'B7', label: 'Total of list' }, { a: 'B9', label: 'Corrected list' }, { a: 'B16', label: 'Corrected SLCA' }, { a: 'B18', label: 'Difference' }] };
    },
    hints: ['An overcast day book means the SLCA debit is too high, so reduce it.', 'Items posted to customer accounts but missed in the control account are corrected in the SLCA.', 'An omitted balance is corrected on the list, not in the SLCA.'],
  },
  {
    id: 'variances', title: 'Variance analysis', group: 'Analysis', spec: ['S3.4', 'K3.4.1', '13.2.3'], mins: 25,
    brief: () => { const V = VARIANCE; return `<p>Northgate Cycles makes a <b>${V.product}</b>. Standard cost card per unit: material ${V.stdKg} kg at £${V.stdKgPrice}/kg; labour ${V.stdHrs} hours at £${V.stdRate}/hour. Budgeted selling price £${V.stdPrice}; budgeted sales ${fmt(V.budgetUnits)} units.</p><p>Actual for the month: ${fmt(V.actUnits)} units made and sold at £${V.actPrice}; ${fmt(V.actKg)} kg of material cost £${fmt(V.actMatCost)}; ${fmt(V.actHrs)} labour hours cost £${fmt(V.actLabCost)}.</p><p>Calculate each variance in column B as a positive figure, then put <b>F</b> or <b>A</b> in column C. Try <code>=IF(x&gt;0,"F","A")</code>. Sales volume variance is valued at standard profit per unit (selling price − standard material − standard labour).</p>`; },
    build() {
      const V = VARIANCE; const m = M(4, 24, [320, 100, 70, 100]); const s = {};
      const data = [['Budgeted units', V.budgetUnits], ['Standard selling price', V.stdPrice], ['Standard kg per unit', V.stdKg], ['Standard price per kg', V.stdKgPrice], ['Standard hours per unit', V.stdHrs], ['Standard rate per hour', V.stdRate], ['Actual units made and sold', V.actUnits], ['Actual selling price', V.actPrice], ['Actual kg used', V.actKg], ['Actual material cost', V.actMatCost], ['Actual hours worked', V.actHrs], ['Actual labour cost', V.actLabCost]];
      given(m, 'A1', 'Data', { b: true }); data.forEach(([l, v], i) => { given(m, 'A' + (2 + i), l); given(m, 'B' + (2 + i), v); });
      given(m, 'A15', 'Variance', { b: true }); given(m, 'B15', '£', { b: true, al: 'r' }); given(m, 'C15', 'F/A', { b: true });
      const vs = [['Sales price variance', '(B9-B3)*B8'], ['Sales volume variance (standard profit)', '(B8-B2)*(B3-B4*B5-B6*B7)'], ['Material price variance', '(B5*B10-B11)'], ['Material usage variance', '(B8*B4-B10)*B5'], ['Labour rate variance', '(B7*B12-B13)'], ['Labour efficiency variance', '(B8*B6-B12)*B7']];
      const checks = [];
      vs.forEach(([l, f], i) => { const r = 16 + i; given(m, 'A' + r, l); ans(m, 'B' + r, { f: 'dp2' }); put(m, 'C' + r, '', { ans: true, al: 'c' }); s['B' + r] = `=ABS(${f})`; s['C' + r] = `=IF(${f}>=0,"F","A")`; checks.push({ a: 'B' + r, label: l, tol: 0.5 }, { a: 'C' + r, label: l + ' F/A', text: true }); });
      given(m, 'A23', 'Net cost variance (materials + labour), + = F', { i: true }); ans(m, 'B23', { f: 'dp2' }); s.B23 = '=(B5*B10-B11)+(B8*B4-B10)*B5+(B7*B12-B13)+(B8*B6-B12)*B7';
      checks.push({ a: 'B23', label: 'Net cost variance' });
      return { model: m, solution: s, checks };
    },
    hints: ['Material price = (standard price × actual kg) − actual cost.', 'Material usage = (standard kg for actual output − actual kg) × standard price.', 'Labour rate = (standard rate × actual hours) − actual cost.', 'Labour efficiency = (standard hours for actual output − actual hours) × standard rate.', 'Paying less, using less, or selling more/higher than standard is favourable.'],
  },
  {
    id: 'breakeven', title: 'Break-even and margin of safety', group: 'Analysis', spec: ['13.2.3'], mins: 10,
    brief: () => `<p>A product sells for £45. Variable cost is £27 per unit. Fixed costs are £54,000 a year. Budgeted sales are 4,200 units. Calculate the figures in column B. Round the target-profit units up to a whole unit.</p>`,
    build() {
      const m = M(3, 16, [330, 100, 60]); const s = {};
      [['Selling price per unit', 45], ['Variable cost per unit', 27], ['Fixed costs', 54000], ['Budgeted sales (units)', 4200], ['Target profit', 30000]].forEach(([l, v], i) => { given(m, 'A' + (1 + i), l); given(m, 'B' + (1 + i), v, { f: 'int' }); });
      const q = [['Contribution per unit', '=B1-B2'], ['Break-even point (units)', '=B3/B7'], ['Break-even revenue', '=B8*B1'], ['Margin of safety (units)', '=B4-B8'], ['Margin of safety %', '=B10/B4*100'], ['Profit at budgeted sales', '=B4*B7-B3'], ['Units needed for target profit', '=ROUNDUP((B3+B5)/B7,0)']];
      const checks = [];
      q.forEach(([l, f], i) => { const r = 7 + i; given(m, 'A' + r, l); ans(m, 'B' + r, { f: 'dp1' }); s['B' + r] = f; checks.push({ a: 'B' + r, label: l, tol: 0.1, pct: l.includes('%') }); });
      return { model: m, solution: s, checks };
    },
    hints: ['Contribution = selling price − variable cost.', 'Break-even units = fixed costs ÷ contribution per unit.', 'Margin of safety = budgeted sales − break-even sales.', 'Units for target profit = (fixed costs + target profit) ÷ contribution.'],
  },
  {
    id: 'depreciation', title: 'Depreciation schedule: straight line vs reducing balance', group: 'Final accounts', spec: ['8.1.5', '13.2.3', 'K2.2.1'], mins: 15,
    brief: () => `<p>A machine costs £32,000, has a residual value of £4,000 and a useful life of 4 years. Complete both schedules. Straight line: (cost − residual) ÷ life. Reducing balance: 40% of the carrying amount at the start of each year. Then explain in A20 which method gives the higher profit in year 1.</p>`,
    build() {
      const m = M(7, 22, [200, 90, 90, 90, 16, 90, 90]); const s = {}; const checks = [];
      given(m, 'A1', 'Cost'); given(m, 'B1', 32000, { f: 'int' }); given(m, 'A2', 'Residual value'); given(m, 'B2', 4000, { f: 'int' }); given(m, 'A3', 'Useful life (years)'); given(m, 'B3', 4); given(m, 'A4', 'Reducing balance rate'); given(m, 'B4', 0.4, { f: 'pct' });
      given(m, 'A6', 'Straight line', { b: true }); ['Year', 'Opening', 'Charge', 'Closing'].forEach((h, i) => given(m, C(i) + '7', h, { b: true }));
      given(m, 'A13', 'Reducing balance', { b: true }); ['Year', 'Opening', 'Charge', 'Closing'].forEach((h, i) => given(m, C(i) + '14', h, { b: true }));
      for (let y = 1; y <= 4; y++) {
        const r = 7 + y, q = 14 + y; given(m, 'A' + r, y); given(m, 'A' + q, y);
        ['B', 'C', 'D'].forEach(c => { ans(m, c + r, { f: 'dp2' }); ans(m, c + q, { f: 'dp2' }); });
        s['B' + r] = y === 1 ? '=$B$1' : `=D${r - 1}`; s['C' + r] = '=($B$1-$B$2)/$B$3'; s['D' + r] = `=B${r}-C${r}`;
        s['B' + q] = y === 1 ? '=$B$1' : `=D${q - 1}`; s['C' + q] = `=B${q}*$B$4`; s['D' + q] = `=B${q}-C${q}`;
        checks.push({ a: 'C' + r, label: `SL charge year ${y}` }, { a: 'C' + q, label: `RB charge year ${y}`, tol: 0.05 }, { a: 'D' + q, label: `RB carrying amount end of year ${y}`, tol: 0.05 });
      }
      given(m, 'A19', 'Which gives the higher year 1 profit, and why?', { i: true }); put(m, 'A20', '', { ans: true });
      return { model: m, solution: s, checks };
    },
    hints: ['Use $B$1 so the reference does not move when you fill down.', 'Each year\'s opening value = last year\'s closing value.', 'Reducing balance charges more in early years, so year 1 profit is lower than with straight line.'],
  },
  {
    id: 'vat', title: 'VAT return (boxes 1 to 7)', group: 'Tax and payroll', spec: ['S4.2.3', 'K4.1.3'], mins: 15,
    brief: () => `<p>Use the day book and cash book totals for the quarter to complete the VAT return for Northgate Cycles Ltd. All VAT is at the standard rate (20%) unless stated. Box 3 = box 1 + box 2. Box 5 = box 3 − box 4 (positive means VAT is owed to HMRC).</p>`,
    build() {
      const m = M(3, 22, [380, 100, 100]); const s = {};
      given(m, 'A1', 'Quarter totals', { b: true }); given(m, 'B1', 'Net £', { b: true, al: 'r' }); given(m, 'C1', 'VAT £', { b: true, al: 'r' });
      [['Sales day book: standard-rated sales', 48200, 9640], ['Sales day book: zero-rated sales', 3150, 0], ['Sales returns day book', 1200, 240], ['Purchases day book', 27600, 5520], ['Purchases returns day book', 800, 160], ['Cash book: expenses paid with VAT', 2050, 410], ['Cash book: wages (outside scope)', 19500, 0]].forEach(([l, n, v], i) => { given(m, 'A' + (2 + i), l); given(m, 'B' + (2 + i), n, { f: 'int' }); given(m, 'C' + (2 + i), v, { f: 'int' }); });
      given(m, 'A11', 'VAT return', { b: true });
      const boxes = [['Box 1: VAT due on sales', '=C2-C4'], ['Box 2: VAT due on acquisitions from other EU states', '=0'], ['Box 3: total VAT due', '=B12+B13'], ['Box 4: VAT reclaimed on purchases', '=C5-C6+C7'], ['Box 5: net VAT to pay (or reclaim)', '=B14-B15'], ['Box 6: total value of sales excluding VAT', '=B2+B3-B4'], ['Box 7: total value of purchases excluding VAT', '=B5-B6+B7']];
      const checks = [];
      boxes.forEach(([l, f], i) => { const r = 12 + i; given(m, 'A' + r, l); ans(m, 'B' + r); s['B' + r] = f; checks.push({ a: 'B' + r, label: l.split(':')[0] }); });
      return { model: m, solution: s, checks };
    },
    hints: ['Output VAT less VAT on sales returns = box 1.', 'Input VAT on purchases and expenses, less VAT on purchases returns = box 4.', 'Wages are outside the scope of VAT: they do not go in box 7.', 'Zero-rated sales go in box 6 even though no VAT was charged.'],
  },
  {
    id: 'payroll', title: 'Payroll: gross pay to net pay', group: 'Tax and payroll', spec: ['S5.2', 'K5.3', 'K5.4.1'], mins: 30,
    brief: () => `<p>Complete the monthly payroll for five employees. Use these simplified 2025/26 monthly figures (your exam will give its own rates):</p><ul><li>Overtime is paid at time and a half.</li><li>Pension: employee contributes 5% of gross pay (net pay arrangement, so it is taken off before tax).</li><li>Income tax (all on tax code 1257L): 20% of (gross − pension − £1,047.50). If the result is negative, tax is 0.</li><li>Employee NIC: 8% of gross pay above £1,048.</li><li>Employer NIC: 15% of gross pay above £417.</li><li>Student loan Plan 2 (where shown): 9% of gross above £2,372.50, rounded down to whole pounds.</li></ul><p>Build row 4 with formulas, then Fill ↓ to row 8. Total each column in row 9.</p>`,
    build() {
      const m = M(13, 12, [130, 60, 60, 70, 90, 80, 80, 80, 80, 70, 80, 90, 80]); const s = {};
      const hdr = ['Employee', 'Hours', 'Overtime hrs', 'Rate £', 'Gross pay', 'Pension', 'Income tax', 'Employee NIC', 'Student loan?', 'Union fee', 'Student loan', 'Net pay', 'Employer NIC'];
      hdr.forEach((h, i) => given(m, C(i) + '3', h, { b: true }));
      given(m, 'A1', 'Northgate Cycles Ltd: payroll, month 1', { b: true });
      const emp = [['D. Achterberg', 160, 8, 13.5, 'No', 12], ['S. Mahmood', 152, 0, 12.6, 'Yes', 0], ['L. Nguyen', 160, 12, 15.2, 'Yes', 12], ['O. Adeyemi', 120, 0, 12.6, 'No', 0], ['J. Byrne', 165, 5, 18.75, 'Yes', 12]];
      emp.forEach(([n, h, o, rt, sl, u], i) => { const r = 4 + i; given(m, 'A' + r, n); given(m, 'B' + r, h); given(m, 'C' + r, o); given(m, 'D' + r, rt, { f: 'dp2' }); given(m, 'I' + r, sl, { al: 'c' }); given(m, 'J' + r, u, { f: 'dp2' });
        ['E', 'F', 'G', 'H', 'K', 'L', 'M'].forEach(c => ans(m, c + r, { f: 'dp2' }));
        s['E' + r] = `=B${r}*D${r}+C${r}*D${r}*1.5`; s['F' + r] = `=E${r}*5%`; s['G' + r] = `=MAX(0,(E${r}-F${r}-1047.5)*20%)`; s['H' + r] = `=MAX(0,(E${r}-1048)*8%)`; s['K' + r] = `=IF(I${r}="Yes",ROUNDDOWN(MAX(0,(E${r}-2372.5)*9%),0),0)`; s['L' + r] = `=E${r}-F${r}-G${r}-H${r}-J${r}-K${r}`; s['M' + r] = `=MAX(0,(E${r}-417)*15%)`; });
      given(m, 'A9', 'Totals', { b: true }); ['E', 'F', 'G', 'H', 'J', 'K', 'L', 'M'].forEach(c => { if (c === 'J') { given(m, 'J9', '=SUM(J4:J8)', { f: 'dp2', b: true }); return; } ans(m, c + '9', { f: 'dp2', b: true }); s[c + '9'] = `=SUM(${c}4:${c}8)`; });
      const checks = [{ a: 'E4', label: 'Gross pay: Achterberg', tol: 0.01 }, { a: 'G6', label: 'Income tax: Nguyen', tol: 0.01 }, { a: 'H7', label: 'Employee NIC: Adeyemi', tol: 0.01 }, { a: 'K8', label: 'Student loan: Byrne', tol: 0.01 }, { a: 'K5', label: 'Student loan: Mahmood (below threshold)', tol: 0.01 }, { a: 'E9', label: 'Total gross pay', tol: 0.05 }, { a: 'L9', label: 'Total net pay', tol: 0.05 }, { a: 'M9', label: 'Total employer NIC', tol: 0.05 }];
      return { model: m, solution: s, checks };
    },
    hints: ['Gross = basic hours × rate + overtime hours × rate × 1.5.', 'Taxable pay = gross − pension (net pay arrangement).', 'Use MAX(0, …) so nobody pays negative tax or NIC.', '=IF(I4="Yes", ROUNDDOWN((E4-2372.5)*9%,0), 0) handles the student loan.', 'Net pay = gross − all deductions. Employer NIC is a cost to the business, not a deduction from pay.'],
  },
];

/* free-practice sheet loaders */
function datasetToModel(id) {
  if (id === 'blank') return M(10, 40, [180, 90, 90, 90, 90, 90, 90, 90, 90, 90]);
  if (id === 'harbour') {
    const m = M(6, 34, [300, 100, 100, 90, 90, 90]); given(m, 'A1', HARBOUR.name, { b: true }); put(m, 'B1', '2025', { b: true, al: 'r' }); put(m, 'C1', '2024', { b: true, al: 'r' });
    let r = 2; HARBOUR.spl.concat([['', null, null]], HARBOUR.sfp).forEach(([l, a, b, c]) => { put(m, 'A' + r, l, { b: !!c }); if (a !== null) put(m, 'B' + r, a, { f: 'int' }); if (b !== null) put(m, 'C' + r, b, { f: 'int' }); r++; });
    return m;
  }
  const biz = BUSINESSES.find(b => b.id === id);
  const m = M(10, biz.tb.length + 16, [280, 90, 90, 90, 90, 90, 90, 90, 90, 90]);
  put(m, 'A1', `${biz.name}: trial balance at ${biz.ye}`, { b: true }); put(m, 'B1', 'Dr £', { b: true, al: 'r' }); put(m, 'C1', 'Cr £', { b: true, al: 'r' });
  biz.tb.forEach(([n, , d, c], i) => { put(m, 'A' + (i + 2), n); if (d) put(m, 'B' + (i + 2), d, { f: 'int' }); if (c) put(m, 'C' + (i + 2), c, { f: 'int' }); });
  const P = prepareBusiness(biz); const r = biz.tb.length + 3; put(m, 'A' + r, 'Additional information', { b: true }); P.notes.forEach((n, i) => put(m, 'A' + (r + 1 + i), n, { i: true }));
  m.rows = r + P.notes.length + 12;
  return m;
}
