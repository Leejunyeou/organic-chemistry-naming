import { branchesOf, type ParsedName } from '../naming.ts';
import type { AtomLabelDef, BondDef, MoleculeSpec } from './molecules.ts';

type Point = { x: number; y: number };
type Atom = Point & { element: string; number?: number };
type Bond = { a: Atom; b: Atom; order: 1 | 2 | 3; stereo?: 'wedge' | 'hash' };

const BOND = 36;
const COLORS: Record<string, string> = { O: '#dc2626', N: '#1d4ed8', Cl: '#15803d', F: '#15803d', Br: '#b45309', I: '#7e22ce', H: '#0f172a', S: '#a16207' };
// [오른쪽으로 뻗을 때, 왼쪽으로 뻗을 때]: 결합한 원자가 항상 결합선 쪽에 온다.
const LABELS: Record<string, [string, string]> = { OH: ['OH', 'HO'], NH2: ['NH₂', 'H₂N'], NO2: ['NO₂', 'O₂N'],
  SH: ['SH', 'HS'], NH: ['NH', 'HN'], Nplus: ['N⁺', 'N⁺']
};

const step = (from: Point, deg: number, length = BOND): Point => ({
  x: from.x + Math.cos((deg * Math.PI) / 180) * length,
  y: from.y + Math.sin((deg * Math.PI) / 180) * length
});
const angle = (from: Point, to: Point) => (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const toSegment = (p: Point, a: Point, b: Point) => {
  const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len2));
  return distance(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
};

/** 해석한 이름으로 골격 구조식 좌표를 만든다. mirrored면 1번 탄소가 오른쪽에 온다. */
export function drawMolecule(p: ParsedName, mirrored = false): MoleculeSpec {
  const aromatic = p.suffix === 'benzene';
  const ring = p.cyclo || aromatic;
  const atoms: Atom[] = [];
  const bonds: Bond[] = [];
  const link = (a: Atom, b: Atom, order: 1 | 2 | 3 = 1) => bonds.push({ a, b, order });

  if (ring) {
    const radius = aromatic ? 38 : BOND / (2 * Math.sin(Math.PI / p.carbons));
    for (let i = 0; i < p.carbons; i++) {
      atoms.push({ ...step({ x: 0, y: 0 }, -90 + (360 / p.carbons) * i, radius), element: 'C', number: i + 1 });
    }
  } else {
    const linear = (n: number) => p.suffix === 'yne' && (n === p.locant || n === p.locant + 1);
    let dir = p.suffix === 'yne' && p.locant === 1 ? 0 : -30;
    let at: Point = { x: 0, y: 0 };
    for (let n = 1; n <= p.carbons; n++) {
      atoms.push({ ...at, element: 'C', number: n });
      if (n > 1 && !linear(n)) dir = dir === 0 ? 30 : -dir;
      at = step(at, dir);
    }
  }
  const chain = [...atoms];
  for (let i = 1; i < chain.length; i++) {
    const multiple = i === p.locant && (p.suffix === 'ene' ? 2 : p.suffix === 'yne' && 3);
    link(chain[i - 1], chain[i], multiple || 1);
  }
  if (ring) link(chain[chain.length - 1], chain[0]);

  const branches = branchesOf(p);
  for (const carbon of chain) {
    const own = branches.filter((b) => b.at === carbon.number);
    const used = bonds.filter((b) => b.a === carbon || b.b === carbon).map((b) => angle(carbon, b.a === carbon ? b.b : b.a));
    let directions: number[];
    if (ring) {
      const out = angle({ x: 0, y: 0 }, carbon);
      directions = own.length === 1 ? [out] : [out - 32, out + 32];
    } else if (used.length === 2) {
      const x = used.reduce((s, d) => s + Math.cos((d * Math.PI) / 180), 0);
      const y = used.reduce((s, d) => s + Math.sin((d * Math.PI) / 180), 0);
      const out = (Math.atan2(-y, -x) * 180) / Math.PI;
      directions = own.length === 1 ? [out] : [out - 35, out + 35];
    } else if (used.length === 1) {
      const options = [used[0] + 120, used[0] - 120].sort(
        (a, b) => Math.abs(Math.cos((a * Math.PI) / 180)) - Math.abs(Math.cos((b * Math.PI) / 180))
      );
      directions = p.suffix === 'nitrile' && carbon.number === 1 ? [used[0] + 180] : own.length === 1 ? [options[1]] : own.length === 2 ? options : [used[0] + 180, used[0] + 90, used[0] - 90];
    } else {
      directions = [-30, -150];
    }
    own.forEach((branch, i) => {
      let dir = directions[i];
      let previous = carbon;
      let bend = 0;
      branch.elements.forEach((element, k) => {
        if (k === 1) {
          const room = (d: number) => Math.min(...atoms.filter((a) => a !== previous).map((a) => distance(a, step(previous, d))));
          bend = room(dir + 60) > room(dir - 60) ? 60 : -60;
        }
        if (k > 0) {
          dir += bend;
          bend = -bend;
        }
        const atom: Atom = { ...step(previous, dir, ring && k === 0 ? 31 : BOND), element };
        atoms.push(atom);
        link(previous, atom, k === 0 ? branch.order : 1);
        previous = atom;
      });
    });
  }

  return finish(atoms, bonds, { numbered: chain, aromaticRings: aromatic ? [chain] : [], mirrored, description: describe(p) });
}

