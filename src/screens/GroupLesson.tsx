import { useMemo, useState } from 'react';
import { MOLECULES } from '../data/course.ts';
import { ALKYL_ROW, FUNCTIONAL_GROUPS, GROUP_LESSONS, rolePieces, type FunctionalGroup, type Role } from '../data/functionalGroups.ts';
import { locateParts } from '../highlight.ts';
import { IconAlertTriangle } from '../icons.tsx';
import { MoleculeRenderer } from '../Molecule.tsx';
import { parseName } from '../naming.ts';
import { Check, type Zoom } from './DeepConcepts.tsx';

const ROWS = [...FUNCTIONAL_GROUPS, ALKYL_ROW];

/** '-NH₂'나 '-올'이 하이픈 뒤에서 줄이 바뀌지 않게 한다. */
const keep = (text: string) => text.replace(/(^|[\s(])-(?=\S)/g, '$1-\u2060');

const ROLE_STYLE: Record<Role, string> = {
  모체: 'bg-slate-50 border-slate-300 text-slate-700',
  작용기: 'bg-blue-50 border-blue-400 text-blue-800',
  치환기: 'bg-amber-50 border-amber-400 text-amber-900',
  '작용기이자 치환기': 'bg-violet-50 border-violet-400 text-violet-900'
};

/** 헷갈리기 쉬운 경우를 작용기인지, 치환기인지로 나눈 표 */
const CASES: [piece: string, group: string, substituent: string, place: string][] = [
  ['알킬 (-CH₃, -C₂H₅)', '아니요', '예', '접두어: 메틸-, 에틸-'],
  ['할로젠, -NO₂, -OR', '예', '예', '항상 접두어: 클로로-, 나이트로-, 메톡시-'],
  ['-OH, C=O, -NH₂ 등이 주요 작용기일 때', '예', '아니요', '접미어: -올, -온, -아민'],
  ['-OH, C=O, -NH₂ 등이 순위에서 밀렸을 때', '예', '예', '접두어: 하이드록시-, 옥소-, 아미노-'],
  ['C=C, C≡C', '예', '아니요', '모체 이름 속: -엔, -아인']
];

const STEPS = [
  '작용기를 모두 찾습니다. 탄소-탄소 단일결합과 C-H만 있는 부분은 작용기가 아닙니다.',
  '순위표에서 가장 높은 작용기 하나를 고릅니다. 이것이 주요 작용기이고 접미어가 됩니다. 주사슬은 주요 작용기를 포함해야 하고, 그 번호가 가장 작아야 합니다.',
  '남은 작용기와 알킬은 모두 치환기입니다. 접두어로 바꿔 영문 알파벳 순서로 씁니다. C=C와 C≡C는 순위와 관계없이 -엔, -아인으로 모체 이름 안에 남습니다.'
];

export function GroupLesson({ unitId, onZoom }: { unitId: number; onZoom: Zoom }) {
  const lesson = GROUP_LESSONS[unitId];
  return (
    <section id="sec-groups" className="space-y-5 scroll-mt-20">
      <h2 className="text-lg sm:text-xl font-bold text-slate-900">1. 작용기와 치환기</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border border-blue-300 bg-blue-50/50 rounded-xl p-5 space-y-1.5">
          <h3 className="text-base font-bold text-blue-800">작용기: 무엇인가</h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            분자의 성질과 반응을 정하는 원자 묶음이나 결합입니다. -OH, C=O, -COOH, C=C가 작용기입니다. 작용기가 같으면 사슬 길이가 달라도 비슷하게 반응합니다.
          </p>
        </div>
        <div className="border border-amber-300 bg-amber-50/50 rounded-xl p-5 space-y-1.5">
          <h3 className="text-base font-bold text-amber-900">치환기: 어디에 붙었나</h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            모체(주사슬이나 고리)의 수소 자리에 대신 붙은 원자나 원자 묶음입니다. 종류는 상관없습니다. 이름에서는 접두어로 씁니다. 메틸, 클로로, 하이드록시가 치환기입니다.
          </p>
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">둘은 반대말이 아닙니다</h3>
          <p className="text-sm text-slate-700 leading-relaxed mt-1">
            기준이 다르기 때문에 한 조각이 작용기이면서 치환기일 수 있습니다. 이름을 지을 때는 아래처럼 나눕니다.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                {['조각', '작용기?', '치환기?', '이름에서의 자리'].map((h) => (
                  <th key={h} className="py-2 px-1.5 sm:px-3 font-bold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {CASES.map(([piece, group, substituent, place]) => (
                <tr key={piece}>
                  <td className="py-2 px-1.5 sm:px-3 font-medium text-slate-800">{keep(piece)}</td>
                  <td className={`py-2 px-1.5 sm:px-3 whitespace-nowrap ${group === '예' ? 'font-bold text-blue-700' : 'text-slate-600'}`}>{group}</td>
                  <td className={`py-2 px-1.5 sm:px-3 whitespace-nowrap ${substituent === '예' ? 'font-bold text-amber-800' : 'text-slate-600'}`}>{substituent}</td>
                  <td className="py-2 px-1.5 sm:px-3 text-slate-700">{keep(place)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">이 단원에서는</h3>
          <p className="text-sm text-slate-700 leading-relaxed mt-1">{keep(lesson.focus)}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {lesson.pair.map(([en, note]) => (
            <RoleExample key={en} en={en} note={note} onZoom={onZoom} />
          ))}
        </div>
      </div>

      <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
        <h3 className="text-base font-bold text-slate-900">작용기가 여러 개일 때</h3>
        <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed marker:text-blue-600 marker:font-bold">
          {STEPS.map((s) => (
            <li key={s}>{keep(s)}</li>
          ))}
        </ol>
        <GroupTable rows={ROWS.filter((r) => lesson.groups.includes(r.name))} />
        <details className="group border border-slate-200 rounded-lg">
          <summary className="flex items-center justify-between gap-3 p-3.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden rounded-lg text-sm font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
            <span>작용기 전체 순위표</span>
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="px-3.5 pb-3.5 space-y-3">
            <GroupTable rows={ROWS} />
            <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900 flex items-start gap-2">
              <IconAlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <ul className="space-y-1.5">
                <li>-COOH, -C≡N, -CHO가 고리에 직접 붙으면 그 탄소를 주사슬로 셀 수 없으므로 -카복실산, -카보나이트릴, -카브알데하이드를 씁니다.</li>
                <li>순서는 IUPAC 2013 권고안을 따릅니다. 교과서에 따라 알코올, 싸이올, 아민의 순서가 조금 다를 수 있습니다.</li>
              </ul>
            </div>
          </div>
        </details>
      </div>

      <div className="border border-blue-200 rounded-xl p-5 sm:p-6 bg-blue-50/30 space-y-6">
        <h3 className="text-base font-bold text-slate-900">작용기일까, 치환기일까?</h3>
        {lesson.checks.map((c, i) => (
          <Check key={c.question} check={{ ...c, question: keep(c.question), options: c.options.map(keep), reason: keep(c.reason) }} index={i} onZoom={onZoom} />
        ))}
      </div>
    </section>
  );
}

function GroupTable({ rows }: { rows: FunctionalGroup[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
            {['순위', '작용기', '구조', '접미어일 때', '접두어일 때', '예'].map((h) => (
              <th key={h} className="py-2 px-3 font-bold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{typeof r.rank === 'number' ? r.rank : r.rank === '모체' ? '모체에 포함' : '항상 접두어'}</td>
              <td className="py-2 px-3 font-medium text-slate-800">{r.name}</td>
              <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{r.structure}</td>
              <td className="py-2 px-3 font-semibold text-blue-700">{r.suffix}</td>
              <td className="py-2 px-3 text-amber-800">{r.prefix}</td>
              <td className="py-2 px-3 text-slate-700">{r.example}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 이름을 역할별 조각으로 나누고, 고른 조각을 구조식에서 칠해 보여 준다. */
function RoleExample({ en, note, onZoom }: { en: string; note: string; onZoom: Zoom }) {
  const moleculeId = `group:${en}`;
  const { name, pieces, marks } = useMemo(() => {
    const roles = rolePieces(en);
    return { ...roles, marks: locateParts(roles.pieces.map((x) => x.part), parseName(en)!, MOLECULES[moleculeId]) };
  }, [en, moleculeId]);
  // 처음에는 작용기를, 없으면 치환기를 보여 준다.
  const [picked, setPicked] = useState(() => {
    const at = pieces.findIndex((x) => x.role === '작용기');
    return at >= 0 ? at : 0;
  });
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col">
      <div className="bg-slate-50 p-3">
        <MoleculeRenderer moleculeId={moleculeId} showNumbers highlight={marks[picked]} onZoom={onZoom} size="sm" />
      </div>
      <div className="p-4 space-y-3 text-sm">
        <div>
          <div className="font-bold text-slate-900">{name}</div>
          <div className="text-slate-600">{en}</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {pieces.map((x, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
              className={`px-2.5 py-1.5 rounded-lg border text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${ROLE_STYLE[x.role]} ${i === picked ? 'ring-2 ring-yellow-300' : ''}`}
            >
              <span className="block font-bold">{x.text}</span>
              <span className="block text-xs">{x.role}</span>
            </button>
          ))}
        </div>
        <p className="text-slate-700 leading-relaxed">{keep(note)}</p>
      </div>
    </div>
  );
}
