import React from 'react';
import { RotateCcw } from 'lucide-react';
import { INITIAL_SCENARIO } from '../data/initialLedger';
import { MonthlyProjection, ScenarioSettings } from '../types/ledger';
import { formatCurrency } from '../utils/finance';
import { CashflowChart } from './CashflowChart';

interface ScenariosViewProps {
  scenario: ScenarioSettings;
  projections: MonthlyProjection[];
  onChangeScenario: (next: ScenarioSettings) => void;
}

export const ScenariosView: React.FC<ScenariosViewProps> = ({
  scenario,
  projections,
  onChangeScenario,
}) => {
  const lowestBalance = Math.min(...projections.map((p) => p.endingBalance));
  const negativeMonth = projections.find((p) => p.endingBalance < 0);
  const yearEndBalance =
    projections.length > 0
      ? projections[projections.length - 1].endingBalance
      : scenario.startingBalance;

  return (
    <div className="space-y-6">
      {/* Controls + Chart Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Model Assumptions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Adjust reserve, growth, and burn parameters
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeScenario(INITIAL_SCENARIO)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="starting-balance-input"
                  className="font-medium text-slate-700 dark:text-slate-300"
                >
                  Starting Cash Reserve (USD)
                </label>
                <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {formatCurrency(scenario.startingBalance)}
                </span>
              </div>
              <input
                id="starting-balance-input"
                type="number"
                step="500"
                min="0"
                value={scenario.startingBalance}
                onChange={(e) =>
                  onChangeScenario({
                    ...scenario,
                    startingBalance: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="growth-slider"
                  className="font-medium text-slate-700 dark:text-slate-300"
                >
                  Monthly Revenue Growth
                </label>
                <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                  {scenario.monthlyGrowthRate >= 0 ? '+' : ''}
                  {scenario.monthlyGrowthRate.toFixed(1)}%
                </span>
              </div>
              <input
                id="growth-slider"
                type="range"
                min="-10"
                max="15"
                step="0.5"
                value={scenario.monthlyGrowthRate}
                onChange={(e) =>
                  onChangeScenario({
                    ...scenario,
                    monthlyGrowthRate: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-600"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
                <span>-10%</span>
                <span>0%</span>
                <span>+15%</span>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="expense-slider"
                  className="font-medium text-slate-700 dark:text-slate-300"
                >
                  Operating Expense Adjustment
                </label>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {scenario.expenseAdjustment >= 0 ? '+' : ''}
                  {scenario.expenseAdjustment.toFixed(0)}%
                </span>
              </div>
              <input
                id="expense-slider"
                type="range"
                min="-30"
                max="30"
                step="1"
                value={scenario.expenseAdjustment}
                onChange={(e) =>
                  onChangeScenario({
                    ...scenario,
                    expenseAdjustment: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-600"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
                <span>-30%</span>
                <span>0%</span>
                <span>+30%</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Projected 12-Month End
                </span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    yearEndBalance >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {formatCurrency(yearEndBalance)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Lowest Reserve Point
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(lowestBalance)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Reserve Status
                </span>
                <span
                  className={`font-medium ${
                    negativeMonth
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {negativeMonth
                    ? `Deficit in ${negativeMonth.monthLabel}`
                    : 'Solvent across 12 months'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Projected Reserve Trajectory
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compounded monthly from recurring entries plus current month one-time items
            </p>
          </div>
          <CashflowChart projections={projections} mode="balance" />
        </div>
      </div>

      {/* Month-by-Month Ledger Schedule */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            12-Month Cashflow Schedule
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monthly breakdown of projected inflows, outflows, net delta, and ending cash balance
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                <th className="py-2.5 pr-3 pl-5">Month</th>
                <th className="px-3 py-2.5 text-right">Projected Inflow</th>
                <th className="px-3 py-2.5 text-right">Projected Outflow</th>
                <th className="px-3 py-2.5 text-right">Net Cashflow</th>
                <th className="py-2.5 pr-5 pl-3 text-right">Ending Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {projections.map((row) => (
                <tr
                  key={row.monthLabel}
                  className="h-10 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="py-2 pr-3 pl-5 font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                    {row.monthLabel}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(row.inflow)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                    {formatCurrency(row.outflow)}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-mono text-xs font-medium tabular-nums ${
                      row.net >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {formatCurrency(row.net, true)}
                  </td>
                  <td
                    className={`py-2 pr-5 pl-3 text-right font-mono text-xs font-semibold tabular-nums ${
                      row.endingBalance >= 0
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {formatCurrency(row.endingBalance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
