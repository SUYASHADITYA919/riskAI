import React, { useMemo, useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';

export function RiskChartCard({ suppliers = [], selectedSupplier, onSelectSupplier }) {
  const [chartType, setChartType] = useState('line'); // 'line' | 'bar'
  const [scope, setScope] = useState('all'); // 'all' | 'high' | 'moderate'
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const points = useMemo(() => {
    const base = [...suppliers].sort((a, b) => (Number(b.riskScore) || 0) - (Number(a.riskScore) || 0));
    if (scope === 'high') return base.filter((s) => (Number(s.riskScore) || 0) >= 50);
    if (scope === 'moderate') return base.filter((s) => (Number(s.riskScore) || 0) < 50);
    return base;
  }, [suppliers, scope]);

  const width = 620;
  const height = 220;
  const padX = 36;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const coords = useMemo(() => {
    if (points.length === 0) return [];
    const step = points.length > 1 ? plotW / (points.length - 1) : plotW / 2;
    return points.map((s, idx) => {
      const score = Math.min(100, Math.max(0, Number(s.riskScore) || 0));
      const x = points.length > 1 ? padX + idx * step : width / 2;
      const y = padTop + plotH - (score / 100) * plotH;
      const shortLabel = (s.name || 'Node').split(' ').slice(0, 2).join(' ');
      return { supplier: s, score, x, y, shortLabel };
    });
  }, [points, plotW, plotH]);

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const baselinePath = coords
    .map((c, i) => {
      const baseScore = Math.max(10, Math.round(c.score * 0.65));
      const y = padTop + plotH - (baseScore / 100) * plotH;
      return `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="surface-card surface-card-hover p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Risk Score Overview</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hover or click any supplier to inspect live exposure
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'high', label: 'Elevated' },
              { id: 'moderate', label: 'Low/Mid' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScope(tab.id)}
                className={`px-3 py-1 rounded-full font-medium transition cursor-pointer ${
                  scope === tab.id
                    ? 'bg-slate-900 text-white dark:bg-indigo-500 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setChartType('line')}
              title="Line Trend"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                chartType === 'line'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setChartType('bar')}
              title="Bar Comparison"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                chartType === 'bar'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 p-3">
        {activePoint && (
          <div className="mb-2 flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-indigo-950/90 dark:border dark:border-indigo-500/30">
            <span className="font-semibold truncate">{activePoint.supplier.name}</span>
            <span className="ml-3 shrink-0 font-mono">
              Risk: <strong>{activePoint.score}</strong>/100 · {activePoint.supplier.region || 'Global'}
            </span>
          </div>
        )}

        {coords.length > 0 ? (
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = padTop + plotH - (tick / 100) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={padX}
                    x2={width - padX}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeDasharray="3 3"
                    className="text-slate-200 dark:text-slate-800"
                  />
                  <text
                    x={padX - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {chartType === 'line' ? (
              <>
                <path
                  d={baselinePath}
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="1.75"
                  strokeDasharray="3 4"
                  opacity="0.7"
                />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {coords.map((c, idx) => {
                  const isSelected = selectedSupplier?._id === c.supplier._id;
                  const isHovered = hoveredIdx === idx;
                  return (
                    <g
                      key={c.supplier._id || idx}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => onSelectSupplier?.(c.supplier)}
                    >
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={isSelected || isHovered ? 7 : 4.5}
                        fill={isSelected ? '#111827' : '#ffffff'}
                        stroke="#4f46e5"
                        strokeWidth="2.5"
                      />
                      <text
                        x={c.x}
                        y={height - 10}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                      >
                        {c.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </>
            ) : (
              coords.map((c, idx) => {
                const barW = Math.min(44, Math.max(16, (plotW / coords.length) * 0.52));
                const barH = (c.score / 100) * plotH;
                const y = padTop + plotH - barH;
                const isSelected = selectedSupplier?._id === c.supplier._id;
                return (
                  <g
                    key={c.supplier._id || idx}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => onSelectSupplier?.(c.supplier)}
                  >
                    <rect
                      x={c.x - barW / 2}
                      y={y}
                      width={barW}
                      height={Math.max(4, barH)}
                      rx="6"
                      className={`transition-all ${
                        isSelected
                          ? 'fill-slate-900 dark:fill-indigo-400'
                          : c.score >= 70
                          ? 'fill-rose-500/85 hover:fill-rose-500'
                          : c.score >= 40
                          ? 'fill-indigo-500/85 hover:fill-indigo-500'
                          : 'fill-emerald-500/80 hover:fill-emerald-500'
                      }`}
                    />
                    <text
                      x={c.x}
                      y={height - 10}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {c.shortLabel}
                    </text>
                  </g>
                );
              })
            )}
          </svg>
        ) : (
          <div className="h-52 flex items-center justify-center text-xs text-slate-400">
            No suppliers in this filter range.
          </div>
        )}
      </div>
    </div>
  );
}