/** 좌표를 화면에 맞추고 결합 간격, 원자 표지, 탄소 번호를 정한다. */
function finish(
  atoms: Atom[],
  bonds: Bond[],
  opts: { numbered: Atom[]; aromaticRings: Atom[][]; mirrored?: boolean; description: string }
): MoleculeSpec {
  // 280×165 화면 가운데에 맞춘다.
  if (opts.mirrored) atoms.forEach((a) => (a.x = -a.x));
  const xs = atoms.map((a) => a.x);
  const ys = atoms.map((a) => a.y);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(1, 216 / (maxX - minX || 1), 112 / (maxY - minY || 1));
  for (const a of atoms) {
    a.x = 140 + (a.x - (minX + maxX) / 2) * scale;
    a.y = 82 + (a.y - (minY + maxY) / 2) * scale;
  }

  const gap = (from: Atom, to: Atom): Point =>
    from.element === 'C' ? from : step(from, angle(from, to), 11);
  const round = (n: number) => Math.round(n * 10) / 10;
  const drawn: BondDef[] = bonds.map(({ a, b, order, stereo }) => {
    const s = gap(a, b);
    const e = gap(b, a);
    return { x1: round(s.x), y1: round(s.y), x2: round(e.x), y2: round(e.y), order, ...(stereo && { stereo }) };
  });

  const labels: AtomLabelDef[] = atoms
    .filter((a) => a.element !== 'C')
    .flatMap((a): AtomLabelDef[] => {
      const ends = bonds.filter((b) => b.a === a || b.b === a);
      const from = ends[0].a === a ? ends[0].b : ends[0].a;
      const cos = Math.cos((angle(from, a) * Math.PI) / 180);
      const [right, left] = LABELS[a.element] ?? [a.element, a.element];
      if (a.element === 'NH' && ends.length > 1) {
        // 사슬·고리 안의 NH는 H를 결합선이 없는 쪽(위나 아래)에 따로 적는다.
        const others = ends.reduce((sum, b) => sum + (b.a === a ? b.b : b.a).y - a.y, 0);
        const base = { x: round(a.x), color: COLORS.N, anchor: 'middle' as const };
        return [
          { ...base, y: round(a.y + 6), text: 'N' },
          { ...base, y: round(a.y + 6 + (others > 0 ? -16 : 16)), text: 'H' }
        ];
      }
      const anchor = ends.length > 1 || Math.abs(cos) < 0.3 ? 'middle' : cos > 0 ? 'start' : 'end';
      return [{
        x: round(anchor === 'middle' ? a.x : anchor === 'start' ? a.x - 7 : a.x + 7),
        y: round(a.y + 6),
        text: anchor === 'end' ? left : right,
        color: COLORS[a.element] ?? COLORS[a.element[0]],
        anchor
      }];
    });

  // 번호는 결합선·원자 표지·다른 번호에서 가장 먼 방향에 둔다.
  const numbers: MoleculeSpec['numbers'] = [];
  const placed: Point[] = [];
  const rings = opts.aromaticRings.map(ringCenter);
  for (const carbon of opts.numbered) {
    let best: Point = carbon;
    let bestRoom = -1;
    for (let d = 0; d < 360; d += 15) {
      const c = step(carbon, d, 16);
      if (rings.some((r) => distance(c, r) < distance(carbon, r))) continue;
      const room = Math.min(
        ...bonds.map((b) => toSegment(c, b.a, b.b)),
        ...placed.map((q) => distance(c, q) - 10),
        ...atoms.filter((a) => a.element !== 'C').map((a) => distance(c, a) - 9),
        c.y - 8,
        156 - c.y
      );
      if (room > bestRoom + 0.01) [best, bestRoom] = [c, room];
    }
    placed.push(best);
    numbers.push({ x: round(best.x), y: round(best.y + 4), num: String(carbon.number) });
  }

  const extraRings = rings.slice(1).map((r) => ({ cx: round(r.x), cy: round(r.y) }));
  const radius = rings.length ? round(distance(opts.aromaticRings[0][0], rings[0]) * (23 / 38)) : 0;
  return {
    description: opts.description,
    bonds: drawn,
    labels,
    ring: rings.length ? { cx: round(rings[0].x), cy: round(rings[0].y), r: radius } : undefined,
    extraRings: extraRings.map((r) => ({ ...r, r: radius })),
    numbers
  };
}

