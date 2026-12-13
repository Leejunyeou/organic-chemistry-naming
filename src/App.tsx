import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Modal } from './components.tsx';
import { CHEMISTRY_UNITS } from './data/course.ts';
import { drawSet, SET_SIZE, shuffle } from './draw.ts';
import { evaluateUserAnswer, MISTAKE_RULE_GUIDE } from './grading.ts';
import {
  IconArrowLeft,
  IconBookmark,
  IconBookOpen,
  IconCheck,
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconKeyboard,
  IconListChecks,
  IconPlay,
  IconRotateCcw,
  IconTrash,
  IconXCircle,
  SiteMark
} from './icons.tsx';
import { UnitSelect } from './UnitSelect.tsx';
import { FormulaDisplay, MoleculeRenderer } from './Molecule.tsx';
import { pageFromHash, parseHash, toHash, type ViewMode } from './routes.ts';
import { AdvancedScreen } from './screens/AdvancedScreen.tsx';
import { mixGroupQuestions, toGroupQuestion } from './data/groupQuestions.ts';
import { DeepConcepts } from './screens/DeepConcepts.tsx';
import { GroupLesson } from './screens/GroupLesson.tsx';
import { TypingScreen } from './screens/TypingScreen.tsx';
import { QuizScreen } from './screens/QuizScreen.tsx';
import { ReviewScreen } from './screens/ReviewScreen.tsx';
import { SavedScreen } from './screens/SavedScreen.tsx';
import { ResultScreen } from './screens/ResultScreen.tsx';
import { DRAWN_KEY, LANGUAGE_KEY, MISTAKE_KEY, safeLoad, safeSave, SESSION_KEY, STORAGE_KEY } from './storage.ts';
import type {
  AdvancedAnswer,
  AnswerEvaluation,
  LanguageMode,
  LastSessionState,
  MistakeCategory,
  MistakeRecord,
  QuizQuestion,
  UnitActivityMode,
  UnitData,
  UnitProgress
} from './types.ts';

const CONCEPT_SECTIONS = [
  ['sec-groups', '1. 작용기와 치환기'],
  ['sec-rules', '2. 핵심 규칙'],
  ['sec-compare', '3. 비교 문제'],
  ['sec-affixes', '4. 접두어·접미어'],
  ['sec-guided', '5. 단계별 풀이'],
  ['sec-deep', '6. 심화 개념'],
  ['sec-checks', '7. 심화 확인']
];

const scrollToTop = () => window.scrollTo({ top: 0 });

// 터치 기기에서는 화면 키보드가 분자 구조를 가리므로 자동으로 초점을 주지 않는다.
const focusInput = (input: HTMLInputElement | null) => {
  if (window.matchMedia('(pointer: fine)').matches) input?.focus({ preventScroll: true });
};

// 원본 데이터는 정답이 항상 1→2→3→4번 순서라서 풀 때마다 보기를 섞는다.
// 역할을 묻는 문제는 보기가 늘 같으므로 순서를 고정한다.
const withShuffledOptions = (questions: QuizQuestion[]): QuizQuestion[] =>
  questions.map((q) => (q.group?.kind === 'role' ? q : { ...q, options: shuffle(q.options) }));

