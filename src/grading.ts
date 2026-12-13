import { alternativeStyles, spelledOutRing } from './naming.ts';
import type { AnswerEvaluation, LanguageMode, MistakeCategory } from './types.ts';

export const MISTAKE_RULE_GUIDE: Record<MistakeCategory, { title: string; advice: string }> = {
  주사슬: {
    title: '주사슬(모체) 선택 규칙',
    advice:
      '가장 긴 연속 탄소 사슬을 찾고, 다중결합이나 주요 작용기(-OH, -CHO, -COOH, -C≡N)의 탄소를 반드시 주사슬에 포함하세요.'
  },
  번호: {
    title: '위치 번호 부여 규칙',
    advice: '작용기·다중결합·치환기가 가능한 가장 작은 번호 집합을 받도록 양 끝에서 비교해 번호를 매기세요.'
  },
  접두어: {
    title: '치환기 및 배수 접두어 규칙',
    advice:
      '동일 치환기가 2개 이상이면 di-/tri-(다이-/트라이-)를 쓰고, 서로 다른 치환기는 영어 알파벳 순서대로 나열하세요.'
  },
  접미어: {
    title: '작용기 접미어 구분 규칙',
    advice:
      '단일(-ane), 이중(-ene), 삼중(-yne), 알코올(-ol), 알데하이드(-al), 케톤(-one), 카복실산(-oic acid), 아민(-amine)의 차이를 정확히 구분하세요.'
  },
  표기: {
    title: 'IUPAC 기호 및 띄어쓰기 규칙',
    advice: '숫자와 문자 사이는 하이픈(-), 숫자와 숫자 사이는 쉼표(,)로 연결하고 불필요한 띄어쓰기를 피하세요.'
  }
};

