import { useAppStore } from '../../stores/appStore';
import { Bell, X } from 'lucide-react';

export function ReminderToast() {
  const { isReminderToastOpen, activeReminder, dismissReminderToast } = useAppStore();

  if (!isReminderToastOpen || !activeReminder) return null;

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div
      className="fixed top-5 right-5 z-50 w-96 rounded-2xl overflow-hidden transition-transform duration-300"
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        boxShadow: 'var(--shadow-lg)',
        transform: isReminderToastOpen ? 'translateX(0)' : 'translateX(calc(100% + 40px))',
      }}
    >
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--warning-color)' }}
          >
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                提醒时间到！
              </h3>
              <button
                onClick={dismissReminderToast}
                className="p-1 rounded-lg transition-colors hover:bg-[var(--bg-color)]"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
              {formatTime(activeReminder.reminder_time!)}
            </p>
            <div
              className="p-3 rounded-lg text-sm"
              style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-secondary)' }}
            >
              <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
                {activeReminder.title}
              </p>
              <p className="line-clamp-2">{activeReminder.content}</p>
            </div>
          </div>
        </div>
      </div>
      <div
        className="flex items-center justify-end gap-3 px-5 py-3 border-t"
        style={{ borderColor: 'var(--border-color)' }}
      >
        <button
          onClick={dismissReminderToast}
          className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:bg-[var(--bg-color)]"
          style={{
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)',
          }}
        >
          稍后提醒
        </button>
        <button
          onClick={dismissReminderToast}
          className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--primary-color)',
            color: 'white',
          }}
        >
          知道了
        </button>
      </div>
    </div>
  );
}