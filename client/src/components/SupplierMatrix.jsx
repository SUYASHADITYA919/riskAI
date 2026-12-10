import React, { useMemo, useState } from 'react';
import { Search, ChevronRight } from 'lucide-react';

function scoreBadge(score) {
  const num = Number(score) || 0;
  if (num >= 70) {
    return 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
  }
  if (num >= 40) {
    return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
  }
  return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
}

export function SupplierMatrix({ suppliers = [], selectedId, onSelect, quickFilter = 'all' }) {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    return suppliers
      .filter((s) => {
        const q = query.trim().toLowerCase();
        const matchesSearch =
          !q ||
          s.name?.toLowerCase().includes(q) ||
          s.region?.toLowerCase().includes(q) ||
          s.country?.toLowerCase().includes(q) ||
          s.category?.toLowerCase().includes(q);

        const matchesQuick =
          quickFilter !== 'high' ||
          (Number(s.riskScore) || 0) >= 70 ||
          s.riskLevel === 'HIGH' ||
          s.riskLevel === 'CRITICAL';

        return matchesSearch && matchesQuick;
      })
      .sort((a, b) => (Number(b.riskScore) || 0) - (Number(a.riskScore) || 0));
  }, [suppliers, query, quickFilter]);

  return (
    <div className="surface-card surface-card-hover p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Suppliers & Risk</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click a supplier row to inspect breakdown or run risk sync
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter supplier, region, sector..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-2.5 px-3">Supplier</th>
              <th className="py-2.5 px-3">Region</th>
              <th className="py-2.5 px-3">Category</th>
              <th className="py-2.5 px-3">Risk</th>
              <th className="py-2.5 px-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.map((s) => {
              const active = s._id === selectedId;
              return (
                <tr
                  key={s._id}
                  onClick={() => onSelect?.(s)}
                  className={`transition cursor-pointer ${
                    active
                      ? 'bg-indigo-50/90 dark:bg-indigo-500/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                    <span>{s.name}</span>
                    {s.tier && (
                      <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        T{s.tier}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 text-xs">
                    {[s.region, s.country].filter(Boolean).join(', ') || 'Global'}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 text-xs">
                    {s.category || 'General'}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${scoreBadge(
                        s.riskScore
                      )}`}
                    >
                      {s.riskScore ?? 0} / 100
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-slate-400">
                    <ChevronRight className="w-4 h-4 inline" />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                  No matching suppliers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}