const ringCenter = (chain: Point[]): Point => ({
  x: chain.reduce((s, a) => s + a.x, 0) / chain.length,
  y: chain.reduce((s, a) => s + a.y, 0) / chain.length
});

const GROUPS: Record<string, string> = {
  OH: '하이드록시기(OH)', NH2: '아미노기(NH2)', NO2: '나이트로기(NO2)', N: '삼중결합 질소', H: '수소',
  F: '플루오린(F)', Cl: '염소(Cl)', Br: '브로민(Br)', I: '아이오딘(I)'
};

/** 화면 낭독기용 설명. 이름을 알려 주지 않도록 구조만 말한다. */
function describe(p: ParsedName): string {
  const base =
    p.suffix === 'benzene' ? '방향족 6원 고리'
    : p.cyclo ? `탄소 ${p.carbons}개 고리`
    : `탄소 ${p.carbons}개 사슬`;
  const parts = branchesOf(p).map((b) => {
    const carbons = b.elements.filter((e) => e === 'C').length;
    const what =
      b.elements[0] === 'O' ? (b.order === 2 ? '이중결합 산소' : `산소로 이어진 탄소 ${carbons}개 가지`)
      : carbons ? `탄소 ${carbons}개 가지`
      : GROUPS[b.elements[0]];
    return `${b.at}번 탄소에 ${what}`;
  });
  if (p.suffix === 'ene') parts.unshift(`${p.locant}번 탄소에서 시작하는 이중결합`);
  if (p.suffix === 'yne') parts.unshift(`${p.locant}번 탄소에서 시작하는 삼중결합`);
  return [base, ...parts].join(', ');
}

export interface Sketch {
  spec: MoleculeSpec;
  formula: string;
}

