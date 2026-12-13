/** 이름 맞히기 문제의 분자로 작용기를 묻는 퀴즈 문제를 만든다. */
import { shuffle } from '../draw.ts';
import { locateParts, type Mark } from '../highlight.ts';
import { KO_SUBSTITUENT, parseName, type ParsedName, type Suffix } from '../naming.ts';
import type { QuizOption, QuizQuestion } from '../types.ts';
import { rolePieces, type Role } from './functionalGroups.ts';
import type { MoleculeSpec } from './molecules.ts';

/** 퀴즈 한 회차에 섞는 작용기 문제 수 */
export const GROUP_COUNT = 3;

const GROUPS = {
  acid: ['카복실산 -COOH', 'carboxylic acid'],
  oate: ['에스터 -COOR', 'ester'],
  amide: ['아마이드 -CONH₂', 'amide'],
  nitrile: ['나이트릴 -C≡N', 'nitrile'],
  al: ['알데하이드 -CHO', 'aldehyde'],
  one: ['케톤 C=O', 'ketone'],
  ol: ['알코올 -OH', 'alcohol'],
  amine: ['아민 -NH₂', 'amine'],
  ether: ['에터 -OR', 'ether'],
  halogen: ['할로젠', 'halogen'],
  nitro: ['나이트로 -NO₂', 'nitro'],
  alkyne: ['알카인 C≡C', 'alkyne']
} as const;
type Group = keyof typeof GROUPS;

const AS_SUBSTITUENT: Record<string, Group> = {
  hydroxy: 'ol', oxo: 'one', amino: 'amine', methoxy: 'ether', ethoxy: 'ether', nitro: 'nitro',
  fluoro: 'halogen', chloro: 'halogen', bromo: 'halogen', iodo: 'halogen'
};

/** 헷갈리기 쉬운 작용기와, 이 분자에 없을 때의 이유 */
const CONFUSED: Partial<Record<Suffix, [Group, string][]>> = {
  ol: [
    ['ether', '산소의 한쪽에 수소가 붙어 있습니다. 에터는 산소 양쪽이 모두 탄소입니다.'],
    ['acid', '-OH만 있고 같은 탄소에 C=O가 없습니다.'],
    ['al', '산소가 이중결합이 아니라 단일결합으로 붙어 있습니다.']
  ],
  al: [
    ['one', 'C=O의 탄소가 사슬 끝에 있어 수소가 붙어 있습니다. 케톤은 양쪽이 모두 탄소입니다.'],
    ['acid', 'C=O의 탄소에 -OH가 아니라 수소가 붙어 있습니다.'],
    ['ol', '산소가 -OH가 아니라 이중결합 C=O로 붙어 있습니다.']
  ],
  one: [
    ['al', 'C=O 양쪽이 모두 탄소입니다. 알데하이드는 한쪽이 수소입니다.'],
    ['oate', 'C=O 옆에 산소가 이어져 있지 않습니다.'],
    ['ol', '산소가 -OH가 아니라 이중결합 C=O로 붙어 있습니다.']
  ],
  acid: [
    ['one', 'C=O와 -OH가 같은 탄소에 붙어 있으면 따로 세지 않고 카복실산 하나로 봅니다.'],
    ['ol', '-OH가 C=O와 같은 탄소에 붙어 있으므로 알코올이 아니라 카복실산입니다.'],
    ['oate', 'C=O 옆의 산소에 탄소가 아니라 수소가 붙어 있습니다.']
  ],
  oate: [
    ['acid', 'C=O 옆의 산소에 수소가 아니라 탄소가 붙어 있습니다.'],
    ['ether', '산소의 한쪽이 C=O이므로 묶어서 에스터로 봅니다.'],
    ['one', 'C=O 옆에 산소가 이어져 있으므로 묶어서 에스터로 봅니다.']
  ],
  amide: [
    ['amine', '-NH₂가 C=O에 바로 붙어 있으므로 묶어서 아마이드로 봅니다.'],
    ['one', 'C=O 옆에 -NH₂가 붙어 있으므로 묶어서 아마이드로 봅니다.'],
    ['nitrile', 'C≡N 삼중결합이 없습니다.']
  ],
  amine: [
    ['amide', '-NH₂가 붙은 탄소에 C=O가 없습니다.'],
    ['nitrile', '탄소와 질소가 삼중결합이 아니라 단일결합입니다.'],
    ['ol', '-OH가 없습니다. 탄소에 질소가 붙어 있습니다.']
  ],
  nitrile: [
    ['amine', '탄소와 질소가 단일결합이 아니라 삼중결합입니다.'],
    ['alkyne', '삼중결합이 탄소끼리가 아니라 탄소와 질소 사이에 있습니다.'],
    ['amide', 'C=O가 없습니다.']
  ]
};

