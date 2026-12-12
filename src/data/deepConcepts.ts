import { parseName } from '../naming.ts';
import type { PrefixSuffixItem, StructuredRule } from '../types.ts';
import { drawMolecule, sketch } from './drawMolecule.ts';
import type { MoleculeSpec } from './molecules.ts';

export interface DeepExample {
  moleculeId: string;
  formula: string;
  ko: string;
  en: string;
  note: string;
}

export interface DeepTopic {
  title: string;
  /** 접힌 상태에서도 보이는 한 줄 요약 */
  summary: string;
  points: string[];
  examples: DeepExample[];
  table?: { head: string[]; rows: string[][] };
  caution?: string;
}

export interface DeepCheck {
  question: string;
  moleculeId?: string;
  options: string[];
  answer: number;
  reason: string;
}

export interface DeepUnit {
  /** 기본 규칙(단원별 2개)에 이어서 보여 줄 규칙 */
  rules: StructuredRule[];
  affixes: PrefixSuffixItem[];
  topics: DeepTopic[];
  checks: DeepCheck[];
}

export const DEEP_MOLECULES: Record<string, MoleculeSpec> = {};
export const DEEP_FORMULAS: { id: string; drawn: string; written: string }[] = [];

const ex = (en: string, ko: string, formula: string, note: string, source: string, description: string, aromatic?: string[]): DeepExample => {
  const moleculeId = `deep:${en}`;
  const drawn = sketch(source, description, aromatic);
  DEEP_MOLECULES[moleculeId] = drawn.spec;
  DEEP_FORMULAS.push({ id: en, drawn: drawn.formula, written: formula });
  return { moleculeId, formula, ko, en, note };
};

/** 체계명만으로 그릴 수 있는 구조 */
const gen = (en: string): string => {
  const id = `deep:${en}`;
  const p = parseName(en);
  if (!p) throw new Error(`해석할 수 없는 이름: ${en}`);
  DEEP_MOLECULES[id] = drawMolecule(p);
  return id;
};

const RING = '1-2@30 2-3@90 3-4@150 4-5@-150 5-6@-90 6-1';
const RING_PLAIN = 'a-b@30 b-c@90 c-d@150 d-e@-150 e-f@-90 f-a';

