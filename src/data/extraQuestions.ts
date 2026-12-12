import { fingerprint, KO_SUBSTITUENT, koreanParent, parseName, toGraph, toKorean, type ParsedName, type Suffix } from '../naming.ts';
import type { QuizQuestion } from '../types.ts';
import { drawMolecule } from './drawMolecule.ts';
import type { MoleculeSpec } from './molecules.ts';

/**
 * [정답, 오답 보기 3개]를 영문 IUPAC 이름으로만 적는다. 쉬운 문제부터 순서대로 둔다.
 * 한글 이름, 그림, 분자식, 힌트, 해설, 보기별 오답 이유는 이름에서 계산한다.
 */
type Entry = [answer: string, wrong1: string, wrong2: string, wrong3: string];

export const EXTRA_ENTRIES: Record<number, Entry[]> = {
  1: [
    ['butane', 'propane', 'pentane', '2-methylpropane'],
    ['pentane', 'butane', 'hexane', '2-methylbutane'],
    ['2-methylpropane', 'butane', '1-methylpropane', '2-methylbutane'],
    ['heptane', 'hexane', 'octane', '2-methylhexane'],
    ['cyclohexane', 'hexane', 'cyclopentane', 'methylcyclopentane'],
    ['2-methylpentane', '4-methylpentane', '3-methylpentane', '2-methylhexane'],
    ['3-methylhexane', '4-methylhexane', '2-methylhexane', '3-methylheptane'],
    ['ethylcyclopentane', 'methylcyclopentane', 'ethylcyclohexane', 'propylcyclopentane'],
    ['2,2-dimethylbutane', '3,3-dimethylbutane', '2,3-dimethylbutane', '2-methylbutane'],
    ['2,3-dimethylbutane', '2,2-dimethylbutane', '2-methylpentane', '2,3-dimethylpentane'],
    ['3-ethylpentane', '2-ethylpentane', '3-methylpentane', '3-ethylhexane'],
    ['2,4-dimethylpentane', '2,3-dimethylpentane', '3,3-dimethylpentane', '2,4-dimethylhexane'],
    ['1,3-dimethylcyclohexane', '1,5-dimethylcyclohexane', '1,2-dimethylcyclohexane', '1,3-dimethylcyclopentane'],
    ['2,2,3-trimethylbutane', '2,3,3-trimethylbutane', '2,2-dimethylbutane', '2,3-dimethylbutane'],
    ['3-ethyl-2-methylpentane', '3-ethyl-4-methylpentane', '2-methyl-3-ethylpentane', '3-ethylpentane'],
    ['4-ethyl-2-methylhexane', '3-ethyl-5-methylhexane', '2-methyl-4-ethylhexane', '4-ethyl-2-methylheptane']
  ],
  2: [
    ['ethene', 'ethane', 'ethyne', 'propene'],
    ['propyne', 'propene', 'propane', 'but-1-yne'],
    ['but-1-ene', 'but-3-ene', 'but-2-ene', 'but-1-yne'],
    ['but-2-yne', 'but-1-yne', 'but-2-ene', 'pent-2-yne'],
    ['pent-1-ene', 'pent-4-ene', 'pent-2-ene', 'pentane'],
    ['pent-2-ene', 'pent-3-ene', 'pent-1-ene', 'pent-2-yne'],
    ['pent-1-yne', 'pent-4-yne', 'pent-2-yne', 'pent-1-ene'],
    ['cyclohexene', 'cyclohexane', 'cyclopentene', 'hex-1-ene'],
    ['hex-3-ene', 'hex-2-ene', 'hex-3-yne', 'pent-2-ene'],
    ['hex-2-yne', 'hex-4-yne', 'hex-3-yne', 'hex-2-ene'],
    ['2-methylbut-1-ene', '2-ethylpropene', '3-methylbut-1-ene', '2-methylbut-2-ene'],
    ['3-methylbut-1-ene', '2-methylbut-3-ene', '2-methylbut-1-ene', '3-methylbut-1-yne'],
    ['2-methylbut-2-ene', '3-methylbut-2-ene', '2-methylbut-1-ene', 'pent-2-ene'],
    ['4-methylpent-2-ene', '2-methylpent-3-ene', '4-methylpent-1-ene', 'hex-2-ene'],
    ['4-methylpent-1-yne', '2-methylpent-4-yne', '3-methylpent-1-yne', '4-methylpent-1-ene'],
    ['2,3-dimethylbut-2-ene', '2,3-dimethylbut-1-ene', '2-methylbut-2-ene', '2,3-dimethylbutane']
  ],
  3: [
    ['ethylbenzene', 'methylbenzene', 'propylbenzene', '1,2-dimethylbenzene'],
    ['bromobenzene', 'chlorobenzene', 'bromocyclohexane', 'iodobenzene'],
    ['fluorobenzene', 'chlorobenzene', 'fluorocyclohexane', '1,2-difluorobenzene'],
    ['iodobenzene', 'bromobenzene', 'iodocyclohexane', 'nitrobenzene'],
    ['propylbenzene', 'ethylbenzene', 'butylbenzene', 'propylcyclohexane'],
    ['1,3-dimethylbenzene', '1,5-dimethylbenzene', '1,2-dimethylbenzene', '1,4-dimethylbenzene'],
    ['1,4-dimethylbenzene', '1,2-dimethylbenzene', '1,3-dimethylbenzene', '1-ethyl-4-methylbenzene'],
    ['1,2-dichlorobenzene', '1,6-dichlorobenzene', '1,3-dichlorobenzene', '1,4-dichlorobenzene'],
    ['1,3-dichlorobenzene', '1,5-dichlorobenzene', '1,4-dichlorobenzene', 'chlorobenzene'],
    ['1,4-dichlorobenzene', '1,3-dichlorobenzene', '1,2-dichlorobenzene', '1,4-dibromobenzene'],
    ['1,4-dibromobenzene', '1,3-dibromobenzene', '1,4-dichlorobenzene', 'bromobenzene'],
    ['1,3-dinitrobenzene', '1,5-dinitrobenzene', '1,2-dinitrobenzene', 'nitrobenzene'],
    ['1-bromo-4-chlorobenzene', '1-chloro-4-bromobenzene', '1-bromo-3-chlorobenzene', '1-bromo-2-chlorobenzene'],
    ['1-chloro-3-nitrobenzene', '1-chloro-5-nitrobenzene', '1-chloro-2-nitrobenzene', '1-bromo-3-nitrobenzene'],
    ['1-ethyl-2-methylbenzene', '2-ethyl-1-methylbenzene', '1,2-dimethylbenzene', '1-ethyl-4-methylbenzene'],
    ['1,3,5-trimethylbenzene', '1,2,4-trimethylbenzene', '1,3-dimethylbenzene', '1,2,3-trimethylbenzene']
  ],
  4: [
    ['chloroethane', 'chloromethane', 'bromoethane', '1-chloropropane'],
    ['1-chloropropane', '3-chloropropane', '2-chloropropane', '1-chlorobutane'],
    ['2-bromopropane', '1-bromopropane', '2-chloropropane', '2-bromobutane'],
    ['1-iodopropane', '3-iodopropane', '2-iodopropane', '1-bromopropane'],
    ['2-bromobutane', '3-bromobutane', '1-bromobutane', '2-bromopropane'],
    ['2-fluorobutane', '3-fluorobutane', '2-chlorobutane', '2-fluoropentane'],
    ['bromocyclohexane', 'bromobenzene', 'bromocyclopentane', 'chlorocyclohexane'],
    ['3-chlorohexane', '4-chlorohexane', '2-chlorohexane', '3-chloropentane'],
    ['1,1-dichloroethane', '2,2-dichloroethane', '1,2-dichloroethane', 'chloroethane'],
    ['2,2-dichloropropane', '1,2-dichloropropane', '2-chloropropane', '1,1-dichloropropane'],
    ['1,3-dibromopropane', '1,2-dibromopropane', '1,3-dichloropropane', '1,3-dibromobutane'],
    ['2-chloro-2-methylpropane', '1-chloro-2-methylpropane', '2-chlorobutane', '2-bromo-2-methylpropane'],
    ['1-chloro-2-methylpropane', '3-chloro-2-methylpropane', '2-chloro-2-methylpropane', '1-chlorobutane'],
    ['1-bromo-3-methylbutane', '4-bromo-2-methylbutane', '1-bromo-2-methylbutane', '1-bromopentane'],
    ['2-chloro-3-methylbutane', '3-chloro-2-methylbutane', '2-methyl-3-chlorobutane', '2-bromo-3-methylbutane'],
    ['1-bromo-2-chloroethane', '2-bromo-1-chloroethane', '1-chloro-2-bromoethane', '1,2-dibromoethane']
  ],
  5: [
    ['propan-1-ol', 'propan-3-ol', 'propan-2-ol', 'ethanol'],
    ['butan-1-ol', 'butan-4-ol', 'butan-2-ol', 'pentan-1-ol'],
    ['butan-2-ol', 'butan-3-ol', 'butan-1-ol', 'propan-2-ol'],
    ['pentan-2-ol', 'pentan-4-ol', 'pentan-3-ol', 'butan-2-ol'],
    ['pentan-3-ol', 'pentan-2-ol', 'hexan-3-ol', 'pentan-1-ol'],
    ['hexan-1-ol', 'hexan-6-ol', 'pentan-1-ol', 'hexan-2-ol'],
    ['cyclohexanol', 'hexan-1-ol', 'cyclopentanol', 'cyclohexane'],
    ['methoxymethane', 'ethanol', 'methoxyethane', 'ethoxyethane'],
    ['methoxyethane', 'ethoxymethane', 'ethoxyethane', 'propan-1-ol'],
    ['1-methoxypropane', 'methoxyethane', '1-ethoxypropane', '2-methoxypropane'],
    ['2-methoxypropane', '1-methoxypropane', 'propan-2-ol', '2-ethoxypropane'],
    ['2-methylpropan-1-ol', '2-methylpropan-3-ol', '2-methylpropan-2-ol', 'butan-1-ol'],
    ['2-methylbutan-2-ol', '3-methylbutan-3-ol', '3-methylbutan-2-ol', 'pentan-2-ol'],
    ['3-methylbutan-1-ol', '2-methylbutan-4-ol', '2-methylbutan-1-ol', 'pentan-1-ol'],
    ['3-methylbutan-2-ol', '2-methylbutan-3-ol', '2-methylbutan-2-ol', '3-methylbutan-1-ol'],
    ['4-methylpentan-2-ol', '2-methylpentan-4-ol', '3-methylpentan-2-ol', '4-methylpentan-1-ol']
  ],
  6: [
    ['butanal', 'propanal', 'butan-2-one', 'butan-1-ol'],
    ['pentanal', 'butanal', 'pentan-2-one', 'hexanal'],
    ['pentan-2-one', 'pentan-4-one', 'pentan-3-one', 'pentanal'],
    ['pentan-3-one', 'pentan-2-one', 'hexan-3-one', 'pentan-3-ol'],
    ['hexanal', 'pentanal', 'hexan-2-one', 'hexan-1-ol'],
    ['hexan-2-one', 'hexan-5-one', 'hexan-3-one', 'hexanal'],
    ['hexan-3-one', 'hexan-4-one', 'hexan-2-one', 'heptan-3-one'],
    ['2-methylpropanal', 'butanal', '2-methylpropan-1-ol', '2-methylbutanal'],
    ['3-methylbutanal', '2-methylbutanal', 'pentanal', '3-methylpentanal'],
    ['2-methylbutanal', '2-ethylpropanal', '3-methylbutanal', '2-methylpropanal'],
    ['3-methylbutan-2-one', '2-methylbutan-3-one', 'pentan-2-one', '3-methylbutanal'],
    ['4-methylpentanal', '3-methylpentanal', '4-methylpentan-2-one', '2-methylpentanal'],
    ['2,2-dimethylpropanal', '2-methylpropanal', '3,3-dimethylbutanal', '2,2-dimethylpropan-1-ol'],
    ['4-methylpentan-2-one', '2-methylpentan-4-one', '3-methylpentan-2-one', 'hexan-2-one'],
    ['3-methylpentan-2-one', '3-methylpentan-4-one', '4-methylpentan-2-one', '3-methylpentanal'],
    ['2-methylpentan-3-one', '4-methylpentan-3-one', '3-methylpentan-2-one', 'hexan-3-one']
  ],
  7: [
    ['butanoic acid', 'propanoic acid', 'butanal', 'butan-1-ol'],
    ['pentanoic acid', 'butanoic acid', 'hexanoic acid', 'pentan-2-one'],
    ['hexanoic acid', 'pentanoic acid', 'hexanal', 'heptanoic acid'],
    ['propanamide', 'ethanamide', 'propan-1-amine', 'propanoic acid'],
    ['butanamide', 'propanamide', 'butan-1-amine', 'butanenitrile'],
    ['ethyl ethanoate', 'methyl propanoate', 'ethyl propanoate', 'butanoic acid'],
    ['methyl propanoate', 'ethyl ethanoate', 'propyl methanoate', 'butanoic acid'],
    ['ethyl propanoate', 'propyl ethanoate', 'ethyl butanoate', 'ethyl ethanoate'],
    ['propyl ethanoate', 'ethyl propanoate', 'methyl butanoate', 'propyl propanoate'],
    ['methyl butanoate', 'butyl methanoate', 'methyl propanoate', 'ethyl butanoate'],
    ['ethyl butanoate', 'butyl ethanoate', 'ethyl propanoate', 'propyl butanoate'],
    ['butyl ethanoate', 'ethyl butanoate', 'propyl ethanoate', 'butyl propanoate'],
    ['2-methylpropanoic acid', 'butanoic acid', '2-methylpropanal', '2-methylbutanoic acid'],
    ['3-methylbutanoic acid', '2-methylbutanoic acid', 'pentanoic acid', '3-methylbutanal'],
    ['2-methylbutanoic acid', '2-ethylpropanoic acid', '3-methylbutanoic acid', '2-methylpropanoic acid'],
    ['2-methylpropanamide', 'butanamide', '2-methylpropan-1-amine', '2-methylpropanoic acid']
  ],
  8: [
    ['propan-1-amine', 'propan-3-amine', 'propan-2-amine', 'butan-1-amine'],
    ['butan-1-amine', 'butan-4-amine', 'butan-2-amine', 'pentan-1-amine'],
    ['butan-2-amine', 'butan-3-amine', 'butan-1-amine', 'propan-2-amine'],
    ['propanenitrile', 'ethanenitrile', 'propan-1-amine', 'propanamide'],
    ['butanenitrile', 'propanenitrile', 'pentanenitrile', 'butan-1-amine'],
    ['pentan-1-amine', 'pentan-5-amine', 'hexan-1-amine', 'pentan-2-amine'],
    ['pentan-2-amine', 'pentan-4-amine', 'pentan-3-amine', 'butan-2-amine'],
    ['pentan-3-amine', 'pentan-2-amine', 'hexan-3-amine', 'pentan-3-ol'],
    ['pentanenitrile', 'butanenitrile', 'hexanenitrile', 'pentan-1-amine'],
    ['cyclohexanamine', 'hexan-1-amine', 'cyclopentanamine', 'cyclohexanol'],
    ['2-methylpropan-1-amine', '2-methylpropan-3-amine', '2-methylpropan-2-amine', 'butan-1-amine'],
    ['2-methylpropan-2-amine', '2-methylpropan-1-amine', 'butan-2-amine', '2-methylpropan-2-ol'],
    ['3-methylbutan-1-amine', '2-methylbutan-4-amine', '2-methylbutan-1-amine', '3-methylbutan-1-ol'],
    ['2-methylpropanenitrile', 'butanenitrile', '2-methylbutanenitrile', '2-methylpropan-1-amine'],
    ['3-methylbutanenitrile', '2-methylbutanenitrile', 'pentanenitrile', '3-methylbutanamide'],
    ['2-methylbutanenitrile', '2-ethylpropanenitrile', '3-methylbutanenitrile', '2-methylpropanenitrile']
  ]
};

