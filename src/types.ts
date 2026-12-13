export type LanguageMode = 'ko' | 'en' | 'mixed';
export type MistakeCategory = '주사슬' | '번호' | '접두어' | '접미어' | '표기';
export type UnitActivityMode = 'concept' | 'typing' | 'quiz' | 'advanced';

export interface PrefixSuffixItem {
  category: string;
  term: string;
  meaning: string;
  example: string;
}

export interface StructuredRule {
  title: string;
  rule: string;
  moleculeId: string;
  correctExample: string;
  commonMistake: string;
  mistakeReason: string;
}

export interface ComparisonQuiz {
  prompt: string;
  moleculeId: string;
  optionA: string;
  optionB: string;
  correct: 'A' | 'B';
  reason: string;
}

export interface GuidedStep {
  label: string;
  question: string;
  choices: {
    text: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface GuidedExample {
  moleculeId: string;
  formula: string;
  koreanName: string;
  iupacName: string;
  steps: GuidedStep[];
}

export interface QuizOption {
  id: string;
  koreanName: string;
  iupacName: string;
  wrongReason?: string;
}

export interface QuizQuestion {
  id: string;
  unitId: number;
  moleculeId: string;
  formula: string;
  correctOptionId: string;
  options: QuizOption[];
  explanation: {
    parentChain: string;
    numbering: string;
    substituents: string;
    summary: string;
  };
  /** 이름이 아니라 작용기를 묻는 문제에만 있다. */
  group?: {
    kind: 'main' | 'role';
    /** 바탕이 된 이름 맞히기 문제. 북마크와 복습은 이 문제로 기록한다. */
    baseId: string;
    /** 물어보는 이름 조각의 순번 */
    piece: number;
    reason: string;
    name: string;
  };
}

export interface UnitData {
  id: number;
  title: string;
  level: '기초' | '핵심' | '심화';
  tags: string[];
  prefixSuffixTable: PrefixSuffixItem[];
  structuredRules: StructuredRule[];
  comparisonQuiz: ComparisonQuiz;
  guidedExample: GuidedExample;
  questions: QuizQuestion[];
}

export interface UnitProgress {
  unitId: number;
  conceptRead: boolean;
  typingCompleted: boolean;
  typingProgress: number;
  quizBestScore: number | null;
  advancedBestScore: number | null;
  wrongQuestionIds: string[];
  updatedAt: string;
}

export interface LastSessionState {
  unitId: number;
  mode: UnitActivityMode;
  questionIndex: number;
  /** 중간에 나갔다 돌아와도 앞 문항 답안이 유지되도록 함께 저장한다. */
  /** 문제 은행에서 뽑은 이번 회차의 문항 */
  questionIds?: string[];
  quizAnswers?: Record<string, string>;
  advAnswers?: Record<string, AdvancedAnswer>;
  updatedAt: string;
}

export interface MistakeRecord {
  questionId: string;
  unitId: number;
  category: MistakeCategory;
  count: number;
  /** 이후 직접 써서 맞힌 문항. 복습 추천에서 제외한다. */
  resolved?: boolean;
  lastInput: string;
  updatedAt: string;
}

export interface AnswerEvaluation {
  status: 'exact' | 'format-warning' | 'wrong';
  recommended: string;
  message: string;
  mistakeCategory?: MistakeCategory;
  /** 정답이지만 현재 연습 언어가 아닌 경우. 오답으로 기록하지 않는다. */
  wrongLanguage?: boolean;
}

export interface AdvancedAnswer {
  input: string;
  evaluation: AnswerEvaluation;
}