// 한글 조합 중 Enter, 길게 누른 키, 다른 버튼·링크 위의 키 입력은 단축키로 처리하지 않는다.
const shouldIgnoreKey = (e: KeyboardEvent): boolean =>
  e.isComposing ||
  e.repeat ||
  e.metaKey ||
  e.ctrlKey ||
  e.altKey ||
  (e.target instanceof Element &&
    e.target.closest('select') !== null) ||
  (e.key === 'Enter' && e.target instanceof Element && e.target.closest('button:not([data-next]), a') !== null);

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>(() => pageFromHash(window.location.hash));
  const [selectedUnitId, setSelectedUnitId] = useState<number>(1);
  const [languageMode, setLanguageMode] = useState<LanguageMode>(() => safeLoad<LanguageMode>(LANGUAGE_KEY, 'mixed'));
  const [progressMap, setProgressMap] = useState<Record<number, UnitProgress>>(() =>
    safeLoad(STORAGE_KEY, {})
  );
  const [lastSession, setLastSession] = useState<LastSessionState | null>(() => safeLoad(SESSION_KEY, null));
  const [mistakes, setMistakes] = useState<MistakeRecord[]>(() => safeLoad(MISTAKE_KEY, []));

  // 모달 상태
  const [zoomModal, setZoomModal] = useState<{ moleculeId: string; showNumbers: boolean } | null>(null);
  const [resetModalMode, setResetModalMode] = useState<'none' | 'all' | 'unit'>('none');

  // 개념 학습 인터랙티브 상태
  const [showConceptNumbers, setShowConceptNumbers] = useState<boolean>(true);
  const [compareAnswer, setCompareAnswer] = useState<'A' | 'B' | null>(null);
  const [guidedStepIdx, setGuidedStepIdx] = useState<number>(0);
  const [guidedFeedback, setGuidedFeedback] = useState<{ text: string; isCorrect: boolean } | null>(null);
  const [guidedCompleted, setGuidedCompleted] = useState<boolean>(false);

  // 타자 학습실 상태
  const [typingIndex, setTypingIndex] = useState<number>(0);
  const [typingCompletedView, setTypingCompletedView] = useState<boolean>(false);

  // 객관식 퀴즈 상태
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isRetryWrongMode, setIsRetryWrongMode] = useState<boolean>(false);
  const [showQuizNumbers, setShowQuizNumbers] = useState<boolean>(false);

  // 심화 테스트 상태
  const [advQuestions, setAdvQuestions] = useState<QuizQuestion[]>([]);
  const [advIndex, setAdvIndex] = useState<number>(0);
  const [advInput, setAdvInput] = useState<string>('');
  const [advEval, setAdvEval] = useState<AnswerEvaluation | null>(null);
  const [advNotice, setAdvNotice] = useState<AnswerEvaluation | null>(null);
  const [advUserAnswers, setAdvUserAnswers] = useState<Record<string, AdvancedAnswer>>({});
  const [advRetryMode, setAdvRetryMode] = useState<boolean>(false);
  const advInputRef = useRef<HTMLInputElement>(null);

  const currentUnit = useMemo(
    () => CHEMISTRY_UNITS.find((u) => u.id === selectedUnitId) || CHEMISTRY_UNITS[0],
    [selectedUnitId]
  );

  const allQuestionsMap = useMemo(() => {
    const map: Record<string, QuizQuestion> = {};
    CHEMISTRY_UNITS.forEach((u) => u.questions.forEach((q) => (map[q.id] = q)));
    return map;
  }, []);

  const getOrCreateProgress = (
    prev: Record<number, UnitProgress>,
    unitId: number
  ): UnitProgress => {
    return (
      prev[unitId] || {
        unitId,
        conceptRead: false,
        typingCompleted: false,
        typingProgress: 0,
        quizBestScore: null,
        advancedBestScore: null,
        wrongQuestionIds: [],
        updatedAt: new Date().toISOString()
      }
    );
  };

  const updateSession = useCallback(
    (
      unitId: number,
      mode: UnitActivityMode,
      questionIndex = 0,
      extra: Pick<LastSessionState, 'questionIds' | 'quizAnswers' | 'advAnswers'> = {}
    ) => {
      const next: LastSessionState = {
        unitId,
        mode,
        questionIndex,
        ...extra,
        updatedAt: new Date().toISOString()
      };
      setLastSession(next);
      safeSave(SESSION_KEY, next);
    },
    []
  );

  const recordMistake = useCallback(
    (questionId: string, unitId: number, category: MistakeCategory, lastInput: string) => {
      setMistakes((prev) => {
        const idx = prev.findIndex((m) => m.questionId === questionId && m.category === category);
        let next: MistakeRecord[];
        if (idx >= 0) {
          next = prev.map((m, i) =>
            i === idx
              ? { ...m, count: m.count + 1, resolved: false, lastInput, updatedAt: new Date().toISOString() }
              : m
          );
        } else {
          next = [
            ...prev,
            { questionId, unitId, category, count: 1, lastInput, updatedAt: new Date().toISOString() }
          ];
        }
        safeSave(MISTAKE_KEY, next);
        return next;
      });
    },
    []
  );

  // 기록 초기화 (전체 / 단원별)
  const handleConfirmResetAll = () => {
    setProgressMap({});
    setLastSession(null);
    setMistakes([]);
    safeSave(STORAGE_KEY, null);
    safeSave(SESSION_KEY, null);
    safeSave(MISTAKE_KEY, null);
    safeSave(DRAWN_KEY, null);
    setResetModalMode('none');
  };

  const handleConfirmResetUnit = (unitId: number) => {
    setProgressMap((prev) => {
      const next = { ...prev };
      delete next[unitId];
      safeSave(STORAGE_KEY, next);
      return next;
    });
    setMistakes((prev) => {
      const next = prev.filter((m) => m.unitId !== unitId);
      safeSave(MISTAKE_KEY, next);
      return next;
    });
    if (lastSession?.unitId === unitId) {
      setLastSession(null);
      safeSave(SESSION_KEY, null);
    }
    setResetModalMode('none');
  };

  // 네비게이션 핸들러
  const handleOpenConcept = (unitId: number) => {
    setSelectedUnitId(unitId);
    setCompareAnswer(null);
    setGuidedStepIdx(0);
    setGuidedFeedback(null);
    setGuidedCompleted(false);
    setShowConceptNumbers(true);
    setViewMode('concept');
    updateSession(unitId, 'concept', 0);

    setProgressMap((prev) => {
      const existing = getOrCreateProgress(prev, unitId);
      const updated = {
        ...prev,
        [unitId]: { ...existing, conceptRead: true, updatedAt: new Date().toISOString() }
      };
      safeSave(STORAGE_KEY, updated);
      return updated;
    });
    scrollToTop();
  };

  const handleStartTyping = (unitId: number, startIndex = 0) => {
    const unit = CHEMISTRY_UNITS.find((u) => u.id === unitId) || CHEMISTRY_UNITS[0];
    const safeIdx = startIndex >= 0 && startIndex < unit.questions.length ? startIndex : 0;
    setSelectedUnitId(unitId);
    setTypingIndex(safeIdx);
    setTypingCompletedView(false);
    setViewMode('typing');
    updateSession(unitId, 'typing', safeIdx);
    scrollToTop();
  };

  /** 이미 나온 문제를 활동·단원별로 기억해 두고 새 회차를 뽑는다. */
  const draw = (mode: 'quiz' | 'advanced', unit: UnitData): QuizQuestion[] => {
    const history = safeLoad<Record<string, string[]>>(DRAWN_KEY, {});
    const key = `${mode}-${unit.id}`;
    const { set, drawn } = drawSet(unit.questions, history[key] ?? []);
    safeSave(DRAWN_KEY, { ...history, [key]: drawn });
    return set;
  };

  const handleStartQuiz = (
    unitId: number,
    customQuestions?: QuizQuestion[],
    retryMode = false,
    startIndex = 0,
    savedAnswers: Record<string, string> = {}
  ) => {
    const unit = CHEMISTRY_UNITS.find((u) => u.id === unitId) || CHEMISTRY_UNITS[0];
    const qList = customQuestions && customQuestions.length > 0 ? customQuestions : mixGroupQuestions(draw('quiz', unit));
    // 앞 문항 답안이 모두 남아 있을 때만 중간부터 이어서 푼다.
    const canResume = startIndex < qList.length && qList.slice(0, startIndex).every((q) => savedAnswers[q.id]);
    const safeIdx = canResume ? startIndex : 0;
    const answers = canResume ? savedAnswers : {};
    setSelectedUnitId(unitId);
    setActiveQuestions(withShuffledOptions(qList));
    setCurrentQuestionIndex(safeIdx);
    setSelectedOptionId(null);
    setUserAnswers(answers);
    setIsRetryWrongMode(retryMode);
    setShowQuizNumbers(false);
    setViewMode('quiz');
    if (!retryMode) updateSession(unitId, 'quiz', safeIdx, { questionIds: qList.map((q) => q.id), quizAnswers: answers });
    scrollToTop();
  };

  const handleStartAdvanced = (
    unitId: number,
    customQuestions?: QuizQuestion[],
    retryMode = false,
    startIndex = 0,
    savedAnswers: Record<string, AdvancedAnswer> = {}
  ) => {
    const unit = CHEMISTRY_UNITS.find((u) => u.id === unitId) || CHEMISTRY_UNITS[0];
    const qList = customQuestions && customQuestions.length > 0 ? customQuestions : draw('advanced', unit);
    // 앞 문항 답안이 모두 남아 있을 때만 중간부터 이어서 푼다.
    const canResume = startIndex < qList.length && qList.slice(0, startIndex).every((q) => savedAnswers[q.id]);
    const safeIdx = canResume ? startIndex : 0;
    const answers = canResume ? savedAnswers : {};
    setSelectedUnitId(unitId);
    setAdvQuestions(qList);
    setAdvIndex(safeIdx);
    setAdvInput('');
    setAdvEval(null);
    setAdvUserAnswers(answers);
    setAdvNotice(null);
    setAdvRetryMode(retryMode);
    setViewMode('advanced');
    if (!retryMode) updateSession(unitId, 'advanced', safeIdx, { questionIds: qList.map((q) => q.id), advAnswers: answers });
    scrollToTop();
    setTimeout(() => focusInput(advInputRef.current), 80);
  };

  const handleResumeLastSession = () => {
    if (!lastSession) {
      handleOpenConcept(1);
      return;
    }
    const savedSet = lastSession.questionIds?.flatMap((id) => {
      const base = allQuestionsMap[id.split('#')[0]];
      return base ? [toGroupQuestion(base, id)] : [];
    });
    if (lastSession.mode === 'concept') handleOpenConcept(lastSession.unitId);
    else if (lastSession.mode === 'typing') handleStartTyping(lastSession.unitId, lastSession.questionIndex);
    else if (lastSession.mode === 'quiz') handleStartQuiz(
        lastSession.unitId,
        savedSet,
        false,
        lastSession.questionIndex,
        lastSession.quizAnswers
      );
    else
      handleStartAdvanced(
        lastSession.unitId,
        savedSet,
        false,
        lastSession.questionIndex,
        lastSession.advAnswers
      );
  };

  // 단원 진입 시 아직 완료하지 않은 다음 권장 단계로 이동(기본: 개념)
  const handleEnterUnit = (unitId: number) => {
    const prog = progressMap[unitId];
    if (!prog || !prog.conceptRead) handleOpenConcept(unitId);
    else if (!prog.typingCompleted) handleStartTyping(unitId, prog.typingProgress || 0);
    else if (prog.quizBestScore === null) handleStartQuiz(unitId);
    else if (prog.advancedBestScore === null) handleStartAdvanced(unitId);
    else handleOpenConcept(unitId);
  };

  const openActivity = (unitId: number, mode: UnitActivityMode) => {
    if (mode === 'concept') handleOpenConcept(unitId);
    else if (mode === 'typing') handleStartTyping(unitId);
    else if (mode === 'quiz') handleStartQuiz(unitId);
    else handleStartAdvanced(unitId);
  };

  const startReview = () => {
    const set = homeStats.reviewQuestions.slice(0, SET_SIZE);
    if (set.length) handleStartAdvanced(set[0].unitId, set, true);
  };

  const openZoom = (moleculeId: string, showNumbers: boolean) => setZoomModal({ moleculeId, showNumbers });

  const goTo = (page: 'home' | 'review' | 'saved') => {
    setViewMode(page);
    scrollToTop();
  };
  const goHome = () => goTo('home');

  const changeLanguage = (mode: LanguageMode) => {
    setLanguageMode(mode);
    safeSave(LANGUAGE_KEY, mode);
  };

  // 화면 상태 ↔ 주소(hash) 동기화
  const route = toHash(viewMode, selectedUnitId);
  const routeRef = useRef(route);
  const initialTarget = useRef(parseHash(window.location.hash));
  const openFromHash = () => {
    const target = parseHash(window.location.hash);
    if (!target) {
      goTo(pageFromHash(window.location.hash));
      return;
    }
    window.history.replaceState(null, '', toHash(target.mode, target.unitId));
    openActivity(target.unitId, target.mode);
  };
  const openFromHashRef = useRef(openFromHash);
  openFromHashRef.current = openFromHash;

  useEffect(() => {
    routeRef.current = route;
    if (initialTarget.current) {
      // 링크로 바로 들어온 경우 해당 화면이 열릴 때까지 주소를 덮어쓰지 않는다.
      if (route !== toHash(initialTarget.current.mode, initialTarget.current.unitId)) return;
      initialTarget.current = null;
    }
    if ((window.location.hash || '#home') !== route) window.location.hash = route;
  }, [route]);

  useEffect(() => {
    if (initialTarget.current) openFromHashRef.current();
    const onHashChange = () => {
      if ((window.location.hash || '#home') !== routeRef.current) openFromHashRef.current();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const page = viewMode === 'home' ? '' : viewMode === 'saved' ? '저장한 물질' : viewMode === 'review' ? '복습' : currentUnit.title;
    document.title = page ? `${page} · 유기화학 명명법` : '유기화학 명명법';
  }, [viewMode, currentUnit.title]);

  // 단계별 풀이: 정답을 고르면 설명을 읽을 시간을 두고 다음 단계로 넘어간다.
  useEffect(() => {
    if (!guidedFeedback?.isCorrect || guidedCompleted) return;
    const timer = setTimeout(() => {
      setGuidedStepIdx((step) => step + 1);
      setGuidedFeedback(null);
    }, 1400);
    return () => clearTimeout(timer);
  }, [guidedFeedback, guidedCompleted]);

  const handleTypingComplete = (index: number) => {
    const nextIdx = index + 1;
    const total = currentUnit.questions.length;
    setProgressMap((prev) => {
      const existing = getOrCreateProgress(prev, currentUnit.id);
      const updated = {
        ...prev,
        [currentUnit.id]: {
          ...existing,
          typingProgress: Math.min(Math.max(existing.typingProgress, nextIdx), total),
          typingCompleted: existing.typingCompleted || nextIdx >= total,
          updatedAt: new Date().toISOString()
        }
      };
      safeSave(STORAGE_KEY, updated);
      return updated;
    });

    if (nextIdx < total) {
      setTypingIndex(nextIdx);
      updateSession(currentUnit.id, 'typing', nextIdx);
    } else {
      setTypingCompletedView(true);
      updateSession(currentUnit.id, 'quiz', 0);
      scrollToTop();
    }
  };

  // 객관식 퀴즈 로직
  const currentQuestion = activeQuestions[currentQuestionIndex];
  const handleSelectOption = useCallback(
    (optionId: string) => {
      if (!currentQuestion || selectedOptionId !== null) return;
      setSelectedOptionId(optionId);
      setShowQuizNumbers(true);
      setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
    },
    [currentQuestion, selectedOptionId]
  );

  const handleNextQuestion = useCallback(() => {
    if (!currentQuestion || selectedOptionId === null) return;
    if (currentQuestionIndex + 1 < activeQuestions.length) {
      const nextIdx = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIdx);
      setSelectedOptionId(null);
      setShowQuizNumbers(false);
      if (!isRetryWrongMode) updateSession(selectedUnitId, 'quiz', nextIdx, {
        questionIds: activeQuestions.map((q) => q.id),
        quizAnswers: userAnswers
      });
      scrollToTop();
    } else {
      const total = activeQuestions.length;
      let correctCount = 0;
      const wrongIds: string[] = [];
      activeQuestions.forEach((q) => {
        const ans = q.id === currentQuestion.id ? selectedOptionId : userAnswers[q.id];
        if (ans === q.correctOptionId) correctCount += 1;
        else wrongIds.push(q.group?.baseId ?? q.id);
      });
      // 작용기 문제를 맞힌 것만으로 이름을 틀린 기록을 지우지 않는다. 다시 풀기에서는 방금 틀린 문제이므로 지운다.
      const retried = activeQuestions.map((q) => (isRetryWrongMode && q.group ? q.group.baseId : q.id));
      const score = Math.round((correctCount / total) * 100);
      setProgressMap((prev) => {
        const existing = getOrCreateProgress(prev, selectedUnitId);
        const best = existing.quizBestScore === null ? score : Math.max(existing.quizBestScore, score);
        const updated = {
          ...prev,
          [selectedUnitId]: {
            ...existing,
            quizBestScore: isRetryWrongMode ? existing.quizBestScore : best,
            wrongQuestionIds: [
              ...existing.wrongQuestionIds.filter((id) => !retried.includes(id) && !wrongIds.includes(id)),
              ...wrongIds
            ],
            updatedAt: new Date().toISOString()
          }
        };
        safeSave(STORAGE_KEY, updated);
        return updated;
      });
      if (!isRetryWrongMode) updateSession(selectedUnitId, 'advanced', 0);
      setViewMode('result');
      scrollToTop();
    }
  }, [
    currentQuestion,
    selectedOptionId,
    currentQuestionIndex,
    activeQuestions,
    userAnswers,
    selectedUnitId,
    isRetryWrongMode,
    updateSession
  ]);

  // 심화 테스트 로직
  const currentAdvQuestion = advQuestions[advIndex];
  const currentAdvCorrectOpt = currentAdvQuestion?.options.find(
    (o) => o.id === currentAdvQuestion.correctOptionId
  );

  const handleAdvSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentAdvQuestion || !currentAdvCorrectOpt || advEval || !advInput.trim()) return;
    const evaluation = evaluateUserAnswer(
      advInput,
      currentAdvCorrectOpt.koreanName,
      currentAdvCorrectOpt.iupacName,
      languageMode
    );
    if (evaluation.wrongLanguage) {
      setAdvNotice(evaluation);
      return;
    }
    setAdvNotice(null);
    setAdvEval(evaluation);
    setAdvUserAnswers((prev) => ({
      ...prev,
      [currentAdvQuestion.id]: { input: advInput.trim(), evaluation }
    }));
    if (evaluation.status === 'wrong' && evaluation.mistakeCategory) {
      recordMistake(
        currentAdvQuestion.id,
        currentAdvQuestion.unitId,
        evaluation.mistakeCategory,
        advInput.trim()
      );
    }
  };

  const handleAdvNext = useCallback(() => {
    if (!currentAdvQuestion || !advEval) return;
    if (advIndex + 1 < advQuestions.length) {
      const nextIdx = advIndex + 1;
      setAdvIndex(nextIdx);
      setAdvInput('');
      setAdvEval(null);
      if (!advRetryMode) updateSession(selectedUnitId, 'advanced', nextIdx, {
        questionIds: advQuestions.map((q) => q.id),
        advAnswers: advUserAnswers
      });
      scrollToTop();
      setTimeout(() => focusInput(advInputRef.current), 60);
    } else {
      const total = advQuestions.length;
      const solvedIds = new Set(
        advQuestions.filter((q) => advUserAnswers[q.id]?.evaluation.status !== 'wrong').map((q) => q.id)
      );
      const score = Math.round((solvedIds.size / total) * 100);
      // 직접 써서 맞힌 문항은 복습 추천에서 뺀다(누적 오답 통계는 유지).
      setMistakes((prev) => {
        const next = prev.map((m) => (solvedIds.has(m.questionId) ? { ...m, resolved: true } : m));
        safeSave(MISTAKE_KEY, next);
        return next;
      });
      setProgressMap((prev) => {
        const existing = getOrCreateProgress(prev, selectedUnitId);
        const best =
          existing.advancedBestScore === null
            ? score
            : Math.max(existing.advancedBestScore, score);
        const cleared = Object.fromEntries(
          Object.entries(prev).map(([id, p]) => [
            id,
            { ...p, wrongQuestionIds: p.wrongQuestionIds.filter((qid) => !solvedIds.has(qid)) }
          ])
        );
        const updated = {
          ...cleared,
          [selectedUnitId]: {
            ...existing,
            wrongQuestionIds: existing.wrongQuestionIds.filter((qid) => !solvedIds.has(qid)),
            advancedBestScore: advRetryMode ? existing.advancedBestScore : best,
            updatedAt: new Date().toISOString()
          }
        };
        safeSave(STORAGE_KEY, updated);
        return updated;
      });
      if (!advRetryMode) {
        const nextUnit = CHEMISTRY_UNITS.find((u) => u.id === selectedUnitId + 1);
        if (nextUnit) updateSession(nextUnit.id, 'concept', 0);
        else updateSession(selectedUnitId, 'concept', 0);
      }
      setViewMode('advanced-result');
      scrollToTop();
    }
  }, [
    currentAdvQuestion,
    advEval,
    advIndex,
    advQuestions,
    advUserAnswers,
    selectedUnitId,
    advRetryMode,
    updateSession
  ]);

  // 키보드 단축키 (객관식 1~4, Enter 다음 이동)
  useEffect(() => {
    if (zoomModal || resetModalMode !== 'none') return;

    if (viewMode === 'quiz' && currentQuestion) {
      const onKey = (e: KeyboardEvent) => {
        if (shouldIgnoreKey(e)) return;
        if (['1', '2', '3', '4'].includes(e.key) && selectedOptionId === null) {
          const opt = currentQuestion.options[Number(e.key) - 1];
          if (opt) {
            e.preventDefault();
            handleSelectOption(opt.id);
          }
        } else if (e.key === 'Enter' && selectedOptionId !== null) {
          e.preventDefault();
          handleNextQuestion();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }

    if (viewMode === 'advanced' && advEval) {
      const onKey = (e: KeyboardEvent) => {
        if (shouldIgnoreKey(e)) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAdvNext();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [
    viewMode,
    currentQuestion,
    selectedOptionId,
    handleSelectOption,
    handleNextQuestion,
    advEval,
    handleAdvNext,
    zoomModal,
    resetModalMode
  ]);

  // 홈 학습 요약 계산
  const homeStats = useMemo(() => {
    let completedSteps = 0;
    const totalSteps = CHEMISTRY_UNITS.length * 4;
    const scores: number[] = [];

    CHEMISTRY_UNITS.forEach((u) => {
      const p = progressMap[u.id];
      if (!p) return;
      if (p.conceptRead) completedSteps += 1;
      if (p.typingCompleted) completedSteps += 1;
      if (p.quizBestScore !== null) {
        completedSteps += 1;
        scores.push(p.quizBestScore);
      }
      if (p.advancedBestScore !== null) {
        completedSteps += 1;
        scores.push(p.advancedBestScore);
      }
    });

    const overallPercent = Math.round((completedSteps / totalSteps) * 100);
    const avgAccuracy =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

    // 자주 틀리는 규칙 집계
    const categoryTotals: Record<MistakeCategory, number> = {
      주사슬: 0,
      번호: 0,
      접두어: 0,
      접미어: 0,
      표기: 0
    };
    mistakes.forEach((m) => {
      categoryTotals[m.category] = (categoryTotals[m.category] || 0) + m.count;
    });
    const sortedMistakeCategories = (Object.entries(categoryTotals) as [MistakeCategory, number][])
      .filter(([, cnt]) => cnt > 0)
      .sort((a, b) => b[1] - a[1]);

    // 복습할 문제 (최근 틀린 것부터)
    const reviewQuestionIds = Array.from(
      new Set([
        ...mistakes
          .filter((m) => !m.resolved)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .map((m) => m.questionId),
        ...Object.values(progressMap).flatMap((p) => p.wrongQuestionIds)
      ])
    );
    const reviewQuestions = reviewQuestionIds
      .map((id) => allQuestionsMap[id])
      .filter((q): q is QuizQuestion => Boolean(q));

    const hasAnyProgress =
      Object.keys(progressMap).length > 0 || lastSession !== null || mistakes.length > 0;

    return {
      overallPercent,
      avgAccuracy,
      topMistake: sortedMistakeCategories[0] || null,
      mistakeCategories: sortedMistakeCategories,
      reviewQuestions,
      hasAnyProgress
    };
  }, [progressMap, mistakes, lastSession, allQuestionsMap]);

  const getUnitStatus = (unitId: number): { label: string; style: string; pct: number } => {
    const p = progressMap[unitId];
    if (!p) return { label: '미학습', style: 'bg-slate-100 text-slate-600', pct: 0 };
    let done = 0;
    if (p.conceptRead) done += 1;
    if (p.typingCompleted) done += 1;
    if (p.quizBestScore !== null) done += 1;
    if (p.advancedBestScore !== null) done += 1;
    const pct = Math.round((done / 4) * 100);
    if (done === 4) return { label: '완료 (4/4)', style: 'bg-green-50 text-green-700', pct: 100 };
    return { label: `진행 중 (${done}/4)`, style: 'bg-blue-50 text-blue-700', pct };
  };

  const getModeLabel = (mode: UnitActivityMode) => {
    switch (mode) {
      case 'concept':
        return '개념 학습';
      case 'typing':
        return '타자 학습실';
      case 'quiz':
        return '객관식 퀴즈';
      case 'advanced':
        return '심화 테스트';
    }
  };

  // 단원 진입 후 상단 4단계 활동 전환 바 (개념 → 타자 → 퀴즈 → 심화)
  const renderUnitStepper = (active: UnitActivityMode) => {
    const p = progressMap[currentUnit.id];
    const steps: { id: UnitActivityMode; label: string; done: boolean; onClick: () => void }[] = [
      { id: 'concept', label: '1. 개념', done: Boolean(p?.conceptRead), onClick: () => handleOpenConcept(currentUnit.id) },
      { id: 'typing', label: '2. 타자', done: Boolean(p?.typingCompleted), onClick: () => handleStartTyping(currentUnit.id) },
      { id: 'quiz', label: '3. 퀴즈', done: p?.quizBestScore !== null && p?.quizBestScore !== undefined, onClick: () => handleStartQuiz(currentUnit.id) },
      { id: 'advanced', label: '4. 심화', done: p?.advancedBestScore !== null && p?.advancedBestScore !== undefined, onClick: () => handleStartAdvanced(currentUnit.id) }
    ];

    return (
      <div className="space-y-3 pb-4 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1"
          >
            <IconArrowLeft className="w-4 h-4" />
            <span>단원 목록</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <UnitSelect
              units={CHEMISTRY_UNITS}
              value={selectedUnitId}
              onChange={(nextId) => {
                if (active === 'concept') handleOpenConcept(nextId);
                else if (active === 'typing') handleStartTyping(nextId, 0);
                else if (active === 'quiz') handleStartQuiz(nextId);
                else handleStartAdvanced(nextId);
              }}
            />
            {progressMap[currentUnit.id] && (
              <button
                type="button"
                onClick={() => setResetModalMode('unit')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-500 hover:text-red-600 hover:border-red-200"
              >
                기록 초기화
              </button>
            )}
          </div>
        </div>

        {/* 4단계 학습 순서 바 */}
        <nav aria-label="단원 학습 단계" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {steps.map((st) => {
            const isCurrent = st.id === active;
            return (
              <button
                key={st.id}
                type="button"
                onClick={st.onClick}
                aria-current={isCurrent ? 'step' : undefined}
                className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isCurrent
                    ? 'bg-blue-600 text-white border-blue-600'
                    : st.done
                    ? 'bg-blue-50/70 text-blue-800 border-blue-200 hover:bg-blue-100'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st.done && <IconCheck className="w-3.5 h-3.5 shrink-0" />}
                <span>{st.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased overflow-x-hidden">
      {/* 전역 메뉴는 세 개뿐이다. 개념·타자·퀴즈·심화는 단원 안의 단계 바에서 오간다. */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goHome}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg p-1"
          >
            <SiteMark />
            <span className="hidden min-[360px]:inline whitespace-nowrap font-bold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
              유기화학 명명법
            </span>
          </button>

          <nav className="flex items-center sm:gap-1" aria-label="주요 메뉴">
            {[
              { label: '학습', active: viewMode !== 'review' && viewMode !== 'saved', Icon: IconBookOpen, page: 'home' as const },
              { label: '복습', active: viewMode === 'review', Icon: IconRotateCcw, page: 'review' as const },
              { label: '북마크', active: viewMode === 'saved', Icon: IconBookmark, page: 'saved' as const }
            ].map(({ label, active, Icon, page }) => (
              <button
                key={page}
                type="button"
                onClick={() => goTo(page)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 ${
                  active ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="hidden h-4 w-4 sm:block" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* ================================================================
            1. 메인 화면 (HOME VIEW) - 선택 과부하 해소 및 진행 기록 활용
        ================================================================ */}
        {viewMode === 'home' && (
          <div className="space-y-10">
            {/* 상단 히어로 + 단일 주 행동 버튼 */}
            <section className="border-b border-slate-200 pb-8 space-y-6">
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                  유기화학 명명법
                </h1>
              </div>

              {/* 가장 큰 단일 주요 CTA */}
              <div className="border border-blue-200 bg-blue-50/50 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-bold text-blue-700">
                    {lastSession ? '최근 학습' : '시작하기'}
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-slate-900">
                    {lastSession ? (
                      <>
                        {lastSession.unitId}단원.{' '}
                        {CHEMISTRY_UNITS.find((u) => u.id === lastSession.unitId)?.title} —{' '}
                        <span className="text-blue-700">{getModeLabel(lastSession.mode)}</span>
                      </>
                    ) : (
                      '1단원. 알케인과 사이클로알케인'
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResumeLastSession}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base transition-colors flex items-center justify-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  <IconPlay className="w-4 h-4" />
                  <span>{lastSession ? '이어서 학습' : '학습 시작'}</span>
                </button>
              </div>
            </section>

            {/* 나의 학습 현황 & 복습 추천 (기록이 있을 때 표시) */}
            {homeStats.hasAnyProgress && (
              <section aria-labelledby="progress-summary-heading" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="progress-summary-heading" className="text-lg sm:text-xl font-bold text-slate-900">
                    나의 학습 현황
                  </h2>
                  <button
                    type="button"
                    onClick={() => setResetModalMode('all')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600 px-2 py-1 rounded"
                  >
                    <IconTrash className="w-3.5 h-3.5" />
                    <span>모든 학습 기록 삭제</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="border border-slate-200 rounded-xl p-4 bg-white">
                    <div className="text-xs font-semibold text-slate-500 mb-1">전체 학습 진행률</div>
                    <div className="text-2xl font-bold text-slate-900">{homeStats.overallPercent}%</div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${homeStats.overallPercent}%` }} />
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-4 bg-white">
                    <div className="text-xs font-semibold text-slate-500 mb-1">평균 최고 정답률</div>
                    <div className={`text-2xl font-bold ${homeStats.avgAccuracy !== null ? 'text-blue-700' : 'text-slate-400'}`}>
                      {homeStats.avgAccuracy !== null ? `${homeStats.avgAccuracy}%` : '-'}
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-4 bg-white">
                    <div className="text-xs font-semibold text-slate-500 mb-1">자주 틀리는 규칙</div>
                    {homeStats.topMistake ? (
                      <>
                        <div className="text-lg font-bold text-amber-700">
                          {homeStats.topMistake[0]} 규칙 ({homeStats.topMistake[1]}회)
                        </div>
                      </>
                    ) : (
                      <div className="text-2xl font-bold text-slate-400">-</div>
                    )}
                  </div>
                </div>

                {homeStats.reviewQuestions.length > 0 && (
                  <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm text-slate-800">
                      <span className="font-bold text-amber-800">틀렸던 문제 {homeStats.reviewQuestions.length}개</span>
                    </div>
                    <button
                      type="button"
                      onClick={startReview}
                      className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shrink-0"
                    >
                      다시 풀기
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* 간결하게 압축된 학습 단원 목록 (8단원) */}
            <section aria-labelledby="unit-list-heading" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                <h2 id="unit-list-heading" className="text-xl sm:text-2xl font-bold text-slate-900">
                  단원
                </h2>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
                {CHEMISTRY_UNITS.map((unit) => {
                  const status = getUnitStatus(unit.id);
                  return (
                    <div
                      key={unit.id}
                      className="p-4 sm:p-5 hover:bg-slate-50/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-xs">
                            {unit.id}단원
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-slate-900">
                            {unit.title}
                          </h3>
                          <span className="px-2 py-0.5 rounded border border-slate-200 text-slate-600 text-xs font-medium">
                            {unit.level}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${status.style}`}>
                            {status.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {unit.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-700 text-xs"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEnterUnit(unit.id)}
                        className="w-full sm:w-auto px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                      >
                        {status.pct === 0 ? '학습 시작' : status.pct === 100 ? '다시 보기' : '이어서 학습'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

          </div>
        )}

        {viewMode === 'review' && (
          <ReviewScreen
            questions={homeStats.reviewQuestions}
            mistakes={mistakes}
            categories={homeStats.mistakeCategories}
            setSize={SET_SIZE}
            onStart={startReview}
            onZoom={openZoom}
          />
        )}

        {viewMode === 'saved' && <SavedScreen questions={allQuestionsMap} onZoom={openZoom} />}

        {/* ================================================================
            2. 개념 학습 화면 (CONCEPT VIEW)
            - 범위/예외 명시, 규칙→구조→정답→오답→이유, 비교 문제, 4단계 능동 풀이
        ================================================================ */}
        {viewMode === 'concept' && (
          <div className="space-y-8">
            {renderUnitStepper('concept')}

            <div className="space-y-2">
              <div className="text-sm font-semibold text-blue-700">{currentUnit.id}단원</div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{currentUnit.title}</h1>
              <nav aria-label="이 페이지의 내용" className="flex flex-wrap gap-1.5 pt-2">
                {CONCEPT_SECTIONS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:border-blue-300 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {label}
                  </button>
                ))}
              </nav>
            </div>

            <GroupLesson key={`groups-${currentUnit.id}`} unitId={currentUnit.id} onZoom={openZoom} />

            {/* 2. 규칙 → 구조 표시 → 정답 예시 → 흔한 오답 → 틀린 이유 */}
            <section id="sec-rules" className="space-y-4 scroll-mt-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">2. 핵심 규칙</h2>
                <button
                  type="button"
                  onClick={() => setShowConceptNumbers((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                >
                  {showConceptNumbers ? <IconEyeOff className="w-3.5 h-3.5" /> : <IconEye className="w-3.5 h-3.5" />}
                  <span>{showConceptNumbers ? '탄소 번호 숨기기' : '탄소 번호 표시'}</span>
                </button>
              </div>

              <div className="space-y-4">
                {currentUnit.structuredRules.map((item, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
                    <div>
                      <div className="text-xs font-bold text-blue-600 mb-0.5">규칙 {idx + 1}</div>
                      <h3 className="text-base font-bold text-slate-900 mb-1">{item.title}</h3>
                      <p className="text-sm text-slate-700 leading-relaxed">{item.rule}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <MoleculeRenderer
                          moleculeId={item.moleculeId}
                          showNumbers={showConceptNumbers}
                          onZoom={openZoom}
                          size="sm"
                        />
                      </div>
                      <div className="md:col-span-7 space-y-2.5 text-sm">
                        <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-900 flex items-start gap-2">
                          <IconCheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold mr-1.5">정답 예시:</span>
                            <span>{item.correctExample}</span>
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-900 flex items-start gap-2">
                          <IconXCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold mr-1.5">흔한 오답:</span>
                            <span className="line-through opacity-80">{item.commonMistake}</span>
                          </div>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm">
                          <strong className="text-slate-900 mr-1.5">틀린 이유:</strong>
                          {item.mistakeReason}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. "둘 중 어느 쪽이 맞나?" 인터랙티브 비교 문제 */}
            <section id="sec-compare" className="border border-blue-200 rounded-xl p-5 sm:p-6 bg-blue-50/30 space-y-4 scroll-mt-20">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  3. 둘 중 어느 쪽이 맞을까요?
                </h2>
                <p className="text-sm text-slate-700">{currentUnit.comparisonQuiz.prompt}</p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <MoleculeRenderer
                  moleculeId={currentUnit.comparisonQuiz.moleculeId}
                  showNumbers={compareAnswer !== null}
                  onZoom={openZoom}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['A', 'B'] as const).map((opt) => {
                  const text = opt === 'A' ? currentUnit.comparisonQuiz.optionA : currentUnit.comparisonQuiz.optionB;
                  const isSelected = compareAnswer === opt;
                  const isCorrect = currentUnit.comparisonQuiz.correct === opt;
                  let cls = 'bg-white border-slate-300 text-slate-800 hover:border-blue-500';
                  if (compareAnswer !== null) {
                    if (isCorrect) cls = 'bg-green-50 border-green-500 text-green-900 font-bold';
                    else if (isSelected) cls = 'bg-red-50 border-red-500 text-red-900';
                    else cls = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCompareAnswer(opt)}
                      className={`p-4 rounded-xl border text-left text-sm transition-colors flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span>{opt}. {text}</span>
                      {compareAnswer !== null && isCorrect && <IconCheckCircle className="w-5 h-5 text-green-600 shrink-0" />}
                      {compareAnswer !== null && isSelected && !isCorrect && <IconXCircle className="w-5 h-5 text-red-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {compareAnswer !== null && (
                <div
                  aria-live="polite"
                  className={`p-4 rounded-lg border text-sm ${
                    compareAnswer === currentUnit.comparisonQuiz.correct
                      ? 'bg-green-50 border-green-300 text-green-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  <div className="font-bold mb-1">
                    {compareAnswer === currentUnit.comparisonQuiz.correct ? '정답입니다!' : '다시 확인해 보세요!'}
                  </div>
                  <p>{currentUnit.comparisonQuiz.reason}</p>
                </div>
              )}
            </section>

            {/* 4. 주요 접두어와 접미어 표 */}
            <section id="sec-affixes" className="border border-slate-200 rounded-xl p-5 bg-white space-y-3 scroll-mt-20">
              <h2 className="text-lg font-bold text-slate-900">4. 주요 접두어와 접미어</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="py-2.5 px-3 font-bold">구분</th>
                      <th className="py-2.5 px-3 font-bold">접두어 / 접미어</th>
                      <th className="py-2.5 px-3 font-bold">의미</th>
                      <th className="py-2.5 px-3 font-bold">예시</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentUnit.prefixSuffixTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{row.category}</td>
                        <td className="py-2.5 px-3 font-bold text-blue-700">{row.term}</td>
                        <td className="py-2.5 px-3 text-slate-700">{row.meaning}</td>
                        <td className="py-2.5 px-3 text-slate-800">{row.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 5. 단계별 능동 풀이 (주사슬 → 번호 → 치환기 → 최종 명명) */}
            <section id="sec-guided" className="border border-slate-200 rounded-xl p-5 sm:p-6 bg-white space-y-5 scroll-mt-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">5. 단계별 풀이</h2>
                </div>
                {guidedCompleted && (
                  <button
                    type="button"
                    onClick={() => {
                      setGuidedStepIdx(0);
                      setGuidedFeedback(null);
                      setGuidedCompleted(false);
                    }}
                    className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    <IconRotateCcw className="w-3.5 h-3.5" />
                    <span>처음부터 다시 풀기</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-5 border border-slate-200 rounded-xl p-4 bg-slate-50/50 text-center space-y-2">
                  <MoleculeRenderer
                    moleculeId={currentUnit.guidedExample.moleculeId}
                    showNumbers={guidedStepIdx >= 1 || guidedCompleted}
                    onZoom={openZoom}
                  />
                  <div className="text-xs text-slate-600">
                    분자식: <FormulaDisplay formula={currentUnit.guidedExample.formula} className="font-bold text-slate-900" />
                  </div>
                  {guidedCompleted && (
                    <div className="pt-2 border-t border-slate-200">
                      <div className="font-bold text-blue-700">{currentUnit.guidedExample.koreanName}</div>
                      <div className="text-xs font-mono text-slate-600">{currentUnit.guidedExample.iupacName}</div>
                    </div>
                  )}
                </div>

                <div className="md:col-span-7 space-y-4">
                  {/* 단계 진행 표시 */}
                  <div className="flex flex-wrap gap-1.5">
                    {currentUnit.guidedExample.steps.map((st, idx) => (
                      <span
                        key={st.label}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          guidedCompleted || idx < guidedStepIdx
                            ? 'bg-green-100 text-green-800'
                            : idx === guidedStepIdx
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {st.label}
                      </span>
                    ))}
                  </div>

                  {!guidedCompleted ? (
                    (() => {
                      const activeStep = currentUnit.guidedExample.steps[guidedStepIdx];
                      return (
                        <div className="space-y-3">
                          <div className="font-bold text-slate-900 text-sm sm:text-base">
                            {activeStep.question}
                          </div>
                          <div className="space-y-2">
                            {activeStep.choices.map((ch, cIdx) => (
                              <button
                                key={cIdx}
                                type="button"
                                disabled={Boolean(guidedFeedback?.isCorrect)}
                                onClick={() => {
                                  setGuidedFeedback({ text: ch.feedback, isCorrect: ch.isCorrect });
                                  if (ch.isCorrect && guidedStepIdx + 1 === currentUnit.guidedExample.steps.length) {
                                    setGuidedCompleted(true);
                                  }
                                }}
                                className="w-full p-3.5 rounded-lg border border-slate-300 bg-white hover:border-blue-500 hover:bg-blue-50/40 text-left text-sm font-medium text-slate-800 transition-colors"
                              >
                                {ch.text}
                              </button>
                            ))}
                          </div>
                          {guidedFeedback && (
                            <div
                              aria-live="polite"
                              className={`p-3 rounded-lg border text-xs sm:text-sm flex items-start gap-2 ${
                                guidedFeedback.isCorrect
                                  ? 'bg-green-50 border-green-300 text-green-900'
                                  : 'bg-red-50 border-red-300 text-red-900'
                              }`}
                            >
                              {guidedFeedback.isCorrect ? (
                                <IconCheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                              ) : (
                                <IconXCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                              )}
                              <span>{guidedFeedback.text}</span>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="p-4 rounded-xl bg-green-50 border border-green-200 space-y-2 text-sm text-green-900">
                      <div className="font-bold flex items-center gap-1.5">
                        <IconCheckCircle className="w-5 h-5 text-green-600" />
                        <span>완성했습니다</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <DeepConcepts key={currentUnit.id} unitId={currentUnit.id} onZoom={openZoom} />

            {/* 다음 단계 이동 버튼 */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleStartTyping(currentUnit.id)}
                className="w-full sm:w-auto px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2"
              >
                <IconKeyboard className="w-4 h-4" />
                <span>타자 학습실</span>
              </button>
              <button
                type="button"
                onClick={() => handleStartQuiz(currentUnit.id)}
                className="w-full sm:w-auto px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm sm:text-base flex items-center justify-center gap-2"
              >
                <IconListChecks className="w-4 h-4 text-blue-600" />
                <span>객관식 퀴즈</span>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            3. 타자 학습실 화면 (TYPING PRACTICE VIEW)
            - 흐린 이름을 받아쓰기하듯 한 글자씩 따라 쓴다
        ================================================================ */}
        {viewMode === 'typing' && (
          <div className="space-y-6">
            {renderUnitStepper('typing')}

            {!typingCompletedView ? (
              <TypingScreen
                key={currentUnit.id}
                questions={currentUnit.questions}
                index={typingIndex}
                language={languageMode === 'en' ? 'en' : 'ko'}
                onComplete={handleTypingComplete}
                onJump={(i) => {
                  setTypingIndex(i);
                  updateSession(currentUnit.id, 'typing', i);
                }}
                onLanguage={changeLanguage}
                onZoom={openZoom}
              />
            ) : (
              <section className="border border-green-200 bg-green-50 rounded-xl p-6 sm:p-8 text-center space-y-4">
                <IconCheckCircle className="w-10 h-10 text-green-600 mx-auto" />
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{currentUnit.questions.length}개를 모두 썼습니다</h1>
                <div className="flex flex-col sm:flex-row justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStartQuiz(currentUnit.id)}
                    className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2"
                  >
                    <IconListChecks className="w-4 h-4" />
                    <span>객관식 퀴즈</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartTyping(currentUnit.id)}
                    className="px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm sm:text-base flex items-center justify-center gap-2"
                  >
                    <IconRotateCcw className="w-4 h-4" />
                    <span>다시 쓰기</span>
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {/* 4. 객관식 퀴즈 */}
        {viewMode === 'quiz' && currentQuestion && (
          <div className="space-y-6">
            {renderUnitStepper('quiz')}
            <QuizScreen
              questions={activeQuestions}
              index={currentQuestionIndex}
              language={languageMode}
              onLanguage={changeLanguage}
              selectedOptionId={selectedOptionId}
              showNumbers={showQuizNumbers}
              onToggleNumbers={() => setShowQuizNumbers((p) => !p)}
              onSelect={handleSelectOption}
              onNext={handleNextQuestion}
              onZoom={openZoom}
            />
          </div>
        )}

        {/* 5. 객관식 퀴즈 결과 */}
        {viewMode === 'result' && (
          <div className="space-y-6">
            {renderUnitStepper('quiz')}
            <ResultScreen
              title="객관식 퀴즈 결과"
              retryMode={isRetryWrongMode}
              rows={activeQuestions.map((q) => {
                const chosen = q.options.find((o) => o.id === userAnswers[q.id]);
                const answer = q.options.find((o) => o.id === q.correctOptionId);
                return {
                  question: q,
                  correct: chosen?.id === q.correctOptionId,
                  userAnswer: chosen?.koreanName ?? '미응답',
                  correctAnswer: q.group
                    ? `${q.group.kind === 'main' ? '주요 작용기' : '칠해진 부분'}: ${answer?.koreanName}`
                    : `${answer?.koreanName} · ${answer?.iupacName}`,
                  note: chosen?.wrongReason
                };
              })}
              onRetryWrong={() =>
                handleStartQuiz(
                  currentUnit.id,
                  activeQuestions.filter((q) => userAnswers[q.id] !== q.correctOptionId),
                  true
                )
              }
              onRestart={() => handleStartQuiz(currentUnit.id)}
              next={{ label: '심화 테스트', onClick: () => handleStartAdvanced(currentUnit.id) }}
            />
          </div>
        )}

        {/* 6. 심화 테스트 */}
        {viewMode === 'advanced' && currentAdvQuestion && (
          <div className="space-y-6">
            {renderUnitStepper('advanced')}
            <AdvancedScreen
              questions={advQuestions}
              index={advIndex}
              languageMode={languageMode}
              onLanguage={(m) => {
                changeLanguage(m);
                setAdvNotice(null);
                if (!advEval) setAdvInput('');
              }}
              input={advInput}
              evaluation={advEval}
              notice={advNotice}
              inputRef={advInputRef}
              onInput={(value) => {
                setAdvInput(value);
                setAdvNotice(null);
              }}
              onSubmit={handleAdvSubmit}
              onNext={handleAdvNext}
              onZoom={openZoom}
            />
          </div>
        )}

        {/* 7. 심화 테스트 결과 */}
        {viewMode === 'advanced-result' && (
          <div className="space-y-6">
            {renderUnitStepper('advanced')}
            <ResultScreen
              title={advRetryMode ? '맞춤 복습 결과' : '심화 테스트 결과'}
              retryMode={advRetryMode}
              rows={advQuestions.map((q) => {
                const answer = q.options.find((o) => o.id === q.correctOptionId);
                const mine = advUserAnswers[q.id];
                const category = mine?.evaluation.mistakeCategory;
                return {
                  question: q,
                  correct: Boolean(mine) && mine.evaluation.status !== 'wrong',
                  userAnswer: mine?.input ?? '미응답',
                  correctAnswer: `${answer?.koreanName} · ${answer?.iupacName}`,
                  note:
                    mine?.evaluation.status === 'format-warning'
                      ? mine.evaluation.message
                      : category && `복습할 규칙: ${MISTAKE_RULE_GUIDE[category].title}`
                };
              })}
              onRetryWrong={() =>
                handleStartAdvanced(
                  currentUnit.id,
                  advQuestions.filter((q) => advUserAnswers[q.id]?.evaluation.status === 'wrong'),
                  true
                )
              }
              onRestart={() =>
                advRetryMode ? handleStartAdvanced(currentUnit.id, advQuestions, true) : handleStartAdvanced(currentUnit.id)
              }
              next={
                advRetryMode || currentUnit.id === CHEMISTRY_UNITS.length
                  ? { label: '단원 목록으로', onClick: goHome }
                  : { label: `${currentUnit.id + 1}단원으로`, onClick: () => handleEnterUnit(currentUnit.id + 1) }
              }
            />
          </div>
        )}
      </main>

      {zoomModal && (
        <Modal title="분자 구조 확대" hideTitle wide onClose={() => setZoomModal(null)}>
          <MoleculeRenderer moleculeId={zoomModal.moleculeId} showNumbers={zoomModal.showNumbers} size="lg" />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setZoomModal({ ...zoomModal, showNumbers: !zoomModal.showNumbers })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {zoomModal.showNumbers ? <IconEyeOff /> : <IconEye />}
              <span>{zoomModal.showNumbers ? '탄소 번호 숨기기' : '탄소 번호 표시'}</span>
            </button>
          </div>
        </Modal>
      )}

      {resetModalMode !== 'none' && (
        <Modal
          title={resetModalMode === 'all' ? '모든 학습 기록을 삭제할까요?' : `${currentUnit.id}단원 기록을 초기화할까요?`}
          onClose={() => setResetModalMode('none')}
        >
          <p className="text-sm text-slate-700 leading-relaxed">
            {resetModalMode === 'all'
              ? '모든 단원의 진행률, 점수, 오답 기록이 이 브라우저에서 삭제됩니다.'
              : `'${currentUnit.title}' 단원의 진행률, 점수, 오답 기록이 삭제됩니다.`}{' '}
            삭제한 기록은 되돌릴 수 없습니다.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetModalMode('none')}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="button"
              onClick={() =>
                resetModalMode === 'all' ? handleConfirmResetAll() : handleConfirmResetUnit(currentUnit.id)
              }
              className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
            >
              {resetModalMode === 'all' ? '모두 삭제' : '초기화'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
