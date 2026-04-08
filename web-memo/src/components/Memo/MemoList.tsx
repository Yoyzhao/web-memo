import { useAppStore } from '../../stores/appStore';
import { MemoCard } from './MemoCard';
import { FileText, Plus } from 'lucide-react';

export function MemoList() {
  const { memos, currentView, folders, openMemoModal } = useAppStore();

  const getTitle = () => {
    if (currentView === 'all') return '全部备忘录';
    if (currentView === 'reminders') return '提醒';
    if (currentView === 'calendar') return '日历视图';
    if (currentView === 'folder') {
      const folder = folders.find((f) => f.id === useAppStore.getState().currentFolderId);
      return folder?.name || '文件夹';
    }
    return '备忘录';
  };

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 md:px-6 py-4 md:py-5 border-b"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex items-center gap-2 md:gap-4">
          <h2 className="text-base md:text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            {getTitle()}
          </h2>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px md:14px' }}>
            {memos.length} 条备忘录
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 md:p-6">
        {memos.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
              style={{ backgroundColor: 'var(--bg-color)' }}
            >
              <FileText className="w-10 h-10" style={{ color: 'var(--text-muted)' }} />
            </div>
            <h3
              className="text-lg font-semibold mb-2"
              style={{ color: 'var(--text-primary)' }}
            >
              暂无备忘录
            </h3>
            <p className="text-sm mb-5" style={{ color: 'var(--text-secondary)' }}>
              点击上方按钮创建您的第一条备忘录
            </p>
            <button
              onClick={() => openMemoModal()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium"
              style={{
                backgroundColor: 'var(--primary-color)',
                color: 'white',
              }}
            >
              <Plus className="w-4 h-4" />
              新建备忘录
            </button>
          </div>
        ) : (
          <div className="grid gap-3 md:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {memos.map((memo) => (
              <MemoCard key={memo.id} memo={memo} />
            ))}
          </div>
        )}
      </div>

      <div
        className="flex items-center justify-between px-6 py-3 border-t text-xs"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-muted)',
        }}
      >
        <span>共 {memos.length} 条备忘录</span>
        <span>SQLite 数据库已连接</span>
      </div>
    </div>
  );
}