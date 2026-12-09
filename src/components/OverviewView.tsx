import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CategoryBudget,
  LedgerEntry,
  MonthlyProjection,
  ScenarioSettings,
} from '../types/ledger';
import {
  calculateCategorySpend,
  calculateSummary,
  formatCurrency,
  formatShortDate,
} from '../utils/finance';
import { CashflowChart } from './CashflowChart';

interface OverviewViewProps {
  entries: LedgerEntry[];
  budgets: CategoryBudget[];
  scenario: ScenarioSettings;
  projections: MonthlyProjection[];
  onNavigateLedger: () => void;
  onNavigateScenarios: () => void;
  onAddEntry: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  entries,
  budgets,
  scenario,
  projections,
  onNavigateLedger,
  onNavigateScenarios,
  onAddEntry,
}) => {
  const [chartMode, setChartMode] = useState<'balance' | 'bars'>('balance');

  const summary = calculateSummary(entries, scenario.startingBalance);
  const categoryRows = calculateCategorySpend(entries, budgets).sort(
    (a, b) => b.spent - a.spent
  );
  const recentEntries = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const endingTwelveMonthBalance =
    projections.length > 0
      ? projections[projections.length - 1].endingBalance
      : scenario.startingBalance;

  return (
    <div className="space-y-6">
      {/* 4-column summary strip */}
      <section
        aria-label="Key financial metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Current Cash Reserve
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatCurrency(scenario.startingBalance)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            12-mo target{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {formatCurrency(endingTwelveMonthBalance)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Recurring Inflow
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {formatCurrency(summary.recurringInflow)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Total logged{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {formatCurrency(summary.totalInflow)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Monthly Recurring Outflow
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatCurrency(summary.recurringOutflow)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Total logged{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {formatCurrency(summary.totalOutflow)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Recurring Net & Runway
          </div>
          <div
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
              summary.recurringNet >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatCurrency(summary.recurringNet, true)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {summary.runwayMonths === null
              ? 'Cashflow positive · Surplus'
              : `${summary.runwayMonths} months runway at current burn`}
          </div>
        </div>
      </section>

      {/* Main Chart + Category Allocation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                12-Month Cashflow Horizon
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {scenario.monthlyGrowthRate >= 0 ? '+' : ''}
                {scenario.monthlyGrowthRate.toFixed(1)}% monthly revenue growth ·{' '}
                {scenario.expenseAdjustment >= 0 ? '+' : ''}
                {scenario.expenseAdjustment.toFixed(0)}% expense variance
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setChartMode('balance')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    chartMode === 'balance'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Reserve Curve
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('bars')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    chartMode === 'bars'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  In vs Out
                </button>
              </div>
              <button
                type="button"
                onClick={onNavigateScenarios}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Tune Model
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <CashflowChart projections={projections} mode={chartMode} />
        </div>

        {/* Budget Utilization Snapshot */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Expense Allocation
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current spend vs monthly target
              </p>
            </div>
          </div>

          {entries.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Log expenses to track monthly category utilization.
            </div>
          ) : (
            <div className="space-y-4">
              {categoryRows.map((row) => {
                const barWidth = Math.min(100, row.utilizationPct);
                const barColor =
                  row.status === 'Over limit'
                    ? 'bg-rose-600 dark:bg-rose-500'
                    : row.status === 'Near limit'
                    ? 'bg-amber-600 dark:bg-amber-500'
                    : 'bg-blue-600 dark:bg-blue-500';
                const statusColor =
                  row.status === 'Over limit'
                    ? 'text-rose-700 dark:text-rose-400'
                    : row.status === 'Near limit'
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400';

                return (
                  <div key={row.category} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        {row.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                        {formatCurrency(row.spent)} / {formatCurrency(row.limit)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <div className={`flex justify-between text-[11px] ${statusColor}`}>
                      <span>{row.status}</span>
                      <span className="font-mono tabular-nums">{row.utilizationPct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Ledger Activity */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Activity
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Latest entries recorded in your ledger
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateLedger}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            Open Full Ledger
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {recentEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No entries yet
            </p>
            <button
              type="button"
              onClick={onAddEntry}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Log First Entry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                  <th className="py-2.5 pr-3 pl-5">Date</th>
                  <th className="px-3 py-2.5">Description</th>
                  <th className="hidden px-3 py-2.5 sm:table-cell">Category</th>
                  <th className="hidden px-3 py-2.5 md:table-cell">Cadence</th>
                  <th className="py-2.5 pr-5 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {recentEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="h-10.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap py-2 pr-3 pl-5 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatShortDate(entry.date)}
                    </td>
                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                      {entry.description}
                      <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                        · {entry.counterparty}
                      </span>
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-2 text-xs text-slate-600 dark:text-slate-300 sm:table-cell">
                      {entry.category}
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-2 text-xs text-slate-500 dark:text-slate-400 md:table-cell">
                      {entry.recurrence === 'monthly' ? 'Monthly' : 'One-time'}
                    </td>
                    <td
                      className={`whitespace-nowrap py-2 pr-5 pl-3 text-right font-mono text-xs font-semibold tabular-nums ${
                        entry.type === 'income'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {entry.type === 'income'
                        ? formatCurrency(entry.amount, true)
                        : formatCurrency(-entry.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
