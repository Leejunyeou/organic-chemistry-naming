export interface BondDef {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  order?: 1 | 2 | 3;
  /** 쐐기(앞으로 나옴)·점선(뒤로 들어감) 결합. 시작점이 입체중심이다. */
  stereo?: 'wedge' | 'hash';
}

export interface AtomLabelDef {
  x: number;
  y: number;
  text: string;
  color?: string;
  anchor?: 'middle' | 'start' | 'end';
}

export interface NumberBadgeDef {
  x: number;
  y: number;
  num: string;
}

export interface MoleculeSpec {
  description: string; // 스크린리더 및 학습 보조용 구조 설명 텍스트
  bonds: BondDef[];
  labels?: AtomLabelDef[];
  ring?: { cx: number; cy: number; r: number };
  extraRings?: { cx: number; cy: number; r: number }[];
  numbers: NumberBadgeDef[];
}

const HEX = [
  { x: 140, y: 47 },
  { x: 172.9, y: 66 },
  { x: 172.9, y: 104 },
  { x: 140, y: 123 },
  { x: 107.1, y: 104 },
  { x: 107.1, y: 66 }
];

const BENZENE_BONDS: BondDef[] = [
  { x1: HEX[0].x, y1: HEX[0].y, x2: HEX[1].x, y2: HEX[1].y },
  { x1: HEX[1].x, y1: HEX[1].y, x2: HEX[2].x, y2: HEX[2].y },
  { x1: HEX[2].x, y1: HEX[2].y, x2: HEX[3].x, y2: HEX[3].y },
  { x1: HEX[3].x, y1: HEX[3].y, x2: HEX[4].x, y2: HEX[4].y },
  { x1: HEX[4].x, y1: HEX[4].y, x2: HEX[5].x, y2: HEX[5].y },
  { x1: HEX[5].x, y1: HEX[5].y, x2: HEX[0].x, y2: HEX[0].y }
];

