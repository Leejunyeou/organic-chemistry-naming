/** 영문 IUPAC 이름을 구조로 해석하고, 한글 이름과 다른 표기법으로 바꾼다. */

export type Suffix =
  | 'ane' | 'ene' | 'yne' | 'ol' | 'al' | 'one' | 'acid' | 'oate' | 'amide' | 'amine' | 'nitrile' | 'benzene';

export interface Substituent {
  name: string;
  locants: number[];
  /** 이름에 위치 번호가 적혀 있었는지 */
  explicit: boolean;
}

export interface ParsedName {
  substituents: Substituent[];
  cyclo: boolean;
  carbons: number;
  suffix: Suffix;
  /** 작용기·다중결합 위치 */
  locant: number;
  explicitLocant: boolean;
  /** 에스터의 -O- 쪽 알킬기 탄소 수 */
  esterAlkyl: number;
}

const STEMS = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
const KO_AN = ['메탄', '에탄', '프로판', '뷰탄', '펜탄', '헥산', '헵탄', '옥탄', '노난', '데칸'];
const KO_ANE = ['메테인', '에테인', '프로페인', '뷰테인', '펜테인', '헥세인', '헵테인', '옥테인', '노네인', '데케인'];
const KO_ENE = ['', '에텐', '프로펜', '뷰텐', '펜텐', '헥센', '헵텐', '옥텐', '노넨', '데센'];
const KO_YNE = ['', '에타인', '프로파인', '뷰타인', '펜타인', '헥사인', '헵타인', '옥타인', '노나인', '데카인'];
const KO_BARE = ['', '에트', '프로프', '뷰트', '펜트', '헥스', '헵트', '옥트', '논', '데크'];
const KO_SUFFIX: Partial<Record<Suffix, string>> = {
  ol: '올', al: '알', one: '온', acid: '산', oate: '오에이트', amide: '아마이드', amine: '아민', nitrile: '나이트릴'
};
const EN_SUFFIX: Partial<Record<Suffix, string>> = {
  ol: 'anol', al: 'anal', one: 'anone', acid: 'anoic acid', oate: 'anoate', amide: 'anamide', amine: 'anamine', nitrile: 'anenitrile'
};
const ALKYL = ['methyl', 'ethyl', 'propyl', 'butyl'];

export const KO_SUBSTITUENT: Record<string, string> = {
  methyl: '메틸', ethyl: '에틸', propyl: '프로필', butyl: '뷰틸',
  fluoro: '플루오로', chloro: '클로로', bromo: '브로모', iodo: '아이오도', nitro: '나이트로',
  methoxy: '메톡시', ethoxy: '에톡시', hydroxy: '하이드록시', amino: '아미노', oxo: '옥소'
};
const KO_MULTIPLIER = ['', '', '다이', '트라이', '테트라'];
const EN_MULTIPLIER = ['', '', 'di', 'tri', 'tetra'];

const SUBSTITUENT_RE = new RegExp(
  `^(?:(\\d(?:,\\d)*)-)?(di|tri|tetra)?(${Object.keys(KO_SUBSTITUENT).join('|')})-?`
);
const PARENT_RE =
  /^(cyclo)?(meth|eth|prop|but|pent|hex|hept|oct|non|dec)(ane$|(?:-(\d)-)?(?:ene|yne)$|an(?:-(\d)-)?(?:ol|one|amine)$|anal$|anoic acid$|anoate$|anamide$|anenitrile$)/;

