import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { X } from 'lucide-react';

export function FolderModal() {
  const { isFolderModalOpen, closeFolderModal, createFolder } = useAppStore();
  const [name, setName] = useState('');

  const handleSubmit = async () => {
    if (!name.trim()) {
      alert('请输入文件夹名称');
      return;
    }

    await createFolder(name);
    setName('');
    closeFolderModal();
  };

  if (!isFolderModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={closeFolderModal}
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
            新建文件夹
          </h2>
          <button
            onClick={closeFolderModal}
            className="p-1 rounded-lg transition-colors hover:bg-[var(--bg-color)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              文件夹名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入文件夹名称"
              className="w-full px-4 py-3 rounded-lg text-sm border outline-none transition-all"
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
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSubmit();
                }
              }}
            />
          </div>
        </div>

        <div
          className="flex items-center justify-end gap-3 px-6 py-4 border-t"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <button
            onClick={closeFolderModal}
            className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:bg-[var(--bg-color)]"
            style={{
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--primary-color)',
              color: 'white',
            }}
          >
            创建
          </button>
        </div>
      </div>
    </div>
  );
}