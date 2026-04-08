import { Sun, Moon, FileText, Plus, Menu } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';

export function Header() {
  const { openMemoModal, getTheme, toggleTheme, toggleSidebar } = useAppStore();
  const isDark = getTheme() === 'dark';

  return (
    <header
      className="sticky top-0 z-50 flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b"
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div className="flex items-center gap-2 md:gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg transition-colors"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Menu className="w-5 h-5" />
        </button>
        <div
          className="w-8 h-8 md:w-9 md:h-9 rounded-xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, var(--primary-color), #8b5cf6)',
          }}
        >
          <FileText className="w-4 h-4 md:w-5 md:h-5 text-white" />
        </div>
        <h1 className="text-lg md:text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
          备忘录
        </h1>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          title={isDark ? '切换到浅色模式' : '切换到深色模式'}
        >
          {isDark ? <Sun className="w-4 h-4 md:w-5 md:h-5" /> : <Moon className="w-4 h-4 md:w-5 md:h-5" />}
        </button>
        <button
          onClick={() => openMemoModal()}
          className="flex items-center gap-1 md:gap-2 px-3 md:px-4 py-2 rounded-lg font-medium transition-all hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--primary-color)',
            color: 'white',
          }}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">新建备忘录</span>
        </button>
      </div>
    </header>
  );
}