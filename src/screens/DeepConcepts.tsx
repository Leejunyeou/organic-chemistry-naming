import { useState } from 'react';
import { DEEP_CONCEPTS, type DeepCheck } from '../data/deepConcepts.ts';
import { IconAlertTriangle, IconCheckCircle, IconXCircle } from '../icons.tsx';
import { FormulaDisplay, MoleculeRenderer } from '../Molecule.tsx';

export type Zoom = (moleculeId: string, showNumbers: boolean) => void;

export function DeepConcepts({ unitId, onZoom }: { unitId: number; onZoom: Zoom }) {
  const { topics, checks } = DEEP_CONCEPTS[unitId];
  return (
    <>
      <section id="sec-deep" className="space-y-4 scroll-mt-20">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">6. 심화 개념</h2>
        </div>
        <div className="space-y-3">
          {topics.map((topic, i) => (
            <details key={topic.title} open={i === 0} className="group border border-slate-200 rounded-xl bg-white">
              <summary className="flex items-center justify-between gap-3 p-4 sm:p-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                <span>
                  <span className="block text-base font-bold text-slate-900">{topic.title}</span>
                  <span className="block text-sm text-slate-600 mt-0.5">{topic.summary}</span>
                </span>
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <div className="px-4 sm:px-5 pb-5 space-y-4">
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed marker:text-blue-600">
                  {topic.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>

                {topic.table && (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[480px] text-left text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                          {topic.table.head.map((h) => (
                            <th key={h} className="py-2 px-3 font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {topic.table.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((cell, k) => (
                              <td key={k} className={`py-2 px-3 ${k === 2 ? 'font-semibold text-blue-700' : 'text-slate-700'}`}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {topic.examples.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {topic.examples.map((e) => (
                      <div key={e.en} className="border border-slate-200 rounded-lg overflow-hidden flex flex-col">
                        <div className="bg-slate-50 p-3">
                          <MoleculeRenderer moleculeId={e.moleculeId} showNumbers onZoom={onZoom} size="sm" />
                        </div>
                        <div className="p-3.5 space-y-1 text-sm">
                          <div className="font-bold text-slate-900">{e.ko}</div>
                          <div className="text-slate-600">
                            {e.en} · <FormulaDisplay formula={e.formula} />
                          </div>
                          <p className="text-slate-700 leading-relaxed">{e.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {topic.caution && (
                  <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2">
                    <IconAlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{topic.caution}</span>
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section id="sec-checks" className="border border-blue-200 rounded-xl p-5 sm:p-6 bg-blue-50/30 space-y-6 scroll-mt-20">
        <h2 className="text-lg font-bold text-slate-900">7. 심화 확인 문제</h2>
        {checks.map((c, i) => (
          <Check key={c.question} check={c} index={i} onZoom={onZoom} />
        ))}
      </section>
    </>
  );
}

export function Check({ check, index, onZoom }: { check: DeepCheck; index: number; onZoom: Zoom }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const correct = picked === check.answer;
  return (
    <div className="space-y-3">
      <p className="font-semibold text-sm sm:text-base text-slate-900">
        {index + 1}) {check.question}
      </p>
      {check.moleculeId && (
        <div className="bg-white border border-slate-200 rounded-xl p-3">
          <MoleculeRenderer moleculeId={check.moleculeId} showNumbers={answered} onZoom={onZoom} size="sm" />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {check.options.map((option, i) => {
          let cls = 'bg-white border-slate-300 text-slate-800 hover:border-blue-500';
          if (answered) {
            if (i === check.answer) cls = 'bg-green-50 border-green-500 text-green-900 font-bold';
            else if (i === picked) cls = 'bg-red-50 border-red-500 text-red-900';
            else cls = 'bg-slate-50 border-slate-200 text-slate-600';
          }
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`p-3 rounded-lg border text-left text-sm flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${cls}`}
            >
              <span>{option}</span>
              {answered && i === check.answer && <IconCheckCircle className="w-4 h-4 text-green-600 shrink-0" />}
              {answered && i === picked && !correct && <IconXCircle className="w-4 h-4 text-red-600 shrink-0" />}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <p className="text-sm text-slate-700">
            <strong className={correct ? 'text-green-700' : 'text-red-700'}>{correct ? '맞았습니다.' : '다시 확인해 보세요.'}</strong> {check.reason}
          </p>
        )}
      </div>
    </div>
  );
}
