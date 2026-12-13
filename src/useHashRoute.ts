import { useEffect, useRef } from 'react';
import { pageFromHash, parseHash, toHash } from './routes.ts';
import type { UnitActivityMode } from './types.ts';

/**
 * 화면 상태 ↔ 주소(hash) 동기화.
 * route가 바뀌면 주소를 갱신하고, 뒤로 가기·주소 입력·처음 링크로 들어온 경우에는 해당 화면을 연다.
 */
export function useHashRoute(
  route: string,
  openPage: (page: 'home' | 'review' | 'saved') => void,
  openActivity: (unitId: number, mode: UnitActivityMode) => void
) {
  const routeRef = useRef(route);
  const initialTarget = useRef(parseHash(window.location.hash));
  const openFromHash = () => {
    const target = parseHash(window.location.hash);
    if (!target) {
      openPage(pageFromHash(window.location.hash));
      return;
    }
    window.history.replaceState(null, '', toHash(target.mode, target.unitId));
    openActivity(target.unitId, target.mode);
  };
  const openFromHashRef = useRef(openFromHash);
  openFromHashRef.current = openFromHash;

  useEffect(() => {
    routeRef.current = route;
    if (initialTarget.current) {
      // 링크로 바로 들어온 경우 해당 화면이 열릴 때까지 주소를 덮어쓰지 않는다.
      if (route !== toHash(initialTarget.current.mode, initialTarget.current.unitId)) return;
      initialTarget.current = null;
    }
    if ((window.location.hash || '#home') !== route) window.location.hash = route;
  }, [route]);

  useEffect(() => {
    if (initialTarget.current) openFromHashRef.current();
    const onHashChange = () => {
      if ((window.location.hash || '#home') !== routeRef.current) openFromHashRef.current();
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
}
