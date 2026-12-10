import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw,
  Plus,
  Sun,
  Moon,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  fetchAlerts,
  fetchSuppliers,
  ingestSignal,
  triggerRiskUpdate,
} from '../services/api';
import { KpiStrip } from '../components/KpiStrip';
import { RiskChartCard } from '../components/RiskChartCard';
import { AlertsStackCard } from '../components/AlertsStackCard';
import { SupplierMatrix } from '../components/SupplierMatrix';
import { SupplierDetailDrawer } from '../components/SupplierDetailDrawer';
import { SignalIngestModal } from '../components/SignalIngestModal';

export function DashboardPage() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('riskai-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [suppliers, setSuppliers] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [quickFilter, setQuickFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('riskai-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [supList, alertList] = await Promise.all([fetchSuppliers(), fetchAlerts()]);
      setSuppliers(supList);
      setAlerts(alertList);
      setSelectedSupplier((prev) =>
        prev ? supList.find((s) => s._id === prev._id) || null : null
      );
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to reach backend API',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSignalSubmit = async (data) => {
    await ingestSignal(data);
    setBanner({ type: 'ok', text: `Signal logged for ${data.supplierName}` });
    await loadData();
  };

  const handleEvaluateSupplier = async (supplier) => {
    setEvaluating(true);
    try {
      await triggerRiskUpdate({
        supplierId: supplier._id,
        supplierName: supplier.name,
      });
      setBanner({ type: 'ok', text: `Risk synced for ${supplier.name}` });
      await loadData();
    } catch (err) {
      setBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Risk sync failed',
      });
    } finally {
      setEvaluating(false);
    }
  };

  const handleKpiFilter = (id) => {
    if (id === 'high') {
      setQuickFilter((prev) => (prev === 'high' ? 'all' : 'high'));
    } else {
      setQuickFilter('all');
    }
  };

  return (
    <div
      style={{ background: 'var(--app-bg)' }}
      className="min-h-screen p-3 sm:p-6 md:p-8 text-slate-900 dark:text-slate-100"
    >
      <div
        style={{
          backgroundColor: 'var(--shell-bg)',
          borderColor: 'var(--shell-border)',
        }}
        className="max-w-[1380px] mx-auto rounded-3xl border shadow-xl p-4 sm:p-6 md:p-8 space-y-6"
      >
        {/* Top Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white dark:bg-indigo-500 flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                RiskAI
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-indigo-500 dark:hover:bg-indigo-400 text-xs font-semibold transition cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              New Signal
            </button>
          </div>
        </header>

        {/* Status Banner */}
        {banner && (
          <div
            className={`px-4 py-3 rounded-2xl border text-xs font-medium flex items-center justify-between ${
              banner.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {banner.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              {banner.text}
            </span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs underline opacity-75 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <KpiStrip
          suppliers={suppliers}
          alerts={alerts}
          activeFilter={quickFilter}
          onFilterChange={handleKpiFilter}
        />

        {/* Chart + Stacked Alert Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8">
            <RiskChartCard
              suppliers={suppliers}
              selectedSupplier={selectedSupplier}
              onSelectSupplier={setSelectedSupplier}
            />
          </div>

          <div className="lg:col-span-4">
            <AlertsStackCard
              alerts={alerts}
              suppliers={suppliers}
              onSelectSupplier={setSelectedSupplier}
              onOpenIngest={() => setModalOpen(true)}
            />
          </div>
        </div>

        {/* Supplier Table + Detail Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={selectedSupplier ? 'lg:col-span-8' : 'lg:col-span-12'}>
            <SupplierMatrix
              suppliers={suppliers}
              selectedId={selectedSupplier?._id}
              onSelect={setSelectedSupplier}
              quickFilter={quickFilter}
            />
          </div>

          {selectedSupplier && (
            <div className="lg:col-span-4">
              <SupplierDetailDrawer
                supplier={selectedSupplier}
                onClose={() => setSelectedSupplier(null)}
                onEvaluate={handleEvaluateSupplier}
                evaluating={evaluating}
              />
            </div>
          )}
        </div>

        {/* Bottom Light / Dark Mode Switch */}
        <footer className="pt-2 flex items-center justify-between text-xs text-slate-400">
          <span>RiskAI · Connected to Express & MongoDB Atlas</span>

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setDarkMode(false)}
              aria-label="Light theme"
              className={`p-2 rounded-full transition cursor-pointer ${
                !darkMode
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(true)}
              aria-label="Dark theme"
              className={`p-2 rounded-full transition cursor-pointer ${
                darkMode
                  ? 'bg-slate-950 text-indigo-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>
        </footer>

        <SignalIngestModal
          open={modalOpen}
          suppliers={suppliers}
          onClose={() => setModalOpen(false)}
          onSubmitSignal={handleSignalSubmit}
        />
      </div>
    </div>
  );
}