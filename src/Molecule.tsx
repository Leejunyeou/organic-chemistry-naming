import { Fragment } from 'react';
import { MOLECULES } from './data/course.ts';
import type { BondDef } from './data/molecules.ts';
import type { Mark } from './highlight.ts';
import { IconZoomIn } from './icons.tsx';

export function FormulaDisplay({ formula, className = '' }: { formula: string; className?: string }) {
  return (
    <span className={className}>
      {formula.split(/(\d+)/g).map((part, idx) =>
        /^\d+$/.test(part) ? (
          <sub key={idx} className="text-[0.72em] leading-none">
            {part}
          </sub>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        )
      )}
    </span>
  );
}

const renderBond = (b: BondDef, idx: number) => {
  const order = b.order || 1;
  const dx = b.x2 - b.x1;
  const dy = b.y2 - b.y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 3.6;
  const ny = (dx / len) * 3.6;

  if (b.stereo === 'wedge') {
    const w = 1.2;
    return (
      <polygon
        key={idx}
        points={`${b.x1},${b.y1} ${b.x2 + nx * w},${b.y2 + ny * w} ${b.x2 - nx * w},${b.y2 - ny * w}`}
        fill="#0f172a"
      />
    );
  }
  if (b.stereo === 'hash') {
    return (
      <g key={idx} stroke="#0f172a" strokeWidth="2" strokeLinecap="round">
        {[0.15, 0.32, 0.49, 0.66, 0.83, 1].map((t) => (
          <line
            key={t}
            x1={b.x1 + dx * t + nx * t * 1.2}
            y1={b.y1 + dy * t + ny * t * 1.2}
            x2={b.x1 + dx * t - nx * t * 1.2}
            y2={b.y1 + dy * t - ny * t * 1.2}
          />
        ))}
      </g>
    );
  }

  if (order === 1) {
    return (
      <line key={idx} x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
    );
  }
  if (order === 2) {
    return (
      <g key={idx}>
        <line x1={b.x1 + nx * 0.65} y1={b.y1 + ny * 0.65} x2={b.x2 + nx * 0.65} y2={b.y2 + ny * 0.65} stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
        <line x1={b.x1 - nx * 0.65} y1={b.y1 - ny * 0.65} x2={b.x2 - nx * 0.65} y2={b.y2 - ny * 0.65} stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g key={idx}>
      <line x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
      <line x1={b.x1 + nx * 1.15} y1={b.y1 + ny * 1.15} x2={b.x2 + nx * 1.15} y2={b.y2 + ny * 1.15} stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      <line x1={b.x1 - nx * 1.15} y1={b.y1 - ny * 1.15} x2={b.x2 - nx * 1.15} y2={b.y2 - ny * 1.15} stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
};

export function MoleculeRenderer({
  moleculeId,
  showNumbers = false,
  highlight,
  onZoom,
  size = 'md'
}: {
  moleculeId: string;
  showNumbers?: boolean;
  /** 구조식 뒤에 형광펜처럼 칠할 자리 */
  highlight?: Mark[];
  onZoom?: (moleculeId: string, showNumbers: boolean) => void;
  size?: 'sm' | 'md' | 'lg';
}) {
  const spec = MOLECULES[moleculeId];
  if (!spec) {
    return (
      <div className="w-full h-36 flex items-center justify-center text-sm text-slate-400">
        분자 구조 데이터를 불러올 수 없습니다.
      </div>
    );
  }

  const maxW =
    size === 'sm' ? 'max-w-[220px]' : size === 'lg' ? 'max-w-[520px]' : 'max-w-[320px]';

  return (
    <div className="relative w-full flex flex-col items-center">
      <svg
        viewBox="0 0 280 165"
        className={`w-full ${maxW} h-auto select-none`}
        role="img"
        aria-label={spec.description}
      >
        {highlight?.map((m, i) => (
          <line key={`mark-${i}`} {...m} stroke="#fde047" strokeWidth="20" strokeLinecap="round" />
        ))}
        {spec.bonds.map((b, i) => renderBond(b, i))}
        {[...(spec.ring ? [spec.ring] : []), ...(spec.extraRings ?? [])].map((ring, i) => (
          <circle key={i} cx={ring.cx} cy={ring.cy} r={ring.r} fill="none" stroke="#0f172a" strokeWidth="2" />
        ))}
        {spec.labels?.map((lbl, i) => (
          <text
            key={i}
            x={lbl.x}
            y={lbl.y}
            fill={lbl.color || '#0f172a'}
            textAnchor={lbl.anchor || 'middle'}
            fontSize="17"
            fontWeight="700"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {lbl.text}
          </text>
        ))}
        {showNumbers &&
          spec.numbers.map((n, i) => (
            <g key={i}>
              <circle cx={n.x} cy={n.y - 4} r="9" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.2" />
              <text
                x={n.x}
                y={n.y}
                fill="#1d4ed8"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                {n.num}
              </text>
            </g>
          ))}
      </svg>
      {onZoom && (
        <button
          type="button"
          onClick={() => onZoom(moleculeId, showNumbers)}
          aria-label="분자 구조 확대 보기"
          className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-blue-600 hover:border-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <IconZoomIn className="w-3.5 h-3.5" />
          <span>확대 보기</span>
        </button>
      )}
    </div>
  );
}
