import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../stores/appStore';
import { X, Folder, ImagePlus, Bell } from 'lucide-react';
import { CalendarPicker } from '../Calendar/CalendarPicker';

interface UploadedImage {
  data: string;
  filename: string | null;
  mimeType: string;
}

export function MemoModal() {
  const {
    isMemoModalOpen,
    closeMemoModal,
    selectedMemo,
    createMemo,
    updateMemo,
    folders,
  } = useAppStore();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [folderId, setFolderId] = useState<number | null>(null);
  const [reminderTime, setReminderTime] = useState<string>('');
  const [showReminder, setShowReminder] = useState(false);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [existingImages, setExistingImages] = useState<{ id: number; data: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isMemoModalOpen) {
      if (selectedMemo) {
        setTitle(selectedMemo.title);
        setContent(selectedMemo.content);
        setFolderId(selectedMemo.folder_id);
        setReminderTime(selectedMemo.reminder_time || '');
        setShowReminder(!!selectedMemo.reminder_time);
        setExistingImages(selectedMemo.images?.map((img) => ({ id: img.id, data: img.data })) || []);
        setImages([]);
      } else {
        setTitle('');
        setContent('');
        setFolderId(null);
        setReminderTime('');
        setShowReminder(false);
        setImages([]);
        setExistingImages([]);
      }
    }
  }, [isMemoModalOpen, selectedMemo]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (images.length + existingImages.length >= 9) {
        alert('最多只能添加9张图片');
        return;
      }

      if (file.size > 1024 * 1024) {
        alert('图片大小不能超过1MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setImages((prev) => [
          ...prev,
          {
            data: result,
            filename: file.name,
            mimeType: file.type,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveNewImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = (id: number) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      alert('请输入备忘录标题');
      return;
    }

    const allImages = [
      ...existingImages.map((img) => ({ data: img.data, filename: null as string | null, mimeType: 'image/png' })),
      ...images,
    ];

    const reminderDateTime = showReminder && reminderTime
      ? new Date(reminderTime).toISOString()
      : null;

    if (selectedMemo) {
      await updateMemo(selectedMemo.id, title, content, folderId, reminderDateTime, allImages);
    } else {
      await createMemo(title, content, folderId, reminderDateTime, allImages);
    }

    closeMemoModal();
  };

  if (!isMemoModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={closeMemoModal}
    >
      <div
        className="w-full h-full sm:w-full sm:max-w-2xl sm:max-h-[90vh] sm:rounded-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--sidebar-bg)', boxShadow: 'var(--shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
            {selectedMemo ? '编辑备忘录' : '新建备忘录'}
          </h2>
          <button
            onClick={closeMemoModal}
            className="p-1 rounded-lg transition-colors hover:bg-[var(--bg-color)]"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入备忘录标题"
              className="w-full px-4 py-3 rounded-lg text-base font-medium border outline-none transition-all"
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
          </div>

          <div className="mb-5">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请输入备忘录内容"
              rows={5}
              className="w-full px-4 py-3 rounded-lg text-sm border outline-none resize-none transition-all"
              style={{
                backgroundColor: 'var(--sidebar-bg)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                lineHeight: '1.6',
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
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              文件夹
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFolderId(null)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all ${
                  folderId === null ? 'border-[var(--primary-color)] bg-[#eef2ff] text-[var(--primary-color)]' : ''
                }`}
                style={{
                  borderColor: folderId === null ? 'var(--primary-color)' : 'var(--border-color)',
                  color: folderId === null ? 'var(--primary-color)' : 'var(--text-secondary)',
                }}
              >
                无文件夹
              </button>
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => setFolderId(folder.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-all ${
                    folderId === folder.id ? 'border-[var(--primary-color)] bg-[#eef2ff] text-[var(--primary-color)]' : ''
                  }`}
                  style={{
                    borderColor: folderId === folder.id ? 'var(--primary-color)' : 'var(--border-color)',
                    color: folderId === folder.id ? 'var(--primary-color)' : 'var(--text-secondary)',
                  }}
                >
                  <Folder className="w-4 h-4" style={{ color: 'var(--warning-color)' }} />
                  {folder.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
              提醒时间
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowReminder(!showReminder)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm border transition-all ${
                  showReminder ? 'border-[var(--primary-color)] bg-[#eef2ff] text-[var(--primary-color)]' : ''
                }`}
                style={{
                  borderColor: showReminder ? 'var(--primary-color)' : 'var(--border-color)',
                  color: showReminder ? 'var(--primary-color)' : 'var(--text-secondary)',
                }}
              >
                <Bell className="w-4 h-4" />
                {showReminder ? '已设置提醒' : '设置提醒'}
              </button>
              {showReminder && (
                <>
                  <CalendarPicker
                    value={reminderTime}
                    onChange={setReminderTime}
                    onClear={() => {
                      setShowReminder(false);
                      setReminderTime('');
                    }}
                  />
                </>
              )}
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium mb-3" style={{ color: 'var(--text-primary)' }}>
              图片附件
            </label>

            {existingImages.length + images.length < 9 && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all hover:border-[var(--primary-color)] hover:bg-[var(--bg-color)]"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <ImagePlus
                  className="w-12 h-12 mx-auto mb-3"
                  style={{ color: 'var(--text-muted)' }}
                />
                <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                  点击或拖拽图片到此处上传
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  支持 JPG、PNG 格式，最多 9 张图片，单张不超过 1MB
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />

            {(existingImages.length > 0 || images.length > 0) && (
              <div className="flex flex-wrap gap-3 mt-4">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative w-20 h-20">
                    <img
                      src={img.data}
                      alt="已上传图片"
                      className="w-full h-full object-cover rounded-lg border"
                      style={{ borderColor: 'var(--border-color)' }}
                    />
                    <button
                      onClick={() => handleRemoveExistingImage(img.id)}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[var(--danger-color)] text-white flex items-center justify-center hover:bg-[var(--danger-hover)] transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {images.map((img, idx) => (
                  <div key={`new-${idx}`} className="relative w-20 h-20">
                    <img
                      src={img.data}
                      alt={img.filename || '新图片'}
                      className="w-full h-full object-cover rounded-lg border"
                      style={{ borderColor: 'var(--border-color)' }}
                    />
                    <button
                      onClick={() => handleRemoveNewImage(idx)}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[var(--danger-color)] text-white flex items-center justify-center hover:bg-[var(--danger-hover)] transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          className="flex items-center justify-end gap-3 px-6 py-4 border-t"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <button
            onClick={closeMemoModal}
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
            保存
          </button>
        </div>
      </div>
    </div>
  );
}