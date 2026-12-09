import {
  CategoryBudget,
  LedgerEntry,
  MonthlyProjection,
  ScenarioSettings,
} from '../types/ledger';

export function formatCurrency(amount: number, showSign = false): string {
  const absFormatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));

  if (amount < 0) {
    return `-${absFormatted}`;
  }
  if (showSign && amount > 0) {
    return `+${absFormatted}`;
  }
  return absFormatted;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const d = new Date(year, month, day);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface LedgerSummary {
  totalInflow: number;
  totalOutflow: number;
  netCashflow: number;
  recurringInflow: number;
  recurringOutflow: number;
  recurringNet: number;
  runwayMonths: number | null; // null means cashflow positive / infinite runway
}

export function calculateSummary(
  entries: LedgerEntry[],
  startingBalance: number
): LedgerSummary {
  let totalInflow = 0;
  let totalOutflow = 0;
  let recurringInflow = 0;
  let recurringOutflow = 0;

  for (const entry of entries) {
    if (entry.type === 'income') {
      totalInflow += entry.amount;
      if (entry.recurrence === 'monthly') recurringInflow += entry.amount;
    } else {
      totalOutflow += entry.amount;
      if (entry.recurrence === 'monthly') recurringOutflow += entry.amount;
    }
  }

  const netCashflow = totalInflow - totalOutflow;
  const recurringNet = recurringInflow - recurringOutflow;

  let runwayMonths: number | null = null;
  if (recurringNet < 0) {
    const monthlyBurn = Math.abs(recurringNet);
    runwayMonths = startingBalance > 0 ? Number((startingBalance / monthlyBurn).toFixed(1)) : 0;
  }

  return {
    totalInflow,
    totalOutflow,
    netCashflow,
    recurringInflow,
    recurringOutflow,
    recurringNet,
    runwayMonths,
  };
}

export function buildProjections(
  entries: LedgerEntry[],
  scenario: ScenarioSettings,
  months = 12
): MonthlyProjection[] {
  const summary = calculateSummary(entries, scenario.startingBalance);

  // Base monthly projection uses recurring baseline; if there are no recurring items, falls back to current totals for month 1
  const baseInflow =
    summary.recurringInflow > 0 ? summary.recurringInflow : summary.totalInflow;
  const baseOutflow =
    summary.recurringOutflow > 0 ? summary.recurringOutflow : summary.totalOutflow;

  const oneTimeInflow = entries
    .filter((e) => e.type === 'income' && e.recurrence === 'one-time')
    .reduce((acc, e) => acc + e.amount, 0);
  const oneTimeOutflow = entries
    .filter((e) => e.type === 'expense' && e.recurrence === 'one-time')
    .reduce((acc, e) => acc + e.amount, 0);

  const growthMultiplier = 1 + scenario.monthlyGrowthRate / 100;
  const expenseMultiplier = 1 + scenario.expenseAdjustment / 100;

  const now = new Date(2026, 11, 1); // Dec 2026
  const projections: MonthlyProjection[] = [];
  let runningBalance = scenario.startingBalance;

  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthLabel = d.toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    });

    const projectedInflow =
      Math.round(baseInflow * Math.pow(growthMultiplier, i)) +
      (i === 0 && summary.recurringInflow > 0 ? oneTimeInflow : 0);

    const projectedOutflow =
      Math.round(baseOutflow * expenseMultiplier) +
      (i === 0 && summary.recurringOutflow > 0 ? oneTimeOutflow : 0);

    const net = projectedInflow - projectedOutflow;
    runningBalance += net;

    projections.push({
      monthIndex: i,
      monthLabel,
      inflow: projectedInflow,
      outflow: projectedOutflow,
      net,
      endingBalance: runningBalance,
    });
  }

  return projections;
}

export interface CategorySpendRow {
  category: string;
  spent: number;
  limit: number;
  utilizationPct: number;
  status: 'On track' | 'Near limit' | 'Over limit';
}

export function calculateCategorySpend(
  entries: LedgerEntry[],
  budgets: CategoryBudget[]
): CategorySpendRow[] {
  const spentByCategory = new Map<string, number>();

  for (const entry of entries) {
    if (entry.type === 'expense') {
      spentByCategory.set(
        entry.category,
        (spentByCategory.get(entry.category) ?? 0) + entry.amount
      );
    }
  }

  return budgets.map((b) => {
    const spent = spentByCategory.get(b.category) ?? 0;
    const utilizationPct = b.monthlyLimit > 0 ? Math.round((spent / b.monthlyLimit) * 100) : 0;
    let status: CategorySpendRow['status'] = 'On track';
    if (spent > b.monthlyLimit) {
      status = 'Over limit';
    } else if (utilizationPct >= 80) {
      status = 'Near limit';
    }

    return {
      category: b.category,
      spent,
      limit: b.monthlyLimit,
      utilizationPct,
      status,
    };
  });
}

export function exportLedgerCsv(entries: LedgerEntry[]): void {
  const headers = [
    'Date',
    'Description',
    'Counterparty',
    'Category',
    'Type',
    'Recurrence',
    'Amount (USD)',
    'Notes',
  ];

  const escapeCsv = (value: string | number | undefined): string => {
    const str = String(value ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = entries.map((e) => [
    e.date,
    e.description,
    e.counterparty,
    e.category,
    e.type,
    e.recurrence,
    e.type === 'expense' ? -e.amount : e.amount,
    e.notes ?? '',
  ]);

  const csvContent = [
    headers.map(escapeCsv).join(','),
    ...rows.map((r) => r.map(escapeCsv).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `tallyline-ledger-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
