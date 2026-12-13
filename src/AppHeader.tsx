import { IconBookmark, IconBookOpen, IconRotateCcw, SiteMark } from './icons.tsx';
import type { ViewMode } from './routes.ts';

/** 전역 메뉴는 세 개뿐이다. 개념·타자·퀴즈·심화는 단원 안의 단계 바에서 오간다. */
export function AppHeader({
  viewMode,
  onNavigate
}: {
  viewMode: ViewMode;
  onNavigate: (page: 'home' | 'review' | 'saved') => void;
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg p-1"
        >
          <SiteMark />
          <span className="hidden min-[360px]:inline whitespace-nowrap font-bold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
            유기화학 명명법
          </span>
        </button>

        <nav className="flex items-center sm:gap-1" aria-label="주요 메뉴">
          {[
            { label: '학습', active: viewMode !== 'review' && viewMode !== 'saved', Icon: IconBookOpen, page: 'home' as const },
            { label: '복습', active: viewMode === 'review', Icon: IconRotateCcw, page: 'review' as const },
            { label: '북마크', active: viewMode === 'saved', Icon: IconBookmark, page: 'saved' as const }
          ].map(({ label, active, Icon, page }) => (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:px-3 ${
                active ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="hidden h-4 w-4 sm:block" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
