/** 이름의 한 부분(번호, 치환기, 모체, 어미)이 구조식의 어디를 가리키는지 찾는다. */
import type { MoleculeSpec } from './data/molecules.ts';
import { branchesOf, KO_SUBSTITUENT, toGraph, type Graph, type ParsedName } from './naming.ts';

export interface NamePart {
  /** 이름에서 차지하는 글자 범위 [start, end) */
  start: number;
  end: number;
  /** toGraph()의 원자·결합 순번 */
  atoms: number[];
  bonds: number[];
}

/** 형광펜 선. 시작과 끝이 같으면 점이다. */
export interface Mark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const MULTIPLIERS = /^(?:di|tri|tetra|다이|트라이|테트라)/;
const SUBSTITUENTS = new RegExp(`^(?:${[...Object.keys(KO_SUBSTITUENT), ...Object.values(KO_SUBSTITUENT)].join('|')})`);
const ALKYL_WORD = /^\S+(?= )/;
/** 번호 없이 모체에 붙은 어미. '프로펜'의 '펜'처럼 한글은 받침이 섞이면 글자 단위로 나눈다. */
const TAILS: Record<string, RegExp> = {
  ene: /(?:ene|.)$/, yne: /(?:yne|..)$/, ol: /(?:ol|올)$/, al: /(?:al|알)$/, one: /(?:one|온)$/, acid: /(?:oic acid|산)$/,
  oate: /(?:oate|오에이트)$/, amide: /(?:amide|아마이드)$/, amine: /(?:amine|아민)$/, nitrile: /(?:nitrile|나이트릴)$/
};

/** 이름(한글·영문, 새·구형 표기)을 왼쪽부터 조각으로 나눈다. 나눌 수 없으면 빈 배열 */
export function nameParts(name: string, p: ParsedName): NamePart[] {
  const graph = toGraph(p);
  const parts: NamePart[] = [];
  let at = 0;
  const push = (length: number, atoms: number[], bonds: number[] = []) => {
    if (length) parts.push({ start: at, end: at + length, atoms, bonds });
    at += length;
  };
  const rest = () => name.slice(at);

  // 가지별 원자 순번. 가지의 첫 결합은 모체와 잇는 결합이다.
  const chain = Array.from({ length: p.carbons }, (_, i) => i);
  const chainBonds = graph.bonds.flatMap((b, i) => (b.a < p.carbons && b.b < p.carbons ? [i] : []));
  let next = p.carbons;
  const branches = branchesOf(p).map((b) => b.elements.map(() => next++));
  const bondTo = (atom: number) => graph.bonds.findIndex((b) => b.b === atom);
  const substituentCount = p.substituents.reduce((n, s) => n + s.locants.length, 0);
  const groups = branches.slice(0, branches.length - substituentCount);
  const own = branches.slice(branches.length - substituentCount);
  const esterAlkyl = p.esterAlkyl ? groups[1].slice(1) : [];

  if (p.esterAlkyl) {
    push(rest().match(ALKYL_WORD)?.[0].length ?? 0, esterAlkyl, esterAlkyl.map(bondTo));
    at += 1;
  }
  for (const s of p.substituents) {
    const atoms = own.splice(0, s.locants.length).flat();
    const bonds = atoms.map(bondTo);
    if (s.explicit) {
      for (const l of s.locants) {
        push(1, [l - 1]);
        at += 1; // 쉼표나 하이픈
      }
    }
    if (s.locants.length > 1) push(rest().match(MULTIPLIERS)?.[0].length ?? 0, atoms, bonds);
    push(rest().match(SUBSTITUENTS)?.[0].length ?? 0, atoms, bonds);
    if (rest().startsWith('-')) at += 1;
  }
  // 구형 표기의 모체 앞 번호
  if (/^\d-/.test(rest())) {
    push(1, [p.locant - 1]);
    at += 1;
  }

  if (p.suffix === 'ane' || p.suffix === 'benzene') {
    push(rest().length, chain, chainBonds);
  } else {
    const split = rest().match(/^(.+)-(\d)-(.+)$/);
    const stem = split ? split[1].length : rest().search(TAILS[p.suffix]);
    if (stem < 1) return [];
    push(stem, chain, chainBonds);
    if (split) {
      at += 1;
      push(1, [p.locant - 1]);
      at += 1;
    }
    const multiple = p.suffix === 'ene' || p.suffix === 'yne';
    const atoms = multiple ? [p.locant - 1, p.locant] : groups.flat().filter((a) => !esterAlkyl.includes(a));
    const bonds = multiple ? [p.locant - 1] : atoms.map(bondTo);
    // 탄소까지 작용기에 들어가는 경우(C=O, C≡N)
    const withCarbon = !multiple && p.suffix !== 'ol' && p.suffix !== 'amine';
    push(rest().length, withCarbon ? [p.locant - 1, ...atoms] : atoms, bonds);
  }
  return at === name.length ? parts : [];
}

/** 그림에서 읽어 낸 원자 하나. 글자로 적힌 원자는 글자 폭만큼 넓다. */
interface Vertex {
  element: string;
  marks: Mark;
  ends: { x: number; y: number }[];
}