const H_IN_LABEL: Record<string, number> = { OH: 1, SH: 1, NH: 1, NH2: 2 };
const VALENCE: Record<string, number> = { C: 4, N: 3, NH: 2, NH2: 1, NO2: 1, Nplus: 4, O: 2, OH: 1, S: 2, SH: 1, H: 1, F: 1, Cl: 1, Br: 1 };

/**
 * 이름 해석기로 그릴 수 없는 심화 구조를 짧은 문자열로 적는다.
 * - `1-2@-30`: 원자 1에서 각도 -30°(오른쪽 위)로 단일결합을 그어 원자 2를 놓는다. `=` 이중, `#` 삼중, `<` 쐐기, `/` 점선.
 * - `6-1`: 이미 있는 두 원자를 잇는다. `1(0,20)`: 원자를 좌표에 직접 놓는다.
 * - 숫자 이름은 번호가 붙는 탄소, 소문자는 번호 없는 탄소, 대문자는 원소 표지(OH, NH2, Cl…)다. 같은 원소는 '로 구분한다.
 */
export function sketch(source: string, description: string, aromatic: string[] = []): Sketch {
  const map = new Map<string, Atom>();
  const bonds: Bond[] = [];
  const place = (id: string, at: Point): Atom => {
    const element = /^[A-Z]/.test(id) ? id.replace(/'+$/, '') : 'C';
    if (!(element in VALENCE)) throw new Error(`알 수 없는 원자: ${id}`);
    const atom: Atom = { x: at.x, y: at.y, element, number: /^\d+$/.test(id) ? Number(id) : undefined };
    map.set(id, atom);
    return atom;
  };
  for (const token of source.trim().split(/\s+/)) {
    const fixed = token.match(/^([\w']+)\((-?\d+),(-?\d+)\)$/);
    if (fixed) {
      place(fixed[1], { x: Number(fixed[2]), y: Number(fixed[3]) });
      continue;
    }
    const m = token.match(/^([\w']+)([-=#</])([\w']+)(?:@(-?\d+))?$/);
    if (!m) throw new Error(`해석할 수 없는 구조: ${token}`);
    const a = map.get(m[1]) ?? place(m[1], { x: 0, y: 0 });
    const b = map.get(m[3]) ?? place(m[3], step(a, Number(m[4])));
    bonds.push({
      a,
      b,
      order: m[2] === '=' ? 2 : m[2] === '#' ? 3 : 1,
      stereo: m[2] === '<' ? 'wedge' : m[2] === '/' ? 'hash' : undefined
    });
  }
  const atoms = [...map.values()];
  const rings = aromatic.map((ids) => [...ids].map((id) => map.get(id)!));

  const count: Record<string, number> = {};
  const add = (e: string, n: number) => n && (count[e] = (count[e] ?? 0) + n);
  for (const atom of atoms) {
    const used =
      bonds.reduce((s, b) => s + (b.a === atom || b.b === atom ? b.order : 0), 0) + (rings.some((r) => r.includes(atom)) ? 1 : 0);
    const free = VALENCE[atom.element] - used;
    if (free < 0 || (atom.element !== 'C' && free !== 0)) throw new Error(`원자가가 맞지 않음: ${atom.element} in ${source}`);
    if (atom.element === 'NO2') {
      add('N', 1);
      add('O', 2);
    } else {
      add(atom.element === 'Nplus' ? 'N' : atom.element.replace(/H2?$/, '') || 'H', 1);
      add('H', atom.element === 'C' ? free : H_IN_LABEL[atom.element] ?? 0);
    }
  }
  const order = ['C', 'H', ...Object.keys(count).filter((e) => e !== 'C' && e !== 'H').sort()];
  return {
    formula: order.filter((e) => count[e]).map((e) => e + (count[e] > 1 ? count[e] : '')).join('') + (map.has('Nplus') ? '⁺' : ''),
    spec: finish(atoms, bonds, {
      numbered: atoms.filter((a) => a.number),
      aromaticRings: rings,
      description
    })
  };
}
