import { CategoryBudget, LedgerCategory, LedgerEntry, ScenarioSettings } from '../types/ledger';

export const EXPENSE_CATEGORIES: LedgerCategory[] = [
  'Payroll & Contractors',
  'Infrastructure',
  'Workspace & Rent',
  'Software Tools',
  'Marketing',
  'Operations',
];

export const INCOME_CATEGORIES: LedgerCategory[] = [
  'Client Retainers',
  'Product Revenue',
];

export const ALL_CATEGORIES: LedgerCategory[] = [
  ...INCOME_CATEGORIES,
  ...EXPENSE_CATEGORIES,
];

export const INITIAL_ENTRIES: LedgerEntry[] = [
  {
    id: 'entry-01',
    date: '2026-12-01',
    description: 'Northstar Systems Design Retainer',
    counterparty: 'Northstar Systems Inc.',
    category: 'Client Retainers',
    type: 'income',
    recurrence: 'monthly',
    amount: 8400,
    notes: 'Monthly product design & frontend architecture retainer',
  },
  {
    id: 'entry-02',
    date: '2026-12-02',
    description: 'Studio Office Lease — Suite 4B',
    counterparty: 'Alder Commercial Properties',
    category: 'Workspace & Rent',
    type: 'expense',
    recurrence: 'monthly',
    amount: 2150,
  },
  {
    id: 'entry-03',
    date: '2026-12-03',
    description: 'Cloud Compute & Edge Bandwidth',
    counterparty: 'Cloudflare & AWS',
    category: 'Infrastructure',
    type: 'expense',
    recurrence: 'monthly',
    amount: 485,
  },
  {
    id: 'entry-04',
    date: '2026-12-04',
    description: 'Component Kit Pro Licenses',
    counterparty: 'Stripe Payout #8841',
    category: 'Product Revenue',
    type: 'income',
    recurrence: 'monthly',
    amount: 3950,
  },
  {
    id: 'entry-05',
    date: '2026-12-05',
    description: 'Senior Motion Contractor',
    counterparty: 'Elena Rostova Studio',
    category: 'Payroll & Contractors',
    type: 'expense',
    recurrence: 'monthly',
    amount: 3200,
  },
  {
    id: 'entry-06',
    date: '2026-12-06',
    description: 'Figma, Linear & Workspace Suite',
    counterparty: 'SaaS Subscriptions',
    category: 'Software Tools',
    type: 'expense',
    recurrence: 'monthly',
    amount: 310,
  },
  {
    id: 'entry-07',
    date: '2026-12-07',
    description: 'Q4 Hardware Audit Milestone',
    counterparty: 'Kestrel Robotics',
    category: 'Client Retainers',
    type: 'income',
    recurrence: 'one-time',
    amount: 4200,
    notes: 'Final milestone settlement',
  },
  {
    id: 'entry-08',
    date: '2026-12-07',
    description: 'Technical Editorial Sponsorship',
    counterparty: 'Syntax Weekly',
    category: 'Marketing',
    type: 'expense',
    recurrence: 'one-time',
    amount: 950,
  },
  {
    id: 'entry-09',
    date: '2026-12-08',
    description: 'Bookkeeping & Tax Advisory',
    counterparty: 'Meridian CPA Group',
    category: 'Operations',
    type: 'expense',
    recurrence: 'monthly',
    amount: 640,
  },
  {
    id: 'entry-10',
    date: '2026-12-09',
    description: 'Studio Monitor Calibration',
    counterparty: 'B&H Pro Gear',
    category: 'Operations',
    type: 'expense',
    recurrence: 'one-time',
    amount: 420,
  },
];

export const INITIAL_BUDGETS: CategoryBudget[] = [
  { category: 'Payroll & Contractors', monthlyLimit: 3500 },
  { category: 'Workspace & Rent', monthlyLimit: 2200 },
  { category: 'Infrastructure', monthlyLimit: 600 },
  { category: 'Software Tools', monthlyLimit: 350 },
  { category: 'Marketing', monthlyLimit: 800 },
  { category: 'Operations', monthlyLimit: 900 },
];

export const INITIAL_SCENARIO: ScenarioSettings = {
  startingBalance: 46800,
  monthlyGrowthRate: 2.0,
  expenseAdjustment: 0,
};