const ELEMENT: Record<string, string> = { HO: 'OH', 'H₂N': 'NH2', 'NH₂': 'NH2', 'O₂N': 'NO2', 'NO₂': 'NO2', 'H₃C': 'C' };
const near = (a: { x: number; y: number }, x: number, y: number) => Math.hypot(a.x - x, a.y - y);

function readDrawing(spec: MoleculeSpec): { vertices: Vertex[]; bonds: { a: number; b: number; order: number }[] } {
  const vertices: Vertex[] = [];
  const at = (x: number, y: number) => {
    let i = vertices.findIndex((v) => near(v.ends[0], x, y) < 1);
    if (i < 0) i = vertices.push({ element: 'C', marks: { x1: x, y1: y, x2: x, y2: y }, ends: [{ x, y }] }) - 1;
    return i;
  };
  const bonds = spec.bonds.map((b) => ({ a: at(b.x1, b.y1), b: at(b.x2, b.y2), order: b.order ?? 1 }));

  for (const label of spec.labels ?? []) {
    const width = [...label.text].reduce((w, c) => w + (/[₂₃]/.test(c) ? 6 : /[lr]/.test(c) ? 6 : 12), 0);
    const left = label.anchor === 'start' ? label.x : label.anchor === 'end' ? label.x - width : label.x - width / 2;
    const y = label.y - 6;
    const anchorX = label.anchor === 'start' ? label.x + 6 : label.anchor === 'end' ? label.x - 6 : label.x;
    const found = vertices
      .map((v, i) => ({ v, i, d: near(v.ends[0], anchorX, y) }))
      .filter(({ v, d }) => v.element === 'C' && d < 24)
      .sort((a, b) => a.d - b.d);
    if (!found.length) continue;
    const { v, i } = found[0];
    v.element = ELEMENT[label.text] ?? label.text;
    const inset = Math.min(width / 2, 5);
    v.marks = { x1: left + inset, y1: y, x2: left + width - inset, y2: y };
    // 사슬 중간의 O는 양쪽 결합선이 떨어져 있으므로 하나로 합친다.
    if (label.text === 'O' && found.length > 1) {
      for (const b of bonds) {
        if (b.a === found[1].i) b.a = i;
        if (b.b === found[1].i) b.b = i;
      }
      found[1].v.element = '';
    }
  }
  return { vertices, bonds };
}

/** 그래프의 원자 순번 → 그림의 원자. 번호 표지와 가장 가깝게 놓이는 대응을 고른다. */
function match(graph: Graph, spec: MoleculeSpec): Vertex[] | null {
  const { vertices, bonds } = readDrawing(spec);
  const orders = new Map(bonds.flatMap((b) => [[`${b.a},${b.b}`, b.order], [`${b.b},${b.a}`, b.order]]));
  if (vertices.filter((v) => v.element).length !== graph.atoms.length || bonds.length !== graph.bonds.length) return null;
  const links = graph.atoms.map((_, i) =>
    graph.bonds.flatMap((b) => (b.b === i && b.a < i ? [{ to: b.a, order: b.order }] : b.a === i && b.b < i ? [{ to: b.b, order: b.order }] : []))
  );
  const badge = graph.atoms.map((a) => spec.numbers.find((n) => a.number !== undefined && n.num === String(a.number)));
  let best: number[] | null = null;
  let bestCost = Infinity;
  const chosen: number[] = [];
  const place = (cost: number) => {
    const i = chosen.length;
    if (cost >= bestCost) return;
    if (i === graph.atoms.length) {
      best = [...chosen];
      bestCost = cost;
      return;
    }
    vertices.forEach((v, k) => {
      if (v.element !== graph.atoms[i].element || chosen.includes(k)) return;
      if (links[i].some((l) => orders.get(`${chosen[l.to]},${k}`) !== l.order)) return;
      const n = badge[i];
      chosen.push(k);
      place(cost + (n ? near(v.ends[0], n.x, n.y - 4) : 0));
      chosen.pop();
    });
  };
  place(0);
  return best && (best as number[]).map((k) => vertices[k]);
}

/** 이름 조각마다 그림 위에 칠할 선을 계산한다. */
export function locateParts(parts: NamePart[], p: ParsedName, spec: MoleculeSpec): Mark[][] {
  const graph = toGraph(p);
  const found = match(graph, spec);
  if (!found) return parts.map(() => []);
  const centre = (v: Vertex) => ({ x: (v.marks.x1 + v.marks.x2) / 2, y: v.marks.y1 });
  // 글자 원자 쪽은 글자 폭 안에서 상대 원자와 가장 가까운 자리에 닿게 한다.
  const end = (v: Vertex, from: Vertex) => ({ x: Math.max(v.marks.x1, Math.min(v.marks.x2, centre(from).x)), y: v.marks.y1 });
  return parts.map((part) => [
    ...part.atoms.map((i) => found[i].marks),
    ...part.bonds.map((i) => {
      const [a, b] = [found[graph.bonds[i].a], found[graph.bonds[i].b]];
      const [s, e] = [end(a, b), end(b, a)];
      return { x1: s.x, y1: s.y, x2: e.x, y2: e.y };
    })
  ]);
}
