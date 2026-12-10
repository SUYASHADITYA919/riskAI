import React from 'react';
import { ShieldAlert, Building2, BellRing, Activity, ArrowUpRight } from 'lucide-react';

export function KpiStrip({ suppliers = [], alerts = [], activeFilter, onFilterChange }) {
  const total = suppliers.length;
  const highRisk = suppliers.filter(
    (s) => Number(s.riskScore) >= 70 || s.riskLevel === 'HIGH' || s.riskLevel === 'CRITICAL'
  ).length;
  const avgScore =
    total > 0
      ? (suppliers.reduce((acc, s) => acc + (Number(s.riskScore) || 0), 0) / total).toFixed(1)
      : '0.0';

  const items = [
    {
      id: 'all',
      label: 'Tracked Suppliers',
      value: total,
      hint: 'Full active network',
      icon: Building2,
      pill: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    },
    {
      id: 'high',
      label: 'High Risk Nodes',
      value: highRisk,
      hint: 'Score 70+ or critical',
      icon: ShieldAlert,
      pill: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    },
    {
      id: 'alerts',
      label: 'Active Alerts',
      value: alerts.length,
      hint: 'Live disruption signals',
      icon: BellRing,
      pill: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    },
    {
      id: 'mean',
      label: 'Avg Risk Score',
      value: `${avgScore}`,
      hint: 'Out of 100 points',
      icon: Activity,
      pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map((item) => {
        const Icon = item.icon;
        const selected = activeFilter === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onFilterChange?.(item.id)}
            className={`surface-card surface-card-hover p-4 text-left flex items-center justify-between gap-3 cursor-pointer ${
              selected ? 'ring-2 ring-slate-900 dark:ring-indigo-400' : ''
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{item.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 inline-flex items-center gap-1">
                {item.hint}
                <ArrowUpRight className="w-3 h-3 opacity-70" />
              </p>
            </div>
            <div className={`p-3 rounded-xl ${item.pill}`}>
              <Icon className="w-5 h-5" />
            </div>
          </button>
        );
      })}
    </section>
  );
}