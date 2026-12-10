import React from 'react';
import { AlertTriangle, Bell, Plus } from 'lucide-react';

const cardVariants = [
  'bg-violet-100/80 border-violet-200/80 text-slate-900 dark:bg-violet-950/50 dark:border-violet-800/60 dark:text-slate-100',
  'bg-slate-900 border-slate-800 text-white dark:bg-slate-800 dark:border-slate-700 dark:text-white',
  'bg-rose-100/80 border-rose-200/80 text-slate-900 dark:bg-rose-950/50 dark:border-rose-800/60 dark:text-slate-100',
];

export function AlertsStackCard({ alerts = [], suppliers = [], onSelectSupplier, onOpenIngest }) {
  const handleCardClick = (alert) => {
    const match = suppliers.find(
      (s) =>
        (alert.supplierId && s._id === alert.supplierId) ||
        (alert.supplierName && s.name?.toLowerCase() === alert.supplierName.toLowerCase())
    );
    if (match) {
      onSelectSupplier?.(match);
    }
  };

  return (
    <div className="surface-card surface-card-hover p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Alerts & Signals</h2>
        </div>
        <button
          type="button"
          onClick={onOpenIngest}
          className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Signal
        </button>
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-3 max-h-[340px] overflow-y-auto pr-0.5">
          {alerts.map((alert, index) => {
            const style = cardVariants[index % cardVariants.length];
            const priorityNum =
              alert.severity?.toLowerCase() === 'critical'
                ? 1
                : alert.severity?.toLowerCase() === 'high'
                ? 2
                : index + 2;

            return (
              <button
                key={alert._id || index}
                type="button"
                onClick={() => handleCardClick(alert)}
                className={`w-full text-left rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${style}`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] opacity-75">
                  <span className="uppercase tracking-wider font-semibold">
                    {alert.severity || 'Signal'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    {alert.supplierName || 'Supply Chain'}
                  </span>
                </div>

                <p className="font-bold text-sm mt-1.5 leading-snug">
                  {alert.title || alert.supplierName || 'Risk Disruption Alert'}
                </p>

                <p className="text-xs opacity-85 mt-1 line-clamp-2 leading-relaxed">
                  {alert.message || alert.summary || 'Disruption signal recorded for review.'}
                </p>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="opacity-75">Priority</span>
                  <span className="w-6 h-6 rounded-full bg-white/85 text-slate-900 font-bold text-xs inline-flex items-center justify-center shadow-2xs">
                    {priorityNum}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
          No active alerts right now. Click <strong>Add Signal</strong> to test a live disruption.
        </div>
      )}
    </div>
  );
}