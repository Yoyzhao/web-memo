import { useEffect } from 'react';
import { useAppStore } from './stores/appStore';
import { Header, Sidebar } from './components/Layout';
import { MemoList, MemoModal } from './components/Memo';
import { FolderModal } from './components/Folder';
import { ReminderToast } from './components/Notifications';
import { SettingsModal } from './components/Settings';

function App() {
  const { initialize, isLoading, isSidebarOpen, toggleSidebar } = useAppStore();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-color)' }}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-10 h-10 border-4 rounded-full animate-spin"
            style={{
              borderColor: 'var(--border-color)',
              borderTopColor: 'var(--primary-color)',
            }}
          />
          <p style={{ color: 'var(--text-secondary)' }}>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--bg-color)' }}
    >
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={toggleSidebar}
          />
        )}
        <main className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? 'ml-64 lg:ml-0' : 'ml-0'}`}>
          <MemoList />
        </main>
      </div>
      <MemoModal />
      <FolderModal />
      <SettingsModal />
      <ReminderToast />
    </div>
  );
}

export default App;