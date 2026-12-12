import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { IconBookmark } from './icons.tsx';
import { BOOKMARK_KEY, safeLoad, safeSave } from './storage.ts';

interface Bookmarks {
  /** 저장한 문제 id. 최근에 저장한 것이 앞에 온다. */
  ids: string[];
  toggle: (id: string) => void;
}

const BookmarkContext = createContext<Bookmarks>({ ids: [], toggle: () => {} });
export const useBookmarks = () => useContext(BookmarkContext);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => {
    const saved = safeLoad<unknown>(BOOKMARK_KEY, []);
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  });
  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      safeSave(BOOKMARK_KEY, next);
      return next;
    });
  }, []);
  return <BookmarkContext.Provider value={useMemo(() => ({ ids, toggle }), [ids, toggle])}>{children}</BookmarkContext.Provider>;
}

export function BookmarkButton({ id }: { id: string }) {
  const { ids, toggle } = useBookmarks();
  const saved = ids.includes(id);
  return (
    <button
      type="button"
      aria-label="북마크"
      aria-pressed={saved}
      title={saved ? '북마크 해제' : '북마크에 저장'}
      // 타자나 답 입력 중에 눌러도 입력칸의 초점이 유지되게 한다.
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.stopPropagation();
        toggle(id);
      }}
      className={`shrink-0 rounded-md p-1 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
        saved ? 'text-blue-600' : 'text-slate-400 hover:text-blue-700'
      }`}
    >
      <IconBookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
    </button>
  );
}
