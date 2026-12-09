import React from 'react';
import { CategoryBudget, LedgerCategory, LedgerEntry } from '../types/ledger';
import { calculateCategorySpend, formatCurrency } from '../utils/finance';

interface BudgetsViewProps {
  entries: LedgerEntry[];
  budgets: CategoryBudget[];
  onUpdateBudget: (category: LedgerCategory, monthlyLimit: number) => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  entries,
  budgets,
  onUpdateBudget,
}) => {
  const rows = calculateCategorySpend(entries, budgets);
  const totalBudget = budgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
  const totalSpent = rows.reduce((sum, r) => sum + r.spent, 0);
  const remaining = totalBudget - totalSpent;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Monthly Budget
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatCurrency(totalBudget)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Logged Expenses
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatCurrency(totalSpent)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Remaining Allocation
          </div>
          <div
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
              remaining >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatCurrency(remaining, true)}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Monthly Category Targets
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Edit target limits inline to adjust allocation thresholds across categories
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                <th className="py-2.5 pr-3 pl-5">Category</th>
                <th className="px-3 py-2.5 text-right">Current Spend</th>
                <th className="px-3 py-2.5 text-right">Monthly Limit (USD)</th>
                <th className="hidden px-4 py-2.5 md:table-cell">Utilization</th>
                <th className="py-2.5 pr-5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {rows.map((row) => {
                const barWidth = Math.min(100, row.utilizationPct);
                const barColor =
                  row.status === 'Over limit'
                    ? 'bg-rose-600 dark:bg-rose-500'
                    : row.status === 'Near limit'
                    ? 'bg-amber-600 dark:bg-amber-500'
                    : 'bg-blue-600 dark:bg-blue-500';
                const statusClass =
                  row.status === 'Over limit'
                    ? 'text-rose-700 dark:text-rose-400'
                    : row.status === 'Near limit'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400';

                return (
                  <tr
                    key={row.category}
                    className="h-12 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2 pr-3 pl-5 font-medium text-slate-900 dark:text-slate-100">
                      {row.category}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {formatCurrency(row.spent)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <input
                        type="number"
                        min="0"
                        step="50"
                        aria-label={`Monthly budget limit for ${row.category}`}
                        value={row.limit}
                        onChange={(e) =>
                          onUpdateBudget(
                            row.category as LedgerCategory,
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="h-8 w-28 rounded-md border border-slate-200 bg-white px-2.5 text-right font-mono text-xs tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </td>
                    <td className="hidden px-4 py-2 md:table-cell">
                      <div className="flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                        <span className="w-10 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {row.utilizationPct}%
                        </span>
                      </div>
                    </td>
                    <td
                      className={`py-2 pr-5 pl-3 text-right text-xs font-medium ${statusClass}`}
                    >
                      {row.status}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
