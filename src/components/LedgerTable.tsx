import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { ALL_CATEGORIES } from '../data/initialLedger';
import { LedgerEntry } from '../types/ledger';
import { exportLedgerCsv, formatCurrency, formatShortDate } from '../utils/finance';

interface LedgerTableProps {
  entries: LedgerEntry[];
  onAddEntry: () => void;
  onEditEntry: (entry: LedgerEntry) => void;
  onDeleteEntry: (id: string) => void;
}

type TypeFilter = 'all' | 'income' | 'expense' | 'monthly';
type SortField = 'date' | 'amount';

export const LedgerTable: React.FC<LedgerTableProps> = ({
  entries,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortAsc, setSortAsc] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries
      .filter((entry) => {
        if (typeFilter === 'income' && entry.type !== 'income') return false;
        if (typeFilter === 'expense' && entry.type !== 'expense') return false;
        if (typeFilter === 'monthly' && entry.recurrence !== 'monthly') return false;
        if (categoryFilter !== 'all' && entry.category !== categoryFilter) {
          return false;
        }
        if (!q) return true;
        return (
          entry.description.toLowerCase().includes(q) ||
          entry.counterparty.toLowerCase().includes(q) ||
          entry.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const cmp =
          sortField === 'date'
            ? a.date.localeCompare(b.date)
            : a.amount - b.amount;
        return sortAsc ? cmp : -cmp;
      });
  }, [entries, search, typeFilter, categoryFilter, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const filteredNet = filteredEntries.reduce(
    (sum, item) => sum + (item.type === 'income' ? item.amount : -item.amount),
    0
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description or counterparty..."
              aria-label="Search ledger entries"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-900"
            />
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800"
            role="group"
            aria-label="Filter transactions by type"
          >
            {(
              [
                ['all', 'All'],
                ['income', 'Income'],
                ['expense', 'Expense'],
                ['monthly', 'Recurring'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTypeFilter(key)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  typeFilter === key
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportLedgerCsv(filteredEntries)}
            disabled={filteredEntries.length === 0}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={onAddEntry}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Entry
          </button>
        </div>
      </div>

      {/* Data Grid */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No transactions recorded yet
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Your cashflow ledger is empty. Log your first income retainer or
              operating expense to compute runway and budget utilization.
            </p>
            <button
              type="button"
              onClick={onAddEntry}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Log First Entry
            </button>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No entries match the active filters
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try clearing your search query or switching category filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setCategoryFilter('all');
              }}
              className="mt-4 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
                    <th className="py-2.5 pr-3 pl-4">
                      <button
                        type="button"
                        onClick={() => toggleSort('date')}
                        className="inline-flex items-center gap-1 font-medium hover:text-slate-900 dark:hover:text-slate-200"
                      >
                        Date
                        <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="px-3 py-2.5">Description</th>
                    <th className="hidden px-3 py-2.5 md:table-cell">Category</th>
                    <th className="hidden px-3 py-2.5 sm:table-cell">Cadence</th>
                    <th className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('amount')}
                        className="inline-flex items-center justify-end gap-1 font-medium hover:text-slate-900 dark:hover:text-slate-200"
                      >
                        Amount
                        <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th className="py-2.5 pr-4 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredEntries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="h-11 transition-colors duration-100 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="whitespace-nowrap py-2 pr-3 pl-4 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {formatShortDate(entry.date)}
                      </td>
                      <td className="px-3 py-2">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {entry.description}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.counterparty}
                          <span className="md:hidden"> · {entry.category}</span>
                        </div>
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-2 text-xs text-slate-600 dark:text-slate-300 md:table-cell">
                        {entry.category}
                      </td>
                      <td className="hidden whitespace-nowrap px-3 py-2 text-xs text-slate-500 dark:text-slate-400 sm:table-cell">
                        {entry.recurrence === 'monthly' ? 'Monthly' : 'One-time'}
                      </td>
                      <td
                        className={`whitespace-nowrap px-3 py-2 text-right font-mono text-xs font-semibold tabular-nums ${
                          entry.type === 'income'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {entry.type === 'income'
                          ? formatCurrency(entry.amount, true)
                          : formatCurrency(-entry.amount)}
                      </td>
                      <td className="whitespace-nowrap py-2 pr-4 pl-2 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onEditEntry(entry)}
                            aria-label={`Edit ${entry.description}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            aria-label={`Delete ${entry.description}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
              <span>
                Showing <span className="font-mono tabular-nums font-medium">{filteredEntries.length}</span> of{' '}
                <span className="font-mono tabular-nums font-medium">{entries.length}</span> entries
              </span>
              <span className="font-mono tabular-nums">
                Filtered Net:{' '}
                <strong
                  className={
                    filteredNet >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }
                >
                  {formatCurrency(filteredNet, true)}
                </strong>
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
