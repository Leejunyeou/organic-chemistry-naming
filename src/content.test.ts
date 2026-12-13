import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHEMISTRY_UNITS, MOLECULES } from './data/course.ts';
import { DEEP_CONCEPTS, DEEP_FORMULAS, DEEP_MOLECULES } from './data/deepConcepts.ts';
import { EXTRA_ENTRIES } from './data/extraQuestions.ts';
import type { MoleculeSpec } from './data/molecules.ts';
import { ALKYL_ROW, FUNCTIONAL_GROUPS, GROUP_LESSONS, GROUP_MOLECULES, rolePieces } from './data/functionalGroups.ts';
import { GROUP_COUNT, groupMarks, groupQuestionIds, mixGroupQuestions, toGroupQuestion } from './data/groupQuestions.ts';
import { drawSet, SET_SIZE } from './draw.ts';
import { diagnoseMistakeCategory, evaluateUserAnswer, getPrimaryTargetName } from './grading.ts';
import { locateParts, nameParts } from './highlight.ts';
import { alternativeStyles, fingerprint, parseName, toGraph, toKorean, type ParsedName } from './naming.ts';
import { pageFromHash, parseHash, toHash } from './routes.ts';
import { bestTarget, keystrokes, molarMass, remainingText, trace } from './typing.ts';

const questions = CHEMISTRY_UNITS.flatMap((u) => u.questions);
const answerOf = (q: (typeof questions)[number]) => q.options.find((o) => o.id === q.correctOptionId)!;

/** 그림의 결합선과 원자 표지로 분자식을 계산한다(꺾인 점은 탄소, 빈 원자가는 수소). */
function formulaFromDrawing(spec: MoleculeSpec): Record<string, number> {
  const atoms: { x: number; y: number; symbol: string; bonds: number }[] = [];
  const atomAt = (x: number, y: number) => {
    let atom = atoms.find((a) => Math.hypot(a.x - x, a.y - y) < 1);
    if (!atom) atoms.push((atom = { x, y, symbol: 'C', bonds: 0 }));
    return atom;
  };
  for (const b of spec.bonds) {
    for (const a of [atomAt(b.x1, b.y1), atomAt(b.x2, b.y2)]) a.bonds += b.order ?? 1;
  }
  if (spec.ring) {
    const { cx, cy } = spec.ring;
    const ring = atoms.filter((a) => Math.abs(Math.hypot(a.x - cx, a.y - cy) - (38 * spec.ring!.r) / 23) < 1);
    assert.equal(ring.length, 6);
    ring.forEach((a) => (a.bonds += 1));
  }
  const total: Record<string, number> = {};
  const add = (symbol: string, n: number) => n && (total[symbol] = (total[symbol] ?? 0) + n);
  for (const label of spec.labels ?? []) {
    const cx = label.x + (label.anchor === 'start' ? 8 : label.anchor === 'end' ? -8 : 0);
    const near = atoms.filter((a) => a.bonds > 0 && Math.hypot(a.x - cx, a.y - (label.y - 6)) < 24);
    const ends = label.text === 'O' && near.length === 2 ? near : near.sort((a, b) => Math.hypot(a.x - cx, a.y - label.y + 6) - Math.hypot(b.x - cx, b.y - label.y + 6)).slice(0, 1);
    assert.ok(ends.length, `${label.text} 표지가 결합에 닿지 않음`);
    ends.forEach((a) => atoms.splice(atoms.indexOf(a), 1));
    const text = label.text.replace('₂', '2').replace('₃', '3');
    for (const [, symbol, n] of text.matchAll(/(Cl|Br|[CHNOFI])(\d?)/g)) add(symbol, Number(n || 1));
  }
  for (const a of atoms) {
    assert.ok(a.bonds <= 4, '탄소 원자가 초과');
    add('C', 1);
    add('H', 4 - a.bonds);
  }
  return total;
}

