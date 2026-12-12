import type { UnitData } from '../types.ts';

export const BASE_UNITS: UnitData[] = [
  {
    id: 1,
    title: '알케인과 사이클로알케인',
    level: '기초',
    tags: ['주사슬 선택', '최소 위치 번호', '사이클로-'],
    prefixSuffixTable: [
      { category: '탄소 1~4개 어간', term: 'meth-, eth-, prop-, but-', meaning: '탄소 1, 2, 3, 4개', example: '뷰테인 (butane)' },
      { category: '탄소 5~6개 어간', term: 'pent-, hex-', meaning: '탄소 5, 6개', example: '펜테인 (pentane)' },
      { category: '탄소 7~8개 어간', term: 'hept-, oct-', meaning: '탄소 7, 8개', example: '헵테인 (heptane)' },
      { category: '고리 접두어', term: 'cyclo- (사이클로-)', meaning: '탄소 고리 구조', example: '사이클로펜테인' },
      { category: '배수 접두어', term: 'di-, tri- (다이-, 트라이-)', meaning: '동일 치환기 2, 3개', example: '2,2-다이메틸프로페인' }
    ],
    structuredRules: [
      {
        title: '최소 위치 번호 원칙',
        rule: '치환기(가지)가 가능한 가장 작은 위치 번호를 받도록 주사슬의 가까운 끝부터 번호를 매깁니다.',
        moleculeId: '2-methylbutane',
        correctExample: '2-메틸뷰테인 (2-methylbutane)',
        commonMistake: '3-메틸뷰테인 (3-methylbutane)',
        mistakeReason: '오른쪽 끝부터 번호를 매겨 치환기가 2번 대신 더 큰 3번을 받았습니다.'
      },
      {
        title: '동일 치환기의 위치 번호 반복 표기',
        rule: '같은 탄소에 동일한 치환기가 2개 붙어 있어도 위치 번호를 생략하지 않고 쉼표로 반복 표기합니다.',
        moleculeId: '2,2-dimethylpropane',
        correctExample: '2,2-다이메틸프로페인 (2,2-dimethylpropane)',
        commonMistake: '2-다이메틸프로페인 (2-dimethylpropane)',
        mistakeReason: '치환기가 2개(di-)이므로 각각의 위치 번호 2,2를 모두 적어야 합니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '아래 구조에서 두 명칭 중 올바른 주사슬·번호 부여는 어느 쪽인가요?',
      moleculeId: '3-methylpentane',
      optionA: '2-에틸뷰테인 (탄소 4개 주사슬 + 에틸 가지)',
      optionB: '3-메틸펜테인 (탄소 5개 주사슬 + 메틸 가지)',
      correct: 'B',
      reason: '꺾여 있는 경로를 따라 이어 보면 연속된 탄소가 5개(펜테인)로 더 깁니다. 항상 가장 긴 탄소 사슬을 주사슬로 선택해야 합니다.'
    },
    guidedExample: {
      moleculeId: '2-methylbutane',
      formula: 'C5H12',
      koreanName: '2-메틸뷰테인',
      iupacName: '2-methylbutane',
      steps: [
        {
          label: '1. 주사슬 선택',
          question: '가장 긴 연속 탄소 사슬의 길이는 몇 개인가요?',
          choices: [
            { text: '탄소 3개 (프로페인)', isCorrect: false, feedback: '더 길게 이어지는 탄소 4개 경로가 존재합니다.' },
            { text: '탄소 4개 (뷰테인)', isCorrect: true, feedback: '정확합니다! 연속된 가장 긴 사슬은 탄소 4개(뷰테인)입니다.' },
            { text: '탄소 5개 (펜테인)', isCorrect: false, feedback: '가지를 포함해 한 번에 연속으로 이을 수 있는 최대 길이는 4개입니다.' }
          ]
        },
        {
          label: '2. 번호 매기기',
          question: '메틸 가지가 몇 번 탄소에 오도록 번호를 매겨야 하나요?',
          choices: [
            { text: '왼쪽부터 매겨 2번 탄소', isCorrect: true, feedback: '맞습니다! 2번이 3번보다 작으므로 왼쪽 끝을 1번으로 합니다.' },
            { text: '오른쪽부터 매겨 3번 탄소', isCorrect: false, feedback: '치환기 번호는 가능한 가장 작은 숫자가 되어야 합니다.' }
          ]
        },
        {
          label: '3. 치환기 이름',
          question: '2번 탄소에 붙은 탄소 1개 가지(-CH₃)의 이름은?',
          choices: [
            { text: '메틸 (methyl)', isCorrect: true, feedback: '정답입니다! 탄소 1개 알킬 치환기는 메틸(methyl)입니다.' },
            { text: '에틸 (ethyl)', isCorrect: false, feedback: '에틸은 탄소 2개(-CH₂CH₃) 가지입니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '위치 번호, 치환기, 모체를 올바르게 조합한 최종 이름은?',
          choices: [
            { text: '2-메틸뷰테인 (2-methylbutane)', isCorrect: true, feedback: '완벽합니다! 숫자와 문자 사이는 하이픈(-)으로 연결합니다.' },
            { text: '3-메틸뷰테인 (3-methylbutane)', isCorrect: false, feedback: '2단계에서 정한 최소 위치 번호 2를 사용해야 합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u1-q1',
        unitId: 1,
        moleculeId: '2-methylbutane',
        formula: 'C5H12',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '2-메틸뷰테인', iupacName: '2-methylbutane' },
          { id: 'b', koreanName: '3-메틸뷰테인', iupacName: '3-methylbutane', wrongReason: '번호가 최소가 아니다 (오른쪽부터 매겨 2번 대신 3번 부여)' },
          { id: 'c', koreanName: '2-에틸프로페인', iupacName: '2-ethylpropane', wrongReason: '주사슬이 더 길다 (탄소 3개가 아니라 4개가 최장 사슬)' },
          { id: 'd', koreanName: '펜테인', iupacName: 'pentane', wrongReason: '가지 구조를 반영하지 않음 (직선 5탄소 사슬이 아님)' }
        ],
        explanation: {
          parentChain: '가장 긴 연속 탄소 사슬은 탄소 4개(뷰테인)입니다.',
          numbering: '가지가 작은 번호를 받도록 왼쪽부터 매겨 2번 탄소에 위치합니다.',
          substituents: '2번 탄소에 메틸기(-CH₃) 1개가 결합해 있습니다.',
          summary: '2-메틸뷰테인 (2-methylbutane)'
        }
      },
      {
        id: 'u1-q2',
        unitId: 1,
        moleculeId: '2,2-dimethylpropane',
        formula: 'C5H12',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '2-메틸뷰테인', iupacName: '2-methylbutane', wrongReason: '주사슬 길이가 틀렸다 (최장 연속 사슬은 탄소 3개)' },
          { id: 'b', koreanName: '2,2-다이메틸프로페인', iupacName: '2,2-dimethylpropane' },
          { id: 'c', koreanName: '2-다이메틸프로페인', iupacName: '2-dimethylpropane', wrongReason: '표기 오류 (치환기가 2개면 번호 2,2를 모두 적어야 함)' },
          { id: 'd', koreanName: '테트라메틸메테인', iupacName: 'tetramethylmethane', wrongReason: '주사슬이 더 길다 (탄소 1개가 아니라 3개 사슬을 선택해야 함)' }
        ],
        explanation: {
          parentChain: '어느 방향으로 이어도 최장 연속 사슬은 탄소 3개(프로페인)입니다.',
          numbering: '중앙 탄소가 2번이 됩니다.',
          substituents: '2번 탄소에 메틸기 2개가 있어 2,2-다이메틸로 표기합니다.',
          summary: '2,2-다이메틸프로페인 (2,2-dimethylpropane)'
        }
      },
      {
        id: 'u1-q3',
        unitId: 1,
        moleculeId: '3-methylpentane',
        formula: 'C6H14',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '2-메틸펜테인', iupacName: '2-methylpentane', wrongReason: '치환기 위치 번호가 틀렸다 (가지가 정중앙 3번에 위치)' },
          { id: 'b', koreanName: '2-에틸뷰테인', iupacName: '2-ethylbutane', wrongReason: '주사슬이 더 길다 (탄소 4개가 아니라 5개가 최장 사슬)' },
          { id: 'c', koreanName: '3-메틸펜테인', iupacName: '3-methylpentane' },
          { id: 'd', koreanName: '헥세인', iupacName: 'hexane', wrongReason: '가지 구조를 누락함 (직선 6탄소 사슬이 아님)' }
        ],
        explanation: {
          parentChain: '가장 긴 연속 사슬은 탄소 5개(펜테인)입니다.',
          numbering: '대칭 구조이므로 양쪽 어느 끝에서 시작해도 가지는 3번입니다.',
          substituents: '3번 탄소에 메틸기 1개가 붙어 있습니다.',
          summary: '3-메틸펜테인 (3-methylpentane)'
        }
      },
      {
        id: 'u1-q4',
        unitId: 1,
        moleculeId: 'methylcyclopentane',
        formula: 'C6H12',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '사이클로헥세인', iupacName: 'cyclohexane', wrongReason: '고리 탄소 수가 틀렸다 (6원 고리가 아니라 5원 고리+가지)' },
          { id: 'b', koreanName: '에틸사이클로뷰테인', iupacName: 'ethylcyclobutane', wrongReason: '고리 크기와 치환기 종류가 모두 틀렸다' },
          { id: 'c', koreanName: '1-메틸펜테인', iupacName: '1-methylpentane', wrongReason: '고리 접두어 cyclo- 누락 (사슬형 알케인이 아님)' },
          { id: 'd', koreanName: '메틸사이클로펜테인', iupacName: 'methylcyclopentane' }
        ],
        explanation: {
          parentChain: '탄소 5개가 오각형 고리를 이루므로 모체는 사이클로펜테인입니다.',
          numbering: '단일 치환 고리이므로 위치 번호 1은 생략합니다.',
          substituents: '고리에 메틸기(-CH₃) 1개가 결합해 있습니다.',
          summary: '메틸사이클로펜테인 (methylcyclopentane)'
        }
      }
    ]
  },
  {
    id: 2,
    title: '알켄과 알카인',
    level: '기초',
    tags: ['C=C 이중결합', 'C≡C 삼중결합', '다중결합 우선'],
    prefixSuffixTable: [
      { category: '이중결합 접미어', term: '-ene (-엔)', meaning: 'C=C 이중결합', example: '프로펜 (propene)' },
      { category: '삼중결합 접미어', term: '-yne (-아인)', meaning: 'C≡C 삼중결합', example: '뷰트-1-아인 (but-1-yne)' },
      { category: '위치 표기', term: '어간-번호-접미어', meaning: '다중결합 시작 탄소 번호', example: 'but-2-ene (뷰트-2-엔)' }
    ],
    structuredRules: [
      {
        title: '다중결합 시작 번호 표기',
        rule: '이중·삼중결합은 두 탄소 사이에 걸치지만, 더 작은 시작 탄소 번호 하나만 표기합니다.',
        moleculeId: 'but-2-ene',
        correctExample: '뷰트-2-엔 (but-2-ene)',
        commonMistake: '뷰트-2,3-엔 (but-2,3-ene)',
        mistakeReason: '2번과 3번 사이의 이중결합은 시작 번호인 2만 적습니다.'
      },
      {
        title: '다중결합 우선 번호 부여',
        rule: '다중결합은 알킬 치환기보다 우선하므로 다중결합이 최소 번호를 받도록 번호를 매깁니다.',
        moleculeId: '2-methylpropene',
        correctExample: '2-메틸프로프-1-엔 (2-methylprop-1-ene)',
        commonMistake: '2-메틸프로프-2-엔',
        mistakeReason: '이중결합이 1번과 2번 사이에 있으므로 시작 번호는 1입니다. 예전 표기인 2-메틸-1-프로펜도 같은 분자입니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '삼중결합이 끝에 있는 탄소 4개 사슬의 올바른 번호 부여는 어느 쪽인가요?',
      moleculeId: 'but-1-yne',
      optionA: '뷰트-1-아인 (삼중결합 말단 탄소부터 1번)',
      optionB: '뷰트-3-아인 (단일결합 말단 탄소부터 1번)',
      correct: 'A',
      reason: '삼중결합이 가장 작은 번호를 받아야 하므로 삼중결합이 있는 끝에서부터 1번을 매겨 뷰트-1-아인(but-1-yne)이 됩니다.'
    },
    guidedExample: {
      moleculeId: '2-methylpropene',
      formula: 'C4H8',
      koreanName: '2-메틸프로프-1-엔',
      iupacName: '2-methylprop-1-ene',
      steps: [
        {
          label: '1. 주사슬 선택',
          question: '이중결합을 반드시 포함하는 최장 탄소 사슬은 몇 개인가요?',
          choices: [
            { text: '탄소 3개 (프로펜)', isCorrect: true, feedback: '맞습니다! 이중결합을 포함하는 최장 사슬은 탄소 3개입니다.' },
            { text: '탄소 4개 (뷰텐)', isCorrect: false, feedback: '가지를 모두 한 줄로 연속해 이을 수 없습니다.' }
          ]
        },
        {
          label: '2. 번호 매기기',
          question: '이중결합의 말단 탄소(CH₂=)는 몇 번이 되나요?',
          choices: [
            { text: '1번 탄소', isCorrect: true, feedback: '정확합니다! 이중결합이 1번에서 시작하도록 번호를 매깁니다.' },
            { text: '3번 탄소', isCorrect: false, feedback: '다중결합에 가장 작은 번호를 부여해야 합니다.' }
          ]
        },
        {
          label: '3. 치환기 이름',
          question: '2번 탄소에 결합된 가지의 이름은?',
          choices: [
            { text: '메틸 (methyl)', isCorrect: true, feedback: '맞습니다! 2번 탄소에 메틸기 1개가 붙어 있습니다.' },
            { text: '에틸 (ethyl)', isCorrect: false, feedback: '탄소 1개 가지이므로 메틸입니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '올바른 최종 이름은?',
          choices: [
            { text: '2-메틸프로프-1-엔 (2-methylprop-1-ene)', isCorrect: true, feedback: '정확합니다! 이중결합의 위치 번호 1을 -엔 바로 앞에 씁니다.' },
            { text: '2-메틸프로페인 (2-methylpropane)', isCorrect: false, feedback: '이중결합이 있으므로 접미어 -엔(-ene)을 써야 합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u2-q1',
        unitId: 2,
        moleculeId: 'propene',
        formula: 'C3H6',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '프로펜', iupacName: 'propene' },
          { id: 'b', koreanName: '프로페인', iupacName: 'propane', wrongReason: '접미어가 틀렸다 (단일결합 -ane이 아니라 이중결합 -ene)' },
          { id: 'c', koreanName: '프로파인', iupacName: 'propyne', wrongReason: '결합 차수가 틀렸다 (삼중결합이 아니라 이중결합)' },
          { id: 'd', koreanName: '프로프-2-엔', iupacName: 'prop-2-ene', wrongReason: '번호가 최소가 아니다 (탄소 3개 알켄은 항상 1번이며 생략)' }
        ],
        explanation: {
          parentChain: '탄소 3개 사슬에 이중결합이 1개 있는 알켄입니다.',
          numbering: '탄소 3개 알켄은 어느 쪽 말단에 이중결합이 있어도 1번이므로 번호를 생략합니다.',
          substituents: '별도의 치환기가 없습니다.',
          summary: '프로펜 (propene)'
        }
      },
      {
        id: 'u2-q2',
        unitId: 2,
        moleculeId: 'but-2-ene',
        formula: 'C4H8',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '뷰트-1-엔', iupacName: 'but-1-ene', wrongReason: '이중결합 위치 번호가 틀렸다 (말단이 아닌 가운데 2번 시작)' },
          { id: 'b', koreanName: '뷰트-2-엔', iupacName: 'but-2-ene' },
          { id: 'c', koreanName: '뷰트-2-아인', iupacName: 'but-2-yne', wrongReason: '접미어가 틀렸다 (삼중결합이 아니라 이중결합)' },
          { id: 'd', koreanName: '2-메틸프로프-1-엔', iupacName: '2-methylprop-1-ene', wrongReason: '주사슬 구조가 틀렸다 (가지가 없는 직선 4탄소 사슬)' }
        ],
        explanation: {
          parentChain: '탄소 4개 사슬에 이중결합 1개가 포함되어 있습니다.',
          numbering: '이중결합이 2번과 3번 탄소 사이이므로 시작 번호 2를 표기합니다.',
          substituents: '추가 치환기가 없습니다.',
          summary: '뷰트-2-엔 (but-2-ene)'
        }
      },
      {
        id: 'u2-q3',
        unitId: 2,
        moleculeId: '2-methylpropene',
        formula: 'C4H8',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '뷰트-1-엔', iupacName: 'but-1-ene', wrongReason: '가지 구조를 누락함 (직선 4탄소가 아닌 분지 구조)' },
          { id: 'b', koreanName: '1-메틸프로프-1-엔', iupacName: '1-methylprop-1-ene', wrongReason: '치환기 위치가 틀렸다 (가지는 2번 탄소에 결합)' },
          { id: 'c', koreanName: '2-메틸프로프-1-엔', iupacName: '2-methylprop-1-ene' },
          { id: 'd', koreanName: '2-메틸프로페인', iupacName: '2-methylpropane', wrongReason: '접미어가 틀렸다 (이중결합이 존재하므로 -ene)' }
        ],
        explanation: {
          parentChain: '이중결합을 포함한 최장 사슬은 탄소 3개(프로펜)입니다.',
          numbering: '이중결합 말단을 1번으로 하면 가지는 2번 탄소에 위치합니다. 번호는 가리키는 접미어 바로 앞에 씁니다.',
          substituents: '2번 탄소에 메틸기(-CH₃)가 결합되어 있습니다.',
          summary: '2-메틸프로프-1-엔 (2-methylprop-1-ene)'
        }
      },
      {
        id: 'u2-q4',
        unitId: 2,
        moleculeId: 'but-1-yne',
        formula: 'C4H6',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '뷰트-1-엔', iupacName: 'but-1-ene', wrongReason: '접미어가 틀렸다 (이중결합이 아니라 삼중결합 -yne)' },
          { id: 'b', koreanName: '뷰트-2-아인', iupacName: 'but-2-yne', wrongReason: '삼중결합 위치가 틀렸다 (사슬 내부가 아니라 1번 말단)' },
          { id: 'c', koreanName: '뷰트-3-아인', iupacName: 'but-3-yne', wrongReason: '번호가 최소가 아니다 (반대편에서 매겨 1번이 되어야 함)' },
          { id: 'd', koreanName: '뷰트-1-아인', iupacName: 'but-1-yne' }
        ],
        explanation: {
          parentChain: '삼중결합을 포함한 탄소 4개 사슬(뷰타인)입니다.',
          numbering: '삼중결합 말단 탄소를 1번으로 번호를 매깁니다.',
          substituents: '추가 치환기가 없습니다.',
          summary: '뷰트-1-아인 (but-1-yne)'
        }
      }
    ]
  },
  {
    id: 3,
    title: '방향족 화합물',
    level: '핵심',
    tags: ['벤젠 고리', '1,2- 치환', '나이트로기'],
    prefixSuffixTable: [
      { category: '모체', term: '-benzene (-벤젠)', meaning: '방향족 6원 고리', example: '클로로벤젠' },
      { category: '나이트로기', term: 'nitro- (나이트로-)', meaning: '-NO₂ 치환기', example: '나이트로벤젠' },
      { category: '이치환 위치', term: '1,2- / 1,3- / 1,4-', meaning: '인접 / 한 칸 건너 / 맞은편', example: '1,2-다이메틸벤젠' }
    ],
    structuredRules: [
      {
        title: '사이클로헥세인과 벤젠의 구분',
        rule: '육각형 고리 안에 원(또는 교대 이중결합)이 있으면 사이클로헥세인이 아니라 벤젠 모체입니다.',
        moleculeId: 'methylbenzene',
        correctExample: '메틸벤젠 (methylbenzene)',
        commonMistake: '메틸사이클로헥세인',
        mistakeReason: '고리 내부의 공명 원은 방향족 벤젠 고리를 의미합니다.'
      },
      {
        title: '이치환 벤젠의 최소 번호 방향',
        rule: '두 치환기가 인접해 있을 때는 시계/반시계 방향 중 두 번호가 1,2가 되는 짧은 방향으로 번호를 매깁니다.',
        moleculeId: '1,2-dimethylbenzene',
        correctExample: '1,2-다이메틸벤젠 (1,2-dimethylbenzene)',
        commonMistake: '1,6-다이메틸벤젠',
        mistakeReason: '긴 방향으로 돌아 6번을 주면 최소 번호 집합 원칙에 어긋납니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '인접한 두 탄소에 메틸기가 붙은 벤젠의 올바른 번호 부여는 어느 쪽인가요?',
      moleculeId: '1,2-dimethylbenzene',
      optionA: '1,2-다이메틸벤젠 (인접 방향으로 번호 부여)',
      optionB: '1,6-다이메틸벤젠 (반대 방향으로 돌아 번호 부여)',
      correct: 'A',
      reason: '벤젠 고리는 회전 대칭이므로 치환기 위치 번호 집합이 가장 작아지는 (1,2) 방향을 선택합니다.'
    },
    guidedExample: {
      moleculeId: '1,2-dimethylbenzene',
      formula: 'C8H10',
      koreanName: '1,2-다이메틸벤젠',
      iupacName: '1,2-dimethylbenzene',
      steps: [
        {
          label: '1. 모체 선택',
          question: '중심 6원 고리의 모체 이름은 무엇인가요?',
          choices: [
            { text: '벤젠 (benzene)', isCorrect: true, feedback: '맞습니다! 공명 원이 있는 방향족 6원 고리입니다.' },
            { text: '사이클로헥세인 (cyclohexane)', isCorrect: false, feedback: '고리 내부에 공명 원이 있으므로 포화 고리가 아닙니다.' }
          ]
        },
        {
          label: '2. 번호 매기기',
          question: '인접한 두 치환기에 부여할 최소 위치 번호는?',
          choices: [
            { text: '1,2-', isCorrect: true, feedback: '정확합니다! 바로 이웃한 탄소이므로 1번과 2번입니다.' },
            { text: '1,3-', isCorrect: false, feedback: '두 치환기 사이에 빈 탄소가 없으므로 1,2입니다.' }
          ]
        },
        {
          label: '3. 치환기 이름',
          question: '동일한 메틸기 2개를 나타내는 접두어는?',
          choices: [
            { text: '다이메틸 (dimethyl)', isCorrect: true, feedback: '정답입니다! 2개이므로 di-(다이-)를 붙입니다.' },
            { text: '에틸 (ethyl)', isCorrect: false, feedback: '탄소 1개 가지가 서로 다른 위치에 2개 붙은 것입니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '올바른 최종 IUPAC 명칭은?',
          choices: [
            { text: '1,2-다이메틸벤젠 (1,2-dimethylbenzene)', isCorrect: true, feedback: '완벽합니다! 관용명으로는 o-자일렌이라고도 합니다.' },
            { text: '다이메틸벤젠', isCorrect: false, feedback: '이치환 벤젠은 위치 이성질체가 존재하므로 1,2-를 반드시 표기합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u3-q1',
        unitId: 3,
        moleculeId: 'methylbenzene',
        formula: 'C7H8',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '메틸벤젠 (톨루엔)', iupacName: 'methylbenzene' },
          { id: 'b', koreanName: '에틸벤젠', iupacName: 'ethylbenzene', wrongReason: '치환기 탄소 수가 틀렸다 (탄소 2개가 아닌 1개 메틸기)' },
          { id: 'c', koreanName: '메틸사이클로헥세인', iupacName: 'methylcyclohexane', wrongReason: '모체가 틀렸다 (포화 고리가 아니라 방향족 벤젠)' },
          { id: 'd', koreanName: '1-메틸벤젠', iupacName: '1-methylbenzene', wrongReason: '표기 규칙 위반 (단일 치환 벤젠은 위치 번호 1 생략)' }
        ],
        explanation: {
          parentChain: '방향족 벤젠 고리가 모체입니다.',
          numbering: '단일 치환체이므로 위치 번호 1은 생략합니다.',
          substituents: '메틸기(-CH₃) 1개가 결합되어 있습니다.',
          summary: '메틸벤젠 (methylbenzene, 관용명: 톨루엔)'
        }
      },
      {
        id: 'u3-q2',
        unitId: 3,
        moleculeId: '1,2-dimethylbenzene',
        formula: 'C8H10',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '1,3-다이메틸벤젠', iupacName: '1,3-dimethylbenzene', wrongReason: '위치가 틀렸다 (한 칸 건너가 아닌 인접한 1,2 위치)' },
          { id: 'b', koreanName: '1,2-다이메틸벤젠 (o-자일렌)', iupacName: '1,2-dimethylbenzene' },
          { id: 'c', koreanName: '1,4-다이메틸벤젠', iupacName: '1,4-dimethylbenzene', wrongReason: '위치가 틀렸다 (맞은편이 아닌 인접한 1,2 위치)' },
          { id: 'd', koreanName: '1,6-다이메틸벤젠', iupacName: '1,6-dimethylbenzene', wrongReason: '번호가 최소가 아니다 (1,6 대신 1,2 사용)' }
        ],
        explanation: {
          parentChain: '벤젠 고리가 모체입니다.',
          numbering: '두 메틸기가 이웃해 있으므로 1,2번을 부여합니다.',
          substituents: '메틸기 2개이므로 다이메틸로 표기합니다.',
          summary: '1,2-다이메틸벤젠 (1,2-dimethylbenzene)'
        }
      },
      {
        id: 'u3-q3',
        unitId: 3,
        moleculeId: 'chlorobenzene',
        formula: 'C6H5Cl',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '클로로사이클로헥세인', iupacName: 'chlorocyclohexane', wrongReason: '모체가 틀렸다 (벤젠 고리를 사이클로헥세인으로 오인)' },
          { id: 'b', koreanName: '1,2-다이클로로벤젠', iupacName: '1,2-dichlorobenzene', wrongReason: '치환기 개수가 틀렸다 (염소 원자는 1개)' },
          { id: 'c', koreanName: '클로로벤젠', iupacName: 'chlorobenzene' },
          { id: 'd', koreanName: '브로모벤젠', iupacName: 'bromobenzene', wrongReason: '치환기 종류가 틀렸다 (Br이 아니라 Cl)' }
        ],
        explanation: {
          parentChain: '방향족 벤젠 고리가 모체입니다.',
          numbering: '단일 치환체이므로 위치 번호를 생략합니다.',
          substituents: '염소 원자(-Cl)는 접두어 클로로-(chloro-)로 씁니다.',
          summary: '클로로벤젠 (chlorobenzene)'
        }
      },
      {
        id: 'u3-q4',
        unitId: 3,
        moleculeId: 'nitrobenzene',
        formula: 'C6H5NO2',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '아미노벤젠', iupacName: 'aminobenzene', wrongReason: '작용기 오인 (-NH₂가 아니라 -NO₂)' },
          { id: 'b', koreanName: '사이아노벤젠', iupacName: 'cyanobenzene', wrongReason: '작용기 오인 (-CN이 아니라 -NO₂)' },
          { id: 'c', koreanName: '메틸벤젠', iupacName: 'methylbenzene', wrongReason: '치환기 종류가 틀렸다 (-NO₂ 나이트로기)' },
          { id: 'd', koreanName: '나이트로벤젠', iupacName: 'nitrobenzene' }
        ],
        explanation: {
          parentChain: '벤젠 고리가 모체입니다.',
          numbering: '단일 치환 벤젠이므로 위치 번호를 생략합니다.',
          substituents: '-NO₂ 작용기는 항상 접두어 나이트로-(nitro-)로 표기합니다.',
          summary: '나이트로벤젠 (nitrobenzene)'
        }
      }
    ]
  },
  {
    id: 4,
    title: '할로젠화합물',
    level: '핵심',
    tags: ['접두어 전용', '알파벳 우선순위', 'Cl/Br'],
    prefixSuffixTable: [
      { category: '-F', term: 'fluoro- (플루오로-)', meaning: '플루오린 치환', example: '플루오로메테인' },
      { category: '-Cl', term: 'chloro- (클로로-)', meaning: '염소 치환', example: '2-클로로프로페인' },
      { category: '-Br', term: 'bromo- (브로모-)', meaning: '브로민 치환', example: '1-브로모뷰테인' },
      { category: '-I', term: 'iodo- (아이오도-)', meaning: '아이오딘 치환', example: '아이오도에테인' }
    ],
    structuredRules: [
      {
        title: '번호 집합이 같을 때 알파벳 우선순위',
        rule: '양쪽 끝에서 매긴 치환기 번호 집합이 동일하면, 영어 알파벳 순으로 앞서는 치환기에 더 작은 번호를 줍니다.',
        moleculeId: '2-bromo-3-methylbutane',
        correctExample: '2-브로모-3-메틸뷰테인 (2-bromo-3-methylbutane)',
        commonMistake: '3-브로모-2-메틸뷰테인',
        mistakeReason: '양쪽 모두 (2,3)이므로 알파벳이 앞서는 bromo(b)가 methyl(m)보다 작은 2번을 받아야 합니다.'
      },
      {
        title: '서로 다른 탄소의 동일 할로젠 표기',
        rule: '같은 할로젠 원자가 서로 다른 탄소에 붙으면 각 위치 번호를 모두 쓰고 배수 접두어(di-)를 붙입니다.',
        moleculeId: '1,2-dichloroethane',
        correctExample: '1,2-다이클로로에테인 (1,2-dichloroethane)',
        commonMistake: '다이클로로에테인',
        mistakeReason: '1,1-인지 1,2-인지 구별해야 하므로 위치 번호를 생략할 수 없습니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '치환기 번호가 양쪽 모두 (2,3)이 되는 아래 분자에서 올바른 명칭은?',
      moleculeId: '2-bromo-3-methylbutane',
      optionA: '2-브로모-3-메틸뷰테인 (b가 m보다 알파벳 우선)',
      optionB: '2-메틸-3-브로모뷰테인 (알킬기를 앞에 배치)',
      correct: 'A',
      reason: '할로젠과 알킬기는 우선순위가 같으므로 번호가 동률일 때 영어 알파벳 순서(bromo → methyl)로 번호와 나열 순서를 결정합니다.'
    },
    guidedExample: {
      moleculeId: '2-bromo-3-methylbutane',
      formula: 'C5H11Br',
      koreanName: '2-브로모-3-메틸뷰테인',
      iupacName: '2-bromo-3-methylbutane',
      steps: [
        {
          label: '1. 주사슬 선택',
          question: '가장 긴 탄소 사슬의 길이는?',
          choices: [
            { text: '탄소 4개 (뷰테인)', isCorrect: true, feedback: '맞습니다! 브로민은 탄소가 아니므로 최장 사슬은 4개입니다.' },
            { text: '탄소 5개 (펜테인)', isCorrect: false, feedback: '탄소 4개 사슬에 메틸 가지 1개가 붙은 구조입니다.' }
          ]
        },
        {
          label: '2. 번호 매기기',
          question: '어느 쪽 끝을 1번으로 해야 하나요?',
          choices: [
            { text: 'Br이 2번, 메틸이 3번이 되도록 왼쪽부터', isCorrect: true, feedback: '정답입니다! (2,3) 동률이므로 알파벳이 빠른 bromo에 2번을 줍니다.' },
            { text: '메틸이 2번, Br이 3번이 되도록 오른쪽부터', isCorrect: false, feedback: 'm보다 b가 알파벳 순으로 앞섭니다.' }
          ]
        },
        {
          label: '3. 치환기 나열 순서',
          question: '이름을 쓸 때 어떤 치환기를 먼저 쓰나요?',
          choices: [
            { text: '브로모(bromo) → 메틸(methyl)', isCorrect: true, feedback: '정확합니다! 항상 영어 알파벳 순서대로 나열합니다.' },
            { text: '메틸(methyl) → 브로모(bromo)', isCorrect: false, feedback: '영어 알파벳 순서(b가 m보다 앞)를 따라야 합니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '완성된 이름은?',
          choices: [
            { text: '2-브로모-3-메틸뷰테인 (2-bromo-3-methylbutane)', isCorrect: true, feedback: '완벽합니다! 모든 숫자와 문자 사이에 하이픈을 넣습니다.' },
            { text: '3-브로모-2-메틸뷰테인', isCorrect: false, feedback: '2단계의 알파벳 우선 번호 부여를 반영해야 합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u4-q1',
        unitId: 4,
        moleculeId: '2-chloropropane',
        formula: 'C3H7Cl',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '2-클로로프로페인', iupacName: '2-chloropropane' },
          { id: 'b', koreanName: '1-클로로프로페인', iupacName: '1-chloropropane', wrongReason: '번호가 틀렸다 (말단이 아니라 가운데 2번 탄소에 Cl 결합)' },
          { id: 'c', koreanName: '2-클로로뷰테인', iupacName: '2-chlorobutane', wrongReason: '주사슬 길이가 틀렸다 (탄소 4개가 아니라 3개)' },
          { id: 'd', koreanName: '클로로에테인', iupacName: 'chloroethane', wrongReason: '주사슬 길이가 틀렸다 (탄소 2개가 아니라 3개)' }
        ],
        explanation: {
          parentChain: '탄소 3개 사슬(프로페인)입니다.',
          numbering: '염소가 중앙 2번 탄소에 결합되어 있습니다.',
          substituents: '2번 탄소에 클로로기(-Cl)가 결합되어 있습니다.',
          summary: '2-클로로프로페인 (2-chloropropane)'
        }
      },
      {
        id: 'u4-q2',
        unitId: 4,
        moleculeId: '1-bromobutane',
        formula: 'C4H9Br',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '4-브로모뷰테인', iupacName: '4-bromobutane', wrongReason: '번호가 최소가 아니다 (반대 끝에서 매겨 1번이 되어야 함)' },
          { id: 'b', koreanName: '1-브로모뷰테인', iupacName: '1-bromobutane' },
          { id: 'c', koreanName: '2-브로모뷰테인', iupacName: '2-bromobutane', wrongReason: '치환기 위치가 틀렸다 (내부가 아닌 말단 1번)' },
          { id: 'd', koreanName: '1-브로모프로페인', iupacName: '1-bromopropane', wrongReason: '주사슬 탄소 수를 잘못 셈 (탄소 3개가 아니라 4개)' }
        ],
        explanation: {
          parentChain: '탄소 4개 직선 사슬(뷰테인)입니다.',
          numbering: '브로민이 결합된 말단 탄소를 1번으로 지정합니다.',
          substituents: '1번 탄소에 브로모기(-Br)가 붙어 있습니다.',
          summary: '1-브로모뷰테인 (1-bromobutane)'
        }
      },
      {
        id: 'u4-q3',
        unitId: 4,
        moleculeId: '1,2-dichloroethane',
        formula: 'C2H4Cl2',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '1,1-다이클로로에테인', iupacName: '1,1-dichloroethane', wrongReason: '치환기 위치가 틀렸다 (같은 탄소가 아닌 1번·2번 각각 결합)' },
          { id: 'b', koreanName: '다이클로로메테인', iupacName: 'dichloromethane', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 1개가 아니라 2개)' },
          { id: 'c', koreanName: '1,2-다이클로로에테인', iupacName: '1,2-dichloroethane' },
          { id: 'd', koreanName: '클로로에테인', iupacName: 'chloroethane', wrongReason: '배수 접두어 누락 (염소 원자가 2개이므로 다이클로로)' }
        ],
        explanation: {
          parentChain: '탄소 2개 사슬(에테인)입니다.',
          numbering: '염소가 1번과 2번 탄소에 하나씩 결합되어 있습니다.',
          substituents: '1,2-다이클로로로 표기합니다.',
          summary: '1,2-다이클로로에테인 (1,2-dichloroethane)'
        }
      },
      {
        id: 'u4-q4',
        unitId: 4,
        moleculeId: '2-bromo-3-methylbutane',
        formula: 'C5H11Br',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '3-브로모-2-메틸뷰테인', iupacName: '3-bromo-2-methylbutane', wrongReason: '알파벳 우선 번호 위반 (bromo가 methyl보다 먼저 2번)' },
          { id: 'b', koreanName: '2-메틸-3-브로모뷰테인', iupacName: '2-methyl-3-bromobutane', wrongReason: '치환기 순서가 틀렸다 (알파벳 순으로 bromo가 앞)' },
          { id: 'c', koreanName: '2-브로모펜테인', iupacName: '2-bromopentane', wrongReason: '가지 구조를 직선 사슬로 오인함' },
          { id: 'd', koreanName: '2-브로모-3-메틸뷰테인', iupacName: '2-bromo-3-methylbutane' }
        ],
        explanation: {
          parentChain: '최장 사슬은 탄소 4개(뷰테인)입니다.',
          numbering: '번호가 (2,3)으로 동률이므로 알파벳이 앞서는 bromo에 2번을 줍니다.',
          substituents: '2번 브로모, 3번 메틸입니다.',
          summary: '2-브로모-3-메틸뷰테인 (2-bromo-3-methylbutane)'
        }
      }
    ]
  },
  {
    id: 5,
    title: '알코올과 에터',
    level: '핵심',
    tags: ['-OH (-올)', 'R-O-R\' (알콕시-)', '작용기 우선'],
    prefixSuffixTable: [
      { category: '알코올 접미어', term: '-ol (-올)', meaning: '-OH 하이드록시기', example: '에탄올 (ethanol)' },
      { category: '에터 접두어(C1)', term: 'methoxy- (메톡시-)', meaning: '-OCH₃ 치환기', example: '메톡시메테인' },
      { category: '에터 접두어(C2)', term: 'ethoxy- (에톡시-)', meaning: '-OCH₂CH₃ 치환기', example: '에톡시에테인' }
    ],
    structuredRules: [
      {
        title: '-OH 결합 탄소 포함 주사슬 원칙',
        rule: '알코올은 -OH가 결합된 탄소를 포함하는 가장 긴 사슬을 주사슬로 하고 끝의 -e를 -ol로 바꿉니다.',
        moleculeId: '2-methylpropan-2-ol',
        correctExample: '2-메틸프로판-2-올 (2-methylpropan-2-ol)',
        commonMistake: '뷰탄-2-올',
        mistakeReason: '총 탄소는 4개지만 한 줄로 이어지는 최장 사슬은 탄소 3개(프로판올) + 메틸 가지 1개입니다.'
      },
      {
        title: '에터의 체계적 알콕시 명명',
        rule: '에터(R-O-R\')는 긴 사슬을 모체 알케인으로 두고, 산소와 짧은 사슬(-OR)을 알콕시 접두어로 표기합니다.',
        moleculeId: 'ethoxyethane',
        correctExample: '에톡시에테인 (ethoxyethane)',
        commonMistake: '다이에틸산소',
        mistakeReason: 'IUPAC 체계명에서는 짧은 쪽+산소를 에톡시(ethoxy-) 치환기로 취급합니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '가운데 탄소에 -OH가 붙은 탄소 3개 알코올의 올바른 명칭은?',
      moleculeId: 'propan-2-ol',
      optionA: '프로판-2-올 (propan-2-ol)',
      optionB: '프로판올 (번호 생략)',
      correct: 'A',
      reason: '탄소 3개 알코올은 프로판-1-올과 프로판-2-올 두 가지 위치 이성질체가 존재하므로 위치 번호 2를 반드시 표기해야 합니다.'
    },
    guidedExample: {
      moleculeId: '2-methylpropan-2-ol',
      formula: 'C4H10O',
      koreanName: '2-메틸프로판-2-올',
      iupacName: '2-methylpropan-2-ol',
      steps: [
        {
          label: '1. 주사슬 선택',
          question: '-OH가 결합된 탄소를 포함하는 가장 긴 연속 사슬은?',
          choices: [
            { text: '탄소 3개 (프로판올)', isCorrect: true, feedback: '정답입니다! 세로 방향 또는 꺾인 방향으로 탄소 3개가 최장 사슬입니다.' },
            { text: '탄소 4개 (뷰탄올)', isCorrect: false, feedback: '중앙 탄소에 메틸기 3개가 갈라져 있어 4개를 한 줄로 이을 수 없습니다.' }
          ]
        },
        {
          label: '2. 번호 매기기',
          question: '-OH가 결합된 탄소의 번호는?',
          choices: [
            { text: '2번 탄소', isCorrect: true, feedback: '맞습니다! 프로페인 주사슬의 정중앙 2번 탄소입니다.' },
            { text: '1번 탄소', isCorrect: false, feedback: '말단 탄소가 아니라 중앙 탄소에 -OH가 붙어 있습니다.' }
          ]
        },
        {
          label: '3. 치환기 확인',
          question: '2번 탄소에 -OH 외에 추가로 붙어 있는 알킬기는?',
          choices: [
            { text: '메틸기 (-CH₃)', isCorrect: true, feedback: '정확합니다! 2-메틸 치환기입니다.' },
            { text: '없음', isCorrect: false, feedback: '주사슬 3개 탄소 외에 왼쪽으로 뻗은 탄소 1개 가지가 남아 있습니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '최종 체계명은?',
          choices: [
            { text: '2-메틸프로판-2-올 (2-methylpropan-2-ol)', isCorrect: true, feedback: '완벽합니다! 치환기와 작용기 위치를 모두 명확히 적었습니다.' },
            { text: '2-메틸프로판올', isCorrect: false, feedback: '-OH의 위치(1번인지 2번인지)를 반드시 표기해야 합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u5-q1',
        unitId: 5,
        moleculeId: 'ethanol',
        formula: 'C2H6O',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '에탄올', iupacName: 'ethanol' },
          { id: 'b', koreanName: '메탄올', iupacName: 'methanol', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 1개가 아니라 2개)' },
          { id: 'c', koreanName: '프로판-1-올', iupacName: 'propan-1-ol', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 3개가 아니라 2개)' },
          { id: 'd', koreanName: '메톡시메테인', iupacName: 'methoxymethane', wrongReason: '작용기가 틀렸다 (에터 -O-가 아니라 알코올 -OH)' }
        ],
        explanation: {
          parentChain: '탄소 2개 사슬에 -OH가 결합된 알코올입니다.',
          numbering: '탄소 2개 알코올은 항상 1번이므로 위치 번호를 생략합니다.',
          substituents: '하이드록시기(-OH)가 작용기입니다.',
          summary: '에탄올 (ethanol)'
        }
      },
      {
        id: 'u5-q2',
        unitId: 5,
        moleculeId: 'propan-2-ol',
        formula: 'C3H8O',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '프로판-1-올', iupacName: 'propan-1-ol', wrongReason: '-OH 위치가 틀렸다 (말단이 아닌 가운데 2번 탄소)' },
          { id: 'b', koreanName: '프로판-2-올', iupacName: 'propan-2-ol' },
          { id: 'c', koreanName: '뷰탄-2-올', iupacName: 'butan-2-ol', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 4개가 아니라 3개)' },
          { id: 'd', koreanName: '프로판온', iupacName: 'propanone', wrongReason: '작용기가 틀렸다 (C=O 케톤이 아니라 -OH 알코올)' }
        ],
        explanation: {
          parentChain: '탄소 3개 사슬(프로판올)입니다.',
          numbering: '-OH가 중앙 2번 탄소에 결합되어 있습니다.',
          substituents: '추가 알킬 가지가 없습니다.',
          summary: '프로판-2-올 (propan-2-ol)'
        }
      },
      {
        id: 'u5-q3',
        unitId: 5,
        moleculeId: '2-methylpropan-2-ol',
        formula: 'C4H10O',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '뷰탄-2-올', iupacName: 'butan-2-ol', wrongReason: '주사슬 구조가 틀렸다 (분지 구조이므로 3탄소 주사슬)' },
          { id: 'b', koreanName: '2-메틸프로판-1-올', iupacName: '2-methylpropan-1-ol', wrongReason: '-OH 위치가 틀렸다 (말단 1번이 아니라 중앙 2번)' },
          { id: 'c', koreanName: '2-메틸프로판-2-올', iupacName: '2-methylpropan-2-ol' },
          { id: 'd', koreanName: '2,2-다이메틸에탄올', iupacName: '2,2-dimethylethanol', wrongReason: '주사슬이 더 길다 (탄소 2개가 아니라 3개가 최장 사슬)' }
        ],
        explanation: {
          parentChain: '-OH 결합 탄소를 포함한 최장 사슬은 탄소 3개(프로판올)입니다.',
          numbering: '중앙 탄소가 2번이며 -OH와 메틸기가 모두 2번에 위치합니다.',
          substituents: '2번 탄소에 메틸기(-CH₃)가 결합해 있습니다.',
          summary: '2-메틸프로판-2-올 (2-methylpropan-2-ol)'
        }
      },
      {
        id: 'u5-q4',
        unitId: 5,
        moleculeId: 'ethoxyethane',
        formula: 'C4H10O',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '메톡시프로페인', iupacName: 'methoxypropane', wrongReason: '양쪽 사슬 길이가 틀렸다 (1+3이 아니라 2+2 대칭)' },
          { id: 'b', koreanName: '메톡시에테인', iupacName: 'methoxyethane', wrongReason: '치환기 탄소 수가 틀렸다 (메톡시가 아니라 에톡시)' },
          { id: 'c', koreanName: '뷰탄-1-올', iupacName: 'butan-1-ol', wrongReason: '작용기가 틀렸다 (알코올이 아니라 에터)' },
          { id: 'd', koreanName: '에톡시에테인 (다이에틸 에터)', iupacName: 'ethoxyethane' }
        ],
        explanation: {
          parentChain: '산소 양쪽에 탄소 2개 사슬이 연결되어 모체는 에테인입니다.',
          numbering: '단순 대칭 에터이므로 위치 번호 1은 생략합니다.',
          substituents: '-OCH₂CH₃ 기는 에톡시(ethoxy-) 접두어로 명명합니다.',
          summary: '에톡시에테인 (ethoxyethane)'
        }
      }
    ]
  },
  {
    id: 6,
    title: '알데하이드와 케톤',
    level: '핵심',
    tags: ['말단 -CHO (-알)', '내부 C=O (-온)', '카보닐 탄소'],
    prefixSuffixTable: [
      { category: '알데하이드', term: '-al (-알)', meaning: '말단 -CHO (항상 1번)', example: '프로판알 (propanal)' },
      { category: '케톤', term: '-one (-온)', meaning: '내부 C=O 카보닐기', example: '뷰탄-2-온 (butan-2-one)' }
    ],
    structuredRules: [
      {
        title: '알데하이드의 카보닐 탄소 1번 고정',
        rule: '알데하이드(-CHO)는 항상 사슬 끝에 오므로 카보닐 탄소를 1번으로 정하고, 이름에 번호 1을 생략합니다.',
        moleculeId: 'propanal',
        correctExample: '프로판알 (propanal)',
        commonMistake: '1-프로판알',
        mistakeReason: '알데하이드 작용기는 구조상 항상 1번 말단에만 위치하므로 1을 쓰지 않습니다.'
      },
      {
        title: '케톤의 최소 번호 부여',
        rule: '케톤은 카보닐 탄소가 가능한 가장 작은 번호를 받도록 사슬 끝에서 번호를 매깁니다.',
        moleculeId: 'butan-2-one',
        correctExample: '뷰탄-2-온 (butan-2-one)',
        commonMistake: '뷰탄-3-온 (butan-3-one)',
        mistakeReason: '오른쪽부터 매기면 3번이지만, 왼쪽부터 매기면 더 작은 2번을 받습니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '탄소 4개 사슬 내부에 C=O가 있는 아래 케톤의 올바른 명칭은?',
      moleculeId: 'butan-2-one',
      optionA: '뷰탄-2-온 (카보닐이 2번)',
      optionB: '뷰탄-3-온 (카보닐이 3번)',
      correct: 'A',
      reason: '카보닐 탄소에 가장 작은 위치 번호를 주어야 하므로 왼쪽 끝을 1번으로 매겨 뷰탄-2-온(butan-2-one)이 됩니다.'
    },
    guidedExample: {
      moleculeId: 'butan-2-one',
      formula: 'C4H8O',
      koreanName: '뷰탄-2-온',
      iupacName: 'butan-2-one',
      steps: [
        {
          label: '1. 작용기 구분',
          question: '카보닐기(C=O)가 사슬 내부에 있으므로 어떤 화합물인가요?',
          choices: [
            { text: '케톤 (-one / -온)', isCorrect: true, feedback: '정답입니다! 양쪽에 탄소가 연결된 내부 카보닐기는 케톤입니다.' },
            { text: '알데하이드 (-al / -알)', isCorrect: false, feedback: '알데하이드는 카보닐 탄소에 수소(-H)가 직접 붙은 말단 구조입니다.' }
          ]
        },
        {
          label: '2. 주사슬 선택',
          question: '카보닐 탄소를 포함한 주사슬의 탄소 수는?',
          choices: [
            { text: '탄소 4개 (뷰테인 모체)', isCorrect: true, feedback: '맞습니다! 카보닐 탄소도 반드시 주사슬 개수에 포함합니다.' },
            { text: '탄소 3개 (프로페인 모체)', isCorrect: false, feedback: '카보닐 탄소를 빼고 세면 안 됩니다. 총 4개입니다.' }
          ]
        },
        {
          label: '3. 번호 매기기',
          question: '카보닐 탄소의 최소 위치 번호는?',
          choices: [
            { text: '2번 탄소', isCorrect: true, feedback: '정확합니다! 왼쪽부터 1-2-3-4로 번호를 매깁니다.' },
            { text: '3번 탄소', isCorrect: false, feedback: '2번이 3번보다 작습니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '완성된 이름은?',
          choices: [
            { text: '뷰탄-2-온 (butan-2-one)', isCorrect: true, feedback: '완벽합니다! 모체 butane의 -e를 빼고 -2-one을 붙입니다.' },
            { text: '뷰탄알 (butanal)', isCorrect: false, feedback: '케톤 접미어 -온(-one)을 사용해야 합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u6-q1',
        unitId: 6,
        moleculeId: 'ethanal',
        formula: 'C2H4O',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '에탄알 (아세트알데하이드)', iupacName: 'ethanal' },
          { id: 'b', koreanName: '메탄알', iupacName: 'methanal', wrongReason: '카보닐 탄소를 포함하지 않고 셈 (총 탄소 2개)' },
          { id: 'c', koreanName: '에탄올', iupacName: 'ethanol', wrongReason: '접미어가 틀렸다 (-OH 알코올이 아니라 -CHO 알데하이드)' },
          { id: 'd', koreanName: '에탄산', iupacName: 'ethanoic acid', wrongReason: '작용기가 틀렸다 (-COOH가 아니라 -CHO)' }
        ],
        explanation: {
          parentChain: '카보닐 탄소를 포함해 탄소 2개인 알데하이드입니다.',
          numbering: '말단 카보닐 탄소가 항상 1번이므로 번호를 생략합니다.',
          substituents: '말단 -CHO 작용기입니다.',
          summary: '에탄알 (ethanal)'
        }
      },
      {
        id: 'u6-q2',
        unitId: 6,
        moleculeId: 'propanal',
        formula: 'C3H6O',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '프로판온', iupacName: 'propanone', wrongReason: '작용기 위치가 틀렸다 (내부 케톤이 아니라 말단 알데하이드)' },
          { id: 'b', koreanName: '프로판알', iupacName: 'propanal' },
          { id: 'c', koreanName: '에탄알', iupacName: 'ethanal', wrongReason: '주사슬 탄소 수가 틀렸다 (카보닐 포함 총 3개)' },
          { id: 'd', koreanName: '프로판-1-올', iupacName: 'propan-1-ol', wrongReason: '작용기가 틀렸다 (-OH가 아니라 -CHO)' }
        ],
        explanation: {
          parentChain: '카보닐 탄소를 포함해 총 탄소 3개인 알데하이드입니다.',
          numbering: '말단 카보닐 탄소를 1번으로 합니다.',
          substituents: '추가 치환기가 없습니다.',
          summary: '프로판알 (propanal)'
        }
      },
      {
        id: 'u6-q3',
        unitId: 6,
        moleculeId: 'propanone',
        formula: 'C3H6O',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '프로판알', iupacName: 'propanal', wrongReason: '작용기가 틀렸다 (말단 알데하이드가 아니라 내부 케톤)' },
          { id: 'b', koreanName: '프로판-2-올', iupacName: 'propan-2-ol', wrongReason: '작용기가 틀렸다 (단일결합 -OH가 아니라 이중결합 C=O)' },
          { id: 'c', koreanName: '프로판온 (아세톤)', iupacName: 'propanone' },
          { id: 'd', koreanName: '뷰탄-2-온', iupacName: 'butan-2-one', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 4개가 아니라 3개)' }
        ],
        explanation: {
          parentChain: '탄소 3개 사슬 내부에 카보닐기가 있는 가장 작은 케톤입니다.',
          numbering: '가운데 2번 외에 케톤이 될 수 없으므로 위치 번호 2를 생략할 수 있습니다.',
          substituents: '추가 치환기가 없습니다.',
          summary: '프로판온 (propanone, 관용명: 아세톤)'
        }
      },
      {
        id: 'u6-q4',
        unitId: 6,
        moleculeId: 'butan-2-one',
        formula: 'C4H8O',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '뷰탄알', iupacName: 'butanal', wrongReason: '작용기가 틀렸다 (말단이 아닌 내부 케톤)' },
          { id: 'b', koreanName: '뷰탄-3-온', iupacName: 'butan-3-one', wrongReason: '번호가 최소가 아니다 (3번 대신 2번 부여)' },
          { id: 'c', koreanName: '펜탄-2-온', iupacName: 'pentan-2-one', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 5개가 아니라 4개)' },
          { id: 'd', koreanName: '뷰탄-2-온', iupacName: 'butan-2-one' }
        ],
        explanation: {
          parentChain: '카보닐기를 포함한 탄소 4개 케톤입니다.',
          numbering: '카보닐 탄소가 2번이 되도록 왼쪽부터 번호를 매깁니다.',
          substituents: '추가 치환기가 없습니다.',
          summary: '뷰탄-2-온 (butan-2-one)'
        }
      }
    ]
  },
  {
    id: 7,
    title: '카복실산과 유도체',
    level: '심화',
    tags: ['-COOH (-산)', '에스터 (-오에이트)', '아마이드'],
    prefixSuffixTable: [
      { category: '카복실산', term: '-oic acid (-산)', meaning: '-COOH 작용기', example: '에탄산 (ethanoic acid)' },
      { category: '에스터', term: '알킬 ...-oate', meaning: '-COOR 작용기', example: '메틸 에탄오에이트' },
      { category: '1차 아마이드', term: '-amide (-아마이드)', meaning: '-CONH₂ 작용기', example: '에탄아마이드' }
    ],
    structuredRules: [
      {
        title: '에스터의 앞·뒤 사슬 구분',
        rule: '에스터는 단일결합 산소(-O-)에 붙은 알킬기를 앞에 쓰고, 카보닐기(C=O)가 포함된 쪽을 -oate로 뒤에 씁니다.',
        moleculeId: 'methyl_ethanoate',
        correctExample: '메틸 에탄오에이트 (methyl ethanoate)',
        commonMistake: '에틸 메탄오에이트',
        mistakeReason: '카보닐 쪽 탄소가 2개(에탄오에이트)이고, -O- 쪽 탄소가 1개(메틸)입니다. 두 쪽을 거꾸로 읽었습니다.'
      },
      {
        title: '아마이드와 아민의 구분',
        rule: '질소(-NH₂)가 카보닐 탄소(C=O)에 직접 붙어 있으면 아민이 아니라 아마이드(-amide)입니다.',
        moleculeId: 'ethanamide',
        correctExample: '에탄아마이드 (ethanamide)',
        commonMistake: '에탄아민',
        mistakeReason: 'C=O 결합이 존재하므로 아민이 아닌 카복실산 유도체인 아마이드로 명명해야 합니다.'
      }
    ],
    comparisonQuiz: {
      prompt: '아래 에스터 구조에서 카보닐(C=O) 쪽과 -O- 쪽을 올바르게 읽은 명칭은?',
      moleculeId: 'methyl_ethanoate',
      optionA: '메틸 에탄오에이트 (methyl ethanoate)',
      optionB: '에틸 메탄오에이트 (ethyl methanoate)',
      correct: 'A',
      reason: '단일결합 산소(-O-) 옆은 탄소 1개(메틸), 이중결합 산소(C=O)를 포함한 쪽은 탄소 2개(에탄오에이트)입니다.'
    },
    guidedExample: {
      moleculeId: 'methyl_ethanoate',
      formula: 'C3H6O2',
      koreanName: '메틸 에탄오에이트',
      iupacName: 'methyl ethanoate',
      steps: [
        {
          label: '1. 작용기 확인',
          question: 'C=O와 -O-R 구조가 연결된 작용기는 무엇인가요?',
          choices: [
            { text: '에스터 (-oate)', isCorrect: true, feedback: '맞습니다! 카복실산과 알코올이 축합된 에스터 구조입니다.' },
            { text: '에터 (alkoxy-)', isCorrect: false, feedback: '산소 옆 탄소에 C=O 이중결합이 있으므로 에터가 아닙니다.' }
          ]
        },
        {
          label: '2. -O- 쪽 알킬기',
          question: '단일결합 산소(-O-)의 오른쪽에 붙은 알킬기는?',
          choices: [
            { text: '메틸 (methyl)', isCorrect: true, feedback: '정답입니다! 탄소 1개이므로 앞에 메틸(methyl)을 씁니다.' },
            { text: '에틸 (ethyl)', isCorrect: false, feedback: '산소 오른쪽 끝은 탄소 1개만 연결되어 있습니다.' }
          ]
        },
        {
          label: '3. 카보닐 쪽 모체',
          question: '카보닐 탄소를 포함한 왼쪽 사슬의 탄소 수는?',
          choices: [
            { text: '탄소 2개 (에탄오에이트)', isCorrect: true, feedback: '정확합니다! 카보닐 탄소(1번) + 왼쪽 탄소(2번)입니다.' },
            { text: '탄소 1개 (메탄오에이트)', isCorrect: false, feedback: '카보닐 탄소 왼쪽에 메틸 탄소가 하나 더 붙어 있습니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '올바른 에스터 IUPAC 명칭은?',
          choices: [
            { text: '메틸 에탄오에이트 (methyl ethanoate)', isCorrect: true, feedback: '완벽합니다! 앞 알킬기와 뒤 모체 사이를 띄어 씁니다.' },
            { text: '에탄오에이트 메틸', isCorrect: false, feedback: '영어 IUPAC 어순에 따라 알킬기(methyl)를 먼저 씁니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u7-q1',
        unitId: 7,
        moleculeId: 'ethanoic_acid',
        formula: 'C2H4O2',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '에탄산 (아세트산)', iupacName: 'ethanoic acid' },
          { id: 'b', koreanName: '메탄산', iupacName: 'methanoic acid', wrongReason: '카복실 탄소를 포함하지 않고 셈 (총 탄소 2개)' },
          { id: 'c', koreanName: '에탄알', iupacName: 'ethanal', wrongReason: '작용기가 틀렸다 (-CHO가 아니라 -COOH)' },
          { id: 'd', koreanName: '에탄올', iupacName: 'ethanol', wrongReason: '작용기가 틀렸다 (C=O가 있는 카복실산)' }
        ],
        explanation: {
          parentChain: '카복실 탄소를 포함해 총 탄소 2개인 카복실산입니다.',
          numbering: '-COOH 탄소가 항상 1번입니다.',
          substituents: '카복실기(-COOH)가 작용기입니다.',
          summary: '에탄산 (ethanoic acid, 관용명: 아세트산)'
        }
      },
      {
        id: 'u7-q2',
        unitId: 7,
        moleculeId: 'propanoic_acid',
        formula: 'C3H6O2',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '에탄산', iupacName: 'ethanoic acid', wrongReason: '주사슬 탄소 수를 1개 적게 셈 (총 3개)' },
          { id: 'b', koreanName: '프로판산', iupacName: 'propanoic acid' },
          { id: 'c', koreanName: '뷰탄산', iupacName: 'butanoic acid', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 4개가 아니라 3개)' },
          { id: 'd', koreanName: '프로판알', iupacName: 'propanal', wrongReason: '작용기가 틀렸다 (-CHO가 아니라 -COOH)' }
        ],
        explanation: {
          parentChain: '카복실 탄소를 포함하여 연속된 탄소가 3개입니다.',
          numbering: '카복실 탄소를 1번으로 합니다.',
          substituents: '추가 치환기가 없습니다.',
          summary: '프로판산 (propanoic acid)'
        }
      },
      {
        id: 'u7-q3',
        unitId: 7,
        moleculeId: 'methyl_ethanoate',
        formula: 'C3H6O2',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '에틸 메탄오에이트', iupacName: 'ethyl methanoate', wrongReason: '에스터 양쪽 사슬을 거꾸로 읽었다' },
          { id: 'b', koreanName: '프로판산', iupacName: 'propanoic acid', wrongReason: '작용기가 틀렸다 (-COOH가 아니라 에스터 -COOCH₃)' },
          { id: 'c', koreanName: '메틸 에탄오에이트 (아세트산 메틸)', iupacName: 'methyl ethanoate' },
          { id: 'd', koreanName: '메톡시메테인', iupacName: 'methoxymethane', wrongReason: '작용기가 틀렸다 (C=O가 있는 에스터)' }
        ],
        explanation: {
          parentChain: '카보닐기를 포함한 사슬이 탄소 2개이므로 에탄오에이트입니다.',
          numbering: '카보닐 탄소가 1번입니다.',
          substituents: '단일결합 산소에 메틸기가 붙어 앞에 메틸을 씁니다.',
          summary: '메틸 에탄오에이트 (methyl ethanoate)'
        }
      },
      {
        id: 'u7-q4',
        unitId: 7,
        moleculeId: 'ethanamide',
        formula: 'C2H5NO',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '에탄아민', iupacName: 'ethanamine', wrongReason: '작용기 오인 (C=O가 있으므로 아민이 아니라 아마이드)' },
          { id: 'b', koreanName: '메탄아마이드', iupacName: 'methanamide', wrongReason: '카보닐 탄소를 빼고 셈 (총 탄소 2개)' },
          { id: 'c', koreanName: '에탄나이트릴', iupacName: 'ethanenitrile', wrongReason: '작용기가 틀렸다 (-C≡N이 아니라 -CONH₂)' },
          { id: 'd', koreanName: '에탄아마이드', iupacName: 'ethanamide' }
        ],
        explanation: {
          parentChain: '카보닐 탄소를 포함해 탄소 2개인 아마이드입니다.',
          numbering: '카보닐 탄소가 1번입니다.',
          substituents: '카보닐 탄소에 -NH₂가 결합된 1차 아마이드입니다.',
          summary: '에탄아마이드 (ethanamide)'
        }
      }
    ]
  },
  {
    id: 8,
    title: '아민 및 질소 화합물',
    level: '심화',
    tags: ['-NH₂ (-아민)', '-C≡N (-나이트릴)', '탄소 수 포함'],
    prefixSuffixTable: [
      { category: '아민 접미어', term: '-amine (-아민)', meaning: '-NH₂ 아미노기', example: '에탄아민 (ethanamine)' },
      { category: '나이트릴 접미어', term: '-nitrile (-나이트릴)', meaning: '-C≡N (탄소 1번 포함)', example: '에탄나이트릴 (ethanenitrile)' }
    ],
    structuredRules: [
      {
        title: '나이트릴(-C≡N)의 탄소 수 포함 규칙',
        rule: '나이트릴 명명 시 삼중결합(-C≡N)에 속한 탄소를 반드시 1번 탄소로 포함하고, 알케인 끝의 -e를 지우지 않고 -nitrile을 붙입니다.',
        moleculeId: 'ethanenitrile',
        correctExample: '에탄나이트릴 (ethanenitrile)',
        commonMistake: '메탄나이트릴',
        mistakeReason: 'H₃C-의 탄소 1개와 -C≡N의 탄소 1개를 합쳐 총 탄소 2개(ethane)입니다.'
      },
      {
        title: '탄소 3개 이상 아민의 위치 번호 표기',
        rule: '탄소 3개 이상 1차 아민은 -NH₂가 붙은 탄소 번호를 반드시 표기합니다.',
        moleculeId: 'propan-2-amine',
        correctExample: '프로판-2-아민 (propan-2-amine)',
        commonMistake: '프로판아민',
        mistakeReason: '프로판-1-아민과 프로판-2-아민이 다르므로 위치 번호 2를 명시해야 합니다.'
      }
    ],
    comparisonQuiz: {
      prompt: 'H₃C-C≡N 구조의 올바른 주사슬 탄소 수와 이름은 어느 쪽인가요?',
      moleculeId: 'ethanenitrile',
      optionA: '에탄나이트릴 (작용기 탄소 포함 총 2개)',
      optionB: '메탄나이트릴 (메틸기 탄소만 세어 1개)',
      correct: 'A',
      reason: '나이트릴의 -C≡N 탄소도 주사슬 1번 탄소에 포함되므로 총 탄소 2개인 에탄나이트릴(ethanenitrile)입니다.'
    },
    guidedExample: {
      moleculeId: 'ethanenitrile',
      formula: 'C2H3N',
      koreanName: '에탄나이트릴',
      iupacName: 'ethanenitrile',
      steps: [
        {
          label: '1. 작용기 확인',
          question: '탄소와 질소가 삼중결합(-C≡N)을 이룬 작용기는?',
          choices: [
            { text: '나이트릴 (-nitrile)', isCorrect: true, feedback: '정답입니다! -C≡N은 나이트릴 작용기입니다.' },
            { text: '아민 (-amine)', isCorrect: false, feedback: '아민은 단일결합 C-NH₂ 구조입니다.' }
          ]
        },
        {
          label: '2. 주사슬 탄소 수',
          question: '-C≡N의 탄소를 포함한 총 탄소 개수는?',
          choices: [
            { text: '탄소 2개 (ethane)', isCorrect: true, feedback: '맞습니다! 1번(C≡N)과 2번(CH₃) 총 2개입니다.' },
            { text: '탄소 1개 (methane)', isCorrect: false, feedback: '작용기 안의 탄소도 주사슬에 포함해야 합니다.' }
          ]
        },
        {
          label: '3. 번호 표기 여부',
          question: '말단 -C≡N의 위치 번호 1을 이름에 적어야 하나요?',
          choices: [
            { text: '생략한다 (항상 1번 말단)', isCorrect: true, feedback: '정확합니다! 나이트릴 탄소는 항상 1번이므로 생략합니다.' },
            { text: '1-을 반드시 적는다', isCorrect: false, feedback: '알데하이드·카복실산과 마찬가지로 1번 고정이므로 생략합니다.' }
          ]
        },
        {
          label: '4. 최종 명명',
          question: '최종 IUPAC 명칭은?',
          choices: [
            { text: '에탄나이트릴 (ethanenitrile)', isCorrect: true, feedback: '완벽합니다! 영문 표기 시 ethane의 e를 유지하고 nitrile을 붙입니다.' },
            { text: '에탄아민 (ethanamine)', isCorrect: false, feedback: '접미어 -nitrile을 사용해야 합니다.' }
          ]
        }
      ]
    },
    questions: [
      {
        id: 'u8-q1',
        unitId: 8,
        moleculeId: 'methanamine',
        formula: 'CH5N',
        correctOptionId: 'a',
        options: [
          { id: 'a', koreanName: '메탄아민 (메틸아민)', iupacName: 'methanamine' },
          { id: 'b', koreanName: '에탄아민', iupacName: 'ethanamine', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 2개가 아니라 1개)' },
          { id: 'c', koreanName: '메탄아마이드', iupacName: 'methanamide', wrongReason: '작용기 오인 (C=O가 없는 아민 구조)' },
          { id: 'd', koreanName: '메탄올', iupacName: 'methanol', wrongReason: '작용기 오인 (-OH가 아니라 -NH₂)' }
        ],
        explanation: {
          parentChain: '탄소 1개에 -NH₂가 결합된 1차 아민입니다.',
          numbering: '탄소 1개이므로 위치 번호가 필요 없습니다.',
          substituents: '아미노기(-NH₂) 1개가 결합해 있습니다.',
          summary: '메탄아민 (methanamine)'
        }
      },
      {
        id: 'u8-q2',
        unitId: 8,
        moleculeId: 'ethanamine',
        formula: 'C2H7N',
        correctOptionId: 'b',
        options: [
          { id: 'a', koreanName: '메탄아민', iupacName: 'methanamine', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 1개가 아니라 2개)' },
          { id: 'b', koreanName: '에탄아민 (에틸아민)', iupacName: 'ethanamine' },
          { id: 'c', koreanName: '에탄아마이드', iupacName: 'ethanamide', wrongReason: '작용기 오인 (카보닐기 C=O가 없음)' },
          { id: 'd', koreanName: '에탄나이트릴', iupacName: 'ethanenitrile', wrongReason: '결합 차수 오인 (삼중결합 -C≡N이 아님)' }
        ],
        explanation: {
          parentChain: '탄소 2개 사슬에 -NH₂가 결합된 1차 아민입니다.',
          numbering: '어느 탄소에 붙어도 1번이므로 번호를 생략합니다.',
          substituents: '아미노기(-NH₂)가 작용기입니다.',
          summary: '에탄아민 (ethanamine)'
        }
      },
      {
        id: 'u8-q3',
        unitId: 8,
        moleculeId: 'propan-2-amine',
        formula: 'C3H9N',
        correctOptionId: 'c',
        options: [
          { id: 'a', koreanName: '프로판-1-아민', iupacName: 'propan-1-amine', wrongReason: '위치 번호가 틀렸다 (말단이 아니라 중앙 2번 탄소)' },
          { id: 'b', koreanName: '프로판-2-올', iupacName: 'propan-2-ol', wrongReason: '작용기가 틀렸다 (-OH가 아니라 -NH₂)' },
          { id: 'c', koreanName: '프로판-2-아민', iupacName: 'propan-2-amine' },
          { id: 'd', koreanName: '에탄아민', iupacName: 'ethanamine', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 2개가 아니라 3개)' }
        ],
        explanation: {
          parentChain: '탄소 3개 사슬(프로판아민)입니다.',
          numbering: '-NH₂가 중앙 2번 탄소에 결합되어 있습니다.',
          substituents: '2번 탄소에 아미노기(-NH₂)가 결합해 있습니다.',
          summary: '프로판-2-아민 (propan-2-amine)'
        }
      },
      {
        id: 'u8-q4',
        unitId: 8,
        moleculeId: 'ethanenitrile',
        formula: 'C2H3N',
        correctOptionId: 'd',
        options: [
          { id: 'a', koreanName: '메탄나이트릴', iupacName: 'methanenitrile', wrongReason: '주사슬 오류 (-C≡N 탄소를 포함해 총 2개)' },
          { id: 'b', koreanName: '에탄아민', iupacName: 'ethanamine', wrongReason: '작용기 오인 (-NH₂가 아니라 삼중결합 -C≡N)' },
          { id: 'c', koreanName: '프로판나이트릴', iupacName: 'propanenitrile', wrongReason: '주사슬 탄소 수가 틀렸다 (탄소 3개가 아니라 2개)' },
          { id: 'd', koreanName: '에탄나이트릴 (아세토나이트릴)', iupacName: 'ethanenitrile' }
        ],
        explanation: {
          parentChain: '-C≡N의 탄소를 포함해 총 탄소 2개이므로 에탄나이트릴입니다.',
          numbering: '질소와 삼중결합한 탄소가 항상 1번입니다.',
          substituents: '-C≡N 나이트릴 작용기를 포함합니다.',
          summary: '에탄나이트릴 (ethanenitrile)'
        }
      }
    ]
  }
];