export const MOLECULE_SPECS: Record<string, MoleculeSpec> = {
  // 1단원
  '2-methylbutane': {
    description: '탄소 4개 단일결합 주사슬의 2번 탄소에 탄소 1개 가지가 붙은 포화 탄화수소 구조',
    bonds: [
      { x1: 68, y1: 112, x2: 110, y2: 88 },
      { x1: 110, y1: 88, x2: 152, y2: 112 },
      { x1: 152, y1: 112, x2: 194, y2: 88 },
      { x1: 110, y1: 88, x2: 110, y2: 40 }
    ],
    numbers: [
      { x: 64, y: 128, num: '1' },
      { x: 110, y: 104, num: '2' },
      { x: 152, y: 128, num: '3' },
      { x: 198, y: 104, num: '4' }
    ]
  },
  '2,2-dimethylpropane': {
    description: '가운데 탄소 하나에 4개의 메틸기가 사방으로 단일결합된 구조(가장 긴 연속 사슬은 탄소 3개)',
    bonds: [
      { x1: 92, y1: 85, x2: 140, y2: 85 },
      { x1: 140, y1: 85, x2: 188, y2: 85 },
      { x1: 140, y1: 85, x2: 140, y2: 37 },
      { x1: 140, y1: 85, x2: 140, y2: 133 }
    ],
    numbers: [
      { x: 82, y: 89, num: '1' },
      { x: 151, y: 74, num: '2' },
      { x: 198, y: 89, num: '3' }
    ]
  },
  '3-methylpentane': {
    description: '탄소 5개 단일결합 사슬의 정중앙 3번 탄소에 탄소 1개 가지가 결합된 구조',
    bonds: [
      { x1: 56, y1: 112, x2: 98, y2: 88 },
      { x1: 98, y1: 88, x2: 140, y2: 112 },
      { x1: 140, y1: 112, x2: 182, y2: 88 },
      { x1: 182, y1: 88, x2: 224, y2: 112 },
      { x1: 140, y1: 112, x2: 140, y2: 64 }
    ],
    numbers: [
      { x: 52, y: 128, num: '1' },
      { x: 98, y: 76, num: '2' },
      { x: 140, y: 128, num: '3' },
      { x: 182, y: 76, num: '4' },
      { x: 228, y: 128, num: '5' }
    ]
  },
  methylcyclopentane: {
    description: '탄소 5개로 이루어진 정오각형 포화 고리에 탄소 1개 가지가 결합된 구조',
    bonds: [
      { x1: 140, y1: 52, x2: 176, y2: 78 },
      { x1: 176, y1: 78, x2: 162, y2: 120 },
      { x1: 162, y1: 120, x2: 118, y2: 120 },
      { x1: 118, y1: 120, x2: 104, y2: 78 },
      { x1: 104, y1: 78, x2: 140, y2: 52 },
      { x1: 140, y1: 52, x2: 140, y2: 18 }
    ],
    numbers: [
      { x: 155, y: 46, num: '1' },
      { x: 187, y: 82, num: '2' },
      { x: 171, y: 132, num: '3' },
      { x: 109, y: 132, num: '4' },
      { x: 93, y: 82, num: '5' }
    ]
  },

  // 2단원
  propene: {
    description: '탄소 3개 사슬에서 말단 두 탄소 사이에 이중결합 1개가 있는 구조',
    bonds: [
      { x1: 88, y1: 102, x2: 140, y2: 72, order: 2 },
      { x1: 140, y1: 72, x2: 192, y2: 102 }
    ],
    numbers: [
      { x: 84, y: 118, num: '1' },
      { x: 140, y: 60, num: '2' },
      { x: 196, y: 118, num: '3' }
    ]
  },
  'but-2-ene': {
    description: '탄소 4개 사슬에서 가운데 2번과 3번 탄소 사이에 이중결합이 있는 구조',
    bonds: [
      { x1: 68, y1: 105, x2: 114, y2: 78 },
      { x1: 114, y1: 78, x2: 166, y2: 105, order: 2 },
      { x1: 166, y1: 105, x2: 212, y2: 78 }
    ],
    numbers: [
      { x: 64, y: 120, num: '1' },
      { x: 114, y: 65, num: '2' },
      { x: 166, y: 121, num: '3' },
      { x: 216, y: 68, num: '4' }
    ]
  },
  '2-methylpropene': {
    description: '탄소 3개 이중결합 사슬의 2번 탄소에 메틸 가지 1개가 더 붙은 분지형 알켄 구조',
    bonds: [
      { x1: 88, y1: 85, x2: 144, y2: 85, order: 2 },
      { x1: 144, y1: 85, x2: 184, y2: 52 },
      { x1: 144, y1: 85, x2: 184, y2: 118 }
    ],
    numbers: [
      { x: 84, y: 104, num: '1' },
      { x: 140, y: 72, num: '2' },
      { x: 194, y: 50, num: '3' }
    ]
  },
  'but-1-yne': {
    description: '탄소 4개 사슬의 말단 1번과 2번 탄소 사이에 180도 직선형 삼중결합이 있는 구조',
    bonds: [
      { x1: 68, y1: 85, x2: 122, y2: 85, order: 3 },
      { x1: 122, y1: 85, x2: 172, y2: 85 },
      { x1: 172, y1: 85, x2: 214, y2: 110 }
    ],
    numbers: [
      { x: 66, y: 105, num: '1' },
      { x: 122, y: 105, num: '2' },
      { x: 172, y: 73, num: '3' },
      { x: 218, y: 125, num: '4' }
    ]
  },

  // 3단원
  methylbenzene: {
    description: '공명 원을 포함한 벤젠 6원 고리에 탄소 1개 메틸 가지가 결합된 방향족 구조',
    bonds: [...BENZENE_BONDS, { x1: 140, y1: 47, x2: 140, y2: 16 }],
    ring: { cx: 140, cy: 85, r: 23 },
    numbers: [
      { x: 154, y: 42, num: '1' },
      { x: 184, y: 68, num: '2' },
      { x: 184, y: 108, num: '3' },
      { x: 140, y: 137, num: '4' },
      { x: 96, y: 108, num: '5' },
      { x: 96, y: 68, num: '6' }
    ]
  },
  '1,2-dimethylbenzene': {
    description: '벤젠 6원 고리의 서로 인접한 두 탄소(1번, 2번)에 메틸기가 각각 결합된 구조',
    bonds: [
      ...BENZENE_BONDS,
      { x1: 140, y1: 47, x2: 140, y2: 16 },
      { x1: 172.9, y1: 66, x2: 200, y2: 50 }
    ],
    ring: { cx: 140, cy: 85, r: 23 },
    numbers: [
      { x: 154, y: 42, num: '1' },
      { x: 187, y: 78, num: '2' },
      { x: 184, y: 110, num: '3' },
      { x: 140, y: 137, num: '4' },
      { x: 96, y: 108, num: '5' },
      { x: 96, y: 68, num: '6' }
    ]
  },
  chlorobenzene: {
    description: '벤젠 6원 고리에 염소 원자(Cl) 1개가 직접 결합된 방향족 구조',
    bonds: [...BENZENE_BONDS, { x1: 140, y1: 47, x2: 140, y2: 26 }],
    ring: { cx: 140, cy: 85, r: 23 },
    labels: [{ x: 140, y: 20, text: 'Cl', color: '#15803d', anchor: 'middle' }],
    numbers: [
      { x: 154, y: 42, num: '1' },
      { x: 184, y: 68, num: '2' },
      { x: 184, y: 108, num: '3' },
      { x: 140, y: 137, num: '4' },
      { x: 96, y: 108, num: '5' },
      { x: 96, y: 68, num: '6' }
    ]
  },
  nitrobenzene: {
    description: '벤젠 6원 고리에 나이트로기(NO2) 1개가 직접 결합된 방향족 구조',
    bonds: [...BENZENE_BONDS, { x1: 140, y1: 47, x2: 140, y2: 26 }],
    ring: { cx: 140, cy: 85, r: 23 },
    labels: [{ x: 140, y: 20, text: 'NO₂', color: '#1d4ed8', anchor: 'middle' }],
    numbers: [
      { x: 154, y: 42, num: '1' },
      { x: 184, y: 68, num: '2' },
      { x: 184, y: 108, num: '3' },
      { x: 140, y: 137, num: '4' },
      { x: 96, y: 108, num: '5' },
      { x: 96, y: 68, num: '6' }
    ]
  },

  // 4단원
  '2-chloropropane': {
    description: '탄소 3개 사슬의 가운데 2번 탄소에 염소 원자(Cl)가 결합된 할로젠화합물 구조',
    bonds: [
      { x1: 90, y1: 112, x2: 140, y2: 84 },
      { x1: 140, y1: 84, x2: 190, y2: 112 },
      { x1: 140, y1: 84, x2: 140, y2: 46 }
    ],
    labels: [{ x: 140, y: 38, text: 'Cl', color: '#15803d', anchor: 'middle' }],
    numbers: [
      { x: 86, y: 128, num: '1' },
      { x: 140, y: 102, num: '2' },
      { x: 194, y: 128, num: '3' }
    ]
  },
  '1-bromobutane': {
    description: '탄소 4개 직선 사슬의 말단 1번 탄소에 브로민 원자(Br)가 결합된 구조',
    bonds: [
      { x1: 82, y1: 84, x2: 112, y2: 102 },
      { x1: 112, y1: 102, x2: 152, y2: 78 },
      { x1: 152, y1: 78, x2: 192, y2: 102 },
      { x1: 192, y1: 102, x2: 232, y2: 78 }
    ],
    labels: [{ x: 74, y: 84, text: 'Br', color: '#b45309', anchor: 'end' }],
    numbers: [
      { x: 112, y: 118, num: '1' },
      { x: 152, y: 66, num: '2' },
      { x: 192, y: 118, num: '3' },
      { x: 236, y: 68, num: '4' }
    ]
  },
  '1,2-dichloroethane': {
    description: '탄소 2개 사슬의 1번과 2번 탄소에 염소 원자(Cl)가 하나씩 결합된 구조',
    bonds: [
      { x1: 88, y1: 76, x2: 118, y2: 96 },
      { x1: 118, y1: 96, x2: 162, y2: 72 },
      { x1: 162, y1: 72, x2: 192, y2: 92 }
    ],
    labels: [
      { x: 82, y: 76, text: 'Cl', color: '#15803d', anchor: 'end' },
      { x: 198, y: 98, text: 'Cl', color: '#15803d', anchor: 'start' }
    ],
    numbers: [
      { x: 118, y: 114, num: '1' },
      { x: 162, y: 60, num: '2' }
    ]
  },
  '2-bromo-3-methylbutane': {
    description: '탄소 4개 사슬에서 2번 탄소에 브로민(Br), 3번 탄소에 메틸 가지가 결합된 구조',
    bonds: [
      { x1: 72, y1: 112, x2: 114, y2: 88 },
      { x1: 114, y1: 88, x2: 156, y2: 112 },
      { x1: 156, y1: 112, x2: 198, y2: 88 },
      { x1: 114, y1: 88, x2: 114, y2: 48 },
      { x1: 156, y1: 112, x2: 156, y2: 146 }
    ],
    labels: [{ x: 114, y: 40, text: 'Br', color: '#b45309', anchor: 'middle' }],
    numbers: [
      { x: 68, y: 128, num: '1' },
      { x: 114, y: 105, num: '2' },
      { x: 156, y: 98, num: '3' },
      { x: 204, y: 80, num: '4' }
    ]
  },

  // 5단원
  ethanol: {
    description: '탄소 2개 사슬 말단에 하이드록시기(OH)가 결합된 알코올 구조',
    bonds: [
      { x1: 88, y1: 102, x2: 136, y2: 74 },
      { x1: 136, y1: 74, x2: 174, y2: 96 }
    ],
    labels: [{ x: 180, y: 104, text: 'OH', color: '#dc2626', anchor: 'start' }],
    numbers: [
      { x: 136, y: 62, num: '1' },
      { x: 84, y: 118, num: '2' }
    ]
  },
  'propan-2-ol': {
    description: '탄소 3개 사슬의 가운데 2번 탄소에 하이드록시기(OH)가 결합된 2차 알코올 구조',
    bonds: [
      { x1: 90, y1: 112, x2: 140, y2: 84 },
      { x1: 140, y1: 84, x2: 190, y2: 112 },
      { x1: 140, y1: 84, x2: 140, y2: 46 }
    ],
    labels: [{ x: 140, y: 38, text: 'OH', color: '#dc2626', anchor: 'middle' }],
    numbers: [
      { x: 86, y: 128, num: '1' },
      { x: 140, y: 102, num: '2' },
      { x: 194, y: 128, num: '3' }
    ]
  },
  '2-methylpropan-2-ol': {
    description: '탄소 3개 주사슬의 가운데 2번 탄소에 메틸기와 하이드록시기(OH)가 함께 결합된 3차 알코올 구조',
    bonds: [
      { x1: 94, y1: 85, x2: 140, y2: 85 },
      { x1: 140, y1: 85, x2: 140, y2: 39 },
      { x1: 140, y1: 85, x2: 140, y2: 131 },
      { x1: 140, y1: 85, x2: 178, y2: 85 }
    ],
    labels: [{ x: 184, y: 90, text: 'OH', color: '#dc2626', anchor: 'start' }],
    numbers: [
      { x: 140, y: 28, num: '1' },
      { x: 128, y: 74, num: '2' },
      { x: 140, y: 147, num: '3' }
    ]
  },
  ethoxyethane: {
    description: '가운데 산소 원자(O) 양쪽에 각각 탄소 2개 에틸기가 대칭으로 연결된 에터 구조',
    bonds: [
      { x1: 62, y1: 102, x2: 102, y2: 78 },
      { x1: 102, y1: 78, x2: 130, y2: 95 },
      { x1: 150, y1: 95, x2: 178, y2: 78 },
      { x1: 178, y1: 78, x2: 218, y2: 102 }
    ],
    labels: [{ x: 140, y: 104, text: 'O', color: '#dc2626', anchor: 'middle' }],
    numbers: [
      { x: 178, y: 66, num: '1' },
      { x: 222, y: 118, num: '2' }
    ]
  },

  // 6단원
  ethanal: {
    description: '탄소 2개 사슬 말단에 카보닐 이중결합 산소(O)와 수소(H)가 붙은 알데하이드 구조',
    bonds: [
      { x1: 92, y1: 106, x2: 140, y2: 78 },
      { x1: 140, y1: 78, x2: 140, y2: 40, order: 2 },
      { x1: 140, y1: 78, x2: 176, y2: 99 }
    ],
    labels: [
      { x: 140, y: 32, text: 'O', color: '#dc2626', anchor: 'middle' },
      { x: 182, y: 107, text: 'H', color: '#0f172a', anchor: 'start' }
    ],
    numbers: [
      { x: 140, y: 97, num: '1' },
      { x: 88, y: 122, num: '2' }
    ]
  },
  propanal: {
    description: '탄소 3개 사슬 말단 1번 탄소에 알데하이드기(-CHO)가 위치한 구조',
    bonds: [
      { x1: 68, y1: 82, x2: 112, y2: 108 },
      { x1: 112, y1: 108, x2: 156, y2: 82 },
      { x1: 156, y1: 82, x2: 156, y2: 44, order: 2 },
      { x1: 156, y1: 82, x2: 192, y2: 103 }
    ],
    labels: [
      { x: 156, y: 36, text: 'O', color: '#dc2626', anchor: 'middle' },
      { x: 198, y: 111, text: 'H', color: '#0f172a', anchor: 'start' }
    ],
    numbers: [
      { x: 156, y: 100, num: '1' },
      { x: 112, y: 125, num: '2' },
      { x: 64, y: 74, num: '3' }
    ]
  },
  propanone: {
    description: '탄소 3개 사슬의 가운데 2번 탄소에 이중결합 산소(C=O)가 있는 케톤 구조',
    bonds: [
      { x1: 90, y1: 112, x2: 140, y2: 84 },
      { x1: 140, y1: 84, x2: 190, y2: 112 },
      { x1: 140, y1: 84, x2: 140, y2: 44, order: 2 }
    ],
    labels: [{ x: 140, y: 36, text: 'O', color: '#dc2626', anchor: 'middle' }],
    numbers: [
      { x: 86, y: 128, num: '1' },
      { x: 140, y: 102, num: '2' },
      { x: 194, y: 128, num: '3' }
    ]
  },
  'butan-2-one': {
    description: '탄소 4개 사슬 내부의 2번 탄소에 카보닐기(C=O)가 결합된 케톤 구조',
    bonds: [
      { x1: 72, y1: 112, x2: 116, y2: 86 },
      { x1: 116, y1: 86, x2: 160, y2: 112 },
      { x1: 160, y1: 112, x2: 204, y2: 86 },
      { x1: 116, y1: 86, x2: 116, y2: 46, order: 2 }
    ],
    labels: [{ x: 116, y: 38, text: 'O', color: '#dc2626', anchor: 'middle' }],
    numbers: [
      { x: 68, y: 128, num: '1' },
      { x: 116, y: 104, num: '2' },
      { x: 160, y: 128, num: '3' },
      { x: 208, y: 76, num: '4' }
    ]
  },

  // 7단원
  ethanoic_acid: {
    description: '탄소 2개 사슬 말단에 카복실기(-COOH)가 결합된 카복실산 구조',
    bonds: [
      { x1: 88, y1: 108, x2: 136, y2: 80 },
      { x1: 136, y1: 80, x2: 136, y2: 40, order: 2 },
      { x1: 136, y1: 80, x2: 174, y2: 102 }
    ],
    labels: [
      { x: 136, y: 32, text: 'O', color: '#dc2626', anchor: 'middle' },
      { x: 180, y: 110, text: 'OH', color: '#dc2626', anchor: 'start' }
    ],
    numbers: [
      { x: 136, y: 98, num: '1' },
      { x: 84, y: 124, num: '2' }
    ]
  },
  propanoic_acid: {
    description: '탄소 3개 사슬 말단 1번 탄소에 카복실기(-COOH)가 위치한 카복실산 구조',
    bonds: [
      { x1: 64, y1: 82, x2: 108, y2: 108 },
      { x1: 108, y1: 108, x2: 152, y2: 82 },
      { x1: 152, y1: 82, x2: 152, y2: 42, order: 2 },
      { x1: 152, y1: 82, x2: 190, y2: 104 }
    ],
    labels: [
      { x: 152, y: 34, text: 'O', color: '#dc2626', anchor: 'middle' },
      { x: 196, y: 112, text: 'OH', color: '#dc2626', anchor: 'start' }
    ],
    numbers: [
      { x: 152, y: 100, num: '1' },
      { x: 108, y: 125, num: '2' },
      { x: 60, y: 72, num: '3' }
    ]
  },
  methyl_ethanoate: {
    description: '탄소 2개 카보닐 사슬의 단일결합 산소(-O-)에 메틸기가 연결된 에스터 구조',
    bonds: [
      { x1: 72, y1: 108, x2: 116, y2: 82 },
      { x1: 116, y1: 82, x2: 116, y2: 42, order: 2 },
      { x1: 116, y1: 82, x2: 150, y2: 102 },
      { x1: 170, y1: 102, x2: 204, y2: 82 }
    ],
    labels: [
      { x: 116, y: 34, text: 'O', color: '#dc2626', anchor: 'middle' },
      { x: 160, y: 110, text: 'O', color: '#dc2626', anchor: 'middle' }
    ],
    numbers: [
      { x: 116, y: 100, num: '1' },
      { x: 68, y: 124, num: '2' }
    ]
  },
  ethanamide: {
    description: '탄소 2개 사슬 말단 카보닐 탄소에 아미노기(NH2)가 직접 결합된 1차 아마이드 구조',
    bonds: [
      { x1: 86, y1: 108, x2: 134, y2: 80 },
      { x1: 134, y1: 80, x2: 134, y2: 40, order: 2 },
      { x1: 134, y1: 80, x2: 172, y2: 102 }
    ],
    labels: [
      { x: 134, y: 32, text: 'O', color: '#dc2626', anchor: 'middle' },
      { x: 178, y: 110, text: 'NH₂', color: '#1d4ed8', anchor: 'start' }
    ],
    numbers: [
      { x: 134, y: 98, num: '1' },
      { x: 82, y: 124, num: '2' }
    ]
  },

  // 8단원
  methanamine: {
    description: '탄소 1개 메틸기(H3C)에 아미노기(NH2)가 결합된 1차 아민 구조',
    bonds: [{ x1: 108, y1: 85, x2: 158, y2: 85 }],
    labels: [
      { x: 100, y: 91, text: 'H₃C', color: '#0f172a', anchor: 'end' },
      { x: 164, y: 91, text: 'NH₂', color: '#1d4ed8', anchor: 'start' }
    ],
    numbers: [{ x: 104, y: 70, num: '1' }]
  },
  ethanamine: {
    description: '탄소 2개 사슬 말단에 아미노기(NH2)가 결합된 1차 아민 구조',
    bonds: [
      { x1: 88, y1: 102, x2: 136, y2: 74 },
      { x1: 136, y1: 74, x2: 174, y2: 96 }
    ],
    labels: [{ x: 180, y: 104, text: 'NH₂', color: '#1d4ed8', anchor: 'start' }],
    numbers: [
      { x: 136, y: 62, num: '1' },
      { x: 84, y: 118, num: '2' }
    ]
  },
  'propan-2-amine': {
    description: '탄소 3개 사슬의 가운데 2번 탄소에 아미노기(NH2)가 결합된 아민 구조',
    bonds: [
      { x1: 90, y1: 112, x2: 140, y2: 84 },
      { x1: 140, y1: 84, x2: 190, y2: 112 },
      { x1: 140, y1: 84, x2: 140, y2: 46 }
    ],
    labels: [{ x: 140, y: 38, text: 'NH₂', color: '#1d4ed8', anchor: 'middle' }],
    numbers: [
      { x: 86, y: 128, num: '1' },
      { x: 140, y: 102, num: '2' },
      { x: 194, y: 128, num: '3' }
    ]
  },
  ethanenitrile: {
    description: '메틸기(H3C)에 탄소-질소 삼중결합(-C≡N)이 연결된 탄소 2개 나이트릴 구조',
    bonds: [
      { x1: 84, y1: 85, x2: 138, y2: 85 },
      { x1: 138, y1: 85, x2: 190, y2: 85, order: 3 }
    ],
    labels: [
      { x: 78, y: 91, text: 'H₃C', color: '#0f172a', anchor: 'end' },
      { x: 198, y: 91, text: 'N', color: '#1d4ed8', anchor: 'start' }
    ],
    numbers: [
      { x: 138, y: 70, num: '1' },
      { x: 84, y: 70, num: '2' }
    ]
  }
};
