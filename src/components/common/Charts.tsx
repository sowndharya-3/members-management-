import React, { useState } from 'react';
import { formatINR } from '../../utils/calculations';

export interface BarSeriesPoint {
  label: string;
  primary: number;
  secondary?: number;
}

interface GroupedBarChartProps {
  data: BarSeriesPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  isCurrency?: boolean;
  height?: number;
}

export const GroupedBarChart: React.FC<GroupedBarChartProps> = ({
  data,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#078D51',
  secondaryColor = '#E32636',
  isCurrency = true,
  height = 220,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    10,
    ...data.map((d) => Math.max(d.primary, d.secondary ?? 0))
  );
  const niceMax =
    maxVal <= 50
      ? Math.ceil(maxVal / 10) * 10
      : maxVal <= 500
      ? Math.ceil(maxVal / 50) * 50
      : Math.ceil(maxVal / 1000) * 1000;
  const chartW = 540;
  const chartH = height;
  const padL = 48;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const groupW = plotW / Math.max(1, data.length);
  const hasSecondary = Boolean(secondaryLabel);
  const barW = hasSecondary ? Math.min(12, groupW * 0.34) : Math.min(20, groupW * 0.52);

  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="relative w-full">
      <div className="mb-2 flex flex-wrap items-center justify-end gap-4 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: primaryColor }}
          />
          <span>{primaryLabel}</span>
        </span>
        {secondaryLabel && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: secondaryColor }}
            />
            <span>{secondaryLabel}</span>
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={primaryLabel}
      >
        {ticks.map((t) => {
          const y = padT + plotH * (1 - t);
          const val = Math.round(niceMax * t);
          const tickLabel =
            val >= 1000 ? `${Math.round(val / 1000)}k` : String(val);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={chartW - padR}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray={t === 0 ? undefined : '3 3'}
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="#64748B"
                className="font-mono tabular-nums"
              >
                {tickLabel}
              </text>
            </g>
          );
        })}

        {data.map((d, idx) => {
          const cx = padL + idx * groupW + groupW / 2;
          const h1 = (d.primary / niceMax) * plotH;
          const h2 = ((d.secondary ?? 0) / niceMax) * plotH;
          const isHovered = hoveredIdx === idx;

          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <rect
                  x={padL + idx * groupW + 2}
                  y={padT}
                  width={groupW - 4}
                  height={plotH}
                  rx={4}
                  fill="#EFF6FF"
                />
              )}
              <rect
                x={hasSecondary ? cx - barW - 1.5 : cx - barW / 2}
                y={padT + plotH - h1}
                width={barW}
                height={Math.max(2, h1)}
                rx={2.5}
                fill={primaryColor}
                opacity={hoveredIdx !== null && !isHovered ? 0.65 : 1}
              />
              {hasSecondary && (
                <rect
                  x={cx + 1.5}
                  y={padT + plotH - h2}
                  width={barW}
                  height={Math.max(2, h2)}
                  rx={2.5}
                  fill={secondaryColor}
                  opacity={hoveredIdx !== null && !isHovered ? 0.65 : 1}
                />
              )}
              <text
                x={cx}
                y={chartH - 8}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isHovered ? '700' : '500'}
                fill={isHovered ? '#07377F' : '#64748B'}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && data[hoveredIdx] && (
        <div className="mt-1 flex flex-wrap items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] px-3 py-1.5 text-xs">
          <span className="font-bold text-[#172554]">{data[hoveredIdx].label}</span>
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span className="font-semibold" style={{ color: primaryColor }}>
              {primaryLabel}:{' '}
              {isCurrency
                ? formatINR(data[hoveredIdx].primary)
                : data[hoveredIdx].primary}
            </span>
            {secondaryLabel && (
              <span className="font-semibold" style={{ color: secondaryColor }}>
                {secondaryLabel}:{' '}
                {isCurrency
                  ? formatINR(data[hoveredIdx].secondary ?? 0)
                  : data[hoveredIdx].secondary ?? 0}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  centerTitle: string;
  centerValue: string;
  isCurrency?: boolean;
  size?: number;
  horizontal?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  slices,
  centerTitle,
  centerValue,
  isCurrency = true,
  size = 152,
  horizontal = false,
}) => {
  const total = Math.max(
    1,
    slices.reduce((sum, s) => sum + s.value, 0)
  );
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div
      className={`flex flex-col items-center gap-4 ${
        horizontal ? 'sm:flex-row sm:items-center sm:justify-between' : ''
      }`}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="20"
          />
          {slices.map((slice) => {
            const pct = slice.value / total;
            const dash = pct * circumference;
            const offset = -cumulative * circumference;
            cumulative += pct;
            if (slice.value <= 0) return null;
            return (
              <circle
                key={slice.label}
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="20"
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="max-w-[82px] text-[10px] font-semibold leading-tight text-[#64748B]">
            {centerTitle}
          </span>
          <span className="mt-0.5 font-mono text-xs font-extrabold text-[#172554] tabular-nums">
            {centerValue}
          </span>
        </div>
      </div>

      <div className="w-full space-y-2">
        {slices.map((s) => {
          const pct = Math.round((s.value / total) * 1000) / 10;
          return (
            <div
              key={s.label}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="truncate font-medium text-[#172554]">{s.label}</span>
              </div>
              <div className="shrink-0 font-mono text-xs font-semibold text-[#172554] tabular-nums">
                {isCurrency ? formatINR(s.value) : s.value}{' '}
                <span className="text-[#64748B]">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