const parse = (name: string): ParsedName => {
  const p = parseName(name);
  if (!p) throw new Error(`해석할 수 없는 이름: ${name}`);
  return p;
};

/** 받침에 맞는 조사를 붙인다. */
const josa = (word: string, withFinal: string, without: string) =>
  word + ((word.replace(/[^가-힣]/g, '').slice(-1).charCodeAt(0) - 0xac00) % 28 ? withFinal : without);

const CLASS: Record<Suffix, string> = {
  ane: '단일결합만 있는 알케인', ene: '이중결합', yne: '삼중결합', ol: '알코올 -OH', al: '알데하이드 -CHO', one: '케톤 C=O',
  acid: '카복실산 -COOH', oate: '에스터 -COO-', amide: '아마이드 -CONH₂', amine: '아민 -NH₂', nitrile: '나이트릴 -C≡N', benzene: '벤젠'
};
const isEther = (p: ParsedName) => p.substituents.some((s) => s.name.endsWith('oxy'));
const classOf = (p: ParsedName) => (isEther(p) ? '에터 -O-' : CLASS[p.suffix]);
const shapeOf = (p: ParsedName) => (p.suffix === 'benzene' ? '벤젠 고리' : p.cyclo ? '포화 고리' : '사슬');
const ringLike = (p: ParsedName) => p.cyclo || p.suffix === 'benzene';
const unit = (p: ParsedName) => (ringLike(p) ? '고리' : '주사슬');
const ALKYL_KO = ['', '메틸', '에틸', '프로필', '뷰틸'];

const composition = (p: ParsedName) =>
  [...p.substituents]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((s) => `${KO_SUBSTITUENT[s.name]} ${s.locants.length}개`)
    .join(', ') || '치환기 없음';
const locantsOf = (p: ParsedName) => p.substituents.flatMap((s) => s.locants).sort((a, b) => a - b).join(',');
const alphabetical = (p: ParsedName) => p.substituents.every((s, i, all) => i === 0 || all[i - 1].name < s.name);

export function explainWrong(wrong: ParsedName, right: ParsedName): string {
  if (fingerprint(wrong) === fingerprint(right)) {
    if (isEther(right)) return '모체가 틀렸다 (긴 사슬을 모체로, 짧은 쪽을 알콕시로 두어야 함)';
    if (wrong.carbons !== right.carbons) return `주사슬을 짧게 잡았다 (탄소 ${wrong.carbons}개가 아니라 ${right.carbons}개)`;
    if (!alphabetical(wrong)) {
      const sameNumbers = right.substituents.every((s) =>
        wrong.substituents.some((w) => w.name === s.name && w.locants.join() === s.locants.join())
      );
      return sameNumbers
        ? '치환기 순서가 틀렸다 (번호 크기가 아니라 영어 알파벳 순서로 나열함)'
        : '치환기 순서가 틀렸다 (번호가 동률이므로 알파벳이 앞서는 치환기가 작은 번호를 받고 먼저 나옴)';
    }
    if (wrong.locant === right.locant && locantsOf(wrong) === locantsOf(right))
      return '알파벳 우선 번호 위반 (번호가 동률이면 알파벳이 앞서는 치환기가 작은 번호를 받음)';
    return `번호가 최소가 아니다 (${ringLike(right) ? '더 작은 번호가 되는 방향으로 돌아야 함' : '반대쪽 끝에서 매겨야 함'})`;
  }
  if (wrong.cyclo !== right.cyclo && wrong.suffix !== 'benzene' && right.suffix !== 'benzene')
    return `모체가 틀렸다 (${right.cyclo ? '사슬이 아니라 탄소 고리' : '고리가 아니라 사슬'})`;
  if (shapeOf(wrong) !== shapeOf(right)) return `모체가 틀렸다 (${josa(shapeOf(wrong), '이', '가')} 아니라 ${shapeOf(right)})`;
  if (classOf(wrong) !== classOf(right)) {
    const bondOnly = ['ane', 'ene', 'yne'];
    const label = bondOnly.includes(wrong.suffix) && bondOnly.includes(right.suffix) && !isEther(right) ? '결합 종류' : '작용기';
    return `${josa(label, '이', '가')} 틀렸다 (${classOf(wrong)} → 정답은 ${classOf(right)})`;
  }
  if (wrong.suffix === 'oate' && (wrong.carbons !== right.carbons || wrong.esterAlkyl !== right.esterAlkyl)) {
    if (wrong.carbons === right.esterAlkyl && wrong.esterAlkyl === right.carbons) return '에스터 양쪽 사슬을 거꾸로 읽었다';
    const parts: string[] = [];
    if (wrong.esterAlkyl !== right.esterAlkyl) parts.push(`-O- 쪽은 ${ALKYL_KO[right.esterAlkyl]}`);
    if (wrong.carbons !== right.carbons) parts.push(`C=O 쪽은 탄소 ${right.carbons}개`);
    return `에스터 사슬 길이가 틀렸다 (${parts.join(', ')})`;
  }
  if (wrong.carbons !== right.carbons)
    return `${unit(right)} 탄소 수가 틀렸다 (탄소 ${wrong.carbons}개가 아니라 ${right.carbons}개)`;
  if (wrong.locant !== right.locant) {
    const what = right.suffix === 'ene' || right.suffix === 'yne' ? CLASS[right.suffix] : '작용기';
    return `${what} 위치가 틀렸다 (${wrong.locant}번이 아니라 ${right.locant}번)`;
  }
  if (composition(wrong) !== composition(right))
    return `치환기 종류나 개수가 틀렸다 (${composition(wrong)} → 정답은 ${composition(right)})`;
  return `치환기 위치가 틀렸다 (${locantsOf(wrong)}번이 아니라 ${locantsOf(right)}번)`;
}

const HYDROGENS: Record<string, number> = { OH: 1, NH2: 2, H: 1 };
const VALENCE: Record<string, number> = { C: 4, N: 3, O: 2 };
function formulaOf(p: ParsedName): string {
  const { atoms, bonds } = toGraph(p);
  const count: Record<string, number> = {};
  const add = (e: string, n: number) => (count[e] = (count[e] ?? 0) + n);
  atoms.forEach(({ element }, i) => {
    const used = bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.order : 0), 0);
    if (element === 'NO2') {
      add('N', 1);
      add('O', 2);
    } else if (element === 'C') {
      add('C', 1);
      add('H', VALENCE.C - used - (p.suffix === 'benzene' && i < 6 ? 1 : 0));
    } else {
      if (element !== 'H') add(element.replace(/H\d?$/, ''), 1);
      add('H', HYDROGENS[element] ?? 0);
    }
  });
  const order = ['C', 'H', ...Object.keys(count).filter((e) => e !== 'C' && e !== 'H').sort()];
  return order.filter((e) => count[e]).map((e) => e + (count[e] > 1 ? count[e] : '')).join('');
}

function explanationOf(en: string, p: ParsedName): QuizQuestion['explanation'] {
  const n = p.carbons;
  const multiple = p.suffix === 'ene' || p.suffix === 'yne';
  const terminal = ['al', 'acid', 'oate', 'amide', 'nitrile'].includes(p.suffix);
  const parentName = koreanParent(p);
  const bond = CLASS[p.suffix];
  const groupAtom = p.suffix === 'one' ? 'C=O' : p.suffix === 'amine' ? '-NH₂' : '-OH';
  const subs = p.substituents;
  const numberedSubs = subs.filter((s) => s.explicit);

  const parentChain =
    p.suffix === 'benzene' ? '방향족 벤젠 고리가 모체입니다.'
    : p.cyclo ? `탄소 ${n}개 고리가 모체이므로 ${parentName}입니다.`
    : isEther(p) ? `산소 양쪽 중 긴 사슬(같으면 어느 쪽이든)이 모체이므로 탄소 ${n}개(${parentName})입니다.`
    : multiple ? `${josa(bond, '을', '를')} 포함한 가장 긴 사슬은 탄소 ${n}개(${parentName})입니다.`
    : terminal ? `작용기의 탄소를 포함해 가장 긴 사슬은 탄소 ${n}개(${parentName})입니다.`
    : p.suffix === 'ane' ? `가장 긴 연속 탄소 사슬은 탄소 ${n}개(${parentName})입니다.`
    : p.suffix === 'one' ? `C=O 탄소를 포함한 가장 긴 사슬은 탄소 ${n}개(${parentName})입니다.`
    : `${groupAtom}가 붙은 탄소를 포함한 가장 긴 사슬은 탄소 ${n}개(${parentName})입니다.`;

  let numbering: string;
  if (terminal) numbering = '작용기의 탄소가 항상 1번이므로 작용기의 위치 번호는 쓰지 않습니다.';
  else if (p.explicitLocant)
    numbering = multiple
      ? `${josa(bond, '이', '가')} 가장 작은 번호인 ${p.locant}번에서 시작하도록 매깁니다.`
      : `${p.suffix === 'one' ? 'C=O' : groupAtom}의 탄소가 가장 작은 번호인 ${p.locant}번이 되도록 매깁니다.`;
  else if (numberedSubs.length) numbering = `치환기 번호가 가장 작은 조합인 ${locantsOf(p)}번이 되도록 매깁니다.`;
  else if (ringLike(p) && (subs.length || p.suffix !== 'ane'))
    numbering = '고리에서 기준이 되는 자리는 항상 1번이므로 번호를 생략합니다.';
  else if (subs.length || p.suffix !== 'ane') numbering = '위치가 달라도 같은 분자가 되므로 번호를 생략합니다.';
  else numbering = '치환기가 없어 위치 번호가 필요 없습니다.';
  if (numberedSubs.length > 1 && isTie(en)) numbering += ' 반대로 매겨도 번호가 같으므로 알파벳이 앞서는 치환기에 작은 번호를 줍니다.';

  const list = subs
    .map((s) => `${s.explicit ? `${s.locants.join(',')}번 탄소에 ` : ''}${KO_SUBSTITUENT[s.name]}기 ${s.locants.length}개`)
    .join(', ');
  const substituents =
    p.suffix === 'oate'
      ? `-O- 쪽에 탄소 ${p.esterAlkyl}개가 있으므로 이름 앞에 ${josa(ALKYL_KO[p.esterAlkyl], '을', '를')} 씁니다.`
      : list ? `${list}가 붙어 있습니다.` : '추가 치환기가 없습니다.';

  return { parentChain, numbering, substituents, summary: `${toKorean(p)} (${en})` };
}

/** 치환기 이름을 맞바꿔도 번호 조합이 같은(알파벳 순서로 정해지는) 경우인지 */
function isTie(en: string): boolean {
  const p = parse(en);
  if (p.substituents.length !== 2 || p.substituents.some((s) => s.locants.length !== 1)) return false;
  const [a, b] = p.substituents;
  return (
    a.locants[0] !== b.locants[0] &&
    fingerprint({ ...p, substituents: [{ ...a, locants: b.locants }, { ...b, locants: a.locants }] }) === fingerprint(p)
  );
}

export const EXTRA_MOLECULES: Record<string, MoleculeSpec> = {};
export const EXTRA_QUESTIONS: Record<number, QuizQuestion[]> = {};

for (const [id, entries] of Object.entries(EXTRA_ENTRIES)) {
  const unitId = Number(id);
  EXTRA_QUESTIONS[unitId] = entries.map(([answer, ...wrongs], i) => {
    const p = parse(answer);
    const moleculeId = `gen:${answer}`;
    // 번호 방향을 외우지 못하도록 절반은 좌우를 뒤집는다.
    EXTRA_MOLECULES[moleculeId] = drawMolecule(p, i % 2 === 1 && !ringLike(p));
    return {
      id: `u${unitId}-x-${answer}`,
      unitId,
      moleculeId,
      formula: formulaOf(p),
      correctOptionId: 'a',
      options: [
        { id: 'a', koreanName: toKorean(p), iupacName: answer },
        ...wrongs.map((name, k) => {
          const w = parse(name);
          return { id: 'bcd'[k], koreanName: toKorean(w), iupacName: name, wrongReason: explainWrong(w, p) };
        })
      ],
      explanation: explanationOf(answer, p)
    };
  });
}

