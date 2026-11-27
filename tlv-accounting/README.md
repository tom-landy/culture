# TLV Accounting Lab

Single-page exam practice site for the T Level Technical Qualification in Accounting (Core Paper 2 content areas 3, 4, 5, 7, 13 and the Assistant Accountant occupational specialism PO1 to PO5).

`index.html` is the whole site: no server, build step or internet connection needed. Open it in a browser or host it anywhere static. Progress is saved in the browser's localStorage.

## Sections
- **Data bank**: trial balances, adjustments, ETB, SPL, SFP, appropriation and SoCE for a sole trader, a limited company and a partnership (all generated from the TB so they always agree), two-year company data with ratios, bank rec, SLCA, standard costing and a Sage-style opening TB.
- **Spreadsheets**: built-in spreadsheet (formulas, SUM/IF/ROUND/SUMIF etc., AutoSum, fill down/right, copy/paste with relative refs, $ anchors) with 19 checked tasks plus a free practice sheet.
- **Sage-style**: practice package laid out like Sage 50 (customers, suppliers, nominal, bank, journals, write-offs, transfers; TB, nominal activity, aged debtors/creditors, audit trail, VAT return) with four checked weekly scenarios and a free mode.
- **Ledger skills**: randomised drills (Dr/Cr, classification, accounting equation, T-accounts, error journals, quick calculations).
- **Revision**: notes by spec area, flashcards, quiz, exam-style questions with mark points, formula sheet, RAG checklist.

## Editing
Source is in `src/`. Edit there, then run `python3 build.py` to regenerate `index.html`.