// 교과서·시약병에서 흔히 쓰는 다른 이름. 정답으로 인정하되 권장 표기를 안내한다.
// 키는 문제 데이터의 영문 IUPAC 체계명이다.
const ACCEPTED_ALIASES: Record<string, { ko?: string[]; en?: string[] }> = {
  '2,2-dimethylpropane': { ko: ['네오펜테인'], en: ['neopentane'] },
  '2-methylbutane': { ko: ['아이소펜테인'], en: ['isopentane'] },
  propene: { ko: ['프로필렌'], en: ['propylene', 'prop-1-ene'] },
  '2-methylprop-1-ene': {
    ko: ['아이소뷰틸렌', '2-메틸프로펜'],
    en: ['isobutylene', '2-methylpropene']
  },
  methylbenzene: { en: ['toluene'] },
  '1,2-dimethylbenzene': { ko: ['오쏘자일렌', '1,2-자일렌'], en: ['o-xylene', 'ortho-xylene', '1,2-xylene'] },
  ethanol: { ko: ['에틸 알코올'], en: ['ethyl alcohol'] },
  'propan-2-ol': {
    ko: ['아이소프로판올', '아이소프로필 알코올'],
    en: ['isopropanol', 'isopropyl alcohol']
  },
  '2-methylpropan-2-ol': {
    ko: ['tert-뷰틸 알코올', 'tert-뷰탄올'],
    en: ['tert-butyl alcohol', 'tert-butanol']
  },
  ethoxyethane: { en: ['diethyl ether'] },
  ethanal: { en: ['acetaldehyde'] },
  propanal: { ko: ['프로피온알데하이드'], en: ['propionaldehyde'] },
  propanone: { ko: ['프로판-2-온', '2-프로판온'], en: ['acetone', 'propan-2-one', '2-propanone'] },
  'butan-2-one': {
    ko: ['뷰탄온', '에틸 메틸 케톤'],
    en: ['butanone', 'ethyl methyl ketone', 'methyl ethyl ketone']
  },
  'ethanoic acid': { ko: ['초산'], en: ['acetic acid'] },
  'propanoic acid': { ko: ['프로피온산'], en: ['propionic acid'] },
  'methyl ethanoate': { ko: ['메틸 아세테이트'], en: ['methyl acetate'] },
  ethanamide: { ko: ['아세트아마이드'], en: ['acetamide'] },
  methanamine: { en: ['methylamine'] },
  ethanamine: { en: ['ethylamine'] },
  'propan-2-amine': {
    ko: ['아이소프로필아민'],
    en: ['isopropylamine']
  },
  ethanenitrile: { en: ['acetonitrile'] },
  '2-methylpropane': { ko: ['아이소뷰테인'], en: ['isobutane'] },
  ethene: { ko: ['에틸렌'], en: ['ethylene'] },
  '1,3-dimethylbenzene': { ko: ['m-자일렌', '메타자일렌', '1,3-자일렌'], en: ['m-xylene', 'meta-xylene', '1,3-xylene'] },
  '1,4-dimethylbenzene': { ko: ['p-자일렌', '파라자일렌', '1,4-자일렌'], en: ['p-xylene', 'para-xylene', '1,4-xylene'] },
  '1,3,5-trimethylbenzene': { ko: ['메시틸렌'], en: ['mesitylene'] },
  '2-methylpropan-1-ol': { ko: ['아이소뷰틸 알코올'], en: ['isobutyl alcohol', 'isobutanol'] },
  methoxymethane: { ko: ['다이메틸 에터'], en: ['dimethyl ether'] },
  methoxyethane: { ko: ['에틸 메틸 에터'], en: ['ethyl methyl ether'] },
  butanal: { ko: ['뷰티르알데하이드'], en: ['butyraldehyde'] },
  'butanoic acid': { ko: ['뷰티르산'], en: ['butyric acid'] },
  'ethyl ethanoate': { ko: ['아세트산 에틸', '에틸 아세테이트'], en: ['ethyl acetate'] },
  'propyl ethanoate': { ko: ['아세트산 프로필', '프로필 아세테이트'], en: ['propyl acetate'] },
  'butyl ethanoate': { ko: ['아세트산 뷰틸', '뷰틸 아세테이트'], en: ['butyl acetate'] },
  cyclohexanamine: { ko: ['사이클로헥실아민'], en: ['cyclohexylamine'] },
  '2-methylpropan-2-amine': { ko: ['tert-뷰틸아민'], en: ['tert-butylamine'] },
  '2,2,4-trimethylpentane': { ko: ['아이소옥테인'], en: ['isooctane'] },
  ethyne: { ko: ['아세틸렌'], en: ['acetylene'] },
  methoxybenzene: { ko: ['아니솔'], en: ['anisole'] },
  '3-chloroprop-1-ene': { ko: ['3-클로로프로펜', '알릴 클로라이드'], en: ['3-chloropropene', 'allyl chloride'] },
  '1,1,1-trichloroethane': { en: ['methyl chloroform'] },
  '2,2-dimethylpropan-1-ol': { ko: ['네오펜틸 알코올'], en: ['neopentyl alcohol'] },
  '2-chloroethan-1-ol': { ko: ['2-클로로에탄올'], en: ['2-chloroethanol'] },
  '2-methoxyethan-1-ol': { ko: ['2-메톡시에탄올'], en: ['2-methoxyethanol'] },
  '2-aminoethan-1-ol': { ko: ['2-아미노에탄올', '에탄올아민'], en: ['2-aminoethanol', 'ethanolamine'] },
  '2-methoxyethan-1-amine': { ko: ['2-메톡시에탄아민'], en: ['2-methoxyethanamine'] },
  methanal: { ko: ['폼알데하이드', '포름알데하이드'], en: ['formaldehyde'] },
  '1-chloropropan-2-one': { ko: ['클로로아세톤'], en: ['chloroacetone'] },
  '1-hydroxypropan-2-one': { ko: ['하이드록시아세톤'], en: ['hydroxyacetone'] },
  'methanoic acid': { ko: ['폼산', '포름산', '개미산'], en: ['formic acid'] },
  methanamide: { ko: ['폼아마이드', '포름아마이드'], en: ['formamide'] },
  'methyl methanoate': { ko: ['메틸 포메이트', '폼산 메틸'], en: ['methyl formate'] },
  'ethyl methanoate': { ko: ['에틸 포메이트', '폼산 에틸'], en: ['ethyl formate'] },
  '2,2-dimethylpropanoic acid': { ko: ['피발산'], en: ['pivalic acid'] },
  '2-hydroxypropanoic acid': { ko: ['젖산', '락트산'], en: ['lactic acid'] },
  '2-oxopropanoic acid': { ko: ['피루브산'], en: ['pyruvic acid'] },
  '2-aminopropanoic acid': { ko: ['알라닌'], en: ['alanine'] },
  '2-amino-3-methylbutanoic acid': { ko: ['발린'], en: ['valine'] }
};

export const getPrimaryTargetName = (rawName: string): string => {
  const match = rawName.trim().match(/^(.+?)\s*\((.+?)\)$/);
  return match ? match[1].trim() : rawName.trim();
};

const extractAliases = (rawName: string): string[] => {
  const trimmed = rawName.trim();
  const match = trimmed.match(/^(.+?)\s*\((.+?)\)$/);
  return match ? [match[1].trim(), match[2].trim(), trimmed] : [trimmed];
};

/** 대시 종류·공백·대소문자를 통일한다. macOS의 자모 분리 입력도 NFC로 합친다. */
const normalizeChemicalName = (text: string): string =>
  text
    .normalize('NFC')
    .trim()
    .replace(/[‐-―−]/g, '-')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*,\s*/g, ',')
    .replace(/\s+/g, ' ')
    .toLowerCase();

