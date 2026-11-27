/* ===== App shell, routing and pages ===== */
const $ = (s, r = document) => r.querySelector(s);
const view = () => $('#view');
const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const ROUTES = { '': pageHome, home: pageHome, data: pageData, sheets: pageSheets, sage: pageSage, skills: pageSkills, revision: pageRevision };
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split(/--|\//);
  const r = ROUTES[parts[0]] ? parts[0] : '';
  document.querySelectorAll('nav.main a').forEach(a => a.classList.toggle('on', a.dataset.r === (r === 'home' ? '' : r)));
  window.scrollTo(0, 0);
  ROUTES[r](parts.slice(1));
}
window.addEventListener('hashchange', route);

/* in-page confirm (the hosted viewer blocks window.confirm) */
function ask(msg) {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'askbg';
    d.innerHTML = `<div class="askbox" role="dialog" aria-modal="true"><p>${escH(msg)}</p><div class="row" style="justify-content:flex-end"><button class="btn ghost" data-n>Cancel</button><button class="btn" data-y>OK</button></div></div>`;
    document.body.appendChild(d); const done = v => { d.remove(); res(v); };
    d.querySelector('[data-y]').onclick = () => done(true); d.querySelector('[data-n]').onclick = () => done(false);
    d.onclick = e => { if (e.target === d) done(false); }; d.querySelector('[data-y]').focus();
  });
}
const EMBEDDED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

/* theme toggle */
function initTheme() {
  const saved = Store.get('theme', null); if (saved) document.documentElement.dataset.theme = saved;
  $('#theme').onclick = () => { const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); const nx = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = nx; Store.set('theme', nx); };
}

/* ---------- statement rendering ---------- */
function stmtTable(lines, three) {
  const v = x => x === null || x === undefined ? '' : fmt(x);
  let h = `<table class="fin"><tbody>`;
  if (three) h += `<tr><td></td><td class="n small muted">Cost £</td><td class="n small muted">Acc. dep £</td><td class="n small muted">£</td></tr>`;
  else h += `<tr><td></td><td class="n small muted">£</td><td class="n small muted">£</td></tr>`;
  lines.forEach(l => {
    if (l.hdr3) return;
    const cls = l.cls || ''; const tr = cls.includes('tot') ? 'tot' : cls.includes('sub') ? 'sub' : cls.includes('head') ? 'head' : '';
    const ul = cls.includes('ul') ? ' ul' : '';
    if (three) {
      if (l.three) h += `<tr><td class="ind">${escH(l.label)}</td><td class="n">${v(l.cost)}</td><td class="n">${v(l.ad)}</td><td class="n${ul}">${v(l.v)}</td></tr>`;
      else h += `<tr class="${tr}"><td class="${cls.includes('ind') ? 'ind' : ''}">${escH(l.label)}</td><td></td><td class="n${l.col === 1 ? ul : ''}">${l.col === 1 ? v(l.v) : ''}</td><td class="n${l.col === 2 ? ul : ''}">${l.col === 2 ? v(l.v) : ''}</td></tr>`;
    } else h += `<tr class="${tr}"><td class="${cls.includes('ind') ? 'ind' : ''}">${escH(l.label)}</td><td class="n${l.col === 1 ? ul : ''}">${l.col === 1 ? v(l.v) : ''}</td><td class="n${l.col === 2 ? ul : ''}">${l.col === 2 ? v(l.v) : ''}</td></tr>`;
  });
  return h + '</tbody></table>';
}
function tbTable(rows, cols) {
  // cols: [{k,label}] keys into row objects; first is name
  let h = `<table class="fin"><thead><tr>${cols.map((c, i) => `<th class="${i ? 'n' : ''}">${c.label}</th>`).join('')}</tr></thead><tbody>`;
  const tot = {}; rows.forEach(r => { h += `<tr>${cols.map((c, i) => { const v = r[c.k]; if (i && typeof v === 'number') tot[c.k] = (tot[c.k] || 0) + v; return `<td class="${i ? 'n' : ''}">${i ? (v ? fmt(v) : '') : escH(v)}</td>`; }).join('')}</tr>`; });
  h += `<tr class="tot">${cols.map((c, i) => `<td class="${i ? 'n' : ''}">${i ? fmt(tot[c.k] || 0) : 'Totals'}</td>`).join('')}</tr>`;
  return h + '</tbody></table>';
}

