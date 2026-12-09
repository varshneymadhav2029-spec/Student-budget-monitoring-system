export type EntryType = 'income' | 'expense';

export type Recurrence = 'one-time' | 'monthly';

export type LedgerCategory =
  | 'Client Retainers'
  | 'Product Revenue'
  | 'Infrastructure'
  | 'Payroll & Contractors'
  | 'Workspace & Rent'
  | 'Software Tools'
  | 'Marketing'
  | 'Operations';

export interface LedgerEntry {
  id: string;
  date: string; // YYYY-MM-DD
  description: string;
  counterparty: string;
  category: LedgerCategory;
  type: EntryType;
  recurrence: Recurrence;
  amount: number;
  notes?: string;
}

export interface CategoryBudget {
  category: LedgerCategory;
  monthlyLimit: number;
}

export interface ScenarioSettings {
  startingBalance: number;
  monthlyGrowthRate: number; // percentage e.g. 2.5
  expenseAdjustment: number; // percentage e.g. -5
}

export interface MonthlyProjection {
  monthIndex: number;
  monthLabel: string;
  inflow: number;
  outflow: number;
  net: number;
  endingBalance: number;
}