const parseFormula = (formula: string) => {
  const out: Record<string, number> = {};
  for (const [, s, n] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[s] = (out[s] ?? 0) + Number(n || 1);
  return out;
};

test('모든 분자 그림이 문제의 분자식과 일치한다', () => {
  for (const q of questions) {
    assert.ok(MOLECULES[q.moleculeId], q.moleculeId);
    assert.deepEqual(formulaFromDrawing(MOLECULES[q.moleculeId]), parseFormula(q.formula), q.moleculeId);
  }
});

test('단원 안의 모든 구조 참조와 정답 표시가 유효하다', () => {
  for (const u of CHEMISTRY_UNITS) {
    for (const id of [...u.structuredRules.map((r) => r.moleculeId), u.comparisonQuiz.moleculeId, u.guidedExample.moleculeId]) {
      assert.ok(MOLECULES[id], id);
    }
    for (const s of u.guidedExample.steps) assert.equal(s.choices.filter((c) => c.isCorrect).length, 1, s.question);
    for (const q of u.questions) {
      assert.equal(q.unitId, u.id);
      assert.equal(q.options.length, 4);
      for (const o of q.options) assert.equal(Boolean(o.wrongReason), o.id !== q.correctOptionId, `${q.id}/${o.id}`);
    }
  }
});

test('정답은 인정하고 모든 오답 보기는 거부한다', () => {
  for (const q of questions) {
    const a = answerOf(q);
    const ko = getPrimaryTargetName(a.koreanName);
    assert.equal(evaluateUserAnswer(ko, a.koreanName, a.iupacName, 'ko').status, 'exact', ko);
    assert.equal(evaluateUserAnswer(ko.normalize('NFD'), a.koreanName, a.iupacName, 'ko').status, 'exact', ko);
    assert.equal(evaluateUserAnswer(a.iupacName, a.koreanName, a.iupacName, 'en').status, 'exact');
    for (const o of q.options.filter((x) => x !== a)) {
      for (const [text, mode] of [[o.koreanName, 'ko'], [o.iupacName, 'en'], [o.koreanName, 'mixed'], [o.iupacName, 'mixed']] as const) {
        assert.equal(evaluateUserAnswer(getPrimaryTargetName(text), a.koreanName, a.iupacName, mode).status, 'wrong', `${q.id}: ${text}`);
      }
    }
  }
});

test('관용명·옛 표기·표기 차이는 권장 표기 안내와 함께 인정한다', () => {
  const cases: [string, string, 'ko' | 'en'][] = [
    ['2-methylbutane', '2-메틸부탄', 'ko'],
    ['2,2-dimethylpropane', '2,2-디메틸프로판', 'ko'],
    ['methylcyclopentane', '메틸시클로펜탄', 'ko'],
    ['nitrobenzene', '니트로벤젠', 'ko'],
    ['methylbenzene', '톨루엔', 'ko'],
    ['propan-2-ol', '아이소프로판올', 'ko'],
    ['2-methylprop-1-ene', '2-메틸프로펜', 'ko'],
    ['propanone', 'acetone', 'en'],
    ['2-methylbutane', '2 – Methyl butane', 'en'],
    ['ethanoic acid', 'acetic acid', 'en']
  ];
  for (const [target, input, mode] of cases) {
    const a = answerOf(questions.find((q) => answerOf(q).iupacName === target)!);
    assert.equal(evaluateUserAnswer(input, a.koreanName, a.iupacName, mode).status, 'format-warning', input);
  }
});

test('언어만 다른 정답은 오답으로 기록하지 않는다', () => {
  const r = evaluateUserAnswer('2-methylbutane', '2-메틸뷰테인', '2-methylbutane', 'ko');
  assert.equal(r.wrongLanguage, true);
  assert.equal(r.mistakeCategory, undefined);
});

test('오답 원인을 규칙별로 구분한다', () => {
  const cases: [string, string, string, string][] = [
    ['3-메틸뷰테인', '2-메틸뷰테인', '2-methylbutane', '번호'],
    ['3-methylbutane', '2-메틸뷰테인', '2-methylbutane', '번호'],
    ['2-에틸프로페인', '2-메틸뷰테인', '2-methylbutane', '주사슬'],
    ['pentane', '2-메틸뷰테인', '2-methylbutane', '주사슬'],
    ['2-메틸프로페인', '2-메틸프로프-1-엔', '2-methylprop-1-ene', '접미어'],
    ['2-메틸프로프-2-엔', '2-메틸프로프-1-엔', '2-methylprop-1-ene', '번호'],
    ['펜탄-2-온', '펜탄-2-올', 'pentan-2-ol', '접미어'],
    ['프로파인', '프로펜', 'propene', '접미어'],
    ['ethanamine', '에탄아마이드', 'ethanamide', '접미어'],
    ['2-메틸-3-브로모뷰테인', '2-브로모-3-메틸뷰테인', '2-bromo-3-methylbutane', '접두어'],
    ['22-다이메틸프로페인', '2,2-다이메틸프로페인', '2,2-dimethylpropane', '표기'],
    ['에틸벤젠', '메틸벤젠', 'methylbenzene', '접두어']
  ];
  for (const [input, ko, en, expected] of cases) assert.equal(diagnoseMistakeCategory(input, ko, en), expected, input);
});

test('주소와 화면이 서로 변환된다', () => {
  assert.deepEqual(parseHash(toHash('quiz', 3)), { unitId: 3, mode: 'quiz' });
  assert.deepEqual(parseHash(toHash('advanced-result', 8)), { unitId: 8, mode: 'advanced' });
  assert.equal(parseHash('#home'), null);
  assert.equal(toHash('saved', 3), '#saved');
  assert.equal(parseHash('#saved'), null);
  for (const page of ['home', 'review', 'saved'] as const) assert.equal(pageFromHash(toHash(page, 3)), page);
  assert.equal(parseHash('#unit-9-quiz'), null);
});

test('단원마다 40문제이고 중복이 없다', () => {
  for (const u of CHEMISTRY_UNITS) {
    const names = u.questions.map((q) => getPrimaryTargetName(answerOf(q).iupacName));
    assert.equal(new Set(names).size, 40, String(u.id));
    for (const q of u.questions) assert.equal(new Set(q.options.map((o) => o.iupacName)).size, 4, q.id);
    for (const q of u.questions) assert.equal(new Set(q.options.map((o) => o.koreanName)).size, 4, q.id);
  }
});

test('직접 쓴 한글 이름과 이름 변환기의 결과가 같다', () => {
  for (const q of questions) {
    const a = answerOf(q);
    const p = parseName(a.iupacName);
    assert.ok(p, a.iupacName);
    assert.equal(toKorean(p), getPrimaryTargetName(a.koreanName));
  }
});

test('모든 정답이 최장 주사슬·최소 번호·알파벳 순서를 지킨다', () => {
  const heteroRank: ParsedName['suffix'][] = ['ol', 'al', 'one', 'acid', 'oate', 'amide', 'amine', 'nitrile'];
  for (const q of questions) {
    const name = answerOf(q).iupacName;
    const p = parseName(name)!;
    const subs = p.substituents.map((s) => s.name);
    assert.deepEqual(subs, [...subs].sort(), `알파벳 순서: ${name}`);

    const cyclic = p.cyclo || p.suffix === 'benzene';
    const key = (x: ParsedName) => [
      ['ene', 'yne', 'ol', 'one', 'amine'].includes(x.suffix) ? x.locant : 0,
      ...x.substituents.flatMap((s) => s.locants).sort((a, b) => a - b),
      99,
      ...x.substituents.flatMap((s) => [...s.locants].sort((a, b) => a - b))
    ];
    const less = (a: number[], b: number[]) => {
      const i = a.findIndex((v, k) => v !== b[k]);
      return i >= 0 && a[i] < b[i];
    };
    const n = p.carbons;
    const maps: ((l: number) => number)[] = cyclic
      ? Array.from({ length: n }, (_, r) => [(l: number) => ((l - 1 + r) % n) + 1, (l: number) => ((r - l + 1 + 2 * n) % n) + 1]).flat()
      : [(l) => n + 1 - l];
    for (const map of maps) {
      const multiple = p.suffix === 'ene' || p.suffix === 'yne';
      const renumbered: ParsedName = {
        ...p,
        locant: multiple ? Math.min(map(p.locant), map(p.locant + 1)) : map(p.locant),
        substituents: p.substituents.map((s) => ({ ...s, locants: s.locants.map(map) }))
      };
      if (['al', 'acid', 'oate', 'amide', 'nitrile'].includes(p.suffix)) continue; // 작용기 탄소가 1번으로 고정
      if (fingerprint(renumbered) !== fingerprint(p)) continue;
      assert.ok(!less(key(renumbered), key(p)), `최소 번호: ${name}`);
    }

    if (cyclic) continue;
    const g = toGraph(p);
    const next = (i: number) => g.bonds.flatMap((b) => (b.a === i ? [b.b] : b.b === i ? [b.a] : [])).filter((j) => g.atoms[j].element === 'C');
    const required = heteroRank.includes(p.suffix) ? [p.locant - 1] : p.suffix === 'ene' || p.suffix === 'yne' ? [p.locant - 1, p.locant] : [];
    let longest = 0;
    const walk = (path: number[]) => {
      if (required.every((r) => path.includes(r))) longest = Math.max(longest, path.length);
      for (const j of next(path[path.length - 1])) if (!path.includes(j)) walk([...path, j]);
    };
    g.atoms.forEach((a, i) => a.element === 'C' && walk([i]));
    assert.equal(p.carbons, longest, `최장 주사슬: ${name}`);
  }
});

test('여러 작용기 가운데 순위가 가장 높은 것이 접미어가 된다', () => {
  const rank = ['acid', 'oate', 'amide', 'nitrile', 'al', 'one', 'ol', 'amine'];
  const demoted: Record<string, number> = { oxo: rank.indexOf('one'), hydroxy: rank.indexOf('ol'), amino: rank.indexOf('amine') };
  for (const q of questions) {
    const p = parseName(answerOf(q).iupacName)!;
    for (const s of p.substituents) {
      if (s.name in demoted) assert.ok(rank.includes(p.suffix) && rank.indexOf(p.suffix) < demoted[s.name], answerOf(q).iupacName);
    }
  }
});

test('고리 이름은 1번을 적어도 정답이다', () => {
  for (const [input, mode] of [['2-메틸사이클로헥산-1-올', 'ko'], ['2-methylcyclohexan-1-ol', 'en']] as const)
    assert.equal(evaluateUserAnswer(input, '2-메틸사이클로헥산올', '2-methylcyclohexanol', mode).status, 'exact', input);
  assert.equal(evaluateUserAnswer('3-메틸사이클로헥산-1-올', '2-메틸사이클로헥산올', '2-methylcyclohexanol', 'ko').status, 'wrong');
});

test('"번호·순서만 틀린" 보기만 정답과 같은 분자다', () => {
  for (const entries of Object.values(EXTRA_ENTRIES)) {
    for (const [answer, ...wrongs] of entries) {
      for (const w of wrongs) {
        const q = questions.find((x) => answerOf(x).iupacName === answer && x.id.includes('-x-'))!;
        const reason = q.options.find((o) => o.iupacName === w)!.wrongReason!;
        const same = fingerprint(parseName(w)!) === fingerprint(parseName(answer)!);
        assert.equal(/최소가 아니다|짧게 잡았다|순서가 틀렸다|우선 번호 위반|긴 사슬을 모체로|주요 작용기를 잘못/.test(reason), same, `${answer} / ${w}: ${reason}`);
      }
    }
  }
});

test('번호가 결합선·원자 표지와 겹치지 않고 그림이 화면 안에 있다', () => {
  const generated = [...questions.filter((x) => x.id.includes('-x-')).map((q) => q.moleculeId), ...Object.keys(DEEP_MOLECULES), ...Object.keys(GROUP_MOLECULES)];
  for (const id of generated) {
    const s = MOLECULES[id];
    for (const n of s.numbers) {
      const c = { x: n.x, y: n.y - 4 };
      for (const b of s.bonds) {
        const len2 = (b.x2 - b.x1) ** 2 + (b.y2 - b.y1) ** 2;
        const t = Math.max(0, Math.min(1, ((c.x - b.x1) * (b.x2 - b.x1) + (c.y - b.y1) * (b.y2 - b.y1)) / len2));
        assert.ok(Math.hypot(c.x - b.x1 - t * (b.x2 - b.x1), c.y - b.y1 - t * (b.y2 - b.y1)) > 9.5, `${id} ${n.num}번`);
      }
      assert.ok(c.x > 9 && c.x < 271 && c.y > 9 && c.y < 156, `${id} ${n.num}번 화면 밖`);
    }
  }
});

test('심화 개념의 그림이 적어 둔 분자식과 일치한다', () => {
  assert.ok(DEEP_FORMULAS.length > 50);
  for (const f of DEEP_FORMULAS) assert.equal(f.drawn, f.written, f.id);
});

test('모든 단원에 심화 개념과 확인 문제가 있다', () => {
  for (const u of CHEMISTRY_UNITS) {
    const deep = DEEP_CONCEPTS[u.id];
    assert.ok(deep.topics.length >= 3 && deep.checks.length === 3, String(u.id));
    for (const t of deep.topics) for (const e of t.examples) assert.ok(MOLECULES[e.moleculeId], e.en);
    for (const c of deep.checks) {
      assert.ok(c.options[c.answer] && new Set(c.options).size === 3, c.question);
      if (c.moleculeId) assert.ok(MOLECULES[c.moleculeId], c.moleculeId);
    }
  }
});

test('삼중결합이 없는 탄소에서 결합이 일직선으로 펴지지 않는다', () => {
  const bad: string[] = [];
  for (const [id, s] of Object.entries(DEEP_MOLECULES)) {
    const ends = s.bonds.flatMap((b) => [
      { x: b.x1, y: b.y1, dx: b.x2 - b.x1, dy: b.y2 - b.y1, order: b.order ?? 1 },
      { x: b.x2, y: b.y2, dx: b.x1 - b.x2, dy: b.y1 - b.y2, order: b.order ?? 1 }
    ]);
    for (const e of ends) {
      const here = ends.filter((o) => Math.hypot(o.x - e.x, o.y - e.y) < 1);
      if (here.length !== 2 || here.some((o) => o.order === 3)) continue;
      const [a, b] = here;
      const cos = (a.dx * b.dx + a.dy * b.dy) / Math.hypot(a.dx, a.dy) / Math.hypot(b.dx, b.dy);
      if (cos < -0.95 && !id.includes('bicyclo')) bad.push(id);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

const view = (target: string, typed: string, lang: 'ko' | 'en' = 'ko') => {
  const { slots, complete } = trace(target, keystrokes(typed, lang), lang);
  return { text: slots.map((x) => x.char).join(''), states: slots.map((x) => x.state[0]).join(''), complete };
};

test('받아쓰기: 한글 조합 중에도 틀린 것으로 보지 않는다', () => {
  const name = '2-메틸프로프-1-엔';
  assert.equal(view(name, '').states, 'csaaaaasasa'.slice(0, [...name].length));
  assert.deepEqual(view(name, '2멭'), { text: '2-메ㅌ프로프-1-엔', states: 'dsdcaaasasa'.slice(0, [...name].length), complete: false });
  assert.equal(view(name, '2메티').text, '2-메티프로프-1-엔');
  assert.equal(view(name, '2메탈').states[3], 'w');
  assert.ok(view(name, '2메틸프로프1엔').complete);
  assert.ok(view(name, name).complete);
  assert.equal(view(name, '2ㅁ').text, '2-ㅁ틸프로프-1-엔');
  // 한/영 전환을 잊은 입력
  assert.ok(view('2-메틸', '2apxlf').complete);
  assert.ok(view('2-methyl', '2ㅡㄷ소ㅛㅣ', 'en').complete);
});

test('받아쓰기: 모든 이름을 자판 순서대로 쓰면 끝까지 초록색으로 이어진다', () => {
  for (const q of questions) {
    for (const lang of ['ko', 'en'] as const) {
      const name = getPrimaryTargetName(lang === 'ko' ? answerOf(q).koreanName : answerOf(q).iupacName);
      const keys = keystrokes(name, lang);
      for (let n = 0; n <= keys.length; n++) {
        const { slots, complete } = trace(name, keys.slice(0, n), lang);
        assert.equal(complete, n === keys.length, name);
        assert.ok(!slots.some((x) => x.state === 'wrong'), name);
        assert.equal(slots.filter((x) => x.state === 'current').length, n === keys.length ? 0 : 1, `${name} ${n}`);
      }
    }
    assert.ok(molarMass(q.formula) > 15, q.formula);
  }
  assert.equal(molarMass('C4H8').toFixed(2), '56.11');
});

test('새 표기와 구형 표기를 모두 정답으로 인정한다', () => {
  const check = (en: string, ko: string, input: string, mode: 'ko' | 'en') => evaluateUserAnswer(input, ko, en, mode).status;
  assert.equal(check('2-methylprop-1-ene', '2-메틸프로프-1-엔', '2-메틸프로프-1-엔', 'ko'), 'exact');
  assert.equal(check('2-methylprop-1-ene', '2-메틸프로프-1-엔', '2-메틸-1-프로펜', 'ko'), 'exact');
  assert.equal(check('2-methylprop-1-ene', '2-메틸프로프-1-엔', '2-Methyl-1-propene', 'en'), 'exact');
  let count = 0;
  for (const q of questions) {
    const a = answerOf(q);
    const styles = alternativeStyles(a.iupacName);
    for (const lang of ['ko', 'en'] as const) {
      for (const old of styles[lang]) {
        count++;
        assert.equal(evaluateUserAnswer(old, a.koreanName, a.iupacName, lang).status, 'exact', old);
        const targets = [getPrimaryTargetName(lang === 'ko' ? a.koreanName : a.iupacName), old];
        const keys = keystrokes(old, lang);
        for (let n = 0; n <= keys.length; n++) {
          const typed = keys.slice(0, n);
          assert.ok(!trace(bestTarget(targets, typed, lang), typed, lang).slots.some((x) => x.state === 'wrong'), `${old} ${n}`);
        }
        assert.ok(trace(bestTarget(targets, keys, lang), keys, lang).complete, old);
      }
    }
  }
  assert.ok(count > 80, String(count));
});

test('입력 표시는 앞 문제에서 친 글자를 빼고 보여 준다', () => {
  const used = keystrokes('프로페인', 'ko').length;
  assert.equal(remainingText('프로페인2-메', used, 'ko'), '2-메');
  assert.equal(remainingText('프로페읺', used, 'ko'), 'ㅎ');
  assert.equal(remainingText('프로페인', used, 'ko'), '');
});

test('이름의 모든 조각이 그림의 원자에 연결된다', () => {
  const show = (name: string) => {
    const p = parseName('2-methylprop-1-ene')!;
    const { atoms, bonds } = toGraph(p);
    return nameParts(name, p).map((x) => [
      name.slice(x.start, x.end),
      x.atoms.map((a) => atoms[a].number ?? atoms[a].element).join(''),
      x.bonds.map((b) => bonds[b].order).join('')
    ]);
  };
  assert.deepEqual(show('2-메틸프로프-1-엔'), [['2', '2', ''], ['메틸', 'C', '1'], ['프로프', '123', '21'], ['1', '1', ''], ['엔', '12', '2']]);
  assert.deepEqual(show('2-메틸-1-프로펜').map((x) => x[0]), ['2', '메틸', '1', '프로', '펜']);
  assert.deepEqual(show('2-methyl-1-propene').map((x) => x[0]), ['2', 'methyl', '1', 'prop', 'ene']);

  for (const q of questions) {
    const { koreanName, iupacName } = answerOf(q);
    const en = getPrimaryTargetName(iupacName);
    const p = parseName(en)!;
    const old = alternativeStyles(en);
    for (const name of [getPrimaryTargetName(koreanName), en, ...old.ko, ...old.en]) {
      const parts = nameParts(name, p);
      assert.ok(parts.length, `${name}: 나눌 수 없음`);
      const covered = new Set(parts.flatMap((x) => Array.from({ length: x.end - x.start }, (_, i) => x.start + i)));
      [...name].forEach((c, i) => assert.equal(covered.has(i), !/[-, ]/.test(c) || name.slice(i - 3, i + 5) === 'oic acid', `${name}: ${i}번째 글자 ${c}`));
      const marks = locateParts(parts, p, MOLECULES[q.moleculeId]);
      marks.forEach((m, i) => assert.ok(m.length, `${name}: ${name.slice(parts[i].start, parts[i].end)}의 위치를 찾지 못함`));
      // 조각을 모두 합치면 분자 전체가 된다.
      assert.equal(new Set(parts.flatMap((x) => x.atoms)).size, toGraph(p).atoms.length, name);
      assert.equal(new Set(parts.flatMap((x) => x.bonds)).size, toGraph(p).bonds.length, name);
    }
  }
});

test('오답 이유가 스스로 모순되지 않는다', () => {
  for (const q of questions) {
    for (const o of q.options) {
      const m = o.wrongReason?.match(/\(([^()]+?)(?:번이|가|이) 아니라 ([^()]+?)번?\)/);
      if (m) assert.notEqual(m[1], m[2], `${q.id}: ${o.wrongReason}`);
      const c = o.wrongReason?.match(/\((.+) → 정답은 (.+)\)/);
      if (c) assert.notEqual(c[1], c[2], `${q.id}: ${o.wrongReason}`);
    }
  }
});

test('새로 지원하는 관용명과 옛 표기도 인정한다', () => {
  const cases: [string, string, 'ko' | 'en'][] = [
    ['2-hydroxypropanoic acid', '젖산', 'ko'],
    ['2-hydroxypropanoic acid', '2-히드록시프로판산', 'ko'],
    ['2-aminoethan-1-ol', '2-aminoethanol', 'en'],
    ['nonane', '노난', 'ko'],
    ['decane', '데칸', 'ko'],
    ['methanoic acid', 'formic acid', 'en']
  ];
  for (const [target, input, mode] of cases) {
    const a = answerOf(questions.find((q) => answerOf(q).iupacName === target)!);
    assert.equal(evaluateUserAnswer(input, a.koreanName, a.iupacName, mode).status, 'format-warning', input);
  }
  assert.equal(diagnoseMistakeCategory('3-하이드록시프로판산', '2-하이드록시프로판산', '2-hydroxypropanoic acid'), '번호');
  assert.equal(diagnoseMistakeCategory('데케인', '노네인', 'nonane'), '주사슬');
});

test('퀴즈·심화는 40문제가 한 번씩 다 나온 뒤에야 반복된다', () => {
  for (const u of CHEMISTRY_UNITS) {
    let drawn: string[] = [];
    let previous: string[] = [];
    for (let cycle = 0; cycle < 5; cycle++) {
      const seen = new Set<string>();
      for (let round = 0; round < 4; round++) {
        const result = drawSet(u.questions, drawn);
        const ids = result.set.map((q) => q.id);
        assert.equal(new Set(ids).size, SET_SIZE);
        assert.ok(!ids.some((id) => previous.includes(id)), '바로 앞 회차와 겹침');
        ids.forEach((id) => seen.add(id));
        drawn = result.drawn;
        previous = ids;
      }
      assert.equal(seen.size, 40);
    }
  }
  // 문제 수가 회차 크기로 나누어떨어지지 않아도 남은 문제가 먼저 나온다.
  const bank = Array.from({ length: 13 }, (_, i) => ({ id: String(i) }));
  const first = drawSet(bank, []);
  const second = drawSet(bank, first.drawn);
  assert.equal(new Set([...first.set, ...second.set]).size, 13);
  assert.equal(new Set(second.set).size, SET_SIZE);
  // 순서도 문제 은행 순서가 아니라 섞여 나온다.
  const orders = new Set(Array.from({ length: 20 }, () => drawSet(bank.slice(0, 10), []).set.map((q) => q.id).join()));
  assert.ok(orders.size > 1);
});

test('모든 단원이 작용기와 치환기를 구분해 설명한다', () => {
  const names = new Set([...FUNCTIONAL_GROUPS, ALKYL_ROW].map((g) => g.name));
  assert.deepEqual(FUNCTIONAL_GROUPS.flatMap((g) => (typeof g.rank === 'number' ? [g.rank] : [])), Array.from({ length: 13 }, (_, i) => i + 1));
  for (const u of CHEMISTRY_UNITS) {
    const lesson = GROUP_LESSONS[u.id];
    assert.ok(lesson.groups.every((g) => names.has(g)), String(u.id));
    for (const [en] of lesson.pair) {
      const { name, pieces } = rolePieces(en);
      assert.equal(pieces.map((x) => x.text).join(''), name.replace(/([가-힣])-(?=\d)/g, '$1'), en);
      const marks = locateParts(pieces.map((x) => x.part), parseName(en)!, MOLECULES[`group:${en}`]);
      assert.ok(marks.every((m) => m.length > 0), en);
    }
    assert.equal(lesson.checks.length, 3);
    for (const c of lesson.checks) assert.ok(c.options[c.answer] && new Set(c.options).size === 3 && MOLECULES[c.moleculeId!], c.question);
  }
  const role = (en: string, text: string) => rolePieces(en).pieces.find((x) => x.text === text)?.role;
  assert.equal(role('butan-2-ol', '2-올'), '작용기');
  assert.equal(role('4-hydroxybutan-2-one', '4-하이드록시'), '작용기이자 치환기');
  assert.equal(role('2-methylpropane', '2-메틸'), '치환기');
});

test('작용기 문제가 이름의 구조와 맞고 보기가 겹치지 않는다', () => {
  for (const u of CHEMISTRY_UNITS) {
    const usable = u.questions.filter((q) => groupQuestionIds(q).length > 0);
    assert.ok(usable.length >= 25, `${u.id}단원 ${usable.length}`);
    for (const q of usable) {
      for (const id of groupQuestionIds(q)) {
        const g = toGroupQuestion(q, id);
        assert.equal(g.id, id);
        assert.equal(g.group!.baseId, q.id);
        assert.equal(new Set(g.options.map((o) => o.koreanName)).size, 4, id);
        assert.equal(g.options.filter((o) => o.id === g.correctOptionId).length, 1, id);
        for (const o of g.options) assert.equal(Boolean(o.wrongReason), o.id !== g.correctOptionId, `${id} ${o.id}`);
        assert.ok(groupMarks(g, MOLECULES[g.moleculeId]).length > 0, id);
      }
    }
  }
  const find = (en: string) => questions.find((q) => q.options.find((o) => o.id === q.correctOptionId)!.iupacName === en)!;
  const main = (en: string) => toGroupQuestion(find(en), `${find(en).id}#main`);
  assert.equal(main('4-hydroxybutan-2-one').correctOptionId, 'one');
  assert.match(main('4-hydroxybutan-2-one').options.find((o) => o.id === 'ol')!.wrongReason!, /순위가 낮습니다/);
  assert.match(main('2-chloropropanoic acid').options.find((o) => o.id === 'halogen')!.wrongReason!, /접미어가 없는/);
});

test('퀴즈 한 회차에 작용기 문제를 섞어도 분자와 문제 수는 그대로다', () => {
  for (const u of CHEMISTRY_UNITS) {
    for (let i = 0; i < 20; i++) {
      const { set } = drawSet(u.questions, []);
      const mixed = mixGroupQuestions(set);
      assert.deepEqual(mixed.map((q) => q.group?.baseId ?? q.id), set.map((q) => q.id));
      const usable = set.filter((q) => groupQuestionIds(q).length > 0).length;
      assert.equal(mixed.filter((q) => q.group).length, Math.min(GROUP_COUNT, usable));
      // 이어서 풀 때 저장한 id로 같은 문제를 되살릴 수 있다.
      for (const q of mixed) assert.deepEqual(toGroupQuestion(set.find((s) => s.id === q.id.split('#')[0])!, q.id), q);
    }
  }
});

test('개념 화면의 목차와 본문 섹션이 같은 번호로 모두 있다', () => {
  const read = (name: string) => readFileSync(new URL(`./screens/${name}.tsx`, import.meta.url), 'utf8');
  const screen = read('ConceptScreen');
  // 화면을 나누거나 합칠 때 섹션이 통째로 빠지는 일을 막는다.
  for (const part of ['GroupLesson', 'DeepConcepts']) assert.match(screen, new RegExp(`<${part} `), part);
  const body = screen + read('GroupLesson') + read('DeepConcepts');
  const toc = [...screen.matchAll(/\['(sec-[a-z]+)', '(\d)\. /g)].map((m) => [m[1], m[2]]);
  const sections = [...body.matchAll(/id="(sec-[a-z]+)"[\s\S]*?(\d)\. [가-힣]/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(toc.map(([, n]) => n), ['1', '2', '3', '4', '5', '6', '7']);
  assert.deepEqual(sections.sort((a, b) => a[1].localeCompare(b[1])), toc);
});
