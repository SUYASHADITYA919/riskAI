import React from 'react';
import { X, RefreshCw, MapPin, Layers } from 'lucide-react';

export function SupplierDetailDrawer({ supplier, onClose, onEvaluate, evaluating }) {
  if (!supplier) return null;

  const entries = Object.entries(supplier.breakdown || {});

  return (
    <div className="surface-card surface-card-hover p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Selected Supplier
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{supplier.name}</h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {[supplier.region, supplier.country].filter(Boolean).join(', ') || 'Global'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              {supplier.category || 'Supply Node'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          aria-label="Close supplier panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">Risk Index</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
            {supplier.riskScore ?? 0}
            <span className="text-sm font-normal text-slate-400"> / 100</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onEvaluate(supplier)}
          disabled={evaluating}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-indigo-500 dark:hover:bg-indigo-400 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${evaluating ? 'animate-spin' : ''}`} />
          {evaluating ? 'Syncing...' : 'Sync Risk'}
        </button>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
          Risk Factors
        </p>
        {entries.length > 0 ? (
          <div className="space-y-2.5">
            {entries.map(([key, val]) => {
              const num = Math.min(100, Math.max(0, Number(val) || 0));
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="capitalize font-medium text-slate-700 dark:text-slate-200">
                      {key}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{num}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                      style={{ width: `${num}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click <strong>Sync Risk</strong> or log a signal to update this supplier's breakdown.
          </p>
        )}
      </div>
    </div>
  );
}