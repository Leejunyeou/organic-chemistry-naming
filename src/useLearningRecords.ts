import { useCallback, useState } from 'react';
import type { ProgressMap } from './progress.ts';
import { DRAWN_KEY, MISTAKE_KEY, safeLoad, safeSave, SESSION_KEY, STORAGE_KEY } from './storage.ts';
import type { LastSessionState, MistakeCategory, MistakeRecord, UnitActivityMode } from './types.ts';

/** 브라우저에 저장되는 학습 기록: 단원별 진행률, 마지막 학습 위치, 오답 기록 */
export function useLearningRecords() {
  const [progressMap, setProgressMap] = useState<ProgressMap>(() => safeLoad(STORAGE_KEY, {}));
  const [lastSession, setLastSession] = useState<LastSessionState | null>(() => safeLoad(SESSION_KEY, null));
  const [mistakes, setMistakes] = useState<MistakeRecord[]>(() => safeLoad(MISTAKE_KEY, []));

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

  const resetAll = () => {
    setProgressMap({});
    setLastSession(null);
    setMistakes([]);
    safeSave(STORAGE_KEY, null);
    safeSave(SESSION_KEY, null);
    safeSave(MISTAKE_KEY, null);
    safeSave(DRAWN_KEY, null);
  };

  const resetUnit = (unitId: number) => {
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
  };

  return {
    progressMap,
    setProgressMap,
    lastSession,
    mistakes,
    setMistakes,
    updateSession,
    recordMistake,
    resetAll,
    resetUnit
  };
}
