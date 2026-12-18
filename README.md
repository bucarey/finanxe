# Finanxe for tablet (simple version)

**English** · [Español](README.es.md)

An installable web app (PWA) for keeping track of the month's bills from a tablet or phone (Android or iPad).
Made for people who don't keep records and aren't into technology: big buttons, few screens.

- **No server, no user accounts.** Data stays only on the device (the browser's IndexedDB).
  The page has a security policy (CSP) that blocks connections to any other site and inline code:
  all the code is in `i18n.js` and `app.js`, and the styles in `app.css`.
- **Works offline** after it's been opened once (service worker `sw.js`).
- **Manual backup:** "More → Save backup" creates a `.json` file that you share
  (Drive, iCloud, WhatsApp, email) or that lands in Downloads. "Open a backup" restores it.
  The app reminds you to save a backup every 30 days.
- **Spanish and English.** The first screen asks for the language; from then on it stays (saved on the device,
  `localStorage` key `fx-lang`, and in the data, `lang`, so it survives a restore). Change it any time in "More → Language".
- **Short tour** after the welcome (4 cards: enter payments, see how you're doing, loans, backup). It can be seen again in
  "More → Help".

## Screens
| Tab | What it does |
|---|---|
| **Month** | One card per bill: amount and a "Pay" button. Suggests last month's amount (or last year's for yearly bills). Summary: came in, spent, left over. "Other expenses" for one-offs (marked as extraordinary). Savings with a goal. Loans with an installment due this month. **Transfers** (with 2 or more banks): how much to move to each bank from the salary bank, with "Transferred" / "Undo"; bills not paid from the main bank are tagged "from X". |
| **Summary** | This month vs last, the year as bars with the average, where most of it goes, the year's savings and yearly payments (how much to set aside each month). A month with bills still to enter is neither compared nor averaged. |
| **Loans** | Purchases made with your card for someone else: total, installments, starting month; each payment received; status (up to date, installment due, overdue, paid in full); a "Remind" button that shares a message (WhatsApp). |
| **More** | My bills (add, change, "I no longer pay it", "due day", "which bank do you pay it from?"), the 50/30/20 rule (optional: percentages and what counts as a need or a want), Spreadsheet to import, My banks (optional), backup, install, language, privacy, delete everything. |

On first use it asks for a name (optional), shows a list of typical bills in Chile to tap,
and the monthly income (optional).

## Data format
Code and data are in English; the screen, in the chosen language. The `.json` backup (format 2) uses the same tables
and columns as desktop Finanxe (`../TECHNICAL.md`, section 3):
`categories`, `accounts`, `payments`, `income`, `purchases`, `repayments`, `banks`, `transfers`, plus these fields:
`app: "finanxe"`, `format: 2`, `owner_name`, `created_at`, `modified_at`, `last_backup`, `exported_at`.

- `accounts`: `frequency` (`monthly` / `yearly`), `yearly_month`, `is_savings`, `kind`, `default_amount`, `start_ym`, `end_ym`, `bank_id`, `due_day` (1–31 or `null`), `autopay` (0/1).
  Savings: `goal_total` (or `null`), `goal_ym` (`YYYY-MM` or `null`), `goal_base`.
  Root: `lang` (`es` / `en`), `due_next` (0/1, "When you pay"), `review_done` (the last month whose "How it went" card was closed).
  Tablet only: `icon` (key of a built-in SVG icon: `house`, `light`, `water`…) and `one_off`
  (1 = an "other expense" for a single month, with `start_ym = end_ym` and `payments.extra = amount`).
  Bills are variable (they suggest the previous amount), except a bank fee, which is created with
  `kind = "fixed"` and always suggests the fee.
- `payments`: `{account_id, ym, amount, paid, note, extra, extra_note}`.
- `purchases` (loans): `{id, person, description, total, installments, first_month, note, created_at, account_id}`.
- `repayments`: `{id, purchase_id, date, amount, note}`.
- `categories[].bucket`: `need` / `want` / `save` (or empty) and `budget: {on, need, want, save}`: the 50/30/20 rule,
  same as desktop (`TECHNICAL.md` 4.7). Data without these fields opens with the rule turned off.

A backup is a file anyone could edit: when it's opened, every field is validated and coerced to its type
(`normalizeData`); anything without the expected shape is dropped or takes a default value.

**Format 1** (until 2026-12-17) had Spanish names (`frecuencia: "mensual"/"anual"`, `mes_anual`, `ahorro`,
`icono` with keys like `casa`, `unico`, `extra_nota`, `compras`, `abonos`, `formato`, `nombre`…, the same table as
section 3.9 of `TECHNICAL.md`). The tablet converts them on its own (`migrateData` in `app.js`): stored data when it
opens, and old backups when they're restored. Backups with emoji icons are converted too (`migrateIcons`).

Banks (same columns as desktop, `TECHNICAL.md` 3.7.1 and 3.7.2):
- `banks`: `{id, name, is_main, is_income, fee, fee_account_id, closed, note, sort}`.
- `accounts.bank_id`: `null` = paid from the main bank.
- `transfers`: `{ym, bank_id, amount, done_on}`; the row existing = already transferred.
- Old backups without banks open fine (empty lists are added).

## Languages
- On-screen texts are written in Spanish inside `app.js`, each one as `` T`…` ``. In Spanish they show as is;
  in English they're looked up in the `EN` dictionary in `i18n.js`, where `{0}`, `{1}`… are the `${…}` values in order.
  A missing translation shows the Spanish text and is recorded in `T_MISSING`.
- What the person types (bill names, their own categories, notes) is never translated.
- The default categories exist in both languages (`Casa`/`Home`, `Ahorro`/`Savings`, `Bancos`/`Banks`…): after a
  language change they're recognized and not duplicated; a new category is created with its name in the current language.
- The spreadsheet and backups use file names and headers in the current language; imports accept both
  (`Ingreso del mes`/`Monthly income`, `(ingreso)`/`(income)`, month names in Spanish or English).
- To add a text: write it as `` T`…` `` in `app.js` and its translation in `EN`.

## Spreadsheet (import from Excel)
More → Spreadsheet → **Spreadsheet to import**: pick months and bills (your own are selected; add suggestions or
others you type) and download a `;` CSV with a BOM: a header row `Bill;Category;July 2026;…`, one row per
bill and optionally `Monthly income;(income);…`. Whatever was already entered comes filled in.
- Import: `;`, `,` or tab separators are accepted, and month headers the way Excel rewrites them (`jul-26`, `07-2026`,
  `2026-07`, `01-07-2026`, a date serial). Amounts: digits only (`$51.100` = 51100). Empty = left alone; `0` = "doesn't
  apply". Past months are marked paid; the current one and later ones, just entered.
- Rows with names that don't exist create bills (icon and category from the template if the name matches); if there are
  amounts before a bill's start, its `start_ym` moves back. Yearly bills only take their month.
- Before saving, a summary is shown (amounts, new bills, amounts that change, ignored ones). The file is untrusted
  input: every cell is converted to its type and names are shown escaped; on export, a text starting with
  `=`, `+`, `-` or `@` gets a leading `'`.

## Rules (same as the desktop version)
- Goals and month close: same as desktop (TECHNICAL.md, 4.9). The "How <month> went" card shows in the
  current month if the previous one has spending; "Yes, raise it" adds to the savings bill's monthly amount (or creates "Savings").
- Due dates: with a due day, each unpaid bill shows "due in N days" or "overdue", the month's bills
  are sorted by date and a banner on top says which are due this week or already overdue. "Autopay" only
  shows "autopay on the N". In More, "When you pay → At month end or early next month" (`due_next: 1`) moves the
  due date to the next month: the month doesn't show as overdue and the next one says "N bills from <month> are still unpaid".
- Months: the records start in the first month with bills (the earliest `start_ym`; on first use, the month the app
  was started). Going forward, months follow on their own. Going back, they're added **one at a time** with "‹" → "Add <month>":
  it starts with the bills that begin in the first month (all selected), others can be removed or added, and the selected ones
  then start in that earlier month. A new bill from Month starts in the month being viewed; from More, in the current
  month. "Since which month?" only shows when changing a bill: it can't be before the first month or after its first payment.
- Banks: the first one is the main one. The fee is a property of the bank and is kept as a "<bank> fee" bill
  (category Banks): changing the amount, renaming or closing the bank updates it; at 0 it's deleted if it has no payments,
  and if it has some, it gets an end month. An existing bill can be chosen as the fee's bill.
- The month's transfers: source = the bank marked "your salary arrives here" (or the main one). For each other open bank,
  the sum of what's entered (or suggested, with "~") for its current bills; if it changed after transferring, it says "now adds up to".
- A bank with current bills paid from it can't be closed.
- A bill is current in month M when `start_ym <= M` and `end_ym` is empty or `>= M`; if yearly, only in `yearly_month`.
- Savings (`is_savings = 1`) don't add to spending; `default_amount` is the monthly goal.
- Loan installments: installment k falls in `first_month + k − 1`; amount `total // installments`, the last one absorbs the rounding.
  Overdue = installments from earlier months − paid; "to date" includes this month's installment.

## Publishing it (free static hosting)
These are static files: `index.html`, `app.css`, `i18n.js`, `app.js`, `sw.js`, `manifest.webmanifest`, `icon.svg`,
`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`. They can be published on GitHub Pages, Cloudflare Pages or Netlify.
**HTTPS** is required (all of those provide it) to install it and to work offline.
Publishing the code exposes no data: the data never leaves each tablet.

When you change files, bump the `CACHE` number in `sw.js` (e.g. `finanxe-v9`) so tablets
download the new version when opened with internet.

## Installing on the tablet
- **iPad / iPhone:** open the link in Safari → Share (⬆️) → "Add to Home Screen". Always use that icon:
  on iOS, a site that isn't installed may lose its data after weeks without being opened.
- **Android:** open it in Chrome → ⋮ menu → "Install app".

## Trying it on the computer
```bash
cd tablet && python3 -m http.server 8770 --bind 127.0.0.1
# open http://127.0.0.1:8770 (localhost allows the service worker without HTTPS)
```
