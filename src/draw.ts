export const SET_SIZE = 10;

export const shuffle = <T,>(items: T[]): T[] => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

/**
 * 문제 은행에서 한 회차를 무작위 순서로 뽑는다. 아직 안 나온 문제부터 쓰고, 모두 나오면 새로 섞는다.
 * drawn에는 이번 바퀴에 나온 문제 id가 나온 순서대로 들어 있다.
 */
export function drawSet<T extends { id: string }>(questions: T[], drawn: string[]): { set: T[]; drawn: string[] } {
  const fresh = shuffle(questions.filter((q) => !drawn.includes(q.id))).slice(0, SET_SIZE);
  if (fresh.length === Math.min(SET_SIZE, questions.length)) return { set: fresh, drawn: [...drawn, ...fresh.map((q) => q.id)] };
  // 한 바퀴가 끝났다. 모자란 만큼은 바로 앞 회차에 나오지 않은 문제로 채운다.
  const last = drawn.slice(-SET_SIZE);
  const rest = shuffle(questions.filter((q) => !fresh.includes(q)));
  const refill = [...rest.filter((q) => !last.includes(q.id)), ...rest.filter((q) => last.includes(q.id))];
  const set = shuffle([...fresh, ...refill.slice(0, SET_SIZE - fresh.length)]);
  return { set, drawn: set.map((q) => q.id) };
}
