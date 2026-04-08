import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import { MemoWithImages } from '../../types';
import { Bell, Folder, MoreVertical, Edit2, Trash2, FolderInput, Check, Copy } from 'lucide-react';

interface MemoCardProps {
  memo: MemoWithImages;
}

export function MemoCard({ memo }: MemoCardProps) {
  const { openMemoModal, deleteMemo, moveMemoToFolder, folders, toggleMemoCompleted } = useAppStore();
  const [showMenu, setShowMenu] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
        setShowMoveMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return '今天';
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  const formatReminderDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (isToday) return `今天 ${time}`;
    return `${date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })} ${time}`;
  };

  const isReminderSoon = () => {
    if (!memo.reminder_time) return false;
    const reminderDate = new Date(memo.reminder_time);
    const now = new Date();
    const diff = reminderDate.getTime() - now.getTime();
    return diff > 0 && diff < 24 * 60 * 60 * 1000;
  };

  const handleDelete = () => {
    if (window.confirm('确定要删除这条备忘录吗？')) {
      deleteMemo(memo.id);
    }
    setShowMenu(false);
  };

  const handleMoveToFolder = (folderId: number | null) => {
    moveMemoToFolder(memo.id, folderId);
    setShowMoveMenu(false);
    setShowMenu(false);
  };

  return (
    <>
      <div
        className={`rounded-xl p-5 cursor-pointer transition-all hover:-translate-y-0.5 ${memo.is_completed ? 'opacity-60' : ''}`}
        style={{
          backgroundColor: 'var(--card-bg)',
          border: `1px solid ${memo.is_completed ? 'var(--success-color)' : isReminderSoon() ? 'var(--warning-color)' : 'var(--border-color)'}`,
          boxShadow: isReminderSoon() && !memo.is_completed
            ? '0 0 0 3px rgba(245, 158, 11, 0.1)'
            : 'var(--shadow-sm)',
        }}
        onClick={() => openMemoModal(memo)}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 flex-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMemoCompleted(memo.id);
              }}
              className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                memo.is_completed
                  ? 'bg-green-500 border-green-500'
                  : 'border-[var(--border-color)] hover:border-green-500'
              }`}
              style={memo.is_completed ? { borderColor: 'var(--success-color)', backgroundColor: 'var(--success-color)' } : {}}
            >
              {memo.is_completed === true && <Check className="w-3 h-3 text-white" />}
            </button>
            <h3
              className={`font-semibold text-base leading-snug ${memo.is_completed ? 'line-through' : ''}`}
              style={{ color: 'var(--text-primary)' }}
            >
              {memo.title}
            </h3>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 rounded opacity-0 hover:opacity-100 transition-opacity"
            style={{ color: 'var(--text-secondary)' }}
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {memo.content && (
          <p
            className="text-sm mb-4 line-clamp-3"
            style={{ color: 'var(--text-secondary)' }}
          >
            {memo.content}
          </p>
        )}

        {memo.images && memo.images.length > 0 && (
          <div className="flex gap-2 mb-4 flex-wrap">
            {memo.images.slice(0, 3).map((img, idx) => (
              <div
                key={img.id}
                className="w-15 h-15 rounded-lg overflow-hidden border cursor-pointer hover:opacity-80 transition-opacity"
                style={{ width: '60px', height: '60px', borderColor: 'var(--border-color)' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIndex(idx);
                  setShowImageViewer(true);
                }}
              >
                <img
                  src={img.data}
                  alt={img.filename || '图片'}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            {memo.images.length > 3 && (
              <div
                className="w-15 h-15 rounded-lg flex items-center justify-center text-sm font-medium"
                style={{
                  width: '60px',
                  height: '60px',
                  backgroundColor: 'var(--bg-color)',
                  color: 'var(--text-muted)',
                }}
              >
                +{memo.images.length - 3}
              </div>
            )}
          </div>
        )}

        <div
          className="flex items-center justify-between pt-3 border-t"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-3">
            {memo.reminder_time && (
              <span
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium"
                style={{
                  backgroundColor: isReminderSoon() ? 'var(--warning-color)' : '#eef2ff',
                  color: isReminderSoon() ? 'white' : 'var(--primary-color)',
                }}
              >
                <Bell className="w-3 h-3" />
                {formatReminderDate(memo.reminder_time)}
              </span>
            )}
            {memo.folder_name && !memo.reminder_time && (
              <span
                className="flex items-center gap-1 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                <Folder className="w-3 h-3" style={{ color: 'var(--warning-color)' }} />
                {memo.folder_name}
              </span>
            )}
          </div>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {formatDate(memo.created_at)}
          </span>
        </div>

        {showMenu && (
          <div
            ref={menuRef}
            className="absolute right-4 top-4 bg-[var(--sidebar-bg)] rounded-xl shadow-lg border p-1 z-50 min-w-44"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                openMemoModal(memo);
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--bg-color)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <Edit2 className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              编辑
            </button>
            <div className="relative">
              <button
                onClick={() => setShowMoveMenu(!showMoveMenu)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--bg-color)]"
                style={{ color: 'var(--text-primary)' }}
              >
                <FolderInput className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                移动到...
              </button>
              {showMoveMenu && (
                <div
                  className="absolute left-full top-0 ml-1 bg-[var(--sidebar-bg)] rounded-xl shadow-lg border p-1 min-w-36"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => handleMoveToFolder(null)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--bg-color)]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    无文件夹
                  </button>
                  {folders.map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => handleMoveToFolder(folder.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--bg-color)]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <Folder className="w-3 h-3" style={{ color: 'var(--warning-color)' }} />
                      {folder.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${memo.title}\n\n${memo.content}`);
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-[var(--bg-color)]"
              style={{ color: 'var(--text-primary)' }}
            >
              <Copy className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              复制
            </button>
            <div className="h-px my-1" style={{ backgroundColor: 'var(--border-color)' }} />
            <button
              onClick={handleDelete}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-red-50"
              style={{ color: 'var(--danger-color)' }}
            >
              <Trash2 className="w-4 h-4" />
              删除
            </button>
          </div>
        )}
      </div>

      {showImageViewer && memo.images && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}
          onClick={() => setShowImageViewer(false)}
        >
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
            onClick={() => setShowImageViewer(false)}
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <img
            src={memo.images[selectedImageIndex].data}
            alt={memo.images[selectedImageIndex].filename || '图片'}
            className="max-w-3xl max-h-[80vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          {memo.images.length > 1 && (
            <>
              <button
                className="absolute left-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIndex((prev) => (prev === 0 ? memo.images!.length - 1 : prev - 1));
                }}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                className="absolute right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImageIndex((prev) => (prev === memo.images!.length - 1 ? 0 : prev + 1));
                }}
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}