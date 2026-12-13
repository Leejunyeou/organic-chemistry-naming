import { nameParts, type NamePart } from '../highlight.ts';
import { KO_SUBSTITUENT, parseName, toKorean } from '../naming.ts';
import type { DeepCheck } from './deepConcepts.ts';
import { drawMolecule } from './drawMolecule.ts';
import type { MoleculeSpec } from './molecules.ts';

export interface FunctionalGroup {
  /** 숫자는 우선순위, '모체'는 모체 이름에 들어가는 것, '접두어'는 항상 접두어인 것 */
  rank: number | '모체' | '접두어';
  name: string;
  structure: string;
  suffix: string;
  prefix: string;
  example: string;
}

/** 정리해 둔 "작용기 우선순위 · 접미사 · 접두사" 시트의 내용에 한글 이름을 붙인 표 */
export const FUNCTIONAL_GROUPS: FunctionalGroup[] = [
  { rank: 1, name: '카복실산', structure: '-COOH', suffix: '-산 (-oic acid)', prefix: '카복시- (carboxy-)', example: '에탄산 (ethanoic acid)' },
  { rank: 2, name: '설폰산', structure: '-SO₃H', suffix: '-설폰산 (-sulfonic acid)', prefix: '설포- (sulfo-)', example: '벤젠설폰산 (benzenesulfonic acid)' },
  { rank: 3, name: '산 무수물', structure: '-CO-O-CO-', suffix: '무수 ○○산 (-oic anhydride)', prefix: '—', example: '무수 에탄산 (ethanoic anhydride)' },
  { rank: 4, name: '에스터', structure: '-COOR', suffix: '알킬 -오에이트 (alkyl -oate)', prefix: '알콕시카보닐- (alkoxycarbonyl-)', example: '메틸 에탄오에이트 (methyl ethanoate)' },
  { rank: 5, name: '산 할로젠화물', structure: '-COX', suffix: '-오일 할라이드 (-oyl halide)', prefix: '할로카보닐- (halocarbonyl-)', example: '에탄오일 클로라이드 (ethanoyl chloride)' },
  { rank: 6, name: '아마이드', structure: '-CONH₂', suffix: '-아마이드 (-amide)', prefix: '카바모일- (carbamoyl-)', example: '에탄아마이드 (ethanamide)' },
  { rank: 7, name: '나이트릴', structure: '-C≡N', suffix: '-나이트릴 (-nitrile)', prefix: '사이아노- (cyano-)', example: '에탄나이트릴 (ethanenitrile)' },
  { rank: 8, name: '알데하이드', structure: '-CHO', suffix: '-알 (-al)', prefix: '옥소- / 폼일- (oxo- / formyl-)', example: '에탄알 (ethanal)' },
  { rank: 9, name: '케톤', structure: 'C=O', suffix: '-온 (-one)', prefix: '옥소- (oxo-)', example: '프로판-2-온 (propan-2-one)' },
  { rank: 10, name: '알코올·페놀', structure: '-OH', suffix: '-올 (-ol)', prefix: '하이드록시- (hydroxy-)', example: '에탄올 (ethanol)' },
  { rank: 11, name: '싸이올', structure: '-SH', suffix: '-싸이올 (-thiol)', prefix: '설파닐- / 머캅토- (sulfanyl- / mercapto-)', example: '에테인싸이올 (ethanethiol)' },
  { rank: 12, name: '아민', structure: '-NH₂', suffix: '-아민 (-amine)', prefix: '아미노- (amino-)', example: '에탄아민 (ethanamine)' },
  { rank: 13, name: '이민', structure: '=NH', suffix: '-이민 (-imine)', prefix: '이미노- (imino-)', example: '에탄이민 (ethanimine)' },
  { rank: '모체', name: '알켄·알카인', structure: 'C=C, C≡C', suffix: '-엔, -아인 (-ene, -yne)', prefix: '알켄일-, 알카인일-', example: '뷰트-2-엔 (but-2-ene)' },
  { rank: '접두어', name: '에터', structure: '-OR', suffix: '—', prefix: '알콕시- (메톡시- methoxy-)', example: '메톡시에테인 (methoxyethane)' },
  { rank: '접두어', name: '할로젠', structure: '-F, -Cl, -Br, -I', suffix: '—', prefix: '플루오로-, 클로로-, 브로모-, 아이오도-', example: '2-클로로프로페인 (2-chloropropane)' },
  { rank: '접두어', name: '나이트로', structure: '-NO₂', suffix: '—', prefix: '나이트로- (nitro-)', example: '나이트로벤젠 (nitrobenzene)' }
];

/** 작용기가 아닌데 치환기로 쓰이는 것. 구분을 보여 주려고 표의 마지막에 함께 둔다. */
export const ALKYL_ROW: FunctionalGroup = {
  rank: '접두어', name: '알킬 (작용기 아님)', structure: '-R', suffix: '—', prefix: '메틸-, 에틸- (methyl-, ethyl-)', example: '2-메틸뷰테인 (2-methylbutane)'
};

export type Role = '모체' | '작용기' | '치환기' | '작용기이자 치환기';

export interface RolePiece {
  text: string;
  role: Role;
  part: NamePart;
}

const KO_NAMES = Object.entries(KO_SUBSTITUENT);

/** 이름을 모체·작용기·치환기 조각으로 나눈다. 번호와 다이-, 트라이-는 뒤따르는 조각에 붙인다. */
export function rolePieces(en: string): { name: string; pieces: RolePiece[] } {
  const p = parseName(en);
  if (!p) throw new Error(`해석할 수 없는 이름: ${en}`);
  const name = toKorean(p);
  const parts = nameParts(name, p);
  const pieces: RolePiece[] = [];
  let from = 0;
  parts.forEach((part, i) => {
    const word = name.slice(part.start, part.end);
    const last = i === parts.length - 1;
    const substituent = KO_NAMES.find(([, ko]) => ko === word)?.[0];
    let role: Role | null = null;
    if (substituent) role = substituent.endsWith('yl') ? '치환기' : '작용기이자 치환기';
    else if (last) role = p.suffix === 'ane' || p.suffix === 'benzene' ? '모체' : '작용기';
    else if (!/^\d$|^(?:다이|트라이|테트라)$/.test(word)) role = '모체';
    if (!role) return;
    pieces.push({ text: name.slice(from, part.end).replace(/^[- ]/, ''), role, part });
    from = part.end;
  });
  return { name, pieces };
}

export interface GroupLesson {
  /** 이 단원에서 작용기와 치환기를 어떻게 구분하는지 */
  focus: string;
  /** 같은 조각이 역할을 바꾸거나, 비슷해 보이는 두 분자 */
  pair: [en: string, note: string][];
  /** 이 단원에서 만나는 행 */
  groups: string[];
  checks: DeepCheck[];
}

const check = (question: string, en: string, options: [string, string, string], answer: number, reason: string): DeepCheck => ({
  question, moleculeId: `group:${en}`, options, answer, reason
});

