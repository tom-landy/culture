/* ===== Spreadsheet engine: formulas, evaluation, grid UI ===== */
const SS = (() => {
  const colName = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const colIndex = s => { let n = 0; for (const ch of s) n = n * 26 + (ch.charCodeAt(0) - 64); return n - 1; };
  const addr = (c, r) => colName(c) + (r + 1);
  const parseAddr = a => { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(a.toUpperCase()); return m ? { c: colIndex(m[1]), r: +m[2] - 1 } : null; };

  class Err { constructor(code) { this.code = code; } toString() { return this.code; } }
  const isErr = v => v instanceof Err;

  /* ---- tokeniser ---- */
  function tokenize(src) {
    const t = []; let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') { let j = i + 1, s = ''; while (j < src.length && src[j] !== '"') s += src[j++]; t.push({ k: 'str', v: s }); i = j + 1; continue; }
      let m;
      const rest = src.slice(i);
      if ((m = /^\d+(\.\d+)?%?|^\.\d+%?/.exec(rest))) { let s = m[0], pct = s.endsWith('%'); if (pct) s = s.slice(0, -1); t.push({ k: 'num', v: parseFloat(s) / (pct ? 100 : 1) }); i += m[0].length; continue; }
      if ((m = /^\$?[A-Za-z]{1,2}\$?\d+(?![A-Za-z(])/.exec(rest))) { t.push({ k: 'ref', v: m[0].toUpperCase() }); i += m[0].length; continue; }
      if ((m = /^[A-Za-z][A-Za-z0-9.]*(?=\s*\()/.exec(rest))) { t.push({ k: 'fn', v: m[0].toUpperCase() }); i += m[0].length; continue; }
      if ((m = /^(TRUE|FALSE)\b/i.exec(rest))) { t.push({ k: 'bool', v: m[0].toUpperCase() === 'TRUE' }); i += m[0].length; continue; }
      if ((m = /^(<=|>=|<>)/.exec(rest))) { t.push({ k: 'op', v: m[0] }); i += 2; continue; }
      if ('+-*/^&=<>(),:'.includes(ch)) { t.push({ k: 'op', v: ch }); i++; continue; }
      throw new Err('#NAME?');
    }
    return t;
  }

  /* ---- parser (precedence climbing) ---- */
  function parse(src) {
    const toks = tokenize(src); let p = 0;
    const peek = () => toks[p], next = () => toks[p++];
    const isOp = (v) => peek() && peek().k === 'op' && peek().v === v;
    function expr() { return cmp(); }
    function cmp() { let l = cat(); while (peek() && peek().k === 'op' && ['=', '<', '>', '<=', '>=', '<>'].includes(peek().v)) { const o = next().v; l = { t: 'bin', o, l, r: cat() }; } return l; }
    function cat() { let l = add(); while (isOp('&')) { next(); l = { t: 'bin', o: '&', l, r: add() }; } return l; }
    function add() { let l = mul(); while (isOp('+') || isOp('-')) { const o = next().v; l = { t: 'bin', o, l, r: mul() }; } return l; }
    function mul() { let l = pow(); while (isOp('*') || isOp('/')) { const o = next().v; l = { t: 'bin', o, l, r: pow() }; } return l; }
    function pow() { let l = unary(); while (isOp('^')) { next(); l = { t: 'bin', o: '^', l, r: unary() }; } return l; }
    function unary() { if (isOp('-')) { next(); return { t: 'neg', e: unary() }; } if (isOp('+')) { next(); return unary(); } return prim(); }
    function prim() {
      const tk = next(); if (!tk) throw new Err('#ERROR!');
      if (tk.k === 'num') return { t: 'num', v: tk.v };
      if (tk.k === 'str') return { t: 'str', v: tk.v };
      if (tk.k === 'bool') return { t: 'bool', v: tk.v };
      if (tk.k === 'ref') { if (isOp(':')) { next(); const b = next(); if (!b || b.k !== 'ref') throw new Err('#REF!'); return { t: 'rng', a: tk.v, b: b.v }; } return { t: 'ref', v: tk.v }; }
      if (tk.k === 'fn') { next(); const args = []; if (!isOp(')')) { do { if (isOp(',') ) { args.push({ t: 'empty' }); continue; } args.push(expr()); } while (isOp(',') && next()); } if (!isOp(')')) throw new Err('#ERROR!'); next(); return { t: 'fn', n: tk.v, args }; }
      if (tk.k === 'op' && tk.v === '(') { const e = expr(); if (!isOp(')')) throw new Err('#ERROR!'); next(); return e; }
      throw new Err('#ERROR!');
    }
    const ast = expr(); if (p < toks.length) throw new Err('#ERROR!'); return ast;
  }

  /* ---- evaluation ---- */
  const num = v => { if (isErr(v)) throw v; if (v === null || v === undefined || v === '') return 0; if (typeof v === 'boolean') return v ? 1 : 0; if (typeof v === 'number') return v; const n = parseFloat(String(v).replace(/[,£]/g, '')); if (isNaN(n)) throw new Err('#VALUE!'); return n; };
  const flat = (args) => { const out = []; args.forEach(a => Array.isArray(a) ? a.forEach(x => out.push(x)) : out.push(a)); return out; };
  const nums = (args) => flat(args).filter(v => { if (isErr(v)) throw v; return typeof v === 'number'; });
  function crit(c) {
    if (typeof c === 'number') return v => typeof v === 'number' && Math.abs(v - c) < 1e-9;
    const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(c)); const op = m[1] || '='; const rhs = m[2]; const n = parseFloat(rhs);
    const isN = rhs !== '' && !isNaN(n);
    return v => {
      if (isN && typeof v === 'number') { return op === '=' ? v === n : op === '<>' ? v !== n : op === '<' ? v < n : op === '>' ? v > n : op === '<=' ? v <= n : v >= n; }
      const s = String(v ?? '').toLowerCase(), r = rhs.toLowerCase();
      const re = new RegExp('^' + r.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
      return op === '<>' ? !re.test(s) : op === '=' ? re.test(s) : false;
    };
  }
  const roundTo = (x, d, mode) => { const f = Math.pow(10, d); const y = x * f; const r = mode === 'up' ? (y < 0 ? Math.floor(y - 1e-9) : Math.ceil(y - 1e-9)) : mode === 'down' ? Math.trunc(y + (y < 0 ? -1e-9 : 1e-9)) : Math.sign(y) * Math.round(Math.abs(y) + 1e-9); return r / f; };
  const FN = {
    SUM: a => nums(a).reduce((s, x) => s + x, 0),
    AVERAGE: a => { const n = nums(a); if (!n.length) throw new Err('#DIV/0!'); return n.reduce((s, x) => s + x, 0) / n.length; },
    MIN: a => { const n = nums(a); return n.length ? Math.min(...n) : 0; },
    MAX: a => { const n = nums(a); return n.length ? Math.max(...n) : 0; },
    COUNT: a => nums(a).length,
    COUNTA: a => flat(a).filter(v => v !== null && v !== '' && v !== undefined).length,
    ROUND: a => roundTo(num(a[0]), num(a[1] ?? 0)),
    ROUNDUP: a => roundTo(num(a[0]), num(a[1] ?? 0), 'up'),
    ROUNDDOWN: a => roundTo(num(a[0]), num(a[1] ?? 0), 'down'),
    INT: a => Math.floor(num(a[0])),
    ABS: a => Math.abs(num(a[0])),
    SQRT: a => Math.sqrt(num(a[0])),
    AND: a => flat(a).every(v => !!num(v)),
    OR: a => flat(a).some(v => !!num(v)),
    NOT: a => !num(a[0]),
    SUMPRODUCT: a => { const [x, y] = a; if (!Array.isArray(x) || !Array.isArray(y) || x.length !== y.length) throw new Err('#VALUE!'); return x.reduce((s, v, i) => s + (typeof v === 'number' ? v : 0) * (typeof y[i] === 'number' ? y[i] : 0), 0); },
    SUMIF: a => { const [rng, c, sr] = a; const f = crit(c); const tgt = sr || rng; let s = 0; rng.forEach((v, i) => { if (f(v) && typeof tgt[i] === 'number') s += tgt[i]; }); return s; },
    COUNTIF: a => { const f = crit(a[1]); return a[0].filter(f).length; },
  };
  const LAZY = {
    IF: (args, ev) => { const c = ev(args[0]); if (isErr(c)) return c; const t = typeof c === 'string' ? c.length > 0 : !!num(c); return t ? (args[1] ? ev(args[1]) : true) : (args[2] ? ev(args[2]) : false); },
    IFERROR: (args, ev) => { const v = ev(args[0]); return isErr(v) ? ev(args[1]) : v; },
  };

  function makeBook(model) {
    // model: {cells:{A1:{v:'raw', ...}}}
    let cache = {}, visiting = {};
    function raw(a) { const c = model.cells[a]; return c ? c.v : ''; }
    function literal(s) {
      if (s === null || s === undefined) return null;
      s = String(s);
      if (s.trim() === '') return null;
      let t = s.trim().replace(/^£/, '').replace(/,/g, '');
      let neg = false; if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1).replace(/^£/, ''); }
      if (/^-?\d*\.?\d+(e-?\d+)?%?$/i.test(t)) { let pct = t.endsWith('%'); let n = parseFloat(pct ? t.slice(0, -1) : t); if (pct) n /= 100; return neg ? -n : n; }
      return s;
    }
    function value(a) {
      if (a in cache) return cache[a];
      const r = raw(a);
      if (typeof r === 'string' && r.startsWith('=')) {
        if (visiting[a]) return new Err('#CIRC!');
        visiting[a] = true;
        let v;
        try { v = evalAst(parseCached(r.slice(1))); if (Array.isArray(v)) v = v[0] ?? null; if (typeof v === 'number' && !isFinite(v)) v = new Err('#DIV/0!'); }
        catch (e) { v = isErr(e) ? e : new Err('#ERROR!'); }
        visiting[a] = false; cache[a] = v; return v;
      }
      const v = typeof r === 'number' ? r : literal(r); cache[a] = v; return v;
    }
    const pcache = {};
    function parseCached(f) { if (!(f in pcache)) { try { pcache[f] = parse(f); } catch (e) { pcache[f] = { t: 'err', e: isErr(e) ? e : new Err('#ERROR!') }; } } return pcache[f]; }
    function evalAst(n) {
      switch (n.t) {
        case 'err': throw n.e;
        case 'num': case 'str': case 'bool': return n.v;
        case 'empty': return null;
        case 'ref': { const p = parseAddr(n.v); if (!p) throw new Err('#REF!'); const v = value(addr(p.c, p.r)); return v; }
        case 'rng': { const a = parseAddr(n.a), b = parseAddr(n.b); const out = []; for (let r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) out.push(value(addr(c, r))); return out; }
        case 'neg': return -num(evalAst(n.e));
        case 'bin': {
          const L = evalAst(n.l), R = evalAst(n.r);
          if (isErr(L)) throw L; if (isErr(R)) throw R;
          switch (n.o) {
            case '+': return num(L) + num(R);
            case '-': return num(L) - num(R);
            case '*': return num(L) * num(R);
            case '/': { const d = num(R); if (d === 0) throw new Err('#DIV/0!'); return num(L) / d; }
            case '^': return Math.pow(num(L), num(R));
            case '&': return String(L ?? '') + String(R ?? '');
            default: {
              let a = L ?? 0, b = R ?? 0;
              if (typeof a === 'string' && typeof b === 'string') { a = a.toLowerCase(); b = b.toLowerCase(); }
              else if (typeof a === 'string' || typeof b === 'string') { if (n.o === '=') return false; if (n.o === '<>') return true; }
              switch (n.o) { case '=': return a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9); case '<>': return a !== b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; }
            }
          }
          break;
        }
        case 'fn': {
          if (LAZY[n.n]) return LAZY[n.n](n.args, x => { try { return evalAst(x); } catch (e) { if (isErr(e)) return e; throw e; } });
          const f = FN[n.n]; if (!f) throw new Err('#NAME?');
          const args = n.args.map(evalAst);
          args.forEach(a => { if (isErr(a)) throw a; });
          return f(args);
        }
      }
      throw new Err('#ERROR!');
    }
    return { value, reset() { cache = {}; visiting = {}; }, literal };
  }

  /* shift relative references in a formula by dc,dr (for copy/fill) */
  function shiftFormula(f, dc, dr) {
    if (!f || !f.startsWith('=')) return f;
    let out = '', i = 0, inStr = false;
    const re = /^(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z(])/;
    while (i < f.length) {
      const ch = f[i];
      if (ch === '"') { inStr = !inStr; out += ch; i++; continue; }
      if (!inStr && /[A-Za-z$]/.test(ch) && !/[A-Za-z0-9]/.test(f[i - 1] || '')) {
        const m = re.exec(f.slice(i));
        if (m) {
          let c = colIndex(m[2].toUpperCase()), r = +m[4] - 1;
          if (!m[1]) c += dc; if (!m[3]) r += dr;
          if (c < 0 || r < 0) out += '#REF!'; else out += m[1] + colName(c) + m[3] + (r + 1);
          i += m[0].length; continue;
        }
      }
      out += ch; i++;
    }
    return out;
  }

  function fmtNum(v, fmt) {
    if (typeof v !== 'number') return v;
    const fx = (n, d) => n.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
    switch (fmt) {
      case 'gbp': if (v === 0) return '-'; return v < 0 ? '(' + fx(-v, 2) + ')' : fx(v, 2);
      case 'int': if (Math.abs(v) < 0.005) return '-'; return v < 0 ? '(' + fx(-v, 0) + ')' : fx(v, 0);
      case 'pct': return fx(v * 100, 1) + '%';
      case 'dp2': return fx(v, 2);
      case 'dp1': return fx(v, 1);
      default: {
        if (Number.isInteger(v)) return Math.abs(v) >= 10000 ? fx(v, 0) : String(v);
        const r = Math.round(v * 100) / 100; return Math.abs(r) >= 10000 ? fx(r, 2) : String(r);
      }
    }
  }
  function display(v, fmt) {
    if (v === null || v === undefined) return '';
    if (isErr(v)) return v.code;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return fmtNum(v, fmt);
  }

  /* ---------- Grid UI ---------- */
  function mount(host, model, opts = {}) {
    // model: {cols, rows, widths:[], cells:{}}; cell props: v, b(bold), i, f(fmt), lock, ans, ul, dul, al
    model.cells = model.cells || {};
    const rows = model.rows || 30, cols = model.cols || 8;
    const book = makeBook(model);
    let sel = { c: 0, r: 0 }, anchor = null, editing = null, clip = null;
    const undo = [];
    const onChange = opts.onChange || (() => {});

    host.innerHTML = '';
    host.classList.add('sheet-shell');
    const bar = el('div', 'sheet-bar');
    bar.innerHTML = `
      <button data-a="undo" title="Undo (Ctrl+Z)">↶ Undo</button>
      <button data-a="bold" title="Bold (Ctrl+B)"><b>B</b></button>
      <select data-a="fmt" title="Number format">
        <option value="">General</option><option value="gbp">£ 1,234.00</option><option value="int">1,234</option><option value="dp2">0.00</option><option value="dp1">0.0</option><option value="pct">%</option>
      </select>
      <button data-a="sum" title="AutoSum (Alt+=)">Σ AutoSum</button>
      <button data-a="filld" title="Fill down (Ctrl+D)">Fill ↓</button>
      <button data-a="fillr" title="Fill right (Ctrl+R)">Fill →</button>
      <button data-a="clear" title="Clear (Delete)">Clear</button>
      <button data-a="formulas" title="Show formulas (Ctrl+\`)">Show formulas</button>
      ${(() => { try { return window.self === window.top; } catch (e) { return false; } })() ? '<button data-a="csv" title="Download as CSV">⬇ CSV</button>' : ''}
      <span class="spacer"></span><span class="small muted" data-info></span>`;
    host.appendChild(bar);
    const fx = el('div', 'fx');
    fx.innerHTML = `<div class="addr">A1</div><span class="fxl">fx</span><input spellcheck="false" aria-label="Formula bar">`;
    host.appendChild(fx);
    const fxAddr = fx.querySelector('.addr'), fxIn = fx.querySelector('input');
    const scroll = el('div', 'grid-scroll'); host.appendChild(scroll);
    const table = el('table', 'ss'); scroll.appendChild(table);
    let showF = false;

    const widths = model.widths || [];
    let html = '<colgroup><col style="width:38px">';
    for (let c = 0; c < cols; c++) html += `<col style="width:${widths[c] || 96}px">`;
    html += '</colgroup><thead><tr><th class="rh"></th>';
    for (let c = 0; c < cols; c++) html += `<th>${colName(c)}</th>`;
    html += '</tr></thead><tbody>';
    for (let r = 0; r < rows; r++) { html += `<tr><td class="rh">${r + 1}</td>`; for (let c = 0; c < cols; c++) html += `<td class="c" data-c="${c}" data-r="${r}"></td>`; html += '</tr>'; }
    html += '</tbody>';
    table.innerHTML = html;
    table.tabIndex = 0;
    const tds = {}; table.querySelectorAll('td.c').forEach(td => { tds[addr(+td.dataset.c, +td.dataset.r)] = td; });

    function cell(a) { return model.cells[a] || {}; }
    function setRaw(a, v, record = true) {
      const c = model.cells[a] || (model.cells[a] = {});
      if (c.lock) return false;
      if (record) undo.push({ a, v: c.v === undefined ? '' : c.v });
      c.v = v; return true;
    }
    function render() {
      book.reset();
      for (const a in tds) {
        const td = tds[a], c = model.cells[a] || {}; const v = book.value(a);
        let txt = showF && typeof c.v === 'string' && c.v.startsWith('=') ? c.v : display(v, c.f);
        if (editing && editing.a === a) continue;
        td.textContent = txt;
        td.className = 'c' + (typeof v === 'number' && !(showF && String(c.v).startsWith('=')) ? ' num' : '') + (c.lock ? ' lock' : '') + (c.ans ? ' ans' : '') + (c.b ? ' b' : '') + (c.i ? ' i' : '') + (c.ul ? ' ul' : '') + (c.dul ? ' dul' : '') + (v instanceof Err ? ' err' : '') + (c.mark ? ' ' + c.mark : '');
        if (c.al === 'r') td.style.textAlign = 'right'; else if (c.al === 'c') td.style.textAlign = 'center';
      }
      paintSel();
    }
    function range() { if (!anchor) return { c1: sel.c, c2: sel.c, r1: sel.r, r2: sel.r }; return { c1: Math.min(sel.c, anchor.c), c2: Math.max(sel.c, anchor.c), r1: Math.min(sel.r, anchor.r), r2: Math.max(sel.r, anchor.r) }; }
    function paintSel() {
      table.querySelectorAll('td.sel,td.rng').forEach(td => td.classList.remove('sel', 'rng'));
      const R = range();
      if (R.c1 !== R.c2 || R.r1 !== R.r2) for (let r = R.r1; r <= R.r2; r++) for (let c = R.c1; c <= R.c2; c++) tds[addr(c, r)].classList.add('rng');
      const a = addr(sel.c, sel.r); tds[a].classList.add('sel');
      fxAddr.textContent = (R.c1 !== R.c2 || R.r1 !== R.r2) ? `${addr(R.c1, R.r1)}:${addr(R.c2, R.r2)}` : a;
      if (!editing) { const c = cell(a); fxIn.value = c.v ?? ''; fxIn.readOnly = !!c.lock; }
      const c = cell(a); bar.querySelector('[data-a=fmt]').value = c.f || '';
      const info = bar.querySelector('[data-info]');
      if (R.c1 !== R.c2 || R.r1 !== R.r2) { let s = 0, n = 0; for (let r = R.r1; r <= R.r2; r++) for (let cc = R.c1; cc <= R.c2; cc++) { const v = book.value(addr(cc, r)); if (typeof v === 'number') { s += v; n++; } } info.textContent = n ? `Sum: ${fmtNum(s, 'dp2')}  Count: ${n}` : ''; }
      else info.textContent = c.lock ? 'Given data (locked)' : c.ans ? 'Answer cell' : '';
    }
    function move(dc, dr, extend) {
      if (extend) { if (!anchor) anchor = { ...sel }; } else anchor = null;
      sel = { c: Math.max(0, Math.min(cols - 1, sel.c + dc)), r: Math.max(0, Math.min(rows - 1, sel.r + dr)) };
      paintSel(); tds[addr(sel.c, sel.r)].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    function startEdit(initial) {
      const a = addr(sel.c, sel.r); if (cell(a).lock) { flashLocked(); return; }
      anchor = null;
      const td = tds[a]; editing = { a, orig: cell(a).v ?? '' };
      td.classList.add('edit'); td.textContent = '';
      const inp = document.createElement('input'); inp.spellcheck = false;
      inp.value = initial !== undefined ? initial : (cell(a).v ?? '');
      td.appendChild(inp); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
      editing.inp = inp; fxIn.value = inp.value;
      inp.addEventListener('input', () => { fxIn.value = inp.value; });
      inp.addEventListener('keydown', editKeys);
      inp.addEventListener('blur', () => setTimeout(() => { if (editing && editing.inp === inp && document.activeElement !== fxIn && !pointing) commit(); }, 120));
    }
    let pointing = false;
    function editKeys(e) {
      if (e.key === 'Enter') { e.preventDefault(); commit(); move(0, e.shiftKey ? -1 : 1); table.focus({ preventScroll: true }); }
      else if (e.key === 'Tab') { e.preventDefault(); commit(); move(e.shiftKey ? -1 : 1, 0); table.focus({ preventScroll: true }); }
      else if (e.key === 'Escape') { e.preventDefault(); cancel(); table.focus({ preventScroll: true }); }
    }
    function commit(val) {
      if (!editing) return;
      const v = val !== undefined ? val : (editing.inp ? editing.inp.value : fxIn.value);
      const a = editing.a; const td = tds[a]; td.classList.remove('edit');
      editing = null;
      if (v !== (cell(a).v ?? '')) { setRaw(a, v); clearMarks(); onChange(); }
      render();
    }
    function cancel() { if (!editing) return; tds[editing.a].classList.remove('edit'); editing = null; render(); }
    function flashLocked() { const info = bar.querySelector('[data-info]'); info.textContent = 'That cell holds given data and is locked.'; }
    function clearMarks() { for (const a in model.cells) if (model.cells[a].mark) delete model.cells[a].mark; }
    function wantsRef() { if (!editing) return false; const s = editing.inp ? editing.inp.value : fxIn.value; return s.startsWith('=') && /[=+\-*/^(,:&<>]$/.test(s); }

    table.addEventListener('mousedown', e => {
      const td = e.target.closest('td.c'); if (!td) return;
      if (e.target.tagName === 'INPUT') return;
      const c = +td.dataset.c, r = +td.dataset.r;
      if (editing && wantsRef()) {
        e.preventDefault(); pointing = true;
        const inp = editing.inp; inp.value += addr(c, r); fxIn.value = inp.value; setTimeout(() => { inp.focus(); pointing = false; }, 0); return;
      }
      if (editing) commit();
      if (e.shiftKey) { if (!anchor) anchor = { ...sel }; sel = { c, r }; }
      else { anchor = { c, r }; sel = { c, r }; dragging = true; }
      paintSel(); e.preventDefault(); table.focus({ preventScroll: true });
    });
    let dragging = false;
    table.addEventListener('mouseover', e => { if (!dragging) return; const td = e.target.closest('td.c'); if (!td) return; sel = { c: +td.dataset.c, r: +td.dataset.r }; paintSel(); });
    document.addEventListener('mouseup', () => { if (dragging) { dragging = false; if (anchor && anchor.c === sel.c && anchor.r === sel.r) anchor = null; } });
    table.addEventListener('dblclick', e => { const td = e.target.closest('td.c'); if (td && !editing) startEdit(); });

    table.addEventListener('keydown', e => {
      if (editing) return;
      const k = e.key, ctrl = e.ctrlKey || e.metaKey;
      if (k === 'ArrowUp') { e.preventDefault(); move(0, -1, e.shiftKey); }
      else if (k === 'ArrowDown') { e.preventDefault(); move(0, 1, e.shiftKey); }
      else if (k === 'ArrowLeft') { e.preventDefault(); move(-1, 0, e.shiftKey); }
      else if (k === 'ArrowRight') { e.preventDefault(); move(1, 0, e.shiftKey); }
      else if (k === 'Tab') { e.preventDefault(); move(e.shiftKey ? -1 : 1, 0); }
      else if (k === 'Enter') { e.preventDefault(); move(0, e.shiftKey ? -1 : 1); }
      else if (k === 'F2') { e.preventDefault(); startEdit(); }
      else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); act('clear'); }
      else if (ctrl && k.toLowerCase() === 'z') { e.preventDefault(); act('undo'); }
      else if (ctrl && k.toLowerCase() === 'b') { e.preventDefault(); act('bold'); }
      else if (ctrl && k.toLowerCase() === 'd') { e.preventDefault(); act('filld'); }
      else if (ctrl && k.toLowerCase() === 'r') { e.preventDefault(); act('fillr'); }
      else if (ctrl && k.toLowerCase() === 'c') { e.preventDefault(); copy(); }
      else if (ctrl && k.toLowerCase() === 'x') { e.preventDefault(); copy(true); }
      else if (ctrl && k.toLowerCase() === 'v') { e.preventDefault(); paste(); }
      else if (ctrl && k === '`') { e.preventDefault(); act('formulas'); }
      else if (e.altKey && k === '=') { e.preventDefault(); act('sum'); }
      else if (k.length === 1 && !ctrl && !e.altKey) { e.preventDefault(); startEdit(k); }
    });

    fxIn.addEventListener('focus', () => { const a = addr(sel.c, sel.r); if (cell(a).lock) return; if (!editing) { editing = { a, orig: cell(a).v ?? '', inp: null }; } });
    fxIn.addEventListener('input', () => { if (editing && editing.inp) editing.inp.value = fxIn.value; });
    fxIn.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); commit(fxIn.value); move(0, 1); table.focus({ preventScroll: true }); }
      else if (e.key === 'Escape') { e.preventDefault(); cancel(); table.focus({ preventScroll: true }); }
    });
    fxIn.addEventListener('blur', () => setTimeout(() => { if (editing && !editing.inp && document.activeElement !== fxIn) commit(fxIn.value); }, 120));

    function copy(cut) { const R = range(); clip = { R, cells: {}, cut }; for (let r = R.r1; r <= R.r2; r++) for (let c = R.c1; c <= R.c2; c++) clip.cells[(r - R.r1) + ',' + (c - R.c1)] = { v: cell(addr(c, r)).v ?? '', f: cell(addr(c, r)).f, b: cell(addr(c, r)).b }; bar.querySelector('[data-info]').textContent = `Copied ${addr(R.c1, R.r1)}${R.c1 !== R.c2 || R.r1 !== R.r2 ? ':' + addr(R.c2, R.r2) : ''}. Select a cell and press Ctrl+V.`; }
    function paste() {
      if (!clip) return; const R = range(); const h = clip.R.r2 - clip.R.r1 + 1, w = clip.R.c2 - clip.R.c1 + 1;
      const th = Math.max(h, R.r2 - R.r1 + 1), tw = Math.max(w, R.c2 - R.c1 + 1);
      for (let r = 0; r < th; r++) for (let c = 0; c < tw; c++) {
        const src = clip.cells[(r % h) + ',' + (c % w)]; const tc = R.c1 + c, tr = R.r1 + r; if (tc >= cols || tr >= rows) continue;
        const dc = tc - (clip.R.c1 + (c % w)), dr = tr - (clip.R.r1 + (r % h));
        const a = addr(tc, tr);
        if (setRaw(a, clip.cut ? src.v : shiftFormula(src.v, dc, dr))) { if (src.f) model.cells[a].f = src.f; if (src.b) model.cells[a].b = src.b; }
      }
      if (clip.cut) { for (let r = clip.R.r1; r <= clip.R.r2; r++) for (let c = clip.R.c1; c <= clip.R.c2; c++) { const a = addr(c, r); if (r < R.r1 || r >= R.r1 + h || c < R.c1 || c >= R.c1 + w) setRaw(a, ''); } clip = null; }
      clearMarks(); onChange(); render();
    }
    function act(a) {
      const R = range();
      if (a === 'undo') { const u = undo.pop(); if (u) { model.cells[u.a] = model.cells[u.a] || {}; model.cells[u.a].v = u.v; onChange(); render(); } }
      else if (a === 'bold') { const tgt = !cell(addr(sel.c, sel.r)).b; for (let r = R.r1; r <= R.r2; r++) for (let c = R.c1; c <= R.c2; c++) { const k = addr(c, r); if (cell(k).lock) continue; (model.cells[k] = model.cells[k] || {}).b = tgt; } onChange(); render(); }
      else if (a === 'clear') { for (let r = R.r1; r <= R.r2; r++) for (let c = R.c1; c <= R.c2; c++) setRaw(addr(c, r), ''); clearMarks(); onChange(); render(); }
      else if (a === 'filld') { const r0 = R.r1 === R.r2 ? sel.r - 1 : R.r1; if (r0 < 0) return; for (let c = R.c1; c <= R.c2; c++) { const src = cell(addr(c, r0)); for (let r = r0 + 1; r <= Math.max(R.r2, sel.r); r++) { const k = addr(c, r); if (setRaw(k, shiftFormula(src.v ?? '', 0, r - r0)) && src.f) model.cells[k].f = src.f; } } clearMarks(); onChange(); render(); }
      else if (a === 'fillr') { const c0 = R.c1 === R.c2 ? sel.c - 1 : R.c1; if (c0 < 0) return; for (let r = R.r1; r <= R.r2; r++) { const src = cell(addr(c0, r)); for (let c = c0 + 1; c <= Math.max(R.c2, sel.c); c++) { const k = addr(c, r); if (setRaw(k, shiftFormula(src.v ?? '', c - c0, 0)) && src.f) model.cells[k].f = src.f; } } clearMarks(); onChange(); render(); }
      else if (a === 'sum') {
        const a0 = addr(sel.c, sel.r); if (cell(a0).lock) return flashLocked();
        book.reset(); const end = sel.r - 1; let r = end, any = false;
        while (r >= 0) { const v = book.value(addr(sel.c, r)); const raw = String(cell(addr(sel.c, r)).v || '').toUpperCase(); if (raw.startsWith('=SUM')) break; if (typeof v === 'number') any = true; else if (v !== null) break; r--; }
        if (!any) return; const start = r + 1;
        startEdit(`=SUM(${addr(sel.c, start)}:${addr(sel.c, end)})`);
      }
      else if (a === 'formulas') { showF = !showF; bar.querySelector('[data-a=formulas]').textContent = showF ? 'Show values' : 'Show formulas'; render(); }
      else if (a === 'csv') { download((opts.name || 'sheet') + '.csv', toCSV(), 'text/csv'); }
    }
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { act(b.dataset.a); if (b.dataset.a !== 'sum') table.focus({ preventScroll: true }); } });
    bar.querySelector('[data-a=fmt]').addEventListener('change', e => { const R = range(); for (let r = R.r1; r <= R.r2; r++) for (let c = R.c1; c <= R.c2; c++) { const k = addr(c, r); if (cell(k).lock) continue; (model.cells[k] = model.cells[k] || {}).f = e.target.value; } onChange(); render(); table.focus({ preventScroll: true }); });

    function toCSV() { book.reset(); let maxR = 0, maxC = 0; for (const a in model.cells) { if ((model.cells[a].v ?? '') === '') continue; const p = parseAddr(a); maxR = Math.max(maxR, p.r); maxC = Math.max(maxC, p.c); } const lines = []; for (let r = 0; r <= maxR; r++) { const row = []; for (let c = 0; c <= maxC; c++) { let v = book.value(addr(c, r)); v = v === null ? '' : isErr(v) ? v.code : v; v = String(v); row.push(/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v); } lines.push(row.join(',')); } return lines.join('\n'); }

    render();
    return {
      render, book, model,
      value: a => { book.reset(); return book.value(a); },
      mark(a, m) { const c = model.cells[a] || (model.cells[a] = {}); if (m) c.mark = m; else delete c.mark; },
      clearMarks() { clearMarks(); render(); },
      focus() { table.focus({ preventScroll: true }); },
      select(a) { const p = parseAddr(a); sel = p; anchor = null; paintSel(); tds[a].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    };
  }

  function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function download(name, text, type) { const blob = new Blob([text], { type }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 100); }

  /* evaluate a model headlessly (for checking against a solution) */
  function evaluate(model) { const b = makeBook(model); return a => b.value(a); }

  return { mount, evaluate, colName, colIndex, addr, parseAddr, shiftFormula, display, fmtNum, isErr, download };
})();
