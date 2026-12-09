import React, { useState } from 'react';
import { MonthlyProjection } from '../types/ledger';
import { formatCurrency } from '../utils/finance';

interface CashflowChartProps {
  projections: MonthlyProjection[];
  mode?: 'bars' | 'balance';
}

export const CashflowChart: React.FC<CashflowChartProps> = ({
  projections,
  mode = 'balance',
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (projections.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
        No projection data available.
      </div>
    );
  }

  const width = 760;
  const height = 260;
  const padLeft = 64;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  if (mode === 'bars') {
    const maxVal = Math.max(
      1000,
      ...projections.map((p) => Math.max(p.inflow, p.outflow))
    );
    const niceMax = Math.ceil(maxVal / 2000) * 2000;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));
    const slotW = innerW / projections.length;
    const barW = Math.min(18, Math.max(8, slotW * 0.28));

    const active = hoveredIdx !== null ? projections[hoveredIdx] : null;

    return (
      <div className="relative">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-600 dark:bg-blue-500" />
              Projected Inflow
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 dark:bg-slate-600" />
              Projected Outflow
            </span>
          </div>
          {active ? (
            <div className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
              {active.monthLabel} · In {formatCurrency(active.inflow)} · Out{' '}
              {formatCurrency(active.outflow)} · Net{' '}
              <span
                className={
                  active.net >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }
              >
                {formatCurrency(active.net, true)}
              </span>
            </div>
          ) : (
            <div className="text-slate-500 dark:text-slate-400">
              Hover a month to inspect inflow & outflow
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-64 w-full overflow-visible"
          role="img"
          aria-label="12-month cashflow inflow and outflow bar chart"
        >
          {ticks.map((tick) => {
            const y = padTop + innerH - (tick / niceMax) * innerH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[10px] tabular-nums dark:fill-slate-400"
                >
                  {tick === 0 ? '$0' : `$${Math.round(tick / 1000)}k`}
                </text>
              </g>
            );
          })}

          {projections.map((p, idx) => {
            const cx = padLeft + idx * slotW + slotW / 2;
            const inH = (p.inflow / niceMax) * innerH;
            const outH = (p.outflow / niceMax) * innerH;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={p.monthLabel}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={padLeft + idx * slotW}
                  y={padTop}
                  width={slotW}
                  height={innerH}
                  className={
                    isHovered
                      ? 'fill-slate-100/70 dark:fill-slate-800/50'
                      : 'fill-transparent'
                  }
                />
                <rect
                  x={cx - barW - 2}
                  y={padTop + innerH - inH}
                  width={barW}
                  height={Math.max(2, inH)}
                  rx={2}
                  className="fill-blue-600 transition-opacity duration-150 dark:fill-blue-500"
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.55}
                />
                <rect
                  x={cx + 2}
                  y={padTop + innerH - outH}
                  width={barW}
                  height={Math.max(2, outH)}
                  rx={2}
                  className="fill-slate-300 transition-opacity duration-150 dark:fill-slate-600"
                  opacity={hoveredIdx === null || isHovered ? 1 : 0.55}
                />
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className={`font-mono text-[10px] ${
                    isHovered
                      ? 'fill-slate-900 font-semibold dark:fill-white'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {p.monthLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // Balance curve mode
  const balances = projections.map((p) => p.endingBalance);
  const rawMin = Math.min(0, ...balances);
  const rawMax = Math.max(10000, ...balances);
  const minVal = Math.floor(rawMin / 5000) * 5000;
  const maxVal = Math.ceil(rawMax / 5000) * 5000;
  const range = Math.max(1, maxVal - minVal);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) =>
    Math.round(minVal + range * t)
  );

  const getX = (idx: number) =>
    padLeft + (idx / Math.max(1, projections.length - 1)) * innerW;
  const getY = (val: number) =>
    padTop + innerH - ((val - minVal) / range) * innerH;

  const linePoints = projections
    .map((p, idx) => `${getX(idx)},${getY(p.endingBalance)}`)
    .join(' ');

  const areaPath = `M ${getX(0)},${getY(minVal)} ${projections
    .map((p, idx) => `L ${getX(idx)},${getY(p.endingBalance)}`)
    .join(' ')} L ${getX(projections.length - 1)},${getY(minVal)} Z`;

  const zeroY = getY(0);
  const active = hoveredIdx !== null ? projections[hoveredIdx] : null;

  return (
    <div className="relative">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-blue-600 dark:bg-blue-400" />
            Projected Cash Reserve
          </span>
        </div>
        {active ? (
          <div className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
            {active.monthLabel} · Balance {formatCurrency(active.endingBalance)} · Net{' '}
            <span
              className={
                active.net >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }
            >
              {formatCurrency(active.net, true)}
            </span>
          </div>
        ) : (
          <div className="text-slate-500 dark:text-slate-400">
            Hover points along the timeline to inspect monthly ending balance
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-64 w-full overflow-visible"
        role="img"
        aria-label="12-month projected cash balance line chart"
      >
        <defs>
          <linearGradient id="cashReserveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[10px] tabular-nums dark:fill-slate-400"
              >
                {tick < 0
                  ? `-$${Math.round(Math.abs(tick) / 1000)}k`
                  : tick === 0
                  ? '$0'
                  : `$${Math.round(tick / 1000)}k`}
              </text>
            </g>
          );
        })}

        {minVal < 0 && maxVal > 0 && (
          <line
            x1={padLeft}
            y1={zeroY}
            x2={width - padRight}
            y2={zeroY}
            className="stroke-rose-500/60"
            strokeWidth={1.25}
          />
        )}

        <path d={areaPath} fill="url(#cashReserveFill)" />

        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth={2.25}
          strokeLinejoin="round"
          strokeLinecap="round"
          points={linePoints}
        />

        {projections.map((p, idx) => {
          const x = getX(idx);
          const y = getY(p.endingBalance);
          const isHovered = hoveredIdx === idx;
          const slotW = innerW / projections.length;

          return (
            <g
              key={p.monthLabel}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={x - slotW / 2}
                y={padTop}
                width={slotW}
                height={innerH}
                fill="transparent"
              />
              {isHovered && (
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + innerH}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth={1}
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={isHovered ? 5 : 3}
                className={
                  p.endingBalance < 0
                    ? 'fill-rose-600 stroke-white dark:stroke-slate-900'
                    : 'fill-blue-600 stroke-white dark:stroke-slate-900'
                }
                strokeWidth={1.75}
              />
              <text
                x={x}
                y={height - 10}
                textAnchor="middle"
                className={`font-mono text-[10px] ${
                  isHovered
                    ? 'fill-slate-900 font-semibold dark:fill-white'
                    : 'fill-slate-500 dark:fill-slate-400'
                }`}
              >
                {p.monthLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