export const GROUP_LESSONS: Record<number, GroupLesson> = {
  1: {
    focus: '알케인에는 작용기가 없습니다. 이 단원에서 붙는 메틸, 에틸은 모두 치환기입니다.',
    pair: [
      ['2-methylpropane', '2번 탄소에 -CH₃가 붙었습니다. 탄소와 수소뿐인 가지라서 치환기이고, 작용기는 아닙니다.'],
      ['propan-2-ol', '같은 자리에 -OH가 붙었습니다. 작용기이므로 이름의 끝이 -올로 바뀝니다.']
    ],
    groups: ['알킬 (작용기 아님)', '알코올·페놀'],
    checks: [
      check('이 분자에 작용기가 있나요?', '3-methylpentane', ['없다. 메틸은 치환기일 뿐이다', '있다. 메틸이 작용기다', '있다. 펜테인이 작용기다'], 0, '메틸은 탄소와 수소로만 된 가지입니다. 치환기이지만 작용기는 아닙니다.'),
      check('-OH는 이 분자에서 어떤 역할인가요?', 'butan-1-ol', ['치환기라서 접두어가 된다', '주요 작용기라서 접미어가 된다', '모체의 일부다'], 1, '하나뿐인 접미어용 작용기이므로 -올로 이름의 끝을 정합니다.'),
      check('이 분자에서 치환기를 모두 고르면?', '3-ethyl-2-methylpentane', ['메틸만', '에틸만', '메틸과 에틸'], 2, '주사슬 펜테인에서 갈라져 나온 메틸과 에틸이 모두 치환기입니다.')
    ]
  },
  2: {
    focus: 'C=C와 C≡C는 작용기이지만 치환기가 아닙니다. 가지로 붙은 것이 아니라 주사슬 안에 들어 있어서, 모체 이름이 -엔, -아인으로 바뀝니다.',
    pair: [
      ['3-methylbut-1-ene', '1번과 2번 탄소 사이의 이중결합이 작용기, 3번에서 갈라진 메틸이 치환기입니다.'],
      ['3-chloroprop-1-ene', '작용기가 둘입니다. C=C는 -엔으로 남고, -Cl은 치환기로 접두어가 됩니다.']
    ],
    groups: ['알켄·알카인', '할로젠', '알킬 (작용기 아님)'],
    checks: [
      check('이 분자의 작용기는?', '4-methylpent-2-ene', ['메틸', '이중결합 C=C', '4번 탄소'], 1, '이중결합이 작용기입니다. 메틸은 치환기입니다.'),
      check('C≡C를 치환기로 세지 않는 이유는?', 'but-1-yne', ['주사슬 안에 들어 있어서', '작용기가 아니어서', '수소가 없어서'], 0, '치환기는 모체에서 갈라져 나온 것입니다. 삼중결합은 주사슬의 일부입니다.'),
      check('이 분자에서 작용기이면서 치환기인 것은?', '3-chloroprop-1-ene', ['이중결합', '-Cl', '없다'], 1, '-Cl은 할로젠 작용기이고, 이름에서는 치환기로 세어 클로로-라고 씁니다.')
    ]
  },
  3: {
    focus: '벤젠을 모체로 부르면 벤젠 고리에 붙은 것은 치환기입니다. 그중 -NO₂와 할로젠은 작용기이기도 하고, 알킬은 치환기일 뿐입니다.',
    pair: [
      ['methylbenzene', '메틸은 치환기이지만 작용기가 아닙니다.'],
      ['nitrobenzene', '-NO₂는 작용기입니다. 하지만 접미어가 없어 언제나 치환기로 이름 앞에 붙습니다.']
    ],
    groups: ['나이트로', '할로젠', '에터', '알킬 (작용기 아님)'],
    checks: [
      check('두 치환기 가운데 작용기이기도 한 것은?', '1-methyl-4-nitrobenzene', ['메틸', '-NO₂', '둘 다'], 1, '나이트로기는 작용기이고, 메틸은 알킬 치환기입니다.'),
      check('-Cl은 이 분자에서 무엇인가요?', 'chlorobenzene', ['작용기이지만 치환기는 아니다', '치환기이지만 작용기는 아니다', '작용기이면서 치환기다'], 2, '할로젠은 작용기입니다. 접미어가 없으므로 이름에서는 치환기로 다룹니다.'),
      check('이 분자의 작용기와 치환기를 바르게 말한 것은?', 'ethylbenzene', ['에틸은 치환기이고 작용기가 아니다', '에틸은 작용기이고 치환기가 아니다', '에틸은 둘 다이다'], 0, '에틸은 탄소와 수소뿐인 알킬 치환기입니다.')
    ]
  },
  4: {
    focus: '할로젠은 작용기이면서 치환기입니다. 접미어가 없어서 다른 작용기가 있든 없든 늘 접두어로 씁니다.',
    pair: [
      ['2-chloropropane', '작용기는 -Cl 하나뿐이지만 접미어가 되지 못하므로 이름은 알케인처럼 -ane(프로페인)으로 끝납니다.'],
      ['1-chloropropan-2-ol', '-OH가 주요 작용기가 되어 이름의 끝과 번호를 정하고, -Cl은 그대로 치환기입니다.']
    ],
    groups: ['할로젠', '알코올·페놀', '알킬 (작용기 아님)'],
    checks: [
      check('이름이 알케인처럼 -ane으로 끝나는 이유는?', '2-bromobutane', ['-Br이 작용기가 아니어서', '할로젠에는 접미어가 없어서', '-Br이 2번에 있어서'], 1, '할로젠은 작용기이지만 항상 접두어로만 씁니다.'),
      check('치환기이지만 작용기가 아닌 것은?', '2-chloro-2-methylpropane', ['-Cl', '-CH₃', '둘 다'], 1, '-Cl은 작용기이자 치환기이고, 메틸은 치환기일 뿐입니다.'),
      check('이 분자의 주요 작용기는?', '2-chloroethan-1-ol', ['-Cl', '-OH', '둘 다 주요 작용기다'], 1, '접미어가 될 수 있는 -OH가 주요 작용기입니다. 할로젠은 순위 경쟁에 끼지 않습니다.')
    ]
  },
  5: {
    focus: '-OH는 접미어가 될 수 있는 작용기입니다. 에터 -OR은 작용기이지만 접미어가 없어 메톡시-, 에톡시-라는 치환기로 부릅니다.',
    pair: [
      ['2-methylpropan-1-ol', '-OH가 주요 작용기, 메틸이 치환기입니다.'],
      ['2-methoxyethan-1-ol', '산소가 둘이지만 역할이 다릅니다. -OH는 접미어 -올, -OCH₃는 접두어 메톡시-입니다.']
    ],
    groups: ['알코올·페놀', '싸이올', '에터', '알킬 (작용기 아님)'],
    checks: [
      check('에터는 이 이름에서 어떤 역할인가요?', 'methoxyethane', ['접미어가 되는 주요 작용기', '치환기로 부르는 작용기', '작용기가 아닌 치환기'], 1, '에터는 작용기이지만 접미어가 없으므로 메톡시 치환기로 부릅니다.'),
      check('이 분자의 주요 작용기는?', '2-methoxyethan-1-ol', ['-OCH₃', '-OH', '둘 다'], 1, '-OH만 접미어가 될 수 있습니다.'),
      check('이 분자에서 작용기가 아닌 치환기는?', '3-methylbutan-2-ol', ['-OH', '-CH₃ (3번 탄소의 가지)', '없다'], 1, '메틸은 알킬 치환기입니다. -OH는 주요 작용기입니다.')
    ]
  },
  6: {
    focus: 'C=O는 알코올보다 순위가 높습니다. C=O와 -OH가 함께 있으면 C=O가 이름의 끝을 정하고, -OH는 하이드록시-라는 치환기로 바뀝니다.',
    pair: [
      ['butan-2-ol', '-OH 하나뿐이므로 주요 작용기입니다. 이름의 끝은 -올입니다.'],
      ['4-hydroxybutan-2-one', '더 높은 C=O가 생기자 같은 -OH가 치환기로 밀려나 접두어가 되었습니다.']
    ],
    groups: ['알데하이드', '케톤', '알코올·페놀'],
    checks: [
      check('이 분자에서 이름의 끝을 정하는 것은?', '4-hydroxybutan-2-one', ['-OH', 'C=O', '탄소 수'], 1, '케톤이 알코올보다 순위가 높아 -온이 접미어가 됩니다.'),
      check('-OH가 하이드록시-로 쓰인 이유는?', '3-hydroxybutanal', ['-OH가 작용기가 아니어서', '-CHO보다 순위가 낮아서', '3번 탄소에 있어서'], 1, '-OH는 여전히 작용기입니다. 순위에서 밀렸기 때문에 치환기로 부를 뿐입니다.'),
      check('이 분자의 작용기와 치환기는?', '3-methylbutan-2-one', ['작용기 C=O, 치환기 메틸', '작용기 메틸, 치환기 C=O', '둘 다 작용기'], 0, 'C=O는 주요 작용기로 -온, 메틸은 치환기로 메틸-이 됩니다.')
    ]
  },
  7: {
    focus: '카복실산은 순위가 가장 높습니다. 함께 있는 -OH, C=O, -NH₂는 모두 치환기로 바뀌어 하이드록시-, 옥소-, 아미노-가 됩니다.',
    pair: [
      ['2-hydroxypropanoic acid', '젖산입니다. -COOH가 주요 작용기이고 -OH는 치환기입니다.'],
      ['2-oxopropanoic acid', '피루브산입니다. 가운데 C=O는 케톤이지만 -COOH에 밀려 옥소-라는 치환기가 됩니다.']
    ],
    groups: ['카복실산', '설폰산', '산 무수물', '에스터', '산 할로젠화물', '아마이드'],
    checks: [
      check('이 분자에서 치환기로 쓰인 작용기는?', '2-aminopropanoic acid', ['-COOH', '-NH₂', '없다'], 1, '알라닌입니다. -COOH가 순위가 높아 -NH₂는 아미노- 치환기가 됩니다.'),
      check('-COOH의 C=O를 따로 케톤으로 세지 않는 이유는?', 'propanoic acid', ['C=O와 -OH가 한 묶음의 작용기라서', '사슬 끝이라서 작용기가 아니라서', '치환기라서'], 0, '같은 탄소에 붙은 C=O와 -OH는 함께 카복실산이라는 작용기 하나입니다.'),
      check('이 분자의 주요 작용기는?', '3-oxobutanoic acid', ['케톤 C=O', '카복실산 -COOH', '둘 다'], 1, '주요 작용기는 언제나 하나입니다. 1순위인 카복실산이 접미어가 됩니다.')
    ]
  },
  8: {
    focus: '아민은 순위가 낮습니다. 혼자 있으면 -아민으로 끝나지만, -OH나 C=O가 함께 있으면 아미노-라는 치환기가 됩니다.',
    pair: [
      ['propan-1-amine', '-NH₂가 주요 작용기이므로 이름의 끝은 -아민입니다.'],
      ['3-aminopropan-1-ol', '-OH가 순위가 더 높아 같은 -NH₂가 치환기로 바뀌었습니다.']
    ],
    groups: ['나이트릴', '아민', '이민', '나이트로'],
    checks: [
      check('이 분자의 주요 작용기는?', '2-aminoethan-1-ol', ['-NH₂', '-OH', '둘 다'], 1, '알코올이 아민보다 순위가 높습니다.'),
      check('-NH₂와 달리 -NO₂가 접미어가 되지 못하는 이유는?', '1-nitropropane', ['나이트로에는 접미어가 없어서', '작용기가 아니어서', '순위가 아민 바로 아래라서'], 0, '나이트로는 할로젠, 에터처럼 항상 접두어로 쓰는 작용기입니다.'),
      check('이 분자에서 치환기로 쓰인 작용기는?', '3-hydroxypropanenitrile', ['-C≡N', '-OH', '없다'], 1, '나이트릴이 알코올보다 순위가 높아 -OH가 하이드록시- 치환기가 됩니다.')
    ]
  }
};

export const GROUP_MOLECULES: Record<string, MoleculeSpec> = Object.fromEntries(
  Object.values(GROUP_LESSONS)
    .flatMap((l) => [...l.pair.map(([en]) => `group:${en}`), ...l.checks.map((c) => c.moleculeId!)])
    .map((id) => [id, drawMolecule(parseName(id.slice(6))!)])
);
