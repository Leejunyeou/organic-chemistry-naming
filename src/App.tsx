import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AppHeader } from './AppHeader.tsx';
import { CHEMISTRY_UNITS } from './data/course.ts';
import { mixGroupQuestions, toGroupQuestion } from './data/groupQuestions.ts';
import { drawSet, SET_SIZE, shuffle } from './draw.ts';
import { evaluateUserAnswer, MISTAKE_RULE_GUIDE } from './grading.ts';
import { IconCheckCircle, IconListChecks, IconRotateCcw } from './icons.tsx';
import { ResetModal, ZoomModal } from './modals.tsx';
import { computeHomeStats, getOrCreateProgress } from './progress.ts';
import { pageFromHash, toHash, type ViewMode } from './routes.ts';
import { AdvancedScreen } from './screens/AdvancedScreen.tsx';
import { ConceptScreen } from './screens/ConceptScreen.tsx';
import { HomeScreen } from './screens/HomeScreen.tsx';
import { TypingScreen } from './screens/TypingScreen.tsx';
import { QuizScreen } from './screens/QuizScreen.tsx';
import { ReviewScreen } from './screens/ReviewScreen.tsx';
import { SavedScreen } from './screens/SavedScreen.tsx';
import { ResultScreen } from './screens/ResultScreen.tsx';
import { DRAWN_KEY, LANGUAGE_KEY, MISTAKE_KEY, safeLoad, safeSave, STORAGE_KEY } from './storage.ts';
import { UnitStepper } from './UnitStepper.tsx';
import { useHashRoute } from './useHashRoute.ts';
import { useLearningRecords } from './useLearningRecords.ts';
import type {
  AdvancedAnswer,
  AnswerEvaluation,
  LanguageMode,
  QuizQuestion,
  UnitActivityMode,
  UnitData
} from './types.ts';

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
  const {
    progressMap,
    setProgressMap,
    lastSession,
    mistakes,
    setMistakes,
    updateSession,
    recordMistake,
    resetAll,
    resetUnit
  } = useLearningRecords();

  // 모달 상태
  const [zoomModal, setZoomModal] = useState<{ moleculeId: string; showNumbers: boolean } | null>(null);
  const [resetModalMode, setResetModalMode] = useState<'none' | 'all' | 'unit'>('none');

  // 개념 화면을 새로 열 때마다 바뀌어 비교 문제·단계별 풀이를 처음 상태로 되돌린다.
  const [conceptOpenKey, setConceptOpenKey] = useState<number>(0);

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

  // 기록 초기화 (전체 / 단원별)
  const handleConfirmResetAll = () => {
    resetAll();
    setResetModalMode('none');
  };

  const handleConfirmResetUnit = (unitId: number) => {
    resetUnit(unitId);
    setResetModalMode('none');
  };

  // 네비게이션 핸들러  // 네비게이션 핸들러
  const handleOpenConcept = (unitId: number) => {
    setSelectedUnitId(unitId);
    setConceptOpenKey((k) => k + 1);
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
  useHashRoute(toHash(viewMode, selectedUnitId), goTo, openActivity);

  useEffect(() => {
    const page = viewMode === 'home' ? '' : viewMode === 'saved' ? '저장한 물질' : viewMode === 'review' ? '복습' : currentUnit.title;
    document.title = page ? `${page} · 유기화학 명명법` : '유기화학 명명법';
  }, [viewMode, currentUnit.title]);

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
  const homeStats = useMemo(
    () => computeHomeStats(progressMap, mistakes, lastSession, allQuestionsMap),
    [progressMap, mistakes, lastSession, allQuestionsMap]
  );

  // 단원 진입 후 상단 4단계 활동 전환 바 (개념 → 타자 → 퀴즈 → 심화)
  const unitStepper = (active: UnitActivityMode) => (
    <UnitStepper
      active={active}
      unitId={currentUnit.id}
      progress={progressMap[currentUnit.id]}
      onOpen={openActivity}
      onHome={goHome}
      onResetUnit={() => setResetModalMode('unit')}
    />
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased overflow-x-hidden">
      <AppHeader viewMode={viewMode} onNavigate={goTo} />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* ================================================================
            1. 메인 화면 (HOME VIEW) - 선택 과부하 해소 및 진행 기록 활용
        ================================================================ */}
        {viewMode === 'home' && (
          <HomeScreen
            lastSession={lastSession}
            stats={homeStats}
            progressMap={progressMap}
            onResume={handleResumeLastSession}
            onResetAll={() => setResetModalMode('all')}
            onStartReview={startReview}
            onEnterUnit={handleEnterUnit}
          />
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

        {/* 2. 개념 학습 */}
        {viewMode === 'concept' && (
          <div className="space-y-8">
            {unitStepper('concept')}
            <ConceptScreen
              unit={currentUnit}
              openKey={conceptOpenKey}
              onZoom={openZoom}
              onStartTyping={() => handleStartTyping(currentUnit.id)}
              onStartQuiz={() => handleStartQuiz(currentUnit.id)}
            />
          </div>
        )}

        {/* ================================================================
            3. 타자 학습실 화면 (TYPING PRACTICE VIEW)
            - 흐린 이름을 받아쓰기하듯 한 글자씩 따라 쓴다
        ================================================================ */}
        {viewMode === 'typing' && (
          <div className="space-y-6">
            {unitStepper('typing')}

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
            {unitStepper('quiz')}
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
            {unitStepper('quiz')}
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
            {unitStepper('advanced')}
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
            {unitStepper('advanced')}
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

      {zoomModal && <ZoomModal zoom={zoomModal} onChange={setZoomModal} onClose={() => setZoomModal(null)} />}

      {resetModalMode !== 'none' && (
        <ResetModal
          mode={resetModalMode}
          unit={currentUnit}
          onCancel={() => setResetModalMode('none')}
          onConfirm={() =>
            resetModalMode === 'all' ? handleConfirmResetAll() : handleConfirmResetUnit(currentUnit.id)
          }
        />
      )}
    </div>
  );
}