/* ---------- HOME ---------- */
function pageHome() {
  const done = TASKS.filter(t => Store.get('done.' + t.id, false)).length;
  const sg = SAGE_SCEN.filter(s => s.answer.length && Store.get('sagedone.' + s.id, false)).length;
  const drills = DRILLS.map(d => Store.get('score.' + d.id, { n: 0, ok: 0 })); const dn = drills.reduce((s, x) => s + x.n, 0), dok = drills.reduce((s, x) => s + x.ok, 0);
  const rag = Store.get('rag', {}); const g = Object.values(rag).filter(x => x === 'g').length;
  const best = Store.get('quizbest', null);
  const bar = (a, b) => `<div class="bar"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div>`;
  view().innerHTML = `
    <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:18px" id="homegrid">
      <div class="card">
        <h1>TLV Accounting practice lab</h1>
        <p>Everything for exam practice in one page: a bank of business data, spreadsheet tasks that check your answers, a Sage-style accounts package, quick-fire ledger drills and revision notes. Nothing to install and no other apps needed. Your progress is saved in this browser.</p>
        <div class="callout"><b>Core Paper 2</b> (Pearson, written, 2.5 hours, 90 marks; Section A 40%, Section B 60%) covers content areas <b>3</b> Regulation, <b>4</b> Professionalism and ethics, <b>5</b> Security and risk, <b>7</b> Law and <b>13</b> Fundamentals of financial accounting 2. The Assistant Accountant occupational specialism (PO1 to PO5) is practised in the spreadsheet and Sage sections.</div>
        <div class="grid g2" style="margin-top:14px">
          <a class="list-item" href="#data"><b>📚 Data bank</b><br><span class="small muted">Trial balances, SPL, SFP, ETB and appropriation accounts for three businesses, plus two-year company data.</span></a>
          <a class="list-item" href="#sheets"><b>🧮 Spreadsheet tasks</b><br><span class="small muted">${TASKS.length} tasks with formulas, AutoSum, fill down and instant checking.</span></a>
          <a class="list-item" href="#sage"><b>🗂 Sage-style accounts</b><br><span class="small muted">Post invoices, receipts, payments and journals; run the TB, aged debtors and VAT return.</span></a>
          <a class="list-item" href="#skills"><b>✍ Ledger skills</b><br><span class="small muted">Debits and credits, T-accounts, errors and journals, quick calculations. New numbers every time.</span></a>
          <a class="list-item" href="#revision"><b>🎯 Revision</b><br><span class="small muted">Notes by spec area, ${FLASH.length} flashcards, ${MCQ.length} quiz questions, exam-style questions, formula sheet.</span></a>
        </div>
      </div>
      <div class="card">
        <h3>Your progress</h3>
        <p class="small">Spreadsheet tasks passed: <b>${done} / ${TASKS.length}</b></p>${bar(done, TASKS.length)}
        <p class="small" style="margin-top:12px">Sage scenarios passed: <b>${sg} / ${SAGE_SCEN.filter(s => s.answer.length).length}</b></p>${bar(sg, SAGE_SCEN.filter(s => s.answer.length).length)}
        <p class="small" style="margin-top:12px">Drill accuracy: <b>${dn ? Math.round(dok / dn * 100) + '%' : 'not started'}</b> <span class="muted">(${dn} answered)</span></p>${bar(dok, dn)}
        <p class="small" style="margin-top:12px">Topics rated green: <b>${g} / ${REV_TOPICS.length}</b></p>${bar(g, REV_TOPICS.length)}
        <p class="small" style="margin-top:12px">Best quiz score: <b>${best === null ? 'no quiz yet' : best + '%'}</b></p>
        <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
        <p class="small muted">Progress is stored only in this browser. Clearing site data or using a private window resets it.</p>
        <button class="btn ghost sm" id="resetall">Reset all progress</button>
      </div>
    </div>`;
  if (innerWidth < 900) $('#homegrid').style.gridTemplateColumns = '1fr';
  $('#resetall').onclick = async () => { if (await ask('Clear all saved work and scores in this browser?')) { try { Object.keys(localStorage).filter(k => k.startsWith('tlv.')).forEach(k => localStorage.removeItem(k)); } catch (e) { } route(); } };
}

