import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Menu,
  Moon,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { BudgetsView } from './components/BudgetsView';
import { EntryModal } from './components/EntryModal';
import { LedgerTable } from './components/LedgerTable';
import { OverviewView } from './components/OverviewView';
import { ScenariosView } from './components/ScenariosView';
import {
  INITIAL_BUDGETS,
  INITIAL_ENTRIES,
  INITIAL_SCENARIO,
} from './data/initialLedger';
import {
  CategoryBudget,
  LedgerCategory,
  LedgerEntry,
  ScenarioSettings,
} from './types/ledger';
import { buildProjections } from './utils/finance';

type NavTab = 'overview' | 'ledger' | 'scenarios' | 'budgets';

const STORAGE_KEYS = {
  entries: 'tallyline_entries_v1',
  budgets: 'tallyline_budgets_v1',
  scenario: 'tallyline_scenario_v1',
  theme: 'tallyline_theme_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [entries, setEntries] = useState<LedgerEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.entries, INITIAL_ENTRIES)
  );
  const [budgets, setBudgets] = useState<CategoryBudget[]>(() =>
    loadFromStorage(STORAGE_KEYS.budgets, INITIAL_BUDGETS)
  );
  const [scenario, setScenario] = useState<ScenarioSettings>(() =>
    loadFromStorage(STORAGE_KEYS.scenario, INITIAL_SCENARIO)
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LedgerEntry | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage failures
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.budgets, JSON.stringify(budgets));
    } catch {
      // ignore
    }
  }, [budgets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.scenario, JSON.stringify(scenario));
    } catch {
      // ignore
    }
  }, [scenario]);

  const projections = useMemo(
    () => buildProjections(entries, scenario, 12),
    [entries, scenario]
  );

  const handleOpenAddModal = () => {
    setEditingEntry(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (entry: LedgerEntry) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleSaveEntry = (
    payload: Omit<LedgerEntry, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === existingId ? { ...payload, id: existingId } : item
        )
      );
    } else {
      const next: LedgerEntry = {
        ...payload,
        id: `entry-${Date.now()}`,
      };
      setEntries((prev) => [next, ...prev]);
    }
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateBudget = (
    category: LedgerCategory,
    monthlyLimit: number
  ) => {
    setBudgets((prev) =>
      prev.map((b) =>
        b.category === category ? { ...b, monthlyLimit } : b
      )
    );
  };

  const handleResetDemo = () => {
    setEntries(INITIAL_ENTRIES);
    setBudgets(INITIAL_BUDGETS);
    setScenario(INITIAL_SCENARIO);
  };

  const handleClearLedger = () => {
    setEntries([]);
  };

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'ledger', label: 'Cashflow Ledger', icon: BookOpen },
    { id: 'scenarios', label: 'Runway & Scenarios', icon: SlidersHorizontal },
    { id: 'budgets', label: 'Category Budgets', icon: Wallet },
  ];

  const activeLabel =
    navItems.find((item) => item.id === activeTab)?.label ?? 'Overview';

  const selectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-[248px] shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
          <div className="flex h-16 items-center border-b border-slate-200 px-6 dark:border-slate-800">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              Tallyline
            </span>
          </div>

          <nav className="flex-1 space-y-1 p-3" aria-label="Primary navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-1.5 border-t border-slate-200 p-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
            >
              {isDark ? (
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Restore Sample Data</span>
            </button>

            <button
              type="button"
              onClick={handleClearLedger}
              className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Clear Ledger</span>
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-50 flex w-64 flex-col bg-white dark:bg-slate-900">
              <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
                <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Tallyline
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 p-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={`flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium ${
                        isActive
                          ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <div className="space-y-1 border-t border-slate-200 p-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsDark((prev) => !prev)}
                  className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleResetDemo();
                    setMobileMenuOpen(false);
                  }}
                  className="flex h-11 w-full items-center gap-3 rounded-lg px-3 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restore Sample Data</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
                <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Studio Workspace
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  /
                </span>
                <h1 className="font-display font-semibold text-slate-900 dark:text-white truncate">
                  {activeLabel}
                </h1>
              </nav>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                New Entry
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1200px] flex-1 p-4 sm:p-6 lg:p-8">
            {activeTab === 'overview' && (
              <OverviewView
                entries={entries}
                budgets={budgets}
                scenario={scenario}
                projections={projections}
                onNavigateLedger={() => setActiveTab('ledger')}
                onNavigateScenarios={() => setActiveTab('scenarios')}
                onAddEntry={handleOpenAddModal}
              />
            )}

            {activeTab === 'ledger' && (
              <LedgerTable
                entries={entries}
                onAddEntry={handleOpenAddModal}
                onEditEntry={handleOpenEditModal}
                onDeleteEntry={handleDeleteEntry}
              />
            )}

            {activeTab === 'scenarios' && (
              <ScenariosView
                scenario={scenario}
                projections={projections}
                onChangeScenario={setScenario}
              />
            )}

            {activeTab === 'budgets' && (
              <BudgetsView
                entries={entries}
                budgets={budgets}
                onUpdateBudget={handleUpdateBudget}
              />
            )}
          </main>
        </div>
      </div>

      <EntryModal
        isOpen={modalOpen}
        initialEntry={editingEntry}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveEntry}
      />
    </div>
  );
}