const option = (id: string, [koreanName, iupacName]: readonly [string, string], wrongReason?: string): QuizOption => ({
  id, koreanName, iupacName, wrongReason
});
const nameOf = (q: QuizQuestion) => q.options.find((o) => o.id === q.correctOptionId)!.iupacName;

function mainOptions(p: ParsedName): { options: QuizOption[]; reason: string } {
  const answer = p.suffix as Group;
  const title = GROUPS[answer][0];
  const wrong = new Map<Group, string>();
  for (const s of p.substituents) {
    const g = AS_SUBSTITUENT[s.name];
    if (!g || g === answer) continue;
    const prefix = `${KO_SUBSTITUENT[s.name]}-`;
    wrong.set(g, ['ether', 'halogen', 'nitro'].includes(g)
      ? `이 분자에 있지만 접미어가 없는 작용기입니다. 치환기 ${prefix}가 됩니다.`
      : `이 분자에 있지만 ${title}보다 순위가 낮습니다. 치환기 ${prefix}가 됩니다.`);
  }
  const others = [...wrong.values()].length > 0;
  for (const [g, why] of CONFUSED[p.suffix]!) if (wrong.size < 3 && !wrong.has(g)) wrong.set(g, why);
  return {
    options: [option(answer, GROUPS[answer]), ...[...wrong].map(([g, why]) => option(g, GROUPS[g], why))],
    reason: others
      ? `작용기가 여러 개이지만 ${title}만 접미어가 됩니다. 나머지 작용기는 치환기로 바뀌어 접두어가 됩니다.`
      : `접미어가 될 수 있는 작용기는 ${title} 하나이므로, 이것이 이름의 끝을 정합니다.`
  };
}

const ROLE_OPTIONS: [Role, readonly [string, string]][] = [
  ['모체', ['모체', 'parent']],
  ['치환기', ['치환기 (작용기는 아님)', 'substituent, not a functional group']],
  ['작용기이자 치환기', ['작용기이면서 치환기', 'functional group named as a substituent']],
  ['작용기', ['작용기 (치환기는 아님)', 'functional group, not a substituent']]
];

function roleOptions(p: ParsedName, role: Role, text: string): { options: QuizOption[]; reason: string } {
  const multiple = p.suffix === 'ene' || p.suffix === 'yne';
  const bond = p.suffix === 'ene' ? '이중결합' : '삼중결합';
  const parent = p.suffix === 'benzene' ? '벤젠 고리' : p.cyclo ? '고리' : '주사슬';
  const demoted = p.substituents.some((s) => ['hydroxy', 'oxo', 'amino'].includes(s.name) && text.endsWith(KO_SUBSTITUENT[s.name]));
  const reasons: Record<Role, string> = {
    모체: `이름의 바탕이 되는 ${parent}입니다.${multiple && !p.explicitLocant ? '' : ` 이름에서는 "${text}" 부분입니다.`}`,
    치환기: `${parent}에 붙은 알킬 가지입니다. 탄소와 수소뿐이라 작용기는 아니고, 이름에서는 접두어 "${text}"입니다.`,
    '작용기이자 치환기': demoted
      ? `작용기이지만 순위가 더 높은 작용기가 있어 치환기로 바뀌었습니다. 이름에서는 접두어 "${text}"입니다.`
      : `작용기이지만 접미어가 없어 항상 치환기로 부릅니다. 이름에서는 접두어 "${text}"입니다.`,
    작용기: multiple
      ? `${parent} 안에 들어 있는 ${bond}입니다. 갈라져 나온 가지가 아니므로 치환기가 아닙니다.`
      : `이름의 끝을 정하는 주요 작용기입니다. 접미어가 되므로 치환기로 세지 않습니다.`
  };
  const notMain = multiple ? `가지가 아니라 ${parent} 안의 결합입니다.` : '접미어가 되는 주요 작용기는 치환기로 세지 않습니다.';
  const why: Record<Role, Partial<Record<Role, string>>> = {
    모체: {
      치환기: `${parent}에서 갈라져 나온 가지가 아닙니다.`,
      '작용기이자 치환기': `${parent}에서 갈라져 나온 가지가 아닙니다.`,
      작용기: p.suffix === 'ane' || p.suffix === 'benzene'
        ? `이름의 바탕이 되는 ${parent} 전체가 칠해져 있습니다.`
        : `작용기만이 아니라 ${parent} 전체가 칠해져 있습니다.`
    },
    치환기: {
      모체: `모체는 번호가 붙은 ${parent}입니다.`,
      '작용기이자 치환기': '탄소와 수소뿐인 가지라서 작용기가 아닙니다.',
      작용기: '탄소와 수소뿐인 가지라서 작용기가 아닙니다.'
    },
    '작용기이자 치환기': {
      모체: `모체는 번호가 붙은 ${parent}입니다.`,
      치환기: '탄소와 수소 말고 다른 원자가 있으므로 작용기이기도 합니다.',
      작용기: '접미어가 아니라 접두어로 들어가므로 치환기이기도 합니다.'
    },
    작용기: {
      모체: multiple ? `${parent} 전체가 아니라 ${bond}만 칠해져 있습니다.` : `모체는 번호가 붙은 ${parent} 전체입니다.`,
      치환기: multiple ? notMain : '알킬 가지가 아니라 접미어가 되는 주요 작용기입니다.',
      '작용기이자 치환기': notMain
    }
  };
  return { options: ROLE_OPTIONS.map(([r, names]) => option(r, names, why[role][r])), reason: reasons[role] };
}

/** 이 분자로 만들 수 있는 작용기 문제의 id. 'main'은 주요 작용기, 'role-n'은 이름의 n번째 조각의 역할을 묻는다. */
export function groupQuestionIds(q: QuizQuestion): string[] {
  const en = nameOf(q);
  const p = parseName(en);
  if (!p) return [];
  const main = CONFUSED[p.suffix] ? [`${q.id}#main`] : [];
  // 에스터의 -O- 쪽 알킬은 치환기인지 작용기의 일부인지 모호하므로 역할을 묻지 않는다.
  if (p.esterAlkyl) return main;
  const { pieces } = rolePieces(en);
  // 가지도 작용기도 없는 분자는 전체가 모체라서 물을 것이 없다.
  if (pieces.every((x) => x.role === '모체')) return main;
  return [...main, ...pieces.flatMap((x, i) => (x.role !== '모체' || p.carbons > 2 ? [`${q.id}#role-${i}`] : []))];
}

/** 이름 맞히기 문제를 id가 가리키는 작용기 문제로 바꾼다. '#'이 없는 id면 그대로 돌려준다. */
export function toGroupQuestion(q: QuizQuestion, id: string): QuizQuestion {
  const variant = id.split('#')[1];
  if (!variant) return q;
  const en = nameOf(q);
  const p = parseName(en)!;
  const { name, pieces } = rolePieces(en);
  const main = variant === 'main';
  const piece = main ? pieces.length - 1 : Number(variant.slice(5));
  const { options, reason } = main ? mainOptions(p) : roleOptions(p, pieces[piece].role, pieces[piece].text);
  return {
    ...q,
    id,
    options,
    correctOptionId: main ? p.suffix : pieces[piece].role,
    group: { kind: main ? 'main' : 'role', baseId: q.id, piece, reason, name: `${name} (${en})` }
  };
}

/** 뽑은 회차에서 무작위로 몇 문제를 작용기 문제로 바꾼다. 분자와 순서는 그대로다. */
export function mixGroupQuestions(set: QuizQuestion[]): QuizQuestion[] {
  const usable = shuffle(set.filter((q) => groupQuestionIds(q).length > 0)).slice(0, GROUP_COUNT);
  return set.map((q) => {
    if (!usable.includes(q)) return q;
    const ids = groupQuestionIds(q);
    const main = ids.find((id) => id.endsWith('#main'));
    const roles = ids.filter((id) => id !== main).map((id) => toGroupQuestion(q, id));
    // 모체는 쉬우므로 가끔만 묻는다.
    const parents = roles.filter((r) => r.correctOptionId === '모체');
    const rest = roles.filter((r) => r.correctOptionId !== '모체');
    if (main && (!rest.length || Math.random() < 0.5)) return toGroupQuestion(q, main);
    return shuffle(parents.length && Math.random() < 0.2 ? parents : rest)[0];
  });
}

/** 작용기 문제에서 구조식에 칠할 자리 */
export function groupMarks(q: QuizQuestion, spec: MoleculeSpec): Mark[] {
  if (!q.group) return [];
  const en = q.group.name.match(/\((.+)\)$/)![1];
  return locateParts([rolePieces(en).pieces[q.group.piece].part], parseName(en)!, spec)[0];
}