const compactChemicalName = (text: string): string => normalizeChemicalName(text).replace(/[\s-]/g, '');

/** 옛 한글 표기(부탄, 디메틸, 시클로…)를 현행 대한화학회 표기로 바꾼다. */
const modernizeKorean = (text: string): string =>
  text
    .replace(/디(?=메틸|에틸|클로로|브로모)/g, '다이')
    .replace(/트리(?=메틸|에틸|클로로|브로모)/g, '트라이')
    .replace(/시클로/g, '사이클로')
    .replace(/히드록시/g, '하이드록시')
    .replace(/요오도/g, '아이오도')
    .replace(/니트로/g, '나이트로')
    .replace(/니트릴/g, '나이트릴')
    .replace(/아미드/g, '아마이드')
    .replace(/알데히드/g, '알데하이드')
    .replace(/에테르/g, '에터')
    .replace(/부(?=탄|텐|틴|틸|트)/g, '뷰')
    .replace(/뷰틴$/, '뷰타인')
    .replace(/메탄$/, '메테인')
    .replace(/에탄$/, '에테인')
    .replace(/프로판$/, '프로페인')
    .replace(/뷰탄$/, '뷰테인')
    .replace(/펜탄$/, '펜테인')
    .replace(/헥산$/, '헥세인')
    .replace(/헵탄$/, '헵테인')
    .replace(/옥탄$/, '옥테인')
    .replace(/노난$/, '노네인')
    .replace(/데칸$/, '데케인');

const hasHangul = (text: string): boolean => /[ᄀ-ᇿ㄰-㆏가-힣]/.test(text);

// 한글 접미어는 앞 글자에 합쳐지므로(뷰테인·뷰텐·뷰타인) 자모로 풀어서 비교한다.
const jamo = (text: string): string => text.normalize('NFD');
const VOWEL_E = 'ᅦ'; // ㅔ
const VOWEL_A = 'ᅡ'; // ㅏ
const FINAL_N = 'ᆫ'; // 받침 ㄴ

// 긴 접미어가 먼저 걸리도록 순서를 유지한다.
const SUFFIXES: Record<'ko' | 'en', [key: string, ending: string][]> = {
  ko: [
    ['benzene', jamo('벤젠')],
    ['oate', jamo('오에이트')],
    ['amide', jamo('아마이드')],
    ['nitrile', jamo('나이트릴')],
    ['amine', jamo('아민')],
    ['ane', VOWEL_E + jamo('인')],
    ['yne', VOWEL_A + jamo('인')],
    ['ene', VOWEL_E + FINAL_N],
    ['ol', jamo('올')],
    ['al', jamo('알')],
    ['one', jamo('온')],
    ['acid', jamo('산')]
  ],
  en: [
    ['benzene', 'benzene'],
    ['oate', 'oate'],
    ['amide', 'amide'],
    ['nitrile', 'nitrile'],
    ['amine', 'amine'],
    ['acid', 'oic acid'],
    ['ane', 'ane'],
    ['yne', 'yne'],
    ['ene', 'ene'],
    ['one', 'one'],
    ['ol', 'ol'],
    ['al', 'al']
  ]
};

const SUBSTITUENT = {
  ko: /^(?:다이|트라이|테트라|메틸|에틸|프로필|뷰틸|플루오로|클로로|브로모|아이오도|나이트로|하이드록시|옥소|아미노|사이아노|메톡시|에톡시)/,
  en: /^(?:di|tri|tetra|methyl|ethyl|propyl|butyl|fluoro|chloro|bromo|iodo|nitro|hydroxy|oxo|amino|cyano|methoxy|ethoxy)/
};

const STEM = {
  ko: /^(사이클로)?(메|에|프로|뷰|펜|헥|헵|옥|노|데|벤)/,
  en: /^(cyclo)?(meth|eth|prop|but|pent|hept|hex|oct|non|dec|benz)/
};

/** 이름을 치환기 목록 + 탄소 어간 + 접미어로 나눈다. */
const parseName = (name: string, lang: 'ko' | 'en') => {
  const normalized = normalizeChemicalName(name);
  const substituents: string[] = [];
  let rest = normalized.replace(/[\d,\-\s]/g, '');
  for (let m = rest.match(SUBSTITUENT[lang]); m; m = rest.match(SUBSTITUENT[lang])) {
    substituents.push(m[0]);
    rest = rest.slice(m[0].length);
  }
  const ending = lang === 'ko' ? jamo(normalized) : normalized;
  return {
    substituents: substituents.join('|'),
    stem: rest.match(STEM[lang])?.[0],
    suffix: SUFFIXES[lang].find(([, s]) => ending.endsWith(s))?.[0],
    numbers: (normalized.match(/\d+/g) || []).join(',')
  };
};