export const DEEP_CONCEPTS: Record<number, DeepUnit> = {
  1: {
    rules: [
      {
        title: '치환기는 알파벳 순서, di-·tri-는 무시',
        rule: '서로 다른 치환기는 번호 크기가 아니라 영어 알파벳 순서로 씁니다. 이때 di-, tri- 같은 배수 접두어는 빼고 비교합니다.',
        moleculeId: gen('3-ethyl-2,2-dimethylpentane'),
        correctExample: '3-에틸-2,2-다이메틸펜테인 (3-ethyl-2,2-dimethylpentane)',
        commonMistake: '2,2-다이메틸-3-에틸펜테인',
        mistakeReason: 'dimethyl의 d가 아니라 methyl의 m으로 비교합니다. ethyl(e)이 methyl(m)보다 앞이므로 에틸을 먼저 씁니다.'
      },
      {
        title: '길이가 같은 사슬이 여럿이면 치환기가 많은 쪽',
        rule: '가장 긴 사슬 후보가 두 개 이상이면 치환기가 더 많이 달리는 사슬을 주사슬로 고릅니다. 가지가 잘게 나뉘어 이름이 단순해집니다.',
        moleculeId: gen('3-ethyl-2-methylpentane'),
        correctExample: '3-에틸-2-메틸펜테인 (3-ethyl-2-methylpentane)',
        commonMistake: '3-아이소프로필펜테인',
        mistakeReason: '두 경로 모두 탄소 5개지만, 치환기가 1개(아이소프로필)인 쪽이 아니라 2개(에틸, 메틸)인 쪽을 선택합니다.'
      },
      {
        title: '고리에 치환기가 2개 이상일 때',
        rule: '치환기가 붙은 탄소 하나를 1번으로 하고, 나머지 번호가 가장 작아지는 방향으로 돕니다. 번호가 동률이면 알파벳이 앞서는 치환기가 1번입니다.',
        moleculeId: gen('1-ethyl-3-methylcyclohexane'),
        correctExample: '1-에틸-3-메틸사이클로헥세인 (1-ethyl-3-methylcyclohexane)',
        commonMistake: '3-에틸-1-메틸사이클로헥세인',
        mistakeReason: '어느 쪽을 1번으로 해도 (1,3)이므로 알파벳이 앞서는 ethyl이 1번을 받습니다.'
      }
    ],
    affixes: [
      { category: '심화 · 가지 알킬기', term: 'isopropyl, tert-butyl', meaning: '세 방향 이상으로 갈라진 치환기', example: 'tert-뷰틸사이클로헥세인' },
      { category: '심화 · 두 고리', term: 'bicyclo[a.b.c]-', meaning: '탄소 2개를 공유하는 두 고리', example: '바이사이클로[2.2.1]헵테인' }
    ],
    topics: [
      {
        title: '가지 달린 알킬기: 아이소프로필, sec-뷰틸, tert-뷰틸',
        summary: '치환기 자체에 가지가 있을 때의 이름',
        points: [
          '체계명은 주사슬에 붙은 자리의 번호를 넣어 만듭니다. 탄소 3개 사슬의 가운데가 붙으면 프로판-2-일(propan-2-yl)이고, 관용명은 아이소프로필입니다.',
          '자주 쓰는 관용명은 네 가지입니다. 아이소프로필 -CH(CH₃)₂, 아이소뷰틸 -CH₂CH(CH₃)₂, sec-뷰틸 -CH(CH₃)CH₂CH₃, tert-뷰틸 -C(CH₃)₃.',
          '알파벳 순서를 정할 때 sec-와 tert-는 무시하지만 iso-는 이름의 일부로 봅니다. tert-butyl은 b, isopropyl은 i로 비교합니다.'
        ],
        examples: [
          ex('4-(propan-2-yl)heptane', '4-(프로판-2-일)헵테인', 'C10H22', '관용명으로는 4-아이소프로필헵테인입니다. 치환기 이름에 번호가 들어가면 괄호로 묶습니다.',
            '1-2@-30 2-3@30 3-4@-30 4-5@30 5-6@-30 6-7@30 4-a@-90 a-b@-150 a-c@-30', '탄소 7개 사슬의 4번 탄소에 가운데로 붙은 탄소 3개 가지'),
          ex('tert-butylcyclohexane', 'tert-뷰틸사이클로헥세인', 'C10H20', '고리(6개)가 가지보다 크므로 고리가 모체입니다.',
            `${RING_PLAIN} a-g@-90 g-h@180 g-i@0 g-j@-90`, '탄소 6개 고리에 메틸기 3개가 달린 탄소가 붙은 구조')
        ],
        caution: 'iso-, tert- 이름은 치환기에만 씁니다. 분자 전체 이름은 2-메틸프로페인처럼 체계명으로 쓰는 것이 원칙입니다.'
      },
      {
        title: '고리의 cis / trans',
        summary: '두 치환기가 고리의 같은 면에 있는지, 반대 면에 있는지',
        points: [
          '고리는 자유롭게 회전하지 못하므로, 치환기 두 개가 같은 면이면 cis-, 반대 면이면 trans-로 구분합니다.',
          '쐐기(굵은 삼각형)는 종이 앞으로, 점선은 뒤로 향한 결합입니다. 쐐기+쐐기나 점선+점선은 cis, 쐐기+점선은 trans입니다.',
          '1,2-뿐 아니라 1,3-, 1,4- 치환에서도 같은 방식으로 판단합니다. 거리가 아니라 면만 봅니다.'
        ],
        examples: [
          ex('cis-1,2-dimethylcyclohexane', 'cis-1,2-다이메틸사이클로헥세인', 'C8H16', '두 메틸기가 모두 쐐기이므로 같은 면입니다.',
            `${RING} 1<a@-90 2<b@-30`, '탄소 6개 고리의 이웃한 두 탄소에 메틸기가 같은 면으로 붙은 구조'),
          ex('trans-1,2-dimethylcyclohexane', 'trans-1,2-다이메틸사이클로헥세인', 'C8H16', '하나는 쐐기, 하나는 점선이므로 반대 면입니다.',
            `${RING} 1<a@-90 2/b@-30`, '탄소 6개 고리의 이웃한 두 탄소에 메틸기가 서로 다른 면으로 붙은 구조')
        ],
        caution: '같은 탄소에 치환기 두 개가 붙은 1,1- 치환에는 cis/trans가 없습니다.'
      },
      {
        title: '바이사이클로: 탄소를 공유하는 두 고리',
        summary: 'bicyclo[a.b.c]알케인의 숫자 읽는 법',
        points: [
          '두 고리가 함께 쓰는 탄소 두 개를 다리목(bridgehead)이라고 합니다. 다리목 사이를 잇는 세 다리의 탄소 수를 큰 순서로 [ ] 안에 씁니다. 다리목은 세지 않습니다.',
          '모체 이름은 고리 전체의 탄소 수로 정합니다. 검산하면 a + b + c + 2 = 전체 탄소 수입니다.',
          '번호는 다리목 하나에서 시작해 가장 긴 다리를 지나 다른 다리목으로 가고, 다음으로 긴 다리, 마지막으로 가장 짧은 다리 순서로 매깁니다.'
        ],
        examples: [
          ex('bicyclo[2.2.1]heptane', '바이사이클로[2.2.1]헵테인', 'C7H12', '다리가 2개, 2개, 1개이고 2+2+1+2 = 7입니다. 관용명은 노보네인입니다.',
            '1(-38,0) 2(-20,34) 3(20,34) 4(38,0) 5(20,-34) 6(-20,-34) 7(0,-4) 1-2 2-3 3-4 4-5 5-6 6-1 1-7 7-4', '두 다리목 탄소를 탄소 2개, 2개, 1개 다리가 잇는 두 고리 구조'),
          ex('bicyclo[4.4.0]decane', '바이사이클로[4.4.0]데케인', 'C10H18', '다리목끼리 바로 붙어 있어 마지막 숫자가 0입니다. 관용명은 데칼린입니다.',
            '1-2@-30 2-3@30 3-4@90 4-5@150 5-6@-150 6-1 6-7@150 7-8@-150 8-9@-90 9-10@-30 10-1', '변 하나를 공유하는 탄소 6개 고리 두 개')
        ]
      }
    ],
    checks: [
      { question: 'tert-butyl과 ethyl이 함께 있을 때 이름에 먼저 쓰는 것은?', options: ['ethyl (e가 t보다 앞)', 'tert-butyl (b가 e보다 앞)', '위치 번호가 작은 쪽'], answer: 1, reason: 'tert-는 알파벳 비교에서 무시하므로 butyl의 b로 비교합니다. b가 e보다 앞입니다.' },
      { question: '고리에서 한 치환기는 쐐기, 다른 치환기는 점선으로 그려져 있습니다. 어떤 관계인가요?', options: ['trans', 'cis', '그림만으로는 알 수 없음'], answer: 0, reason: '쐐기는 앞, 점선은 뒤이므로 서로 반대 면, 즉 trans입니다.' },
      { question: 'bicyclo[3.2.1] 뒤에 올 모체 이름은?', options: ['hexane', 'heptane', 'octane'], answer: 2, reason: '3 + 2 + 1에 다리목 2개를 더하면 탄소 8개이므로 octane입니다.' }
    ]
  },
  2: {
    rules: [
      {
        title: '치환기보다 다중결합이 먼저',
        rule: '번호는 먼저 다중결합이 작아지도록 정하고, 치환기 번호는 그 방향을 그대로 따릅니다. 치환기 번호가 커져도 괜찮습니다.',
        moleculeId: gen('4-methylpent-1-ene'),
        correctExample: '4-메틸펜트-1-엔 (4-methylpent-1-ene)',
        commonMistake: '2-메틸펜트-4-엔 (2-methylpent-4-ene)',
        mistakeReason: '메틸을 2번으로 만들려고 이중결합에 4번을 주었습니다. 이중결합이 1번이 되는 방향이 우선입니다.'
      },
      {
        title: '사이클로알켄은 이중결합이 항상 1번과 2번',
        rule: '고리 알켄은 이중결합의 두 탄소를 1번과 2번으로 정하고, 치환기 번호가 작아지는 방향으로 돕니다. 이름에 1은 쓰지 않습니다.',
        moleculeId: gen('3-methylcyclohexene'),
        correctExample: '3-메틸사이클로헥센 (3-methylcyclohexene)',
        commonMistake: '6-메틸사이클로헥센',
        mistakeReason: '이중결합을 1→2번으로 지나는 방향을 반대로 잡아 치환기가 큰 번호를 받았습니다.'
      },
      {
        title: '더 긴 사슬이 있어도 다중결합을 포함',
        rule: '이 과정에서는 다중결합이 들어 있는 사슬 중 가장 긴 것을 주사슬로 고릅니다.',
        moleculeId: gen('2-ethylpent-1-ene'),
        correctExample: '2-에틸펜트-1-엔 (2-ethylpent-1-ene)',
        commonMistake: '3-메틸헥세인',
        mistakeReason: '탄소 6개 사슬이 있지만 이중결합의 CH₂=를 포함하지 못합니다. 2013년 IUPAC 권고는 사슬 길이를 우선해 3-메틸리덴헥세인이라고 하니, 시험에서는 교재 기준을 따르세요.'
      }
    ],
    affixes: [
      { category: '심화 · 다중결합 2개', term: '-diene, -enyne', meaning: '이중결합 2개 / 이중+삼중', example: '뷰타-1,3-다이엔' },
      { category: '심화 · 치환기', term: 'ethenyl (vinyl), allyl', meaning: '-CH=CH₂ / -CH₂CH=CH₂', example: '바이닐사이클로헥세인' }
    ],
    topics: [
      {
        title: 'cis/trans와 E/Z',
        summary: '이중결합은 회전하지 못하므로 방향까지 이름에 적는다',
        points: [
          '이중결합의 두 탄소가 각각 서로 다른 두 원자단을 가지면 기하이성질체가 생깁니다. 한쪽 탄소라도 같은 것이 두 개(예: =CH₂)면 생기지 않습니다.',
          '양쪽에 수소가 하나씩 있으면 cis(같은 쪽)와 trans(반대쪽)로 부를 수 있습니다.',
          '일반적으로는 E/Z를 씁니다. 각 탄소에서 원자번호가 큰 원자가 붙은 쪽에 높은 순위를 주고, 높은 순위끼리 같은 쪽이면 Z, 반대쪽이면 E입니다.',
          '첫 원자가 같으면 그다음에 붙은 원자를 차례로 비교합니다. -CH₂CH₃는 -CH₃보다 순위가 높습니다.'
        ],
        examples: [
          ex('(E)-but-2-ene', '(E)-뷰트-2-엔', 'C4H8', '두 CH₃가 이중결합의 반대쪽에 있습니다. trans-뷰트-2-엔과 같습니다.', '1-2@-30 2=3@30 3-4@-30', '탄소 4개 사슬 가운데 이중결합이 있고 양 끝이 서로 반대쪽인 구조'),
          ex('(Z)-but-2-ene', '(Z)-뷰트-2-엔', 'C4H8', '두 CH₃가 같은 쪽에 있습니다. cis-뷰트-2-엔과 같습니다.', '1-2@-60 2=3@0 3-4@60', '탄소 4개 사슬 가운데 이중결합이 있고 양 끝이 같은 쪽인 구조'),
          ex('(Z)-2-chlorobut-2-ene', '(Z)-2-클로로뷰트-2-엔', 'C4H7Cl', '2번 탄소에서는 Cl > CH₃, 3번 탄소에서는 CH₃ > H입니다. 높은 순위인 Cl과 4번 CH₃가 같은 쪽이므로 Z입니다.', '2(0,0) 2=3@0 3-4@60 2-Cl@120 2-1@-120', '이중결합의 왼쪽 탄소에 염소와 메틸, 오른쪽 탄소에 메틸이 있고 염소와 오른쪽 메틸이 같은 쪽인 구조')
        ],
        caution: 'cis가 항상 Z인 것은 아닙니다. 위 2-클로로뷰트-2-엔에서는 두 메틸기가 서로 반대쪽이지만 Z입니다.'
      },
      {
        title: '이중결합이 둘 이상: 다이엔',
        summary: '-diene과 두 개의 위치 번호',
        points: [
          '이중결합이 두 개면 시작 번호를 모두 쓰고 접미어를 -diene으로 바꿉니다. 세 개면 -triene입니다.',
          '발음을 위해 어간 뒤에 a를 넣습니다. but-diene이 아니라 buta-1,3-diene입니다.',
          '단일결합 하나를 사이에 두면 짝지은(conjugated) 다이엔, 더 떨어져 있으면 고립(isolated) 다이엔이라고 합니다.'
        ],
        examples: [
          ex('buta-1,3-diene', '뷰타-1,3-다이엔', 'C4H6', '이중결합과 단일결합이 번갈아 있는 짝지은 다이엔입니다.', '1=2@-30 2-3@30 3=4@-30', '탄소 4개 사슬의 1번과 3번에서 시작하는 이중결합'),
          ex('penta-1,4-diene', '펜타-1,4-다이엔', 'C5H8', '두 이중결합 사이에 CH₂가 있는 고립 다이엔입니다.', '1=2@-30 2-3@30 3-4@-30 4=5@30', '탄소 5개 사슬의 1번과 4번에서 시작하는 이중결합')
        ]
      },
      {
        title: '이중결합과 삼중결합이 함께: 엔아인',
        summary: '번호는 합쳐서 작게, 동률이면 이중결합 우선',
        points: [
          '이름은 항상 -en이 먼저, -yne이 나중입니다(-en-…-yne).',
          '번호는 이중·삼중을 가리지 않고 전체 조합이 가장 작아지도록 매깁니다.',
          '양쪽에서 매긴 조합이 같을 때만 이중결합에 작은 번호를 줍니다.'
        ],
        examples: [
          ex('pent-1-en-4-yne', '펜트-1-엔-4-아인', 'C5H6', '어느 쪽에서 매겨도 (1,4)로 동률이므로 이중결합이 1번입니다.', '1=2@-30 2-3@30 3-4@-30 4#5@-30', '탄소 5개 사슬의 1번에 이중결합, 4번에 삼중결합'),
          ex('pent-3-en-1-yne', '펜트-3-엔-1-아인', 'C5H6', '삼중결합 쪽에서 매기면 (1,3), 반대쪽은 (2,4)이므로 삼중결합이 1번입니다.', '1#2@-30 2-3@-30 3=4@30 4-5@-30', '탄소 5개 사슬의 1번에 삼중결합, 3번에 이중결합')
        ],
        caution: '"이중결합이 항상 먼저"가 아닙니다. 동률일 때만 이중결합이 우선합니다.'
      },
      {
        title: '이중결합이 있는 치환기: 바이닐과 알릴',
        summary: 'CH₂=CH-와 CH₂=CH-CH₂-의 차이',
        points: [
          '바이닐(vinyl, 체계명 에텐일)은 이중결합 탄소가 바로 붙은 -CH=CH₂입니다.',
          '알릴(allyl, 체계명 프로프-2-엔일)은 CH₂ 하나를 사이에 둔 -CH₂-CH=CH₂입니다.'
        ],
        examples: [
          ex('ethenylcyclohexane', '에텐일사이클로헥세인', 'C8H14', '관용명은 바이닐사이클로헥세인입니다.', `${RING_PLAIN} a-g@-90 g=h@-30`, '탄소 6개 고리에 이중결합이 있는 탄소 2개 가지가 붙은 구조'),
          ex('3-chloroprop-1-ene', '3-클로로프로프-1-엔', 'C3H5Cl', '관용명은 알릴 클로라이드입니다. 이중결합이 1번이므로 Cl은 3번입니다.', '1=2@-30 2-3@30 3-Cl@-30', '탄소 3개 사슬의 1번에 이중결합, 3번에 염소')
        ]
      }
    ],
    checks: [
      { question: 'E/Z 이성질체가 존재할 수 없는 것은?', options: ['뷰트-2-엔', '펜트-2-엔', '뷰트-1-엔'], answer: 2, reason: '뷰트-1-엔은 한쪽 탄소가 =CH₂로 같은 수소 두 개를 가지므로 방향을 구분할 수 없습니다.' },
      { question: '이 분자의 올바른 이름은?', moleculeId: 'deep:pent-3-en-1-yne', options: ['펜트-3-엔-1-아인', '펜트-2-엔-4-아인', '펜트-1-아인-3-엔'], answer: 0, reason: '(1,3)이 (2,4)보다 작고, 이름에서는 -en이 -yne보다 먼저 옵니다.' },
      { question: '한 탄소에 -Br과 -CH₃가 있을 때 E/Z 판단에서 순위가 높은 것은?', options: ['-CH₃', '-Br', '크기가 같으므로 동률'], answer: 1, reason: '직접 붙은 원자의 원자번호를 비교합니다. Br(35)이 C(6)보다 큽니다.' }
    ]
  },
  3: {
    rules: [
      {
        title: '치환기가 셋 이상이면 전체 번호를 최소로',
        rule: '가능한 시작점과 방향을 모두 비교해 처음으로 차이 나는 자리가 작은 조합을 고릅니다.',
        moleculeId: gen('1,2,4-trimethylbenzene'),
        correctExample: '1,2,4-트라이메틸벤젠 (1,2,4-trimethylbenzene)',
        commonMistake: '1,3,4-트라이메틸벤젠',
        mistakeReason: '첫 자리는 1로 같지만 둘째 자리에서 2가 3보다 작으므로 (1,2,4)가 맞습니다.'
      },
      {
        title: '번호가 동률이면 알파벳 우선',
        rule: '서로 다른 두 치환기는 어느 쪽을 1번으로 해도 번호가 같으므로, 알파벳이 앞서는 치환기에 1번을 줍니다.',
        moleculeId: gen('1-bromo-4-chlorobenzene'),
        correctExample: '1-브로모-4-클로로벤젠 (1-bromo-4-chlorobenzene)',
        commonMistake: '4-브로모-1-클로로벤젠',
        mistakeReason: 'bromo(b)가 chloro(c)보다 앞이므로 Br이 붙은 탄소가 1번입니다.'
      }
    ],
    affixes: [
      { category: '심화 · 관용 모체', term: 'phenol, aniline, benzoic acid', meaning: '-OH, -NH₂, -COOH가 붙은 벤젠', example: '4-메틸페놀' },
      { category: '심화 · 치환기', term: 'phenyl, benzyl', meaning: 'C₆H₅- / C₆H₅CH₂-', example: '2-페닐헵테인' }
    ],
    topics: [
      {
        title: '이름이 정해진 벤젠 유도체',
        summary: '페놀, 아닐린, 벤즈알데하이드, 벤조산',
        points: [
          '주요 작용기가 벤젠에 바로 붙으면 하이드록시벤젠 같은 이름 대신 IUPAC이 인정한 고유 이름을 모체로 씁니다.',
          '톨루엔(메틸벤젠)과 스타이렌(에텐일벤젠)도 널리 쓰입니다. 톨루엔은 치환기를 더 붙여 쓰지 않는 것이 현재 권고입니다.'
        ],
        examples: [
          ex('phenol', '페놀', 'C6H6O', '벤젠 + -OH', `${RING} 1-OH@-90`, '벤젠 고리에 하이드록시기', ['123456']),
          ex('aniline', '아닐린', 'C6H7N', '벤젠 + -NH₂', `${RING} 1-NH2@-90`, '벤젠 고리에 아미노기', ['123456']),
          ex('benzaldehyde', '벤즈알데하이드', 'C7H6O', '벤젠 + -CHO', `${RING} 1-a@-90 a=O@-150 a-H@-30`, '벤젠 고리에 알데하이드기', ['123456']),
          ex('benzoic acid', '벤조산', 'C7H6O2', '벤젠 + -COOH', `${RING} 1-a@-90 a=O@-150 a-OH@-30`, '벤젠 고리에 카복실기', ['123456'])
        ]
      },
      {
        title: '모체 작용기가 무조건 1번',
        summary: '알파벳보다 주요 작용기가 우선',
        points: [
          '페놀, 아닐린, 벤조산 등을 모체로 쓰면 그 작용기가 붙은 탄소가 1번이고, 이름에 1은 쓰지 않습니다.',
          '그다음 나머지 치환기가 작은 번호를 받는 방향으로 돕니다.',
          '작용기가 둘 이상이면 카복실산 > 알데하이드 > 알코올(페놀) > 아민 순으로 높은 것만 모체가 되고, 나머지는 접두어가 됩니다.'
        ],
        examples: [
          ex('4-methylphenol', '4-메틸페놀', 'C7H8O', '-OH가 1번이므로 메틸은 4번입니다. 1-메틸-4-페놀이 아닙니다.', `${RING} 1-OH@-90 4-a@90`, '벤젠 고리의 1번에 하이드록시기, 4번에 메틸기', ['123456']),
          ex('2-bromobenzoic acid', '2-브로모벤조산', 'C7H5BrO2', 'bromo가 알파벳이 빨라도 -COOH가 1번입니다.', `${RING} 1-a@-90 a=O@-150 a-OH@-30 2-Br@-30`, '벤젠 고리의 1번에 카복실기, 2번에 브로민', ['123456']),
          ex('3-nitroaniline', '3-나이트로아닐린', 'C6H6N2O2', '-NO₂는 항상 접두어이므로 아닐린이 모체입니다.', `${RING} 1-NH2@-90 3-NO2@30`, '벤젠 고리의 1번에 아미노기, 3번에 나이트로기', ['123456'])
        ]
      },
      {
        title: 'ortho, meta, para',
        summary: '이치환 벤젠에만 쓰는 위치 표시',
        points: [
          '1,2-는 o-(오쏘), 1,3-은 m-(메타), 1,4-는 p-(파라)라고도 합니다.',
          '치환기가 세 개 이상이면 쓸 수 없고 반드시 숫자로 적습니다.'
        ],
        examples: [
          { moleculeId: gen('1,2-dichlorobenzene'), formula: 'C6H4Cl2', ko: 'o-다이클로로벤젠', en: '1,2-dichlorobenzene', note: '바로 옆자리' },
          { moleculeId: gen('1,3-dichlorobenzene'), formula: 'C6H4Cl2', ko: 'm-다이클로로벤젠', en: '1,3-dichlorobenzene', note: '한 칸 건너' },
          { moleculeId: gen('1,4-dichlorobenzene'), formula: 'C6H4Cl2', ko: 'p-다이클로로벤젠', en: '1,4-dichlorobenzene', note: '마주 보는 자리' }
        ]
      },
      {
        title: '벤젠이 치환기가 될 때: 페닐과 벤질',
        summary: 'C₆H₅-와 C₆H₅CH₂-의 차이',
        points: [
          '페닐(phenyl)은 고리가 직접 붙은 C₆H₅-, 벤질(benzyl)은 CH₂ 하나를 거친 C₆H₅CH₂-입니다.',
          '사슬에 주요 작용기가 있거나 사슬이 고리보다 길면, 많은 교재가 고리를 페닐 치환기로 봅니다.'
        ],
        examples: [
          ex('2-phenylheptane', '2-페닐헵테인', 'C13H20', '사슬 탄소 7개가 고리 6개보다 많아 사슬을 모체로 둔 이름입니다.', '1-2@-30 2-3@30 3-4@-30 4-5@30 5-6@-30 6-7@30 2-a@-90 a-b@-30 b-c@-90 c-d@-150 d-e@150 e-f@90 f-a', '탄소 7개 사슬의 2번 탄소에 벤젠 고리', ['abcdef']),
          ex('phenylmethanol', '페닐메탄올', 'C7H8O', '-OH가 고리가 아니라 CH₂에 있어 페놀이 아닌 알코올입니다. 관용명은 벤질 알코올입니다.', `${RING_PLAIN} a-g@-90 g-OH@-30`, '벤젠 고리에 붙은 탄소 1개 가지 끝에 하이드록시기', ['abcdef'])
        ],
        caution: '2013년 IUPAC 권고는 길이와 관계없이 고리를 모체로 우선해 2-페닐헵테인을 (헵탄-2-일)벤젠이라고 합니다. 교재 기준을 확인하세요.'
      },
      {
        title: '붙은 고리: 나프탈렌',
        summary: '벤젠 두 개가 변을 공유하는 방향족',
        points: [
          '나프탈렌은 번호 자리가 정해져 있습니다. 고리가 만나는 탄소 바로 옆이 1번이고, 1→8번까지 바깥을 따라 돕니다.',
          '고리가 만나는 두 탄소는 4a, 8a이며 치환기가 붙을 수 없습니다.',
          '1, 4, 5, 8번은 서로 같은 자리(α), 2, 3, 6, 7번도 서로 같은 자리(β)입니다.'
        ],
        examples: [
          ex('naphthalene', '나프탈렌', 'C10H8', '이중결합 5개가 두 고리에 퍼져 있습니다.', 'p-1@-30 1=2@30 2-3@90 3=4@150 4-q@-150 q=p q-5@150 5=6@-150 6-7@-90 7=8@-30 8-p', '변 하나를 공유하는 방향족 6원 고리 두 개'),
          ex('1-nitronaphthalene', '1-나이트로나프탈렌', 'C10H7NO2', '만나는 탄소 바로 옆자리이므로 1번입니다.', 'p-1@-30 1=2@30 2-3@90 3=4@150 4-q@-150 q=p q-5@150 5=6@-150 6-7@-90 7=8@-30 8-p 1-NO2@-90', '나프탈렌의 1번 탄소에 나이트로기')
        ]
      }
    ],
    checks: [
      { question: '-OH와 -CH₃가 마주 보는 벤젠의 이름은?', moleculeId: 'deep:4-methylphenol', options: ['1-메틸-4-하이드록시벤젠', '4-메틸페놀', '4-하이드록시톨루엔'], answer: 1, reason: '-OH가 주요 작용기이므로 페놀이 모체이고, -OH 탄소가 1번입니다.' },
      { question: 'C₆H₅CH₂- 치환기의 이름은?', options: ['페닐', '톨릴', '벤질'], answer: 2, reason: 'CH₂를 거쳐 붙으면 벤질, 고리가 바로 붙으면 페닐입니다.' },
      { question: 'p- 표기를 쓸 수 없는 것은?', options: ['1,2,4-트라이클로로벤젠', '1,4-다이브로모벤젠', '4-나이트로페놀'], answer: 0, reason: 'o-, m-, p-는 치환기가 두 개인 벤젠에만 씁니다.' }
    ]
  },
  4: {
    rules: [
      {
        title: '할로젠과 알킬기는 동등하다',
        rule: '할로젠이 있다고 무조건 작은 번호를 주지 않습니다. 치환기 전체의 번호 조합을 먼저 최소로 만들고, 동률일 때만 알파벳을 봅니다.',
        moleculeId: gen('4-bromo-2-methylhexane'),
        correctExample: '4-브로모-2-메틸헥세인 (4-bromo-2-methylhexane)',
        commonMistake: '3-브로모-5-메틸헥세인',
        mistakeReason: 'Br에 작은 번호를 주려고 (3,5)로 매겼지만 (2,4)가 더 작습니다.'
      },
      {
        title: '이름 순서도 알파벳',
        rule: '번호를 정한 뒤 이름에 쓰는 순서는 번호와 관계없이 알파벳 순서입니다.',
        moleculeId: gen('3-chloro-2-fluoropentane'),
        correctExample: '3-클로로-2-플루오로펜테인 (3-chloro-2-fluoropentane)',
        commonMistake: '2-플루오로-3-클로로펜테인',
        mistakeReason: 'chloro(c)가 fluoro(f)보다 앞이므로 번호가 커도 먼저 씁니다.'
      }
    ],
    affixes: [
      { category: '심화 · 입체 표시', term: '(R)-, (S)-', meaning: '입체중심의 배열', example: '(R)-2-브로모뷰테인' }
    ],
    topics: [
      {
        title: 'R/S: 거울상 이성질체 구분하기',
        summary: '서로 다른 네 원자단이 붙은 탄소의 방향',
        points: [
          '탄소 하나에 서로 다른 네 원자단이 붙으면 입체중심(카이랄 중심)이 되고, 거울상이 서로 겹치지 않는 두 이성질체가 생깁니다.',
          '1단계: 붙은 원자의 원자번호로 순위 1~4를 정합니다. 같으면 다음 원자를 비교합니다.',
          '2단계: 순위가 가장 낮은 4번(대개 H)이 뒤로 가도록 봅니다.',
          '3단계: 1→2→3이 시계 방향이면 R, 반시계 방향이면 S입니다.',
          'H가 앞으로 나와 있으면(다른 치환기가 점선이면) 보이는 방향을 읽은 뒤 반대로 답하면 됩니다.'
        ],
        examples: [
          ex('(R)-2-bromobutane', '(R)-2-브로모뷰테인', 'C4H9Br', '순위는 Br > CH₂CH₃ > CH₃ > H입니다. Br이 쐐기이므로 H는 뒤에 있고, 위→오른쪽→왼쪽으로 시계 방향입니다.', '1-2@-30 2-3@30 3-4@-30 2<Br@-90', '탄소 4개 사슬의 2번 탄소에 브로민이 앞으로 나온 구조'),
          ex('(S)-2-bromobutane', '(S)-2-브로모뷰테인', 'C4H9Br', 'Br이 점선이므로 H가 앞에 있습니다. 시계 방향으로 보이지만 뒤집어 S입니다.', '1-2@-30 2-3@30 3-4@-30 2/Br@-90', '탄소 4개 사슬의 2번 탄소에 브로민이 뒤로 들어간 구조')
        ],
        caution: 'R/S는 이름표일 뿐이고, 편광을 어느 쪽으로 돌리는지(+/-)와는 관계가 없습니다.'
      },
      {
        title: '할로젠과 이중결합이 함께 있을 때',
        summary: '다중결합이 번호에서 우선',
        points: [
          '할로젠은 접두어로만 쓰이므로 이중결합·삼중결합이 있으면 그쪽이 작은 번호를 받습니다.',
          '주사슬도 다중결합을 포함하도록 고릅니다.'
        ],
        examples: [
          ex('3-bromoprop-1-ene', '3-브로모프로프-1-엔', 'C3H5Br', '1-브로모프로프-2-엔이 아니라 이중결합을 1번으로 둡니다.', '1=2@-30 2-3@30 3-Br@-30', '탄소 3개 사슬의 1번에 이중결합, 3번에 브로민'),
          ex('4-chloropent-2-ene', '4-클로로펜트-2-엔', 'C5H9Cl', '이중결합이 2번이 되는 방향을 먼저 정하면 Cl은 4번이 됩니다.', '1-2@-30 2=3@30 3-4@-30 4-5@30 4-Cl@-90', '탄소 5개 사슬의 2번에 이중결합, 4번에 염소')
        ]
      },
      {
        title: '할로젠과 -OH가 함께 있을 때',
        summary: '-OH가 접미어, 할로젠은 접두어',
        points: [
          '-OH, C=O, -COOH처럼 접미어가 되는 작용기가 있으면 그 탄소가 작은 번호를 받고 이름의 끝을 정합니다.',
          '번호의 우선순위는 주요 작용기 → 다중결합 → 할로젠·알킬 순입니다.'
        ],
        examples: [
          ex('2-chloroethan-1-ol', '2-클로로에탄올', 'C2H5ClO', '-OH 탄소가 1번이므로 Cl은 2번입니다.', '2-1@30 1-OH@-30 2-Cl@150', '탄소 2개 사슬의 양 끝에 하이드록시기와 염소'),
          ex('3-bromobutan-1-ol', '3-브로모뷰탄-1-올', 'C4H9BrO', 'Br 쪽에서 매기면 -OH가 4번이 되므로 -OH 쪽에서 시작합니다.', '1-2@-30 2-3@30 3-4@-30 3-Br@90 1-OH@-150', '탄소 4개 사슬의 1번에 하이드록시기, 3번에 브로민')
        ]
      },
      {
        title: '할로젠이 많은 작은 분자와 관용명',
        summary: '클로로폼, 사염화 탄소, 프레온',
        points: [
          '탄소가 하나면 위치가 하나뿐이므로 번호 없이 개수만 적습니다.',
          '자주 만나는 이름: 다이클로로메테인(염화 메틸렌) CH₂Cl₂, 트라이클로로메테인(클로로폼) CHCl₃, 테트라클로로메테인(사염화 탄소) CCl₄.',
          '관용명은 "알킬 + 할라이드"로도 씁니다. 2-클로로-2-메틸프로페인은 tert-뷰틸 클로라이드입니다.'
        ],
        examples: [
          ex('trichloromethane', '트라이클로로메테인', 'CHCl3', '클로로폼입니다. 그려지지 않은 나머지 결합 하나는 H입니다.', 'a-Cl@-90 a-Cl\'@30 a-Cl\'\'@150', '탄소 1개에 염소 3개'),
          ex('dichlorodifluoromethane', '다이클로로다이플루오로메테인', 'CCl2F2', '프레온-12입니다. chloro가 fluoro보다 앞입니다.', 'a-Cl@-90 a-Cl\'@180 a-F@0 a-F\'@90', '탄소 1개에 염소 2개와 플루오린 2개')
        ]
      }
    ],
    checks: [
      { question: '입체중심이 있는 분자는?', options: ['2-브로모프로페인', '1-브로모뷰테인', '2-브로모뷰테인'], answer: 2, reason: '2-브로모뷰테인의 2번 탄소에는 Br, H, CH₃, CH₂CH₃가 붙어 네 개가 모두 다릅니다.' },
      { question: 'H가 뒤로 향하고 순위 1→2→3이 반시계 방향이면?', options: ['S', 'R', 'E'], answer: 0, reason: '가장 낮은 순위가 뒤에 있을 때 반시계 방향은 S입니다.' },
      { question: '이 분자의 올바른 이름은?', moleculeId: 'deep:3-bromobutan-1-ol', options: ['2-브로모뷰탄-4-올', '3-브로모뷰탄-1-올', '1-하이드록시-3-브로모뷰테인'], answer: 1, reason: '-OH가 주요 작용기이므로 접미어 -올이 되고 가장 작은 1번을 받습니다.' }
    ]
  },
  5: {
    rules: [
      {
        title: '-OH가 알킬기보다 먼저 작은 번호',
        rule: '-OH 탄소가 가장 작은 번호를 받는 방향을 정하고, 알킬기 번호는 그에 따릅니다.',
        moleculeId: gen('4-methylpentan-2-ol'),
        correctExample: '4-메틸펜탄-2-올 (4-methylpentan-2-ol)',
        commonMistake: '2-메틸펜탄-4-올',
        mistakeReason: '메틸을 2번으로 만들면 -OH가 4번이 됩니다. 주요 작용기인 -OH가 우선입니다.'
      },
      {
        title: '고리 알코올은 -OH 탄소가 1번',
        rule: '사이클로알코올에서는 -OH가 붙은 탄소가 항상 1번이며 이름에서 생략합니다. 치환기는 작은 번호가 되는 방향으로 셉니다.',
        moleculeId: gen('2-methylcyclohexanol'),
        correctExample: '2-메틸사이클로헥산올 (2-methylcyclohexanol)',
        commonMistake: '1-메틸사이클로헥산-2-올',
        mistakeReason: '메틸이 아니라 -OH가 1번입니다.'
      },
      {
        title: '비대칭 에터는 짧은 쪽이 알콕시',
        rule: '산소 양쪽 중 탄소가 많은 쪽이 모체, 적은 쪽이 알콕시 치환기입니다.',
        moleculeId: gen('1-methoxypropane'),
        correctExample: '1-메톡시프로페인 (1-methoxypropane)',
        commonMistake: '프로폭시메테인',
        mistakeReason: '탄소 3개 쪽이 모체여야 하는데 1개 쪽을 모체로 잡았습니다.'
      }
    ],
    affixes: [
      { category: '심화 · -OH 여러 개', term: '-diol, -triol', meaning: '-OH 2개, 3개', example: '에테인-1,2-다이올' },
      { category: '심화 · 접두어', term: 'hydroxy-', meaning: '더 높은 작용기가 있을 때의 -OH', example: '2-하이드록시프로판산' },
      { category: '심화 · 황 유사체', term: '-thiol', meaning: '-SH', example: '에테인싸이올' }
    ],
    topics: [
      {
        title: '-OH가 둘 이상: 다이올과 트라이올',
        summary: '알케인의 -e를 남기고 -diol, -triol',
        points: [
          '-OH가 여러 개면 모두 포함하는 사슬을 고르고 번호를 전부 씁니다.',
          'ethanol은 -e를 빼지만, 뒤가 자음으로 시작하는 ethane-1,2-diol은 -e를 남깁니다. 한글로도 에테인다이올입니다.',
          '이웃한 두 탄소에 -OH가 있으면 글라이콜이라고도 합니다.'
        ],
        examples: [
          ex('ethane-1,2-diol', '에테인-1,2-다이올', 'C2H6O2', '부동액 성분인 에틸렌 글라이콜입니다.', '1-2@30 1-OH@150 2-OH\'@-30', '탄소 2개 사슬의 각 탄소에 하이드록시기'),
          ex('propane-1,2,3-triol', '프로페인-1,2,3-트라이올', 'C3H8O3', '글리세롤(글리세린)입니다.', '1-2@-30 2-3@30 2-OH@-90 1-OH\'@-150 3-OH\'\'@-30', '탄소 3개 사슬의 모든 탄소에 하이드록시기')
        ]
      },
      {
        title: '-OH와 이중결합이 함께: -en-ol',
        summary: '-OH가 번호 우선, 접미어는 맨 끝',
        points: [
          '-OH가 주요 작용기이므로 -OH 탄소가 작은 번호를 받습니다. 이중결합은 그다음입니다.',
          '이름은 -en- 뒤에 -ol을 붙입니다.'
        ],
        examples: [
          ex('but-3-en-2-ol', '뷰트-3-엔-2-올', 'C4H8O', '이중결합 쪽에서 매기면 -OH가 3번이 되므로 반대쪽에서 시작합니다.', '1-2@-30 2-3@30 3=4@-30 2-OH@-90', '탄소 4개 사슬의 2번에 하이드록시기, 3번에 이중결합'),
          ex('prop-2-en-1-ol', '프로프-2-엔-1-올', 'C3H6O', '관용명은 알릴 알코올입니다.', '3(0,0) 2(31,-18) 3=2 2-1@30 1-OH@-30', '탄소 3개 사슬의 1번에 하이드록시기, 2번에 이중결합')
        ]
      },
      {
        title: '-OH가 접두어로 밀릴 때: 하이드록시-',
        summary: '카복실산·알데하이드·케톤이 더 높다',
        points: [
          '이름의 끝(접미어)이 될 수 있는 작용기는 하나뿐입니다. 우선순위는 카복실산 > 알데하이드 > 케톤 > 알코올 > 아민입니다.',
          '-OH보다 높은 작용기가 있으면 -OH는 hydroxy-(하이드록시-)라는 접두어로 바뀝니다.'
        ],
        examples: [
          ex('2-hydroxypropanoic acid', '2-하이드록시프로판산', 'C3H6O3', '젖산입니다. -COOH가 1번입니다.', '3(0,0) 2(31,-18) 3-2 2-1@30 1=O@90 1-OH@-30 2-OH\'@-90', '탄소 3개 카복실산의 2번 탄소에 하이드록시기'),
          ex('4-hydroxybutan-2-one', '4-하이드록시뷰탄-2-온', 'C4H8O2', '케톤이 접미어이고 작은 번호 2를 받습니다.', '1-2@-30 2=O@-90 2-3@30 3-4@-30 4-OH@30', '탄소 4개 사슬의 2번에 케톤, 4번에 하이드록시기')
        ]
      },
      {
        title: '고리 안에 산소가 있는 에터',
        summary: '옥시레인(에폭사이드)과 옥솔레인(THF)',
        points: [
          '고리 안의 산소가 항상 1번입니다.',
          '3원 고리는 옥시레인(oxirane, 관용명 에폭사이드), 5원 포화 고리는 옥솔레인(oxolane, 관용명 테트라하이드로퓨란 THF)입니다.'
        ],
        examples: [
          ex('oxirane', '옥시레인', 'C2H4O', '에틸렌 옥사이드라고도 합니다.', '2(0,0) 2-3@0 O(18,-31) 2-O 3-O', '산소 1개와 탄소 2개로 된 3원 고리'),
          ex('oxolane', '옥솔레인', 'C4H8O', '실험실 용매 THF입니다.', 'O-2@36 2-3@108 3-4@180 4-5@-108 5-O', '산소 1개와 탄소 4개로 된 5원 고리')
        ]
      },
      {
        title: '황이 들어간 사촌: 싸이올과 설파이드',
        summary: '-SH는 -thiol, R-S-R은 설파닐',
        points: [
          '-OH의 O를 S로 바꾼 -SH는 싸이올이며 -thiol을 붙입니다. 자음으로 시작하므로 알케인의 -e를 남깁니다.',
          '에터의 O를 S로 바꾼 것은 설파이드이고, 알콕시 대신 (알킬설파닐)을 씁니다.'
        ],
        examples: [
          ex('ethanethiol', '에테인싸이올', 'C2H6S', '가스 누출을 알아차리게 넣는 냄새 물질 중 하나입니다.', '2(0,0) 1(31,-18) 2-1 1-SH@30', '탄소 2개 사슬 끝에 싸이올기'),
          ex('(methylsulfanyl)methane', '(메틸설파닐)메테인', 'C2H6S', '관용명은 다이메틸 설파이드입니다.', 'a-S@-30 S-b@30', '황 원자 양쪽에 메틸기')
        ]
      }
    ],
    checks: [
      { question: 'ethane-1,2-diol에서 -e를 지우지 않는 이유는?', options: ['뒤의 접미어가 자음(d)으로 시작해서', '탄소가 2개라서', '번호가 들어가서'], answer: 0, reason: '접미어가 모음(-ol)으로 시작할 때만 -e를 뺍니다.' },
      { question: '이 분자의 올바른 이름은?', moleculeId: 'deep:but-3-en-2-ol', options: ['뷰트-1-엔-3-올', '2-하이드록시뷰트-3-엔', '뷰트-3-엔-2-올'], answer: 2, reason: '-OH 탄소가 작은 번호(2)를 받는 방향으로 매기고, -올로 끝냅니다.' },
      { question: '-COOH와 -OH가 모두 있으면 -OH는 이름에서 어떻게 쓰나요?', options: ['-올', '하이드록시-', '옥소-'], answer: 1, reason: '카복실산이 더 높으므로 -OH는 접두어 하이드록시-가 됩니다.' }
    ]
  },
  6: {
    rules: [
      {
        title: '알데하이드의 치환기는 C=O에서부터 센다',
        rule: '-CHO 탄소가 항상 1번이므로 번호 방향을 고를 여지가 없습니다. 치환기 번호가 커져도 그대로 씁니다.',
        moleculeId: gen('3-methylbutanal'),
        correctExample: '3-메틸뷰탄알 (3-methylbutanal)',
        commonMistake: '2-메틸뷰탄알',
        mistakeReason: '메틸 쪽 끝에서부터 세었습니다. 반드시 C=O 탄소를 1번으로 놓고 셉니다.'
      },
      {
        title: '케톤은 C=O 양쪽을 비교한다',
        rule: '케톤은 C=O가 작은 번호를 받는 쪽에서 시작합니다. 양쪽에서 C=O 번호가 같을 때만 치환기 번호를 비교합니다.',
        moleculeId: gen('2-methylpentan-3-one'),
        correctExample: '2-메틸펜탄-3-온 (2-methylpentan-3-one)',
        commonMistake: '4-메틸펜탄-3-온',
        mistakeReason: 'C=O는 어느 쪽에서도 3번이므로 치환기가 더 작은 2번이 되는 방향을 고릅니다.'
      }
    ],
    affixes: [
      { category: '심화 · 고리 알데하이드', term: '-carbaldehyde', meaning: '고리에 직접 붙은 -CHO', example: '사이클로헥세인카브알데하이드' },
      { category: '심화 · 접두어', term: 'oxo-', meaning: '더 높은 작용기가 있을 때의 C=O', example: '3-옥소뷰탄알' }
    ],
    topics: [
      {
        title: '고리에 있는 C=O',
        summary: '고리 케톤과 -carbaldehyde',
        points: [
          '고리 안의 탄소가 C=O면 사이클로알칸온입니다. C=O 탄소가 1번이고 생략합니다.',
          '-CHO는 고리를 이룰 수 없으므로 고리 바깥에 붙습니다. 이때는 고리 이름 뒤에 -carbaldehyde(카브알데하이드)를 붙이고, -CHO의 탄소는 고리 탄소 수에 넣지 않습니다.'
        ],
        examples: [
          ex('cyclohexanone', '사이클로헥산온', 'C6H10O', '고리 탄소가 곧 C=O 탄소입니다.', `${RING} 1=O@-90`, '탄소 6개 고리의 1번 탄소에 이중결합 산소'),
          ex('cyclohexanecarbaldehyde', '사이클로헥세인카브알데하이드', 'C7H12O', '고리 6개에 -CHO 탄소 1개를 더해 총 7개입니다.', `${RING} 1-a@-90 a=O@-150 a-H@-30`, '탄소 6개 고리에 알데하이드기')
        ]
      },
      {
        title: 'C=O가 둘: 다이온과 다이알',
        summary: '-dione, -dial',
        points: [
          '케톤이 두 개면 -dione, 알데하이드가 두 개면 -dial입니다. 자음으로 시작하므로 알케인의 -e를 남깁니다.',
          '다이알은 양 끝이 모두 -CHO이므로 번호를 쓰지 않습니다.'
        ],
        examples: [
          ex('pentane-2,4-dione', '펜테인-2,4-다이온', 'C5H8O2', '관용명은 아세틸아세톤입니다.', '1-2@-30 2-3@30 3-4@-30 4-5@30 2=O@-90 4=O\'@-90', '탄소 5개 사슬의 2번과 4번에 케톤'),
          ex('butanedial', '뷰테인다이알', 'C4H6O2', '양 끝이 1번과 4번으로 정해져 있어 번호가 없습니다.', '1-2@-30 2-3@30 3-4@-30 1=O@90 1-H@-150 4=O\'@-90 4-H\'@30', '탄소 4개 사슬의 양 끝에 알데하이드기')
        ]
      },
      {
        title: 'C=O가 접두어로 밀릴 때: 옥소-',
        summary: '알데하이드 > 케톤, 카복실산이 최우선',
        points: [
          '케톤보다 높은 알데하이드나 카복실산이 함께 있으면 케톤의 =O는 oxo-(옥소-)가 됩니다.',
          '번호는 접미어가 된 작용기의 탄소를 1번으로 시작합니다.'
        ],
        examples: [
          ex('3-oxobutanal', '3-옥소뷰탄알', 'C4H6O2', '알데하이드가 1번이고, 케톤은 3번 옥소입니다.', '4(0,0) 3(31,-18) 4-3 3-2@30 2-1@-30 3=O@-90 1=O\'@-90 1-H@30', '탄소 4개 알데하이드의 3번 탄소에 이중결합 산소'),
          ex('4-oxopentanoic acid', '4-옥소펜탄산', 'C5H8O3', '관용명은 레불린산입니다.', '5(0,0) 4(31,-18) 5-4 4-3@30 3-2@-30 2-1@30 4=O@-90 1=O\'@90 1-OH@-30', '탄소 5개 카복실산의 4번 탄소에 이중결합 산소')
        ]
      },
      {
        title: 'C=C와 C=O가 함께: 엔온과 엔알',
        summary: 'C=O가 번호 우선',
        points: [
          'C=O가 주요 작용기이므로 작은 번호를 받고, 이름은 -en-…-one 또는 -enal로 끝납니다.',
          'C=C와 C=O가 단일결합 하나를 사이에 두면 α,β-불포화 카보닐 화합물이라고 하며 반응에서 중요하게 다룹니다.'
        ],
        examples: [
          ex('but-3-en-2-one', '뷰트-3-엔-2-온', 'C4H6O', '관용명은 메틸 바이닐 케톤(MVK)입니다.', '1-2@-30 2-3@30 3=4@-30 2=O@-90', '탄소 4개 사슬의 2번에 케톤, 3번에 이중결합'),
          ex('but-2-enal', '뷰트-2-엔알', 'C4H6O', '관용명은 크로톤알데하이드입니다.', '4(0,0) 3(31,-18) 4-3 3=2@30 2-1@-30 1=O@-90 1-H@30', '탄소 4개 알데하이드의 2번에 이중결합')
        ]
      },
      {
        title: '벤젠이 붙은 케톤',
        summary: '아세토페논과 벤조페논',
        points: [
          '벤젠 고리를 페닐 치환기로 보고 체계명을 만들 수 있지만, 관용명이 훨씬 자주 쓰입니다.'
        ],
        examples: [
          ex('1-phenylethan-1-one', '1-페닐에탄온', 'C8H8O', '관용명은 아세토페논입니다.', `${RING_PLAIN} a-1@-90 1=O@-150 1-2@-30`, '벤젠 고리에 C=O와 메틸이 이어진 구조', ['abcdef']),
          ex('diphenylmethanone', '다이페닐메탄온', 'C13H10O', '관용명은 벤조페논입니다.', 'm=O@-90 m-a@30 a-b@-30 b-c@30 c-d@90 d-e@150 e-f@-150 f-a m-g@150 g-h@-150 h-i@150 i-j@90 j-k@30 k-l@-30 l-g', 'C=O 양쪽에 벤젠 고리', ['abcdef', 'ghijkl'])
        ]
      }
    ],
    checks: [
      { question: '-CHO가 사이클로펜테인에 직접 붙은 분자의 이름은?', options: ['사이클로펜탄알', '사이클로헥산알', '사이클로펜테인카브알데하이드'], answer: 2, reason: '-CHO 탄소는 고리에 포함되지 않으므로 고리 이름 뒤에 -카브알데하이드를 붙입니다.' },
      { question: '이 분자의 올바른 이름은?', moleculeId: 'deep:3-oxobutanal', options: ['3-옥소뷰탄알', '1-옥소뷰탄-3-온', '2-옥소뷰탄알'], answer: 0, reason: '알데하이드가 케톤보다 높으므로 접미어는 -알이고 케톤은 옥소-입니다.' },
      { question: '펜테인-2,4-다이온에서 "펜테인"이 "펜탄"으로 줄지 않는 이유는?', options: ['케톤이라서', '-dione이 자음으로 시작해서', '번호가 2개라서'], answer: 1, reason: '접미어가 자음으로 시작하면 알케인의 -e를 남기므로 한글도 펜테인을 유지합니다.' }
    ]
  },
  7: {
    rules: [
      {
        title: '카복실산의 치환기 번호',
        rule: '-COOH 탄소가 항상 1번입니다. 바로 옆 탄소가 2번(α), 그다음이 3번(β)입니다.',
        moleculeId: gen('3-methylbutanoic acid'),
        correctExample: '3-메틸뷰탄산 (3-methylbutanoic acid)',
        commonMistake: '2-메틸뷰탄산',
        mistakeReason: '메틸 쪽 끝에서 세거나 -COOH 탄소를 빼고 세면 2번이 됩니다.'
      },
      {
        title: '에스터 두 사슬을 나누는 선',
        rule: '단일결합 산소와 C=O 탄소 사이를 마음속으로 자릅니다. C=O 쪽은 산에서 온 -오에이트, 산소 쪽은 알코올에서 온 알킬입니다.',
        moleculeId: gen('propyl ethanoate'),
        correctExample: '프로필 에탄오에이트 (propyl ethanoate)',
        commonMistake: '에틸 프로판오에이트',
        mistakeReason: 'C=O가 있는 쪽은 탄소 2개, O에 붙은 쪽은 탄소 3개입니다. 두 쪽을 바꿔 읽었습니다.'
      }
    ],
    affixes: [
      { category: '심화 · 산 염화물', term: '-oyl chloride', meaning: '-COCl', example: '에탄오일 클로라이드' },
      { category: '심화 · 이산', term: '-dioic acid', meaning: '-COOH 2개', example: '뷰테인이산' },
      { category: '심화 · 고리', term: '-carboxylic acid', meaning: '고리에 붙은 -COOH', example: '사이클로헥세인카복실산' }
    ],
    topics: [
      {
        title: '작용기 우선순위 총정리',
        summary: '작용기가 여러 개일 때 무엇이 이름의 끝이 되나',
        points: [
          '가장 높은 작용기 하나만 접미어가 되고 1번에 가까운 번호를 받습니다. 나머지는 모두 접두어입니다.',
          '할로젠, 알킬, 나이트로, 알콕시는 순위와 관계없이 항상 접두어입니다.'
        ],
        table: {
          head: ['순위', '작용기', '접미어일 때', '접두어일 때'],
          rows: [
            ['1', '카복실산 -COOH', '-산 (-oic acid)', '카복시-'],
            ['2', '에스터 -COOR', '-오에이트 (-oate)', '알콕시카보닐-'],
            ['3', '산 염화물 -COCl', '-오일 클로라이드', '클로로카보닐-'],
            ['4', '아마이드 -CONH₂', '-아마이드 (-amide)', '카바모일-'],
            ['5', '나이트릴 -C≡N', '-나이트릴 (-nitrile)', '사이아노-'],
            ['6', '알데하이드 -CHO', '-알 (-al)', '옥소- / 폼일-'],
            ['7', '케톤 C=O', '-온 (-one)', '옥소-'],
            ['8', '알코올 -OH', '-올 (-ol)', '하이드록시-'],
            ['9', '아민 -NH₂', '-아민 (-amine)', '아미노-']
          ]
        },
        examples: [],
        caution: 'C=C와 C≡C는 이 표에 들어가지 않습니다. 주요 작용기와 함께 -en-, -yn-으로 이름 안에 남습니다.'
      },
      {
        title: '-COOH가 둘: 이산',
        summary: '-dioic acid와 자주 쓰는 관용명',
        points: [
          '양 끝이 모두 -COOH이므로 위치 번호가 필요 없습니다. 알케인의 -e를 남기고 -dioic acid를 붙입니다.',
          '관용명도 자주 나옵니다. 탄소 2개 옥살산, 3개 말론산, 4개 석신산, 5개 글루타르산, 6개 아디프산.'
        ],
        examples: [
          ex('ethanedioic acid', '에테인이산', 'C2H2O4', '옥살산입니다.', '1-2@-30 1=O@90 1-OH@-150 2=O\'@-90 2-OH\'@30', '카복실기 두 개가 바로 이어진 구조'),
          ex('butanedioic acid', '뷰테인이산', 'C4H6O4', '석신산입니다.', '1-2@-30 2-3@30 3-4@-30 1=O@90 1-OH@-150 4=O\'@-90 4-OH\'@30', '탄소 4개 사슬의 양 끝에 카복실기')
        ]
      },
      {
        title: '산 염화물과 산 무수물',
        summary: '반응성이 큰 카복실산 유도체',
        points: [
          '산 염화물은 -oic acid를 -oyl chloride로 바꿉니다.',
          '산 무수물은 카복실산 두 분자에서 물이 빠진 구조입니다. acid를 anhydride로 바꾸며, 한글로는 "무수"를 붙입니다.',
          '산에서 온 조각 R-CO-를 아실기라고 하고, CH₃CO-는 에탄오일 또는 아세틸이라고 합니다.'
        ],
        examples: [
          ex('ethanoyl chloride', '에탄오일 클로라이드', 'C2H3ClO', '아세틸 클로라이드라고도 합니다.', '2(0,0) 1(31,-18) 2-1 1=O@-90 1-Cl@30', '탄소 2개 사슬의 카보닐 탄소에 염소'),
          ex('ethanoic anhydride', '무수 에탄산', 'C4H6O3', '무수 아세트산입니다. 같은 산 두 개에서 왔으므로 이름에 한 번만 씁니다.', 'a-b@-30 b=O@-90 b-O\'@30 O\'-c@-30 c=O\'\'@-90 c-d@30', '산소 하나를 사이에 두고 탄소 2개 아실기 두 개가 이어진 구조')
        ]
      },
      {
        title: '질소에 치환기가 붙은 아마이드: N-',
        summary: '위치 번호 대신 N을 쓴다',
        points: [
          '질소에 붙은 알킬기는 숫자가 아니라 기울임꼴 N-으로 위치를 나타냅니다. 둘이면 N,N-입니다.',
          'C=O를 포함한 사슬이 모체이고, 질소 쪽 알킬기는 아무리 길어도 치환기입니다.'
        ],
        examples: [
          ex('N-methylethanamide', 'N-메틸에탄아마이드', 'C3H7NO', 'C=O 쪽 탄소가 2개이므로 에탄아마이드입니다.', '2(0,0) 1(31,-18) 2-1 1=O@-90 1-NH@30 NH-a@-30', '탄소 2개 아마이드의 질소에 메틸기 1개'),
          ex('N,N-dimethylmethanamide', 'N,N-다이메틸메탄아마이드', 'C3H7NO', '용매로 쓰는 DMF(다이메틸폼아마이드)입니다.', '1=O@-90 1-N@30 N-a@-30 N-b@90 1-H@150', '탄소 1개 아마이드의 질소에 메틸기 2개')
        ]
      },
      {
        title: '고리와 카복실산',
        summary: '-carboxylic acid와 락톤',
        points: [
          '-COOH가 고리에 직접 붙으면 고리 이름 뒤에 -carboxylic acid(-카복실산)를 씁니다. 이때 -COOH 탄소는 고리 번호에 넣지 않고, -COOH가 붙은 고리 탄소가 1번입니다.',
          '에스터가 고리 안에 들어 있으면 락톤, 아마이드가 고리 안에 들어 있으면 락탐이라고 합니다.'
        ],
        examples: [
          ex('cyclohexanecarboxylic acid', '사이클로헥세인카복실산', 'C7H12O2', '고리 탄소 6개 + -COOH 탄소 1개입니다.', `${RING} 1-a@-90 a=O@-150 a-OH@-30`, '탄소 6개 고리에 카복실기'),
          ex('oxolan-2-one', '옥솔란-2-온', 'C4H6O2', '관용명은 γ-뷰티로락톤입니다. 고리 산소가 1번입니다.', 'O-2@36 2-3@108 3-4@180 4-5@-108 5-O 2=O\'@-18', '산소가 든 5원 고리의 2번 탄소에 이중결합 산소')
        ]
      }
    ],
    checks: [
      { question: '-CHO, -OH, -COOH가 모두 있는 분자의 접미어는?', options: ['-알', '-산', '-올'], answer: 1, reason: '카복실산이 가장 높습니다. 나머지는 옥소-와 하이드록시- 접두어가 됩니다.' },
      { question: '이 분자의 올바른 이름은?', moleculeId: 'deep:N-methylethanamide', options: ['프로판아마이드', '2-메틸에탄아마이드', 'N-메틸에탄아마이드'], answer: 2, reason: '메틸이 탄소가 아니라 질소에 붙어 있으므로 N-으로 표시합니다.' },
      { question: '이산의 이름에 위치 번호를 쓰지 않는 이유는?', options: ['-COOH가 항상 사슬의 양 끝에 있어서', '관용명이 있어서', '탄소 수가 짝수라서'], answer: 0, reason: '-COOH 탄소는 사슬 끝에만 올 수 있어 위치가 저절로 정해집니다.' }
    ]
  },
  8: {
    rules: [
      {
        title: '아민도 -NH₂가 작은 번호',
        rule: '알코올과 같은 방식입니다. -NH₂가 붙은 탄소가 가장 작은 번호를 받도록 매기고, 알킬기는 그에 따릅니다.',
        moleculeId: gen('3-methylbutan-1-amine'),
        correctExample: '3-메틸뷰탄-1-아민 (3-methylbutan-1-amine)',
        commonMistake: '2-메틸뷰탄-4-아민',
        mistakeReason: '메틸에 작은 번호를 주느라 -NH₂가 4번이 되었습니다.'
      },
      {
        title: '나이트릴의 치환기 번호',
        rule: '-C≡N의 탄소가 1번이므로 바로 옆 탄소가 2번입니다.',
        moleculeId: gen('2-methylpropanenitrile'),
        correctExample: '2-메틸프로판나이트릴 (2-methylpropanenitrile)',
        commonMistake: '1-메틸에탄나이트릴',
        mistakeReason: '-C≡N 탄소를 빼고 세어 모체와 번호가 모두 하나씩 작아졌습니다.'
      }
    ],
    affixes: [
      { category: '심화 · 질소 위 치환기', term: 'N-, N,N-', meaning: '질소에 붙은 알킬기', example: 'N-메틸에탄아민' },
      { category: '심화 · 접두어', term: 'amino-, cyano-', meaning: '더 높은 작용기가 있을 때', example: '2-아미노프로판산' },
      { category: '심화 · 암모늄', term: '-ammonium', meaning: '질소에 탄소 4개, 양전하', example: '테트라메틸암모늄' }
    ],
    topics: [
      {
        title: '2차·3차 아민: N-으로 표시',
        summary: '가장 긴 사슬이 모체, 나머지는 N-치환기',
        points: [
          '1차, 2차, 3차는 질소에 붙은 탄소의 개수입니다. 알코올은 -OH가 붙은 탄소의 차수를 따지므로 기준이 다릅니다.',
          '질소에 붙은 사슬 중 가장 긴 것을 모체로 하고, 나머지 알킬기는 N-을 붙여 접두어로 씁니다.',
          '간단한 아민은 알킬 이름을 나열한 관용명(다이에틸아민, 트라이에틸아민)도 많이 씁니다.'
        ],
        examples: [
          ex('N-methylethanamine', 'N-메틸에탄아민', 'C3H9N', '2차 아민입니다. 탄소 2개 쪽이 모체입니다.', '2(0,0) 1(31,-18) 2-1 1-NH@30 NH-a@-30', '질소 양쪽에 탄소 2개 사슬과 메틸기'),
          ex('N,N-diethylethanamine', 'N,N-다이에틸에탄아민', 'C6H15N', '3차 아민이며 관용명은 트라이에틸아민입니다.', 'N-1@-30 1-2@30 N-a@-150 a-b@150 N-c@90 c-d@30', '질소에 탄소 2개 사슬 세 개')
        ],
        caution: '프로판-2-아민은 2번 탄소에 붙었지만 질소에 붙은 탄소가 하나이므로 1차 아민입니다.'
      },
      {
        title: '-NH₂가 둘: 다이아민',
        summary: '알케인의 -e를 남기고 -diamine',
        points: [
          '두 -NH₂의 번호를 모두 쓰고 -diamine을 붙입니다. 자음으로 시작하므로 -e를 남깁니다.'
        ],
        examples: [
          ex('ethane-1,2-diamine', '에테인-1,2-다이아민', 'C2H8N2', '관용명은 에틸렌다이아민이며 금속 리간드로 유명합니다.', '1-2@30 1-NH2@150 2-NH2\'@-30', '탄소 2개 사슬의 각 탄소에 아미노기'),
          ex('hexane-1,6-diamine', '헥세인-1,6-다이아민', 'C6H16N2', '나일론 6,6의 원료입니다.', '1-2@-30 2-3@30 3-4@-30 4-5@30 5-6@-30 1-NH2@-150 6-NH2\'@30', '탄소 6개 사슬의 양 끝에 아미노기')
        ]
      },
      {
        title: '접두어가 되는 경우: 아미노-와 사이아노-',
        summary: '아민은 순위가 낮아 자주 접두어가 된다',
        points: [
          '-OH, C=O, -COOH와 함께 있으면 -NH₂는 amino-(아미노-)가 됩니다.',
          '-C≡N은 카복실산과 그 유도체보다 낮습니다. 접두어 cyano-(사이아노-)가 되면 그 탄소는 주사슬에서 빠집니다.'
        ],
        examples: [
          ex('2-aminoethan-1-ol', '2-아미노에탄올', 'C2H7NO', '알코올이 아민보다 높습니다.', '2-1@30 1-OH@-30 2-NH2@150', '탄소 2개 사슬의 양 끝에 하이드록시기와 아미노기'),
          ex('2-aminopropanoic acid', '2-아미노프로판산', 'C3H7NO2', '아미노산 알라닌입니다.', '3(0,0) 2(31,-18) 3-2 2-1@30 1=O@90 1-OH@-30 2-NH2@-90', '탄소 3개 카복실산의 2번 탄소에 아미노기'),
          ex('3-cyanopropanoic acid', '3-사이아노프로판산', 'C4H5NO2', '-C≡N 탄소는 사이아노에 포함되므로 모체는 탄소 3개입니다.', '3(0,0) 2(31,-18) 3-2 2-1@30 1=O@90 1-OH@-30 3-a@-150 a#N@-150', '탄소 3개 카복실산의 3번 탄소에 사이아노기')
        ]
      },
      {
        title: '4차 암모늄',
        summary: '질소에 탄소 네 개가 붙고 양전하를 띤다',
        points: [
          '질소가 결합 네 개를 만들면 +1 전하를 띠며, -amine 대신 -ammonium을 씁니다.',
          '음이온과 함께 염으로 존재하므로 전체 이름은 테트라메틸암모늄 클로라이드처럼 음이온까지 씁니다.'
        ],
        examples: [
          ex('tetramethylammonium', '테트라메틸암모늄', 'C4H12N⁺', '메틸기 네 개가 붙은 양이온입니다.', 'Nplus-a@-90 Nplus-b@0 Nplus-c@90 Nplus-d@180', '양전하를 띤 질소에 메틸기 4개')
        ]
      },
      {
        title: '고리 안의 질소',
        summary: '피리딘과 피페리딘',
        points: [
          '고리 안의 질소가 1번입니다.',
          '피리딘은 벤젠의 CH 하나를 N으로 바꾼 방향족, 피페리딘은 사이클로헥세인의 CH₂ 하나를 NH로 바꾼 포화 고리입니다.',
          '생체 분자에는 피롤, 이미다졸, 피리미딘, 퓨린처럼 질소가 든 고리가 많습니다.'
        ],
        examples: [
          ex('pyridine', '피리딘', 'C5H5N', '방향족이며 약한 염기입니다.', 'N-2@30 2=3@90 3-4@150 4=5@-150 5-6@-90 6=N', '질소 1개와 탄소 5개로 된 방향족 6원 고리'),
          ex('piperidine', '피페리딘', 'C5H11N', '고리형 2차 아민입니다.', 'NH-2@30 2-3@90 3-4@150 4-5@-150 5-6@-90 6-NH', '질소 1개와 탄소 5개로 된 포화 6원 고리')
        ]
      }
    ],
    checks: [
      { question: '2-메틸프로판-2-아민(tert-뷰틸아민)은 몇 차 아민인가요?', options: ['1차', '2차', '3차'], answer: 0, reason: '아민의 차수는 질소에 붙은 탄소 수입니다. 질소에는 탄소가 하나만 붙어 있습니다.' },
      { question: '이 분자의 올바른 이름은?', moleculeId: 'deep:N-methylethanamine', options: ['프로판아민', 'N-에틸메탄아민', 'N-메틸에탄아민'], answer: 2, reason: '질소에 붙은 사슬 중 긴 쪽(탄소 2개)이 모체이고 메틸이 N-치환기입니다.' },
      { question: '3-사이아노프로판산의 전체 탄소 수는?', options: ['3개', '4개', '5개'], answer: 1, reason: '프로판산의 탄소 3개에 사이아노기(-C≡N)의 탄소 1개를 더합니다.' }
    ]
  }
};
