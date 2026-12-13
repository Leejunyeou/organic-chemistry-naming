export const STORAGE_KEY = 'organic_chem_progress_v3';
export const SESSION_KEY = 'organic_chem_session_v3';
export const MISTAKE_KEY = 'organic_chem_mistakes_v3';
export const LANGUAGE_KEY = 'organic_chem_language_v3';
export const DRAWN_KEY = 'organic_chem_drawn_v3';
export const BOOKMARK_KEY = 'organic_chem_bookmarks_v3';

export const safeLoad = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? ((JSON.parse(raw) as T) ?? fallback) : fallback;
  } catch {
    return fallback;
  }
};

export const safeSave = (key: string, value: unknown) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 시크릿 모드 등 저장이 막힌 환경에서는 기록 없이 계속 동작한다.
  }
};