export const diagnoseMistakeCategory = (
  input: string,
  targetKo: string,
  targetEn: string
): MistakeCategory => {
  const lang = hasHangul(input) ? 'ko' : 'en';
  const target = lang === 'ko' ? targetKo : targetEn;
  const bare = (s: string) => normalizeChemicalName(s).replace(/[^\p{L}\p{N}]/gu, '');
  const source = lang === 'ko' ? modernizeKorean(normalizeChemicalName(input)) : input;
  if (bare(source) === bare(target)) return '표기';

  const given = parseName(source, lang);
  const expected = parseName(target, lang);

  if (given.suffix && given.suffix !== expected.suffix) return '접미어';
  if (given.stem !== expected.stem) return '주사슬';
  if (given.substituents !== expected.substituents) return '접두어';
  if (given.numbers !== expected.numbers) return '번호';
  return '표기';
};

export const evaluateUserAnswer = (
  userInput: string,
  koreanRaw: string,
  iupacRaw: string,
  langMode: LanguageMode
): AnswerEvaluation => {
  const raw = userInput.normalize('NFC').trim();
  const primaryKo = getPrimaryTargetName(koreanRaw);
  const primaryEn = getPrimaryTargetName(iupacRaw);
  const recommended =
    langMode === 'ko' ? primaryKo : langMode === 'en' ? primaryEn : `${primaryKo} / ${primaryEn}`;

  if (!raw) {
    return { status: 'wrong', recommended, message: '답안을 입력해 주세요.', mistakeCategory: '표기' };
  }

  const acceptsKo = langMode !== 'en';
  const acceptsEn = langMode !== 'ko';

  if (acceptsKo && raw === primaryKo) {
    return { status: 'exact', recommended: primaryKo, message: '정답입니다! 표기까지 정확합니다.' };
  }
  if (acceptsEn && raw === primaryEn) {
    return { status: 'exact', recommended: primaryEn, message: '정답입니다! IUPAC 표기까지 정확합니다.' };
  }

  const extra = ACCEPTED_ALIASES[primaryEn] ?? {};
  const styles = alternativeStyles(primaryEn);
  const compactRaw = compactChemicalName(raw);
  const modernRaw = compactChemicalName(modernizeKorean(normalizeChemicalName(raw)));

  // 고리에서 생략하는 1번을 적은 이름(2-메틸사이클로헥산-1-올)도 바른 표기다.
  const full = spelledOutRing(primaryEn);
  if (full && ((acceptsKo && compactRaw === compactChemicalName(full.ko)) || (acceptsEn && compactRaw === compactChemicalName(full.en)))) {
    return { status: 'exact', recommended, message: '정답입니다! 고리에서는 1번을 생략해도 됩니다.' };
  }

  // 위치 번호를 모체 앞에 두는 구형 표기(2-메틸-1-프로펜)도 같은 정답이다.
  const oldStyle = [...(acceptsKo ? styles.ko : []), ...(acceptsEn ? styles.en : [])].find((style) =>
    [normalizeChemicalName(raw), modernizeKorean(normalizeChemicalName(raw))].includes(style)
  );
  if (oldStyle) {
    const modern = styles.ko.includes(oldStyle) ? primaryKo : primaryEn;
    return { status: 'exact', recommended: modern, message: `정답입니다! 최신 표기는 "${modern}"입니다.` };
  }

  const matchesKo = [...extractAliases(koreanRaw), ...(extra.ko ?? []), ...styles.ko, ...(full ? [full.ko] : [])].some((alias) => {
    const compact = compactChemicalName(alias);
    return compact === compactRaw || compact === modernRaw;
  });
  const matchesEn = [...extractAliases(iupacRaw), ...(extra.en ?? []), ...styles.en, ...(full ? [full.en] : [])].some(
    (alias) => compactChemicalName(alias) === compactRaw
  );

  if ((acceptsKo && matchesKo) || (acceptsEn && matchesEn)) {
    const rec = acceptsEn && matchesEn ? primaryEn : primaryKo;
    return {
      status: 'format-warning',
      recommended: rec,
      message: `정답이지만 "${rec}" 형태로 쓰는 것을 권장합니다.`
    };
  }

  // 이름은 맞았지만 연습 언어가 다른 경우: 답을 공개하지 않고 다시 입력하게 한다.
  if (matchesKo || matchesEn) {
    return {
      status: 'wrong',
      recommended,
      message:
        langMode === 'ko'
          ? "이름은 맞습니다. 한글 이름으로 다시 써 주세요."
          : "이름은 맞습니다. 영문 이름으로 다시 써 주세요.",
      wrongLanguage: true
    };
  }

  const category = diagnoseMistakeCategory(raw, primaryKo, primaryEn);
  return {
    status: 'wrong',
    recommended,
    message: `오답입니다. (${category} 규칙을 다시 확인해 보세요.)`,
    mistakeCategory: category
  };
};
