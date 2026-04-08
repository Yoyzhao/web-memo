import { useAppStore } from '../../stores/appStore';
import { Folder, Bell, Calendar, FileText, FolderPlus, X, Settings } from 'lucide-react';

export function Sidebar() {
  const {
    folders,
    currentView,
    currentFolderId,
    setCurrentView,
    setCurrentFolderId,
    openFolderModal,
    memoCount,
    reminderCount,
    isSidebarOpen,
    toggleSidebar,
    openSettingsModal,
  } = useAppStore();

  return (
    <>
      <aside
        className={`
          fixed lg:relative inset-y-0 left-0 z-40
          w-64 flex flex-col border-r overflow-hidden
          transform transition-transform duration-300 ease-in-out
          lg:transform-none
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex items-center justify-between p-4 lg:hidden">
          <h2 className="font-semibold" style={{ color: 'var(--text-primary)' }}>菜单</h2>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          <div className="mb-4">
            <div
              className="flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wide"
              style={{ color: 'var(--text-muted)' }}
            >
              快捷导航
            </div>

            <button
              onClick={() => {
                setCurrentView('all');
                toggleSidebar();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                currentView === 'all' ? 'font-medium' : ''
              }`}
              style={{
                backgroundColor: currentView === 'all' ? '#eef2ff' : 'transparent',
                color: currentView === 'all' ? 'var(--primary-color)' : 'var(--text-secondary)',
              }}
            >
              <FileText className="w-5 h-5" />
              <span className="flex-1 text-left">全部备忘录</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: currentView === 'all' ? 'var(--primary-color)' : 'var(--bg-color)',
                  color: currentView === 'all' ? 'white' : 'var(--text-muted)',
                }}
              >
                {memoCount}
              </span>
            </button>

            <button
              onClick={() => {
                setCurrentView('reminders');
                toggleSidebar();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                currentView === 'reminders' ? 'font-medium' : ''
              }`}
              style={{
                backgroundColor: currentView === 'reminders' ? '#eef2ff' : 'transparent',
                color: currentView === 'reminders' ? 'var(--primary-color)' : 'var(--text-secondary)',
              }}
            >
              <Bell className="w-5 h-5" />
              <span className="flex-1 text-left">提醒</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: currentView === 'reminders' ? 'var(--primary-color)' : 'var(--bg-color)',
                  color: currentView === 'reminders' ? 'white' : 'var(--text-muted)',
                }}
              >
                {reminderCount}
              </span>
            </button>

            <button
              onClick={() => {
                setCurrentView('calendar');
                toggleSidebar();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                currentView === 'calendar' ? 'font-medium' : ''
              }`}
              style={{
                backgroundColor: currentView === 'calendar' ? '#eef2ff' : 'transparent',
                color: currentView === 'calendar' ? 'var(--primary-color)' : 'var(--text-secondary)',
              }}
            >
              <Calendar className="w-5 h-5" />
              <span className="flex-1 text-left">日历视图</span>
            </button>

            <button
              onClick={() => {
                openSettingsModal();
                toggleSidebar();
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors"
              style={{
                backgroundColor: 'transparent',
                color: 'var(--text-secondary)',
              }}
            >
              <Settings className="w-5 h-5" />
              <span className="flex-1 text-left">系统设置</span>
            </button>
          </div>

          <div>
            <div
              className="flex items-center justify-between px-3 py-2 text-xs font-semibold uppercase tracking-wide"
              style={{ color: 'var(--text-muted)' }}
            >
              文件夹
              <button
                onClick={openFolderModal}
                className="p-1 rounded hover:bg-opacity-10 transition-colors"
                style={{ color: 'var(--text-muted)' }}
                title="新建文件夹"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => {
                    setCurrentFolderId(folder.id);
                    toggleSidebar();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    currentView === 'folder' && currentFolderId === folder.id ? 'font-medium' : ''
                  }`}
                  style={{
                    backgroundColor:
                      currentView === 'folder' && currentFolderId === folder.id
                        ? '#eef2ff'
                        : 'transparent',
                    color:
                      currentView === 'folder' && currentFolderId === folder.id
                        ? 'var(--primary-color)'
                        : 'var(--text-secondary)',
                  }}
                >
                  <Folder className="w-5 h-5" style={{ color: 'var(--warning-color)' }} />
                  <span className="flex-1 text-left truncate">{folder.name}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}