import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import { api } from '../../services/api';
import { X, Folder, Bell, Repeat, FolderOpen, Upload, Loader2 } from 'lucide-react';

export function SettingsModal() {
  const { isSettingsModalOpen, closeSettingsModal, settings, updateSettings } = useAppStore();
  const [databasePath, setDatabasePath] = useState('');
  const [reminderSound, setReminderSound] = useState(settings.reminderSound);
  const [customAudioPath, setCustomAudioPath] = useState('');
  const [repeatCount, setRepeatCount] = useState(settings.reminderRepeatCount);
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationError, setMigrationError] = useState<string | null>(null);
  const [initialPath, setInitialPath] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSettingsModalOpen) {
      api.database.getPath().then(path => {
        setDatabasePath(path);
        setInitialPath(path);
      }).catch(console.error);
      setMigrationError(null);
    }
  }, [isSettingsModalOpen]);

  const handleSelectFolder = async () => {
    try {
      if ('showDirectoryPicker' in window) {
        const directoryHandle = await (window as unknown as { showDirectoryPicker: () => Promise<{ name: string }> }).showDirectoryPicker();
        setDatabasePath(directoryHandle.name);
      } else {
        const input = document.createElement('input');
        input.type = 'file';
        input.webkitdirectory = true;
        input.onchange = (e) => {
          const files = (e.target as HTMLInputElement).files;
          if (files && files.length > 0) {
            const path = (files[0] as File & { path?: string }).path || files[0].name;
            setDatabasePath(path);
          }
        };
        input.click();
      }
    } catch (error) {
      console.warn('Folder selection cancelled or failed:', error);
    }
  };

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        localStorage.setItem('custom_reminder_audio', base64);
        setReminderSound('自定义铃声');
        setCustomAudioPath(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setMigrationError(null);

    if (databasePath !== initialPath && databasePath.trim() !== '') {
      setIsMigrating(true);
      try {
        const newDbPath = databasePath.endsWith('.db') ? databasePath : `${databasePath}\\web-memo.db`;
        await api.database.migrate(newDbPath);
        setInitialPath(newDbPath);
      } catch (error) {
        setMigrationError(error as string);
        setIsMigrating(false);
        return;
      }
      setIsMigrating(false);
    }

    updateSettings({
      databasePath,
      reminderSound,
      reminderRepeatCount: repeatCount,
    });
    closeSettingsModal();
  };

  if (!isSettingsModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={closeSettingsModal}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--sidebar-bg)', boxShadow: 'var(--shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            系统设置
          </h2>
          <button
            onClick={closeSettingsModal}
            className="p-1 rounded-lg transition-colors hover:bg-[var(--bg-color)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              <Folder className="w-4 h-4" />
              数据库保存位置
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={databasePath}
                onChange={(e) => setDatabasePath(e.target.value)}
                placeholder="请输入或选择数据库保存位置"
                className="flex-1 px-4 py-3 rounded-lg text-sm border outline-none transition-all"
                style={{
                  backgroundColor: 'var(--sidebar-bg)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary-color)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border-color)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={handleSelectFolder}
                className="px-3 py-2 rounded-lg border transition-colors hover:bg-[var(--bg-color)]"
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                }}
                title="选择文件夹"
              >
                <FolderOpen className="w-5 h-5" />
              </button>
            </div>
            {migrationError && (
              <p className="mt-2 text-sm text-red-500">{migrationError}</p>
            )}
            {databasePath !== initialPath && databasePath.trim() !== '' && (
              <p className="mt-2 text-sm" style={{ color: 'var(--primary-color)' }}>
                保存后将迁移数据库到新位置
              </p>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              <Bell className="w-4 h-4" />
              提示铃声
            </label>
            <div className="flex gap-2">
              <select
                value={reminderSound}
                onChange={(e) => setReminderSound(e.target.value)}
                className="flex-1 px-4 py-3 rounded-lg text-sm border outline-none transition-all"
                style={{
                  backgroundColor: 'var(--sidebar-bg)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary-color)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border-color)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="默认提示音">默认提示音</option>
                <option value="柔和铃声">柔和铃声</option>
                <option value="清脆铃声">清脆铃声</option>
                <option value="静音">静音</option>
                <option value="自定义铃声">自定义铃声</option>
              </select>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleAudioFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2 rounded-lg border transition-colors hover:bg-[var(--bg-color)]"
                style={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                }}
                title="导入外部音频"
              >
                <Upload className="w-5 h-5" />
              </button>
            </div>
            {customAudioPath && (
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                已选择: {customAudioPath}
              </p>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              <Repeat className="w-4 h-4" />
              重复次数
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="10"
                value={repeatCount}
                onChange={(e) => setRepeatCount(parseInt(e.target.value, 10))}
                className="flex-1 h-2 rounded-lg appearance-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--border-color)',
                  accentColor: 'var(--primary-color)',
                }}
              />
              <span
                className="w-12 text-center text-sm font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                {repeatCount}次
              </span>
            </div>
          </div>
        </div>

        <div
          className="flex items-center justify-end gap-3 px-6 py-4 border-t"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <button
            onClick={closeSettingsModal}
            disabled={isMigrating}
            className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:bg-[var(--bg-color)] disabled:opacity-50"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={isMigrating}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            style={{
              backgroundColor: 'var(--primary-color)',
              color: 'white',
            }}
          >
            {isMigrating && <Loader2 className="w-4 h-4 animate-spin" />}
            {isMigrating ? '迁移中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}