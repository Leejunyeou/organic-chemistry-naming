import { useEffect, useMemo, useRef, useState } from 'react';
import { MOLECULES } from '../data/course.ts';
import { getPrimaryTargetName } from '../grading.ts';
import { locateParts, nameParts } from '../highlight.ts';
import { LanguageMenu } from '../LanguageMenu.tsx';
import { alternativeStyles, parseName, type Suffix } from '../naming.ts';
import type { QuizQuestion } from '../types.ts';
import { bestTarget, keystrokes, remainingText, trace, type Slot, type TypingLanguage } from '../typing.ts';
import { PracticeFrame } from './PracticeFrame.tsx';

const CLASS_NAME: Record<Suffix, string> = {
  ane: '알케인', ene: '알켄', yne: '알카인', ol: '알코올', al: '알데하이드', one: '케톤', acid: '카복실산',
  oate: '에스터', amide: '아마이드', amine: '아민', nitrile: '나이트릴', benzene: '방향족'
};

function classOf(iupacName: string): string {
  const p = parseName(iupacName);
  if (!p) return '';
  const prefixOnly = p.suffix === 'ane' || p.suffix === 'benzene';
  if (prefixOnly && p.substituents.some((s) => s.name === 'methoxy' || s.name === 'ethoxy')) return '에터';
  if (p.suffix === 'ane' && p.substituents.some((s) => /^(fluoro|chloro|bromo|iodo)$/.test(s.name))) return '할로젠화합물';
  if (p.suffix === 'ane' && p.substituents.some((s) => s.name === 'nitro')) return '나이트로 화합물';
  return (p.cyclo && (p.suffix === 'ane' || p.suffix === 'ene') ? '사이클로' : '') + CLASS_NAME[p.suffix];
}

const answerOf = (q: QuizQuestion) => q.options.find((o) => o.id === q.correctOptionId)!;
/** 첫 번째가 권장 표기이고, 구형 표기로 쳐도 그대로 따라간다. */
const targetsOf = (q: QuizQuestion, language: TypingLanguage) => {
  const { koreanName, iupacName } = answerOf(q);
  return [getPrimaryTargetName(language === 'ko' ? koreanName : iupacName), ...alternativeStyles(getPrimaryTargetName(iupacName))[language]];
};

const SLOT_STYLE: Record<Slot['state'], string> = {
  separator: 'text-slate-900',
  done: 'text-green-700',
  current: 'text-slate-400',
  wrong: 'text-red-600',
  ahead: 'text-slate-300'
};