export function parseName(input: string): ParsedName | null {
  let rest = input;
  let esterAlkyl = 0;
  const ester = rest.match(/^(methyl|ethyl|propyl|butyl) (.+anoate)$/);
  if (ester) {
    esterAlkyl = ALKYL.indexOf(ester[1]) + 1;
    rest = ester[2];
  }
  const substituents: Substituent[] = [];
  for (let m = rest.match(SUBSTITUENT_RE); m; m = rest.match(SUBSTITUENT_RE)) {
    const count = Math.max(1, EN_MULTIPLIER.indexOf(m[2] ?? '-'));
    const locants = m[1] ? m[1].split(',').map(Number) : Array<number>(count).fill(1);
    if (locants.length !== count) return null;
    substituents.push({ name: m[3], locants, explicit: Boolean(m[1]) });
    rest = rest.slice(m[0].length);
  }
  if (rest === 'benzene') {
    return { substituents, cyclo: false, carbons: 6, suffix: 'benzene', locant: 1, explicitLocant: false, esterAlkyl };
  }
  const p = rest.match(PARENT_RE);
  if (!p) return null;
  const suffix = (['nitrile', 'amide', 'amine', 'oate', 'acid', 'ane', 'ene', 'yne', 'one', 'ol', 'al'] as const).find((s) =>
    p[3].endsWith(s)
  )!;
  const explicit = p[4] ?? p[5];
  const defaultLocant = suffix === 'one' && !p[1] ? 2 : 1;
  return {
    substituents,
    cyclo: Boolean(p[1]),
    carbons: STEMS.indexOf(p[2]) + 1,
    suffix,
    locant: explicit ? Number(explicit) : defaultLocant,
    explicitLocant: Boolean(explicit),
    esterAlkyl
  };
}

const koPrefix = (p: ParsedName) =>
  p.substituents
    .map((s) => `${s.explicit ? `${s.locants.join(',')}-` : ''}${KO_MULTIPLIER[s.locants.length]}${KO_SUBSTITUENT[s.name]}`)
    .join('-');

/** 모체의 한글 이름(위치 번호 제외): 펜테인, 펜탄-2-올의 '펜탄올' */
export const koreanParent = (p: ParsedName): string => {
  if (p.suffix === 'benzene') return '벤젠';
  const i = p.carbons - 1;
  const base =
    p.suffix === 'ane' ? KO_ANE[i]
    : p.suffix === 'ene' ? KO_ENE[i]
    : p.suffix === 'yne' ? KO_YNE[i]
    : KO_AN[i] + KO_SUFFIX[p.suffix];
  return (p.cyclo ? '사이클로' : '') + base;
};

/** 이 사이트의 한글 표기: 2-메틸프로프-1-엔, 2-메틸프로판-2-올 (번호는 가리키는 접미어 바로 앞) */
export function toKorean(p: ParsedName): string {
  const ester = p.esterAlkyl ? `${KO_SUBSTITUENT[ALKYL[p.esterAlkyl - 1]]} ` : '';
  if (!p.explicitLocant) return `${ester}${koPrefix(p)}${koreanParent(p)}`;
  const unsaturated = p.suffix === 'ene' || p.suffix === 'yne';
  const head = (p.cyclo ? '사이클로' : '') + (unsaturated ? KO_BARE : KO_AN)[p.carbons - 1];
  const tail = p.suffix === 'ene' ? '엔' : p.suffix === 'yne' ? '아인' : KO_SUFFIX[p.suffix];
  return `${koPrefix(p)}${head}-${p.locant}-${tail}`;
}

/** 번호를 모체 앞에 두는 구형 표기: 2-메틸-1-프로펜, 2-methyl-1-propene. 이것도 정답이다. */
export function alternativeStyles(iupacName: string): { en: string[]; ko: string[] } {
  const p = parseName(iupacName);
  if (!p?.explicitLocant) return { en: [], ko: [] };
  const stem = STEMS[p.carbons - 1];
  const prefixEn = p.substituents
    .map((s) => `${s.explicit ? `${s.locants.join(',')}-` : ''}${EN_MULTIPLIER[s.locants.length]}${s.name}`)
    .join('-');
  const unsaturated = p.suffix === 'ene' || p.suffix === 'yne';
  const tailEn = unsaturated ? p.suffix : EN_SUFFIX[p.suffix];
  return {
    en: [`${prefixEn}${prefixEn ? '-' : ''}${p.locant}-${p.cyclo ? 'cyclo' : ''}${stem}${tailEn}`],
    ko: [`${koPrefix(p)}${p.substituents.length ? '-' : ''}${p.locant}-${koreanParent(p)}`]
  };
}