/* ---------- DATA BANK ---------- */
const DATASETS = [
  ...BUSINESSES.map(b => ({ id: b.id, title: b.name, sub: { sole: 'Sole trader', ltd: 'Limited company', partnership: 'Partnership' }[b.kind] })),
  { id: 'harbour', title: HARBOUR.name, sub: 'Two years: ratios and cash flow' },
  { id: 'bankrec', title: 'Bank reconciliation data', sub: 'Cash book and bank statement' },
  { id: 'slca', title: 'Control account data', sub: 'SLCA and customer list' },
  { id: 'variance', title: 'Standard costing data', sub: 'Budget v actual' },
  { id: 'sagetb', title: SAGE_CO.name, sub: 'Opening TB (Sage-style)' },
];
function pageData(args) {
  const id = args[0] || DATASETS[0].id; const ds = DATASETS.find(d => d.id === id) || DATASETS[0];
  view().innerHTML = `<div class="side-layout"><div><h2>Data bank</h2><p class="small muted">Pick a dataset. Use the statements as worked examples, or hide them and prepare your own first.</p>${DATASETS.map(d => `<a class="list-item ${d.id === ds.id ? 'on' : ''}" href="#data--${d.id}"><b>${escH(d.title)}</b><br><span class="small muted">${d.sub}</span></a>`).join('')}</div><div id="dsview"></div></div>`;
  const host = $('#dsview');
  const biz = BUSINESSES.find(b => b.id === ds.id);
  if (biz) return dataBusiness(host, biz);
  if (ds.id === 'harbour') {
    const R = harbourRatios(); const pc = x => x.toFixed(1) + '%', r2 = x => x.toFixed(2), d1 = x => x.toFixed(1);
    const tbl = (rows) => `<table class="fin"><thead><tr><th></th><th class="n">2025 £</th><th class="n">2024 £</th></tr></thead><tbody>${rows.map(([l, a, b, c]) => `<tr class="${c || ''}"><td>${l}</td><td class="n">${fmt(a)}</td><td class="n">${fmt(b)}</td></tr>`).join('')}</tbody></table>`;
    const rt = [['Gross profit margin', 'gpm', pc], ['Operating profit margin', 'opm', pc], ['ROCE', 'roce', pc], ['Current ratio', 'cur', r2], ['Quick ratio', 'quick', r2], ['Receivables days', 'recDays', d1], ['Payables days', 'payDays', d1], ['Inventory days', 'invDays', d1], ['Inventory turnover (times)', 'invTurn', r2], ['Non-current asset turnover', 'ncaTurn', r2], ['Gearing', 'gearing', pc], ['Interest cover (times)', 'intCover', d1]];
    host.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">${HARBOUR.name}</h2><span class="spacer"></span><a class="btn sm" href="#sheets--ratios">Ratio task</a><a class="btn sm sec" href="#sheets--cfs">Cash flow task</a><button class="btn sm ghost" data-open="harbour">Open in spreadsheet</button></div>
      <div class="grid g2" style="margin-top:12px"><div><h4>Statement of profit or loss</h4>${tbl(HARBOUR.spl)}</div><div><h4>Statement of financial position</h4>${tbl(HARBOUR.sfp)}</div></div>
      <h4>Notes</h4><ul>${HARBOUR.notes.map(n => `<li>${n}</li>`).join('')}</ul>
      <details class="qa"><summary>Show ratios (try them first)</summary><div class="tablewrap"><table class="fin"><thead><tr><th>Ratio</th><th class="n">2025</th><th class="n">2024</th></tr></thead><tbody>${rt.map(([l, k, f]) => `<tr><td>${l}</td><td class="n">${f(R[0][k])}</td><td class="n">${f(R[1][k])}</td></tr>`).join('')}</tbody></table></div></details></div>`;
  }
  if (ds.id === 'bankrec') {
    const D = BANKREC; let bal = D.open;
    host.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">${D.business}: ${D.month}</h2><span class="spacer"></span><a class="btn sm" href="#sheets--bankrec">Bank rec task</a></div><div class="grid g2" style="margin-top:10px">
      <div><h4>Cash book (bank columns)</h4><table class="fin"><thead><tr><th>Date</th><th>Details</th><th class="n">Dr £</th><th class="n">Cr £</th></tr></thead><tbody><tr><td>1 Mar</td><td>Balance b/d</td><td class="n">${fmt(D.open)}</td><td></td></tr>${D.cbDr.map(([d, l, a]) => `<tr><td>${d}</td><td>${l}</td><td class="n">${fmt(a)}</td><td></td></tr>`).join('')}${D.cbCr.map(([d, l, a]) => `<tr><td>${d}</td><td>${l}</td><td></td><td class="n">${fmt(a)}</td></tr>`).join('')}</tbody></table></div>
      <div><h4>Bank statement</h4><table class="fin"><thead><tr><th>Date</th><th>Details</th><th class="n">Out</th><th class="n">In</th><th class="n">Balance</th></tr></thead><tbody>${D.stmt.map(([d, l, o, i, b]) => { bal = b !== undefined ? b : bal - (o || 0) + (i || 0); return `<tr><td>${d}</td><td>${l}</td><td class="n">${o ? fmt(o) : ''}</td><td class="n">${i ? fmt(i) : ''}</td><td class="n">${fmt(bal)}</td></tr>`; }).join('')}</tbody></table></div></div>
      <details class="qa"><summary>Show the answer</summary><p>Cash book balance £5,915 + BACS £1,150 − DD £310 − charges £42 = <b>£6,713</b>. Statement £6,838 + outstanding lodgement £980 − unpresented cheques (£385 + £720) = <b>£6,713</b>.</p></details></div>`;
  }
  if (ds.id === 'slca') {
    host.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">${SLCA.business}: SLCA at ${SLCA.date}</h2><span class="spacer"></span><a class="btn sm" href="#sheets--slca">Reconciliation task</a></div><p>SLCA balance £${fmt(SLCA.slca)}.</p><table class="fin statement"><thead><tr><th>Customer</th><th class="n">Balance £</th></tr></thead><tbody>${SLCA.list.map(([n, v]) => `<tr><td>${n}</td><td class="n">${fmt(v)}</td></tr>`).join('')}</tbody></table><h4>Errors found</h4>${notesHTML(SLCA.errors)}<details class="qa"><summary>Show the answer</summary><p>Corrected SLCA: 18,640 − 300 − 420 − 75 = <b>£17,845</b>. Corrected list: 16,615 + 1,230 = <b>£17,845</b>.</p></details></div>`;
  }
  if (ds.id === 'variance') {
    const V = VARIANCE;
    host.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">Standard costing: ${V.product}</h2><span class="spacer"></span><a class="btn sm" href="#sheets--variances">Variance task</a></div><table class="fin statement"><tbody><tr class="head"><td>Standard cost card (per unit)</td><td></td></tr><tr><td>Material ${V.stdKg} kg × £${V.stdKgPrice}</td><td class="n">£${(V.stdKg * V.stdKgPrice).toFixed(2)}</td></tr><tr><td>Labour ${V.stdHrs} hrs × £${V.stdRate}</td><td class="n">£${(V.stdHrs * V.stdRate).toFixed(2)}</td></tr><tr><td>Selling price</td><td class="n">£${V.stdPrice.toFixed(2)}</td></tr><tr><td>Budgeted sales</td><td class="n">${fmt(V.budgetUnits)} units</td></tr><tr class="head"><td>Actual</td><td></td></tr><tr><td>Units made and sold</td><td class="n">${fmt(V.actUnits)} at £${V.actPrice.toFixed(2)}</td></tr><tr><td>Material</td><td class="n">${fmt(V.actKg)} kg, £${fmt(V.actMatCost)}</td></tr><tr><td>Labour</td><td class="n">${fmt(V.actHrs)} hrs, £${fmt(V.actLabCost)}</td></tr></tbody></table>
      <details class="qa"><summary>Show the variances</summary><ul><li>Sales price £2,150 A</li><li>Sales volume £3,450 F</li><li>Material price £448 F</li><li>Material usage £540 A</li><li>Labour rate £560 A</li><li>Labour efficiency £630 A</li></ul></details></div>`;
  }
  if (ds.id === 'sagetb') {
    const e = sageEngine([], '2026-10-31');
    host.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">${SAGE_CO.name}: opening trial balance at 31/10/2026</h2><span class="spacer"></span><a class="btn sm" href="#sage">Open Sage-style</a></div><div class="tablewrap">${tbTable(SAGE_CO.nominals.filter(([c]) => e.nom(c)).map(([c, n]) => ({ n: c + ' ' + n, d: e.nom(c) > 0 ? e.nom(c) : 0, c: e.nom(c) < 0 ? -e.nom(c) : 0 })), [{ k: 'n', label: 'Nominal account' }, { k: 'd', label: 'Debit £' }, { k: 'c', label: 'Credit £' }])}</div>
      <h4>Customers</h4><table class="fin"><tbody>${SAGE_CO.openingCust.map(([a, d, r, v]) => `<tr><td>${a}</td><td>${SAGE_CO.customers.find(c => c[0] === a)[1]}</td><td>Inv ${r}</td><td>${d.split('-').reverse().join('/')}</td><td class="n">${fmt(v, 2)}</td></tr>`).join('')}</tbody></table>
      <h4>Suppliers</h4><table class="fin"><tbody>${SAGE_CO.openingSupp.map(([a, d, r, v]) => `<tr><td>${a}</td><td>${SAGE_CO.suppliers.find(c => c[0] === a)[1]}</td><td>Inv ${r}</td><td>${d.split('-').reverse().join('/')}</td><td class="n">${fmt(v, 2)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  host.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { Store.set('freeload', b.dataset.open); location.hash = '#sheets--free'; });
}
function dataBusiness(host, biz) {
  const P = prepareBusiness(biz); const spl = buildSPL(P), sfp = buildSFP(P), ap = buildAppropriation(P), soce = buildSOCE(P);
  const tabs = [['tb', 'Trial balance'], ['adj', 'Adjustments'], ['etb', 'Extended TB'], ['spl', 'Profit or loss'], ['sfp', 'Financial position']];
  if (ap) tabs.push(['app', 'Appropriation']); if (soce) tabs.push(['soce', 'Changes in equity']);
  const cur = Store.get('dstab', 'tb'); const hideAns = Store.get('hideans', false);
  host.innerHTML = `<div class="card"><div class="row"><div><h2 style="margin:0">${biz.name}</h2><div class="small muted">${biz.owner} · year ended ${biz.ye}</div></div><span class="spacer"></span>
    <label class="small row" style="gap:4px"><input type="checkbox" id="hideans" ${hideAns ? 'checked' : ''}> Hide answers</label>
    <button class="btn sm ghost" data-open="${biz.id}">Open in spreadsheet</button>${EMBEDDED ? '' : '<button class="btn sm ghost" id="csv">⬇ CSV</button>'}</div>
    <p class="small">${biz.blurb}</p>
    <div class="tabs">${tabs.map(([k, l]) => `<button data-tab="${k}" class="${k === cur ? 'on' : ''}">${l}</button>`).join('')}</div><div id="tabbody" class="tablewrap"></div></div>`;
  const body = $('#tabbody');
  const answerGate = (html, k) => hideAns && k !== 'tb' && k !== 'adj' ? `<div class="callout">Answers are hidden. Prepare this statement yourself (try the matching spreadsheet task), then untick <b>Hide answers</b> to compare.</div>` : html;
  const draw = k => {
    Store.set('dstab', k); host.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    let h = '';
    if (k === 'tb') h = `<div class="statement"><h4>${biz.name}</h4><div class="stsub">Trial balance at ${biz.ye}</div>${tbTable(biz.tb.map(([n, , d, c]) => ({ n, d, c })), [{ k: 'n', label: 'Account' }, { k: 'd', label: 'Dr £' }, { k: 'c', label: 'Cr £' }])}</div>`;
    if (k === 'adj') h = `<h4>Additional information at ${biz.ye}</h4>${notesHTML(P.notes.concat(biz.partnership ? [biz.partnership.text] : []))}` + (hideAns ? '' : `<h4>Journals</h4><table class="fin"><thead><tr><th>Debit</th><th>Credit</th><th class="n">£</th><th>Working</th></tr></thead><tbody>${P.journals.map(j => `<tr><td>${escH(j.dr)}</td><td>${escH(j.cr)}</td><td class="n">${fmt(j.amt)}</td><td class="small muted">${escH(j.why)}</td></tr>`).join('')}</tbody></table>`);
    if (k === 'etb') h = `<table class="fin"><thead><tr><th>Account</th><th class="n">Ledger Dr</th><th class="n">Ledger Cr</th><th class="n">Adj Dr</th><th class="n">Adj Cr</th><th class="n">SPL Dr</th><th class="n">SPL Cr</th><th class="n">SFP Dr</th><th class="n">SFP Cr</th></tr></thead><tbody>${P.rows.map(r => `<tr><td>${escH(r.name)}</td>${['tbDr', 'tbCr', 'adjDr', 'adjCr', 'splDr', 'splCr', 'sfpDr', 'sfpCr'].map(c => `<td class="n">${r[c] ? fmt(r[c]) : ''}</td>`).join('')}</tr>`).join('')}<tr class="sub"><td>Profit for the year</td><td></td><td></td><td></td><td></td><td class="n">${fmt(P.profit)}</td><td></td><td></td><td class="n">${fmt(P.profit)}</td></tr><tr class="tot"><td>Totals</td>${['tbDr', 'tbCr', 'adjDr', 'adjCr'].map(c => `<td class="n">${fmt(P.tot(c))}</td>`).join('')}<td class="n">${fmt(P.tot('splDr') + P.profit)}</td><td class="n">${fmt(P.tot('splCr'))}</td><td class="n">${fmt(P.tot('sfpDr'))}</td><td class="n">${fmt(P.tot('sfpCr') + P.profit)}</td></tr></tbody></table>`;
    if (k === 'spl') h = `<div class="statement"><h4>${biz.name}</h4><div class="stsub">Statement of profit or loss for the year ended ${biz.ye}</div>${stmtTable(spl)}</div>`;
    if (k === 'sfp') h = `<div class="statement"><h4>${biz.name}</h4><div class="stsub">Statement of financial position at ${biz.ye}</div>${stmtTable(sfp.L, true)}</div>`;
    if (k === 'app') { const pt = biz.partnership; h = `<div class="statement"><h4>${biz.name}</h4><div class="stsub">Appropriation account for the year ended ${biz.ye}</div>${stmtTable(ap.L)}<h4 style="margin-top:18px;text-align:left">Current accounts</h4><table class="fin"><thead><tr><th></th>${pt.partners.map(p => `<th class="n">${p} £</th>`).join('')}</tr></thead><tbody><tr><td>Balance b/d</td>${pt.partners.map(p => `<td class="n">${fmt(ap.cur[p])}</td>`).join('')}</tr><tr><td>Salary</td>${pt.partners.map(p => `<td class="n">${fmt(ap.sal[p] || 0)}</td>`).join('')}</tr><tr><td>Interest on capital</td>${pt.partners.map(p => `<td class="n">${fmt(ap.ioc[p])}</td>`).join('')}</tr><tr><td>Share of profit</td>${pt.partners.map(p => `<td class="n">${fmt(ap.share[p])}</td>`).join('')}</tr><tr><td>Less: drawings</td>${pt.partners.map(p => `<td class="n">(${fmt(ap.draw[p])})</td>`).join('')}</tr><tr class="tot"><td>Balance c/d</td>${pt.partners.map(p => `<td class="n">${fmt(ap.closing[p])}</td>`).join('')}</tr></tbody></table></div>`; }
    if (k === 'soce') h = `<div class="statement"><h4>${biz.name}</h4><div class="stsub">Statement of changes in equity for the year ended ${biz.ye}</div><table class="fin"><thead><tr><th></th><th class="n">Share capital £</th><th class="n">Retained earnings £</th><th class="n">Total £</th></tr></thead><tbody><tr><td>At ${biz.start}</td><td class="n">${fmt(soce.sc)}</td><td class="n">${fmt(soce.re)}</td><td class="n">${fmt(soce.sc + soce.re)}</td></tr><tr><td>Profit for the year</td><td class="n">-</td><td class="n">${fmt(soce.pfy)}</td><td class="n">${fmt(soce.pfy)}</td></tr><tr><td>Dividends paid</td><td class="n">-</td><td class="n">(${fmt(soce.dv)})</td><td class="n">(${fmt(soce.dv)})</td></tr><tr class="tot"><td>At ${biz.ye}</td><td class="n">${fmt(soce.sc)}</td><td class="n">${fmt(soce.reEnd)}</td><td class="n">${fmt(soce.sc + soce.reEnd)}</td></tr></tbody></table></div>`;
    body.innerHTML = answerGate(h, k);
  };
  host.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => draw(b.dataset.tab));
  $('#hideans').onchange = e => { Store.set('hideans', e.target.checked); dataBusiness(host, biz); };
  host.querySelector('[data-open]').onclick = () => { Store.set('freeload', biz.id); location.hash = '#sheets--free'; };
  if ($('#csv')) $('#csv').onclick = () => SS.download(biz.id + '-trial-balance.csv', 'Account,Dr,Cr\n' + biz.tb.map(([n, , d, c]) => `"${n}",${d || ''},${c || ''}`).join('\n'), 'text/csv');
  draw(tabs.some(t => t[0] === cur) ? cur : 'tb');
}

