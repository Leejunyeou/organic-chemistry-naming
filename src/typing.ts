/**
 * 받아쓰기 타자 판정. 한글은 조합 중에 "메" → "멭" → "메티"처럼 글자가 바뀌므로
 * 글자가 아니라 자판을 누른 순서(낱자)로 풀어서 비교한다.
 */
export type TypingLanguage = 'ko' | 'en';

const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const VOWELS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const FINALS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const COMPOUND: Record<string, string> = {
  ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ',
  ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ'
};

/** 두벌식 자판. 한/영 전환을 잊어도 같은 자리의 글자로 읽는다. */
const LATIN = 'qwertyuiopasdfghjklzxcvbnm';
const HANGUL = 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ';
const SHIFTED: Record<string, string> = { Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' };
const UNSHIFTED = Object.fromEntries(Object.entries(SHIFTED).map(([latin, jamo]) => [jamo, latin.toLowerCase()]));

const SEPARATOR = /[^0-9A-Za-z가-힣ㄱ-ㅣ]/;

function syllable(char: string): [string, string, string] | null {
  const code = char.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return null;
  return [INITIALS[Math.floor(code / 588)], VOWELS[Math.floor((code % 588) / 28)], FINALS[code % 28]];
}

/** 입력을 자판 누른 순서로 푼다. 하이픈, 쉼표, 공백은 입력하지 않아도 되므로 뺀다. */
export function keystrokes(text: string, language: TypingLanguage): string[] {
  return [...text.normalize('NFC')]
    .filter((c) => !SEPARATOR.test(c))
    .flatMap((c) => syllable(c) ?? [c])
    .flatMap((c) => [...(COMPOUND[c] ?? c)])
    .map((c) => {
      if (language === 'ko') return SHIFTED[c] ?? (/[a-z]/i.test(c) ? HANGUL[LATIN.indexOf(c.toLowerCase())] : c);
      return UNSHIFTED[c] ?? (HANGUL.includes(c) ? LATIN[HANGUL.indexOf(c)] : c.toLowerCase());
    });
}

/** 한 글자에서 낱자 n개까지 친 모양. '틸'의 2개 → '티' */
function partial(char: string, n: number): string {
  const parts = syllable(char);
  if (!parts || n <= 1) return parts ? parts[0] : char;
  const keys = keystrokes(char, 'ko');
  const vowelKeys = COMPOUND[parts[1]]?.length ?? 1;
  const vowel = n > vowelKeys ? parts[1] : keys[1];
  const final = n > 1 + vowelKeys ? keys[1 + vowelKeys] : '';
  return String.fromCharCode(0xac00 + (INITIALS.indexOf(parts[0]) * 21 + VOWELS.indexOf(vowel)) * 28 + FINALS.indexOf(final));
}

export interface Slot {
  char: string;
  state: 'separator' | 'done' | 'current' | 'wrong' | 'ahead';
}

/** 따라 쓸 이름을 글자별 상태로 나눈다. */
export function trace(target: string, typed: string[], language: TypingLanguage): { slots: Slot[]; complete: boolean; matched: number } {
  const keys = keystrokes(target, language);
  let matched = 0;
  while (matched < keys.length && typed[matched] === keys[matched]) matched++;
  const wrong = typed.length > matched && matched < keys.length;
  let start = 0;
  const slots = [...target].map((char): Slot => {
    if (SEPARATOR.test(char)) return { char, state: 'separator' };
    const from = start;
    start += keystrokes(char, language).length;
    if (matched >= start) return { char, state: 'done' };
    if (matched < from) return { char, state: 'ahead' };
    if (wrong) return { char, state: 'wrong' };
    return { char: matched > from ? partial(char, matched - from) : char, state: matched > from ? 'done' : 'current' };
  });
  // 조합 중인 글자도 '지금 쓰는 칸'이다.
  const active = slots.findIndex((s, i) => s.state === 'done' && s.char !== [...target][i]);
  if (active >= 0) slots[active].state = 'current';
  return { slots, complete: matched === keys.length, matched };
}

/** 여러 정답 표기 가운데 지금까지 친 내용과 가장 많이 맞는 것을 고른다. 같으면 앞의 것(권장 표기). */
export const bestTarget = (targets: string[], typed: string[], language: TypingLanguage): string =>
  targets.reduce((best, t) => (trace(t, typed, language).matched > trace(best, typed, language).matched ? t : best));

/** 입력칸 글자 중 앞 문제에서 쓴 낱자 수만큼을 뺀 나머지 */
export function remainingText(value: string, consumed: number, language: TypingLanguage): string {
  let used = 0;
  let rest = '';
  for (const char of value.normalize('NFC')) {
    const keys = keystrokes(char, language);
    if (used >= consumed) rest += char;
    else if (used + keys.length > consumed) rest += keys.slice(consumed - used).join('');
    used += keys.length;
  }
  return rest;
}

const WEIGHTS: Record<string, number> = {
  C: 12.011, H: 1.008, O: 15.999, N: 14.007, F: 18.998, Cl: 35.45, Br: 79.904, I: 126.904
};

export const molarMass = (formula: string): number =>
  [...formula.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce((sum, [, e, n]) => sum + WEIGHTS[e] * Number(n || 1), 0);