/** 고리에서 생략한 1번을 모두 적은 표기: 2-methylcyclohexanol → 2-methylcyclohexan-1-ol */
export function spelledOutRing(iupacName: string): { en: string; ko: string } | null {
  const p = parseName(iupacName);
  if (!p?.cyclo || p.explicitLocant || p.suffix === 'ane') return null;
  return {
    en: iupacName.replace(/(ene|ol|one|amine)$/, '-1-$1'),
    ko: toKorean({ ...p, explicitLocant: true })
  };
}

export interface Graph {
  atoms: { element: string; number?: number }[];
  bonds: { a: number; b: number; order: 1 | 2 | 3 }[];
}

/** 치환기·작용기 하나를 이루는 가지. 첫 원자가 모체에 붙는다. */
export interface Branch {
  at: number;
  order: 1 | 2 | 3;
  elements: string[];
}

const BRANCH: Record<string, string[]> = {
  methyl: ['C'], ethyl: ['C', 'C'], propyl: ['C', 'C', 'C'], butyl: ['C', 'C', 'C', 'C'],
  fluoro: ['F'], chloro: ['Cl'], bromo: ['Br'], iodo: ['I'], nitro: ['NO2'],
  methoxy: ['O', 'C'], ethoxy: ['O', 'C', 'C'], hydroxy: ['OH'], amino: ['NH2'], oxo: ['O']
};

export function branchesOf(p: ParsedName): Branch[] {
  const out: Branch[] = [];
  const add = (at: number, elements: string[], order: 1 | 2 | 3 = 1) => out.push({ at, elements, order });
  if (['al', 'acid', 'oate', 'amide', 'one'].includes(p.suffix)) add(p.locant, ['O'], 2);
  if (p.suffix === 'acid' || p.suffix === 'ol') add(p.locant, ['OH']);
  if (p.suffix === 'oate') add(p.locant, ['O', ...Array<string>(p.esterAlkyl).fill('C')]);
  if (p.suffix === 'amide' || p.suffix === 'amine') add(p.locant, ['NH2']);
  if (p.suffix === 'nitrile') add(1, ['N'], 3);
  if (p.suffix === 'al') add(1, ['H']);
  for (const s of p.substituents) for (const l of s.locants) add(l, BRANCH[s.name], s.name === 'oxo' ? 2 : 1);
  return out;
}

export function toGraph(p: ParsedName): Graph {
  const atoms: Graph['atoms'] = Array.from({ length: p.carbons }, (_, i) => ({ element: 'C', number: i + 1 }));
  const bonds: Graph['bonds'] = [];
  for (let i = 1; i < p.carbons; i++) {
    const multiple = i === p.locant && (p.suffix === 'ene' ? 2 : p.suffix === 'yne' && 3);
    bonds.push({ a: i - 1, b: i, order: multiple || 1 });
  }
  if (p.cyclo || p.suffix === 'benzene') bonds.push({ a: p.carbons - 1, b: 0, order: 1 });
  for (const branch of branchesOf(p)) {
    let from = branch.at - 1;
    branch.elements.forEach((element, i) => {
      atoms.push({ element });
      bonds.push({ a: from, b: atoms.length - 1, order: i === 0 ? branch.order : 1 });
      from = atoms.length - 1;
    });
  }
  return { atoms, bonds };
}

/** 원자 번호와 무관한 구조 식별값. 두 이름이 같은 분자인지 비교할 때 쓴다. */
export function fingerprint(p: ParsedName): string {
  const { atoms, bonds } = toGraph(p);
  let labels = atoms.map((a) => a.element + (p.suffix === 'benzene' ? '*' : ''));
  for (let round = 0; round < atoms.length; round++) {
    const raw = labels.map(
      (l, i) =>
        `${l}(${bonds
          .flatMap((b) => (b.a === i ? [b.order + labels[b.b]] : b.b === i ? [b.order + labels[b.a]] : []))
          .sort()
          .join(',')})`
    );
    // 길이가 폭발하지 않도록 짧은 해시로 줄인다.
    labels = raw.map((s) => {
      let h = 5381;
      let g = 52711;
      for (let i = 0; i < s.length; i++) {
        h = (h * 33) ^ s.charCodeAt(i);
        g = (g * 31) ^ s.charCodeAt(i);
      }
      return (h >>> 0).toString(36) + (g >>> 0).toString(36);
    });
  }
  return labels.sort().join('.');
}
