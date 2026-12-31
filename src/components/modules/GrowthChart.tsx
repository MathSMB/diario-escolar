import React from 'react';
import { GrowthRecord } from '../../types';

const WIDTH = 400;
const HEIGHT = 120;

/** Linha com as alturas de verdade, uma por criança, da medição mais antiga à mais nova. */
export const GrowthChart: React.FC<{ records: GrowthRecord[] }> = ({ records }) => {
  const byChild = new Map<string, GrowthRecord[]>();
  for (const record of [...records].sort((a, b) => a.ageMonths - b.ageMonths)) {
    byChild.set(record.childId, [...(byChild.get(record.childId) ?? []), record]);
  }
  const lines = [...byChild.values()].filter((list) => list.length > 1);

  if (lines.length === 0) {
    return (
      <div className="h-44 w-full bg-canvas-sand/60 rounded-2xl border border-border-linen p-4 flex items-center justify-center text-center">
        <p className="text-xs text-ink-muted">A curva aparece a partir da segunda medição.</p>
      </div>
    );
  }

  const all = lines.flat();
  const ages = all.map((r) => r.ageMonths);
  const heights = all.map((r) => r.heightCm);
  const scale = (value: number, list: number[], size: number) => {
    const min = Math.min(...list);
    const range = Math.max(...list) - min;
    return range === 0 ? size / 2 : ((value - min) / range) * size;
  };
  // Duas medições no mesmo mês teriam a mesma posição: nesse caso, distribui pela ordem
  const sameAge = Math.max(...ages) === Math.min(...ages);

  return (
    <div className="h-44 w-full bg-canvas-sand/60 rounded-2xl border border-border-linen px-6 py-5">
      <svg
        className="w-full h-full overflow-visible"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`Altura de ${Math.min(...heights)} a ${Math.max(...heights)} cm`}
      >
        {lines.map((list) => {
          const points = list.map((r, index) => ({
            id: r.id,
            label: `${r.heightCm} cm`,
            x: sameAge ? (index / (list.length - 1)) * WIDTH : scale(r.ageMonths, ages, WIDTH),
            y: HEIGHT - scale(r.heightCm, heights, HEIGHT - 20),
          }));
          return (
            <g key={list[0].childId}>
              <polyline
                points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#BC7C67"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {points.map((p) => (
                <g key={p.id}>
                  <circle cx={p.x} cy={p.y} r="5" fill="#FFFFFF" stroke="#BC7C67" strokeWidth="2.5" />
                  <text x={p.x} y={p.y - 11} textAnchor="middle" fontSize="11" fill="#7A736E">
                    {p.label}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
