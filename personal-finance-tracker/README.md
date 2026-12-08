# Personal Finance Tracker

A personal finance tracker built with **React + Vite**. It runs entirely in the browser: there is no backend, no database, no external API and no API key. Data is saved in your browser's `localStorage`. The default currency is **NPR (Rs.)**.

The look is a dark "spatial glass" dashboard: deep navy background, translucent blurred panels, and muted teal, blue and violet accents.

## Run it (Windows, macOS or Linux)

You need [Node.js](https://nodejs.org) 18 or newer (the LTS version is best).

```bash
npm install
npm run dev
```

On Windows PowerShell, if `npm` is blocked by the execution policy, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Then open the address shown in the terminal (normally http://localhost:5173).

Other commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Features

- **Dashboard** - total balance, income / expenses / remaining for the current month, income vs expenses chart, expense donut chart, recent transactions, monthly summary and quick add buttons. Every figure is calculated from stored records.
- **Income** - add, edit, delete, search, filter by date range, totals.
- **Recurring Income** - weekly, monthly or yearly schedules with optional end date. Pause, reactivate, edit, delete, and see upcoming income.
- **Expenses** - add, edit, delete, search, filter by category and date. One total per category per day (see below).
- **Categories** - 9 default categories, add, rename, activate and deactivate. Duplicate names are rejected.
- **Transactions** - income and expenses together with search, type / category / date filters and sorting by date or amount. Edit and delete from here too.
- **Reports** - monthly income vs expenses, spending trend, category breakdown, total income, total expenses, net savings and average monthly expenses for the last 3, 6 or 12 months.
- **Settings** - profile, app information, JSON export, and reset to demo data (with confirmation).
- **404 page** for unknown addresses.
- Responsive layout: sidebar on desktop (collapsible), slide-in menu on tablet/mobile, tables turn into cards on small screens.

## How the important rules work

### One expense total per category per day
Adding an expense for a category and date that already has a record **adds to that record** instead of creating a second one. Fuel Rs. 500 + Fuel Rs. 300 on the same day becomes one Fuel record of Rs. 800. The form shows a preview of the new total before you save.
Editing a record replaces its daily total. If you edit a record so it lands on a category and date that already has a record, the two are merged.

### Recurring income
- Schedules are stored separately from income transactions (`pft.recurringIncome`).
- When the app opens (and whenever you return to its tab), every active schedule is checked and any due occurrence is turned into a normal income record.
- **No duplicates:** each schedule remembers the dates it already generated (`generatedDates`), and generated records use a fixed id (`rec_<scheduleId>_<date>`). Reloading never creates the same payment twice. A generated payment you delete yourself is **not** re-created.
- **Paused** schedules generate nothing. When you reactivate one, payments that were due while it was paused are skipped; generation continues from the reactivation day.
- An **end date** stops generation after that date.
- A schedule with a start date in the past creates the earlier payments straight away.
- Monthly schedules keep the start day where possible (a schedule starting on the 31st uses the last day of shorter months).
- **Limitation:** a browser app cannot run while the browser is closed. Income is only generated when the app is open. Missed payments are caught up the next time you open it.

### Categories
Categories are never deleted. Deactivating one hides it from the "Add expense" form, but all of its old expenses stay in the Expenses list, Transactions and Reports with their original category name.

### Money and dates
- Amounts are shown like `Rs. 1,25,000` (Nepali/Indian digit grouping).
- Dates are stored as local `YYYY-MM-DD` text, so monthly totals do not shift because of time zones.

## Where data is stored

Everything is kept in your browser's `localStorage` under these keys: `pft.income`, `pft.expenses`, `pft.recurringIncome`, `pft.categories`, `pft.settings` and `pft.initialized`.

- First launch (nothing saved yet) loads realistic demo data relative to today's date.
- Broken or invalid saved data is ignored safely instead of crashing the app. Invalid records are dropped, and missing categories are restored to the defaults.
- Clearing site data in your browser deletes your records. Use **Settings > Export as JSON** to make a backup.
- There is no login. The profile name and email in Settings are only a display label stored in this browser.

## Project structure

```text
src/
  components/
    layout/            Sidebar, Header, Layout, navItems
    dashboard/         SummaryCard, IncomeExpenseChart, ExpenseChart, RecentTransactions
    income/            IncomeForm
    expenses/          ExpenseForm
    transactions/      TransactionTable
    categories/        CategoryForm
    recurring-income/  RecurringIncomeForm
    common/            Modal, Button, Input, EmptyState, ConfirmDialog, PageHeader, ToastContainer, ChartTooltip
  pages/               Dashboard, Income, RecurringIncome, Expenses, Categories,
                       Transactions, Reports, Settings, NotFound
  context/             FinanceContext.jsx   (global state: useReducer + Context API)
  hooks/               useFinance.js        (hook to read the context)
  services/            storage.js           (localStorage load / validate / save / export)
  utils/               calculations.js, dateUtils.js, formatCurrency.js,
                       recurring.js, filters.js, seedData.js, chartColors.js, ids.js
  styles/              global.css, layout.css, components.css
  App.jsx, main.jsx
```

Business logic (calculations, recurring rules, storage) lives in `utils/` and `services/`, separate from the React components.

## Notes for developers

- Built with React 18, React Router DOM 6, Recharts 2, Lucide React and plain CSS (no TypeScript, Tailwind or Bootstrap).
- `npm install` may print security notices about the Vite 5 development server (esbuild). These only affect the local dev server, not the built app. Vite 5 is used on purpose so the project runs on Node 18+. Upgrade Vite to a newer major version if you use a recent Node and want those notices gone.