/* ---------- SPREADSHEET TASKS ---------- */
function pageSheets(args) {
  const id = args[0] || '';
  const groups = [...new Set(TASKS.map(t => t.group))];
  const list = `<h2>Spreadsheet tasks</h2><p class="small muted">Yellow cells are for your answers. Grey cells are given data.</p>
    <a class="list-item ${id === 'free' ? 'on' : ''}" href="#sheets--free"><b>Free practice sheet</b><br><span class="small muted">Load any dataset or start blank</span></a>
    ${groups.map(g => `<h4 style="margin:14px 0 6px">${g}</h4>` + TASKS.filter(t => t.group === g).map(t => `<a class="list-item ${t.id === id ? 'on' : ''}" href="#sheets--${t.id}"><span class="done-dot ${Store.get('done.' + t.id, false) ? 'on' : ''}"></span><b>${t.title}</b><br><span class="small muted">${t.spec.join(', ')} · about ${t.mins} min</span></a>`).join('')).join('')}`;
  view().innerHTML = `<div class="side-layout"><div>${list}</div><div id="taskview"></div></div>`;
  const host = $('#taskview');
  if (id === 'free') return freeSheet(host);
  const task = TASKS.find(t => t.id === id);
  if (!task) { host.innerHTML = `<div class="card"><h2>How the spreadsheet works</h2><ul><li>Click a cell and type. Start with <code>=</code> for a formula, e.g. <code>=B2-C2</code> or <code>=SUM(B2:B10)</code>.</li><li>While typing a formula, click another cell to insert its reference.</li><li><kbd>Enter</kbd> moves down, <kbd>Tab</kbd> moves right, arrows move around, <kbd>F2</kbd> or double-click edits.</li><li>Drag or <kbd>Shift</kbd>+click to select a range: the status bar shows its sum.</li><li><kbd>Ctrl</kbd>+<kbd>C</kbd> / <kbd>Ctrl</kbd>+<kbd>V</kbd> copy formulas with relative references; use <code>$B$1</code> to fix a reference. <b>Fill ↓</b> (<kbd>Ctrl</kbd>+<kbd>D</kbd>) copies the cell above down the selection.</li><li>Functions: SUM, AVERAGE, MIN, MAX, COUNT, ROUND, ROUNDUP, ROUNDDOWN, ABS, IF, AND, OR, SUMIF, COUNTIF, SUMPRODUCT, IFERROR.</li></ul><p>Choose a task on the left to start.</p></div>`; return; }
  taskView(host, task);
}
function taskView(host, task) {
  const built = task.build();
  const saved = Store.get('sheet.' + task.id, null);
  if (saved) for (const a in saved) { const c = built.model.cells[a] || (built.model.cells[a] = {}); if (!c.lock) Object.assign(c, saved[a]); }
  host.innerHTML = `<div class="card"><div class="task-head"><div style="flex:1;min-width:240px"><h2 style="margin-bottom:4px">${task.title}</h2><div class="tag-list">${task.spec.map(s => `<span class="chip">${s}</span>`).join('')}<span class="chip">${task.group}</span></div></div>
    <div class="row"><button class="btn" id="chk">Check answers</button><button class="btn sec" id="hint">Hint</button><button class="btn ghost" id="sol">Model answer</button><button class="btn ghost" id="rst">Reset</button></div></div>
    <div class="task-brief">${task.brief()}</div><div id="hints"></div></div>
    <div id="sheet" style="margin-top:14px"></div><div id="results" class="card hidden" style="margin-top:14px"></div>`;
  const persist = () => { const out = {}; for (const a in built.model.cells) { const c = built.model.cells[a]; if (!c.lock && ((c.v ?? '') !== '' || c.b || c.f)) out[a] = { v: c.v, b: c.b, f: c.f }; } Store.set('sheet.' + task.id, out); };
  const sheet = SS.mount($('#sheet'), built.model, { onChange: persist, name: task.id });
  let hintN = 0;
  $('#hint').onclick = () => { if (hintN < task.hints.length) { $('#hints').insertAdjacentHTML('beforeend', `<div class="hint">💡 ${task.hints[hintN]}</div>`); hintN++; } if (hintN >= task.hints.length) $('#hint').disabled = true; };
  const solModel = () => { const m = JSON.parse(JSON.stringify(task.build().model)); for (const a in built.solution) { m.cells[a] = m.cells[a] || {}; m.cells[a].v = built.solution[a]; } return m; };
  $('#chk').onclick = () => {
    const ev = SS.evaluate(solModel()); let right = 0; const rows = [];
    built.checks.forEach(c => {
      const exp = ev(c.a), got = sheet.value(c.a), raw = String(built.model.cells[c.a]?.v ?? '');
      let ok;
      if (c.text) ok = String(got ?? '').trim().toUpperCase() === String(exp).toUpperCase();
      else { const tol = c.tol ?? 0.5; const g = typeof got === 'number' ? got : NaN; ok = Math.abs(g - exp) <= tol || (c.abs && Math.abs(Math.abs(g) - Math.abs(exp)) <= tol) || (c.pct && (Math.abs(g * 100 - exp) <= tol || Math.abs(g - exp) <= tol)); }
      if (ok) right++;
      sheet.mark(c.a, ok ? 'right' : 'wrong');
      const hard = ok && !c.text && raw !== '' && !raw.startsWith('=');
      rows.push(`<li><span>${ok ? '✅' : '❌'}</span><span style="flex:1">${escH(c.label)} <span class="muted small">(${c.a})</span>${hard ? ' <span class="chip warn">typed number: try a formula</span>' : ''}</span><span class="muted small">${ok ? '' : (got === null || got === '' || got === undefined ? 'empty' : 'yours ' + SS.display(got, typeof got === 'number' ? 'dp2' : ''))}</span></li>`);
    });
    sheet.render();
    const all = right === built.checks.length; if (all) Store.set('done.' + task.id, true);
    const r = $('#results'); r.classList.remove('hidden');
    r.innerHTML = `<div class="row"><div class="score">${right} / ${built.checks.length}</div><div>${all ? '<b class="ok-text">All checked cells are correct.</b> Task marked as done.' : 'Cells outlined in red need another look. Use a hint or check your formula references.'}</div></div><ul class="check-list">${rows.join('')}</ul>`;
    document.querySelector(`.list-item[href="#sheets--${task.id}"] .done-dot`)?.classList.toggle('on', all || Store.get('done.' + task.id, false));
    r.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  $('#sol').onclick = async () => { if (!await ask('Fill in the model answer? Your own entries in answer cells will be replaced.')) return; for (const a in built.solution) { built.model.cells[a] = built.model.cells[a] || {}; built.model.cells[a].v = built.solution[a]; delete built.model.cells[a].mark; } persist(); sheet.render(); $('#results').classList.add('hidden'); };
  $('#rst').onclick = async () => { if (!await ask('Clear your work on this task?')) return; Store.set('sheet.' + task.id, null); taskView(host, task); };
}
function freeSheet(host) {
  const load = Store.get('freeload', null); let model = Store.get('freesheet', null);
  if (load) { model = datasetToModel(load); Store.set('freeload', null); Store.set('freesheet', model); }
  if (!model) model = datasetToModel('blank');
  host.innerHTML = `<div class="card"><h2>Free practice sheet</h2><p class="small">Load a dataset and build anything you like: statements, ratios, an ETB, a depreciation schedule. Nothing is checked here. Your sheet is saved in this browser.</p>
    <div class="row"><select id="ds"><option value="">Load dataset…</option>${BUSINESSES.map(b => `<option value="${b.id}">${b.name} trial balance</option>`).join('')}<option value="harbour">${HARBOUR.name} (two years)</option><option value="blank">Blank sheet</option></select><button class="btn sm" id="ld">Load</button></div></div><div id="sheet" style="margin-top:14px"></div>`;
  SS.mount($('#sheet'), model, { onChange: () => Store.set('freesheet', model), name: 'practice' });
  $('#ld').onclick = async () => { const v = $('#ds').value; if (!v) return; if (!await ask('Replace the current sheet?')) return; Store.set('freeload', v); freeSheet(host); };
}

/* ---------- SAGE ---------- */
function pageSage(args) {
  const id = args[0] || 's1'; const scen = SAGE_SCEN.find(s => s.id === id) || SAGE_SCEN[0];
  view().innerHTML = `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Sage-style accounts</h2><span class="spacer"></span><span class="small muted">A practice package laid out like Sage 50 Accounts. Not affiliated with Sage.</span></div>
    <div class="tabs">${SAGE_SCEN.map(s => `<button data-s="${s.id}" class="${s.id === scen.id ? 'on' : ''}">${Store.get('sagedone.' + s.id, false) ? '✅ ' : ''}${s.title.split(':')[0]}</button>`).join('')}</div>
    <div class="card"><h3>${scen.title}</h3><p>${scen.intro}</p><div class="tag-list">${scen.spec.map(s => `<span class="chip">${s}</span>`).join('')}</div>
    ${scen.docs.length ? `<h4 style="margin-top:10px">Source documents</h4><div class="docs">${scen.docs.map(d => { const net = d.lines.reduce((s, l) => s + l[1], 0); return `<div class="srcdoc"><div class="dt">${d.t} · ${d.no}</div><div class="from">${escH(d.to)}</div><div class="small">Date: ${d.date}</div><table>${d.lines.map(l => `<tr><td>${escH(l[0])}</td><td class="n">£${fmt(l[1], 2)}</td></tr>`).join('')}${d.total ? '' : `<tr><td>Net</td><td class="n">£${fmt(net, 2)}</td></tr><tr><td>VAT</td><td class="n">£${fmt(d.vat, 2)}</td></tr><tr><td><b>Total</b></td><td class="n"><b>£${fmt(net + d.vat, 2)}</b></td></tr>`}</table></div>`; }).join('')}</div>` : ''}</div>
    <div id="sagehost" style="margin-top:14px"></div>
    <div class="card" style="margin-top:14px" id="sagecheck"></div>`;
  view().querySelectorAll('[data-s]').forEach(b => b.onclick = () => { location.hash = '#sage--' + b.dataset.s; });
  SageUI.mount($('#sagehost'), scen.id);
  const panel = $('#sagecheck');
  const drawPanel = (res) => {
    if (!scen.answer.length) { panel.innerHTML = `<div class="row"><b>Free practice</b><span class="spacer"></span><button class="btn ghost sm" id="sreset">Clear all postings</button></div>`; $('#sreset').onclick = async () => { if (await ask('Delete all postings in free practice?')) { SageUI.reset(); } }; return; }
    panel.innerHTML = `<div class="row"><h3 style="margin:0">Check your work</h3><span class="spacer"></span><button class="btn" id="schk">Check my postings</button><button class="btn ghost sm" id="sans">Post model answer</button><button class="btn ghost sm" id="sreset">Clear postings</button></div>
      <div id="sres"></div><h4 style="margin-top:14px">Report questions</h4><p class="small muted">Run the reports in the package to answer these.</p>
      ${scen.questions.map((q, i) => `<div class="row" style="margin:6px 0"><span style="flex:1;min-width:220px">${q.q}</span><label class="fld" style="flex-direction:row;align-items:center">£ <input data-q="${i}" inputmode="decimal" style="width:120px"></label></div>`).join('')}<button class="btn sec sm" id="qchk">Check answers</button> <span id="qres"></span>`;
    $('#schk').onclick = () => { const r = SageUI.check(); if (r.ok) Store.set('sagedone.' + scen.id, true); $('#sres').innerHTML = r.ok ? `<div class="callout"><b>Everything matches.</b> Nominal balances, customer and supplier balances and allocations are all correct.</div>` : `<div class="callout warn"><b>${r.issues.length} difference${r.issues.length > 1 ? 's' : ''} found.</b><ul>${r.issues.map(i => `<li>${escH(i)}</li>`).join('')}</ul><p class="small">Use the audit trail to find and delete a wrong posting, then post it again.</p></div>`; };
    $('#sans').onclick = async () => { if (await ask('Replace your postings with the model answer? Look at the audit trail afterwards to see how each document was posted.')) SageUI.postAnswer(); };
    $('#sreset').onclick = async () => { if (await ask('Delete all your postings for this scenario?')) SageUI.reset(); };
    $('#qchk').onclick = () => { const exp = sageEngine(JSON.parse(JSON.stringify(scen.answer)), scen.date); let n = 0; scen.questions.forEach((q, i) => { const el = panel.querySelector(`[data-q="${i}"]`); const v = parseFloat(el.value.replace(/[,£]/g, '')); const ok = Math.abs(v - q.fn(exp)) < 0.01; el.style.borderColor = ok ? 'var(--good)' : 'var(--bad)'; el.style.background = ok ? 'var(--good-soft)' : 'var(--bad-soft)'; if (ok) n++; }); $('#qres').textContent = `${n} / ${scen.questions.length} correct`; };
  };
  SageUI.setOnPost(() => { const r = $('#sres'); if (r) r.innerHTML = ''; });
  drawPanel();
}

/* ---------- SKILLS ---------- */
function pageSkills(args) {
  const id = args[0] || 'dc';
  view().innerHTML = `<div class="side-layout"><div><h2>Ledger skills</h2><p class="small muted">Short drills with new numbers each time. Aim for 10 in a row.</p>${DRILLS.map(d => { const s = Store.get('score.' + d.id, { n: 0, ok: 0 }); return `<a class="list-item ${d.id === id ? 'on' : ''}" href="#skills--${d.id}"><b>${d.title}</b><br><span class="small muted">${d.desc}</span><br><span class="chip">${d.spec}</span>${s.n ? `<span class="chip ok">${Math.round(s.ok / s.n * 100)}% of ${s.n}</span>` : ''}</a>`; }).join('')}</div><div id="drill"></div></div>`;
  renderDrill($('#drill'), id);
}

/* ---------- REVISION ---------- */
function pageRevision(args) {
  const tab = args[0] || 'notes';
  const tabs = [['notes', 'Notes'], ['flash', 'Flashcards'], ['quiz', 'Quiz'], ['written', 'Exam questions'], ['formulas', 'Formula sheet'], ['check', 'Spec checklist']];
  view().innerHTML = `<h2>Revision</h2><div class="tabs">${tabs.map(([k, l]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div><div id="rev"></div>`;
  view().querySelectorAll('[data-t]').forEach(b => b.onclick = () => { location.hash = '#revision--' + b.dataset.t; });
  const host = $('#rev');
  const topicSel = (sel, all = true) => `<select id="topic">${all ? '<option value="">All topics</option>' : ''}${['Core', 'Occupational specialism'].map(a => `<optgroup label="${a}">${REV_TOPICS.filter(t => t.area === a).map(t => `<option value="${t.id}" ${t.id === sel ? 'selected' : ''}>${t.code}: ${t.title}</option>`).join('')}</optgroup>`).join('')}</select>`;
  if (tab === 'notes') {
    const tid = args[1] || REV_TOPICS[0].id; const t = REV_TOPICS.find(x => x.id === tid) || REV_TOPICS[0];
    host.innerHTML = `<div class="side-layout"><div>${['Core', 'Occupational specialism'].map(a => `<h4 style="margin:10px 0 6px">${a === 'Core' ? 'Core Paper 2' : 'Assistant Accountant'}</h4>` + REV_TOPICS.filter(x => x.area === a).map(x => `<a class="list-item ${x.id === t.id ? 'on' : ''}" href="#revision--notes/${x.id}"><b>${x.code}</b> ${x.title}<br><span class="small muted">${x.spec}</span></a>`).join('')).join('')}</div>
      <div class="card notes"><div class="row"><h2 style="margin:0">${t.code}: ${t.title}</h2><span class="spacer"></span>${ragHTML(t.id)}</div><p class="small muted">Spec ${t.spec}</p>${t.html}
      <div class="row" style="margin-top:16px"><a class="btn sm" href="#revision--flash/${t.id}">Flashcards for this topic</a><a class="btn sm sec" href="#revision--quiz/${t.id}">Quiz this topic</a><a class="btn sm ghost" href="#revision--written/${t.id}">Exam questions</a></div></div></div>`;
    wireRag(host);
  }
  if (tab === 'flash') {
    const tid = args[1] || ''; let deck = FLASH.filter(f => !tid || f[2] === tid); let order = deck.map((_, i) => i); let i = 0; let known = 0;
    const draw = () => {
      const f = deck[order[i]];
      host.innerHTML = `<div class="row" style="margin-bottom:12px">${topicSel(tid)}<button class="btn sm sec" id="shuf">Shuffle</button><span class="muted small">Card ${i + 1} of ${deck.length} · known ${known}</span></div>
        ${f ? `<div class="flash" id="card"><div class="inner"><div class="face"><b>${escH(f[0])}</b></div><div class="face back">${escH(f[1])}</div></div></div><p class="small muted">Click the card to flip. Then mark it.</p><div class="row"><button class="btn ghost" id="prev">← Back</button><button class="btn sec" id="again">Still learning</button><button class="btn" id="know">I know this</button></div>` : '<p>No cards for this topic.</p>'}`;
      $('#topic').onchange = e => { location.hash = '#revision--flash/' + e.target.value; };
      $('#shuf').onclick = () => { order.sort(() => Math.random() - .5); i = 0; draw(); };
      if (!f) return;
      $('#card').onclick = () => $('#card').classList.toggle('flip');
      $('#prev').onclick = () => { i = (i - 1 + deck.length) % deck.length; draw(); };
      $('#again').onclick = () => { order.push(order[i]); i++; if (i >= order.length) i = 0; draw(); };
      $('#know').onclick = () => { known++; i = (i + 1) % order.length; draw(); };
    };
    draw();
  }
  if (tab === 'quiz') {
    const tid = args[1] || '';
    const pool = MCQ.filter(q => !tid || q.t === tid).sort(() => Math.random() - .5).slice(0, 10);
    let i = 0, score = 0; const wrong = [];
    const draw = () => {
      if (i >= pool.length) {
        const pct = Math.round(score / pool.length * 100); const best = Store.get('quizbest', null); if (!tid && (best === null || pct > best)) Store.set('quizbest', pct);
        host.innerHTML = `<div class="card drill"><div class="score">${score} / ${pool.length}</div><p>${pct >= 70 ? 'Good: above the 70% competency level.' : 'Below 70%. Revise the notes for the topics you missed and try again.'}</p>${wrong.length ? `<h4>Review</h4><ul>${wrong.map(w => `<li><b>${escH(w.q)}</b><br>${escH(w.o[w.a])}: <span class="muted">${escH(w.w)}</span></li>`).join('')}</ul>` : ''}<button class="btn" id="again">New quiz</button></div>`;
        $('#again').onclick = () => pageRevision(['quiz', tid]); return;
      }
      const q = pool[i]; const order = q.o.map((_, k) => k).sort(() => Math.random() - .5);
      host.innerHTML = `<div class="row" style="margin-bottom:12px">${topicSel(tid)}<span class="muted small">Question ${i + 1} of ${pool.length} · score ${score}</span></div><div class="card drill"><p style="font-size:17px"><b>${escH(q.q)}</b></p>${order.map(k => `<button class="opt" data-k="${k}">${escH(q.o[k])}</button>`).join('')}<div id="qfb"></div></div>`;
      $('#topic').onchange = e => { location.hash = '#revision--quiz/' + e.target.value; };
      host.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const k = +b.dataset.k; const ok = k === q.a; if (ok) score++; else wrong.push(q);
        host.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        $('#qfb').innerHTML = `<div class="callout ${ok ? '' : 'warn'}">${escH(q.w)}</div><button class="btn" id="nx">${i + 1 < pool.length ? 'Next →' : 'See score'}</button>`;
        $('#nx').onclick = () => { i++; draw(); };
      });
    };
    draw();
  }
  if (tab === 'written') {
    const tid = args[1] || '';
    host.innerHTML = `<div class="row" style="margin-bottom:12px">${topicSel(tid)}</div><p class="small muted">Write your answer first (on paper or below), then open the mark scheme points. Paper 2 uses short, medium and extended answers: <b>explain</b> means give reasons; <b>discuss</b> or <b>assess</b> means both sides and a conclusion.</p>
      ${WRITTEN.filter(w => !tid || w.t === tid).map((w, i) => `<div class="card" style="margin-bottom:12px"><div class="row"><b style="flex:1">${escH(w.q)}</b><span class="chip">${w.m} marks</span></div><textarea style="width:100%;min-height:90px;margin-top:8px;border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--panel)" data-w="${i}" placeholder="Your answer…">${escH(Store.get('written.' + w.q.slice(0, 40), ''))}</textarea><details class="qa"><summary>Mark scheme points</summary><ul>${w.a.map(p => `<li>${escH(p)}</li>`).join('')}</ul></details></div>`).join('') || '<p>No exam questions for this topic yet. Try the quiz.</p>'}`;
    $('#topic').onchange = e => { location.hash = '#revision--written/' + e.target.value; };
    const list = WRITTEN.filter(w => !tid || w.t === tid);
    host.querySelectorAll('[data-w]').forEach(t => t.oninput = () => Store.set('written.' + list[+t.dataset.w].q.slice(0, 40), t.value));
  }
  if (tab === 'formulas') {
    host.innerHTML = `<div class="card"><div class="row"><h3 style="margin:0">Formula sheet</h3><span class="spacer"></span>${EMBEDDED ? '' : '<button class="btn sm ghost" onclick="print()">Print</button>'}</div><div class="tablewrap"><table class="fin" style="margin-top:10px"><tbody>${FORMULAS.map(([a, b]) => `<tr><td style="width:34%"><b>${escH(a)}</b></td><td>${escH(b)}</td></tr>`).join('')}</tbody></table></div>
      <h3 style="margin-top:20px">Layouts</h3><div class="grid g2"><div class="formula">Revenue<br>− Cost of sales<br>= Gross profit<br>+ Other income<br>− Expenses<br>= Profit for the year<br>(Ltd: operating profit − finance costs = PBT − tax = profit for the year)</div><div class="formula">Non-current assets (cost − acc. dep)<br>+ Current assets<br>− Current liabilities<br>= Net current assets<br>− Non-current liabilities<br>= Net assets = Capital / Equity</div></div></div>`;
  }
  if (tab === 'check') {
    host.innerHTML = `<div class="card"><p>Rate each topic: <b>R</b> not confident, <b>A</b> getting there, <b>G</b> confident. Focus revision on red and amber. Ratings are saved in this browser.</p><table class="fin"><thead><tr><th>Topic</th><th>Spec</th><th>Confidence</th><th></th></tr></thead><tbody>${REV_TOPICS.map(t => `<tr><td><b>${t.code}</b> ${t.title}</td><td class="small muted">${t.spec}</td><td>${ragHTML(t.id)}</td><td><a href="#revision--notes/${t.id}" class="small">Notes</a></td></tr>`).join('')}</tbody></table></div>`;
    wireRag(host);
  }
}
function ragHTML(id) { const v = Store.get('rag', {})[id]; return `<span class="rag" data-rag="${id}">${['r', 'a', 'g'].map(k => `<button class="${k}${v === k ? ' on' : ''}" data-v="${k}">${k.toUpperCase()}</button>`).join('')}</span>`; }
function wireRag(host) { host.querySelectorAll('[data-rag]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { const r = Store.get('rag', {}); r[g.dataset.rag] = b.dataset.v; Store.set('rag', r); g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); })); }

/* boot */
initTheme(); route();
