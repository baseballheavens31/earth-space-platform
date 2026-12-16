import { useEffect, useMemo, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { EarthquakeEvent } from '@esi/core';
import { magnitudeBuckets } from '../lib/stats';

echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

export default function MagnitudeChart({ events, periodLabel }: { events: EarthquakeEvent[]; periodLabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { buckets, unreported } = useMemo(() => magnitudeBuckets(events), [events]);
  const total = buckets.reduce((n, b) => n + b.count, 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, undefined, { renderer: 'canvas' });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    chart.setOption({
      animation: !reduce,
      grid: { left: 52, right: 12, top: 16, bottom: 52 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#16223d',
        borderColor: '#2a3a5e',
        textStyle: { color: '#e8eef9' },
        valueFormatter: (v: unknown) => `${String(v)} earthquakes`,
      },
      xAxis: {
        type: 'category',
        data: buckets.map((b) => b.label),
        name: 'Magnitude',
        nameLocation: 'middle',
        nameGap: 32,
        nameTextStyle: { color: '#a3b2cc' },
        axisLabel: { color: '#a3b2cc', interval: 0, fontSize: 11 },
        axisLine: { lineStyle: { color: '#2a3a5e' } },
      },
      yAxis: {
        type: 'value',
        name: 'Earthquakes',
        nameTextStyle: { color: '#a3b2cc', align: 'left' },
        minInterval: 1,
        axisLabel: { color: '#a3b2cc' },
        splitLine: { lineStyle: { color: '#1d2b4a' } },
      },
      series: [
        {
          type: 'bar',
          data: buckets.map((b) => b.count),
          itemStyle: { color: '#5ad1e6', borderRadius: [4, 4, 0, 0] },
          label: { show: true, position: 'top', color: '#e8eef9', fontSize: 11 },
        },
      ],
    });
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [buckets]);

  const summary = `Bar chart of ${total} earthquakes in ${periodLabel} grouped by magnitude. ${buckets
    .map((b) => `${b.count} with magnitude ${b.label}`)
    .join(', ')}.`;

  return (
    <div>
      <div ref={ref} role="img" aria-label={summary} className="h-64 w-full" />
      {unreported > 0 && (
        <p className="mt-1 text-xs text-muted">
          {unreported} event{unreported === 1 ? '' : 's'} with no reported magnitude {unreported === 1 ? 'is' : 'are'} not included in the chart.
        </p>
      )}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-accent">View the data as a table</summary>
        <table className="mt-2 w-full max-w-md border-collapse text-left">
          <caption className="sr-only">Earthquakes by magnitude range in {periodLabel}</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-4 font-medium">
                Magnitude
              </th>
              <th scope="col" className="py-1 font-medium">
                Earthquakes
              </th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((b) => (
              <tr key={b.label} className="border-t border-border">
                <th scope="row" className="py-1 pr-4 font-normal">
                  {b.label}
                </th>
                <td className="py-1 tabular-nums">{b.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