export function TypingScreen({
  questions,
  index,
  language,
  onComplete,
  onJump,
  onLanguage,
  onZoom
}: {
  questions: QuizQuestion[];
  index: number;
  language: TypingLanguage;
  onComplete: (index: number) => void;
  onJump: (index: number) => void;
  onLanguage: (language: TypingLanguage) => void;
  onZoom: (moleculeId: string, showNumbers: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  /** 앞 문제에서 이미 쓴 낱자 수. 한글 조합이 끊기지 않도록 입력칸을 비우지 않고 건너뛴다. */
  const consumed = useRef(0);
  const [typed, setTyped] = useState<string[]>([]);
  /** 오타 횟수. 바뀔 때마다 틀린 글자를 새로 그려 흔들림을 다시 시작한다. */
  const [typos, setTypos] = useState(0);
  const [echo, setEcho] = useState('');
  const [showNumbers, setShowNumbers] = useState(false);
  const [finished, setFinished] = useState(false);
  const [focused, setFocused] = useState(false);

  const targets = targetsOf(questions[index], language);
  const target = bestTarget(targets, typed, language);
  const { slots } = trace(target, typed, language);

  /** 이름에서 가리킨 조각. 구조식의 해당 부분을 칠한다. */
  const [pointed, setPointed] = useState<number | null>(null);
  const { moleculeId } = questions[index];
  const iupacName = getPrimaryTargetName(answerOf(questions[index]).iupacName);
  const { parts, marks } = useMemo(() => {
    const p = parseName(iupacName);
    const parts = p ? nameParts(target, p) : [];
    return { parts, marks: p ? locateParts(parts, p, MOLECULES[moleculeId]) : [] };
  }, [target, iupacName, moleculeId]);
  useEffect(() => setPointed(null), [target]);

  const read = () => {
    const all = keystrokes(inputRef.current?.value ?? '', language);
    consumed.current = Math.min(consumed.current, all.length);
    if (finished) return;
    const rest = all.slice(consumed.current);
    const goal = bestTarget(targets, rest, language);
    setTyped(rest);
    setEcho(remainingText(inputRef.current?.value ?? '', consumed.current, language));
    const result = trace(goal, rest, language);
    if (rest.length > typed.length && result.slots.some((s) => s.state === 'wrong')) setTypos((n) => n + 1);
    if (result.complete) {
      consumed.current += keystrokes(goal, language).length;
      setFinished(true);
    }
  };
  const readRef = useRef(read);
  readRef.current = read;

  const restart = () => {
    if (inputRef.current) inputRef.current.value = '';
    consumed.current = 0;
    setTyped([]);
    setEcho('');
    setFinished(false);
  };

  useEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => {
      setFinished(false);
      setTyped([]);
      setEcho('');
      onCompleteRef.current(index);
    }, 650);
    return () => clearTimeout(timer);
  }, [finished, index]);

  // 넘어가는 사이에 미리 친 글자를 새 문제에 반영한다.
  useEffect(() => readRef.current(), [index]);

  const jump = (to: number) => {
    restart();
    onJump(to);
    inputRef.current?.focus({ preventScroll: true });
  };

  // 줄이 바뀌더라도 하이픈 뒤에서만 나뉘도록 조각으로 묶는다.
  const groups: { slot: Slot; at: number }[][] = [[]];
  slots.forEach((slot, at) => {
    groups[groups.length - 1].push({ slot, at });
    if (slot.state === 'separator') groups.push([]);
  });
  const partAt = (at: number) => parts.findIndex((part) => at >= part.start && at < part.end);

  return (
    <div ref={stageRef} className="scroll-mt-4">
      <PracticeFrame
        questions={questions}
        index={index}
        tag={(q) => classOf(getPrimaryTargetName(answerOf(q).iupacName))}
        tone={finished ? 'correct' : 'idle'}
        showNumbers={showNumbers}
        onToggleNumbers={() => setShowNumbers((p) => !p)}
        highlight={pointed === null ? undefined : marks[pointed]}
        onZoom={onZoom}
        onCard={(i) => (i === index ? inputRef.current?.focus({ preventScroll: true }) : jump(i))}
        controls={
          <LanguageMenu
            mode={language}
            modes={['ko', 'en']}
            onChange={(l) => {
              restart();
              onLanguage(l === 'en' ? 'en' : 'ko');
              inputRef.current?.focus({ preventScroll: true });
            }}
          />
        }
      >
      <div className="relative px-1 pb-2 text-center">
        <p
          aria-hidden
          onPointerLeave={(e) => e.pointerType === 'mouse' && setPointed(null)}
          // 이름은 입력칸 위에 떠 있으므로, 눌러도 입력칸의 초점이 유지되게 한다.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.focus({ preventScroll: true })}
          className={`relative z-10 cursor-default font-bold leading-snug ${language === 'ko' ? 'text-xl sm:text-3xl' : 'text-lg sm:text-2xl'}`}
        >
          {groups.map((group, g) => (
            <span key={g} className="inline-block whitespace-pre">
              {group.map(({ slot, at }) => {
                const active = slot.state === 'current' || slot.state === 'wrong';
                const part = partAt(at);
                const composing = slot.state === 'current' && slot.char !== [...target][at];
                return (
                  <span
                    key={slot.state === 'wrong' ? `${at}-typo-${typos}` : at}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setPointed(part < 0 ? null : part)}
                    onPointerDown={(e) => {
                      // 손가락으로는 누른 조각을 켜 두고, 다시 누르면 끈다.
                      if (e.pointerType !== 'mouse') setPointed(part < 0 || part === pointed ? null : part);
                    }}
                    className={`relative inline-block ${part >= 0 && part === pointed ? 'bg-yellow-200 ' : ''}${slot.state === 'wrong' ? 'typo-shake ' : ''}${composing ? 'text-blue-600' : part >= 0 && part === pointed && slot.state !== 'done' && slot.state !== 'wrong' ? 'text-slate-600' : SLOT_STYLE[slot.state]} ${
                      active
                        ? `after:absolute after:inset-x-0.5 after:-bottom-0.5 after:h-0.5 after:rounded-full ${
                            slot.state === 'wrong' ? 'after:bg-red-600' : focused ? 'after:bg-blue-600' : 'after:bg-slate-300'
                          }`
                        : ''
                    }`}
                  >
                    {slot.char}
                  </span>
                );
              })}
            </span>
          ))}
        </p>
        <p
          aria-hidden
          className={`mx-auto mt-5 flex h-8 w-full max-w-xs items-center justify-center border-b text-sm text-slate-600 ${
            focused ? 'border-blue-300' : 'border-slate-200'
          }`}
        >
          <span className="whitespace-pre">{echo}</span>
          {focused && <span className="ml-px h-4 w-px animate-pulse bg-blue-600 motion-reduce:animate-none" />}
        </p>
        <input
          ref={inputRef}
          type="text"
          aria-label={`${target} 따라 쓰기`}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          onInput={read}
          onFocus={(e) => {
            setFocused(true);
            e.currentTarget.setSelectionRange(e.currentTarget.value.length, e.currentTarget.value.length);
            if (window.matchMedia('(pointer: coarse)').matches) stageRef.current?.scrollIntoView({ block: 'start' });
          }}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            // 커서는 항상 맨 끝에 둔다.
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) e.preventDefault();
          }}
          onPaste={(e) => e.preventDefault()}
          className="absolute inset-0 h-full w-full cursor-text opacity-0 text-base"
        />
        <span className="sr-only" aria-live="polite">
          {finished ? `${target} 완료` : ''}
        </span>
      </div>
      </PracticeFrame>
    </div>
  );
}
