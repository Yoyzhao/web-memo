import { create } from 'zustand';
import { Folder, MemoWithImages, ViewMode } from '../types';
import * as folderService from '../services/folderService';
import * as memoService from '../services/memoService';
import * as reminderService from '../services/reminderService';

interface AppSettings {
  databasePath: string;
  reminderSound: string;
  reminderRepeatCount: number;
}

interface AppState {
  folders: Folder[];
  memos: MemoWithImages[];
  currentView: ViewMode;
  currentFolderId: number | null;
  selectedMemo: MemoWithImages | null;
  isMemoModalOpen: boolean;
  isFolderModalOpen: boolean;
  isSettingsModalOpen: boolean;
  isLoading: boolean;
  memoCount: number;
  reminderCount: number;
  activeReminder: MemoWithImages | null;
  isReminderToastOpen: boolean;
  isSidebarOpen: boolean;
  settings: AppSettings;

  initialize: () => Promise<void>;
  loadFolders: () => Promise<void>;
  loadMemos: () => Promise<void>;
  loadCounts: () => Promise<void>;

  setCurrentView: (view: ViewMode) => void;
  setCurrentFolderId: (id: number | null) => void;
  setSelectedMemo: (memo: MemoWithImages | null) => void;

  openMemoModal: (memo?: MemoWithImages) => void;
  closeMemoModal: () => void;
  openFolderModal: () => void;
  closeFolderModal: () => void;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;

  createFolder: (name: string) => Promise<void>;
  updateFolder: (id: number, name: string) => Promise<void>;
  deleteFolder: (id: number) => Promise<void>;

  createMemo: (title: string, content: string, folderId: number | null, reminderTime: string | null, images: { data: string; filename: string | null; mimeType: string }[]) => Promise<void>;
  updateMemo: (id: number, title: string, content: string, folderId: number | null, reminderTime: string | null, images: { data: string; filename: string | null; mimeType: string }[]) => Promise<void>;
  deleteMemo: (id: number) => Promise<void>;
  moveMemoToFolder: (memoId: number, folderId: number | null) => Promise<void>;
  toggleMemoCompleted: (id: number) => Promise<void>;

  addReminderImage: (memoId: number, data: string, filename: string | null, mimeType: string) => Promise<void>;
  deleteMemoImage: (imageId: number) => Promise<void>;

  showReminderToast: (memo: MemoWithImages) => void;
  dismissReminderToast: () => void;

  getTheme: () => 'light' | 'dark';
  toggleTheme: () => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  folders: [],
  memos: [],
  currentView: 'all',
  currentFolderId: null,
  selectedMemo: null,
  isMemoModalOpen: false,
  isFolderModalOpen: false,
  isSettingsModalOpen: false,
  isLoading: true,
  memoCount: 0,
  reminderCount: 0,
  activeReminder: null,
  isReminderToastOpen: false,
  isSidebarOpen: false,
  settings: {
    databasePath: localStorage.getItem('db_path') || '默认位置',
    reminderSound: localStorage.getItem('reminder_sound') || '默认提示音',
    reminderRepeatCount: parseInt(localStorage.getItem('reminder_repeat') || '3', 10),
  },

  initialize: async () => {
    set({ isLoading: true });
    await get().loadFolders();
    await get().loadMemos();
    await get().loadCounts();

    const { reminderSound, reminderRepeatCount } = get().settings;
    reminderService.startReminderService((memo) => {
      get().showReminderToast(memo);
    }, reminderSound, reminderRepeatCount);

    set({ isLoading: false });
  },

  loadFolders: async () => {
    const folders = await folderService.getFolders();
    set({ folders });
  },

  loadMemos: async () => {
    const { currentView, currentFolderId } = get();
    let memos: MemoWithImages[] = [];

    if (currentView === 'reminders') {
      memos = await memoService.getMemosWithReminders();
    } else if (currentView === 'folder' && currentFolderId !== null) {
      memos = await memoService.getMemosByFolder(currentFolderId);
    } else {
      memos = await memoService.getMemos();
    }

    set({ memos });
  },

  loadCounts: async () => {
    const allMemos = await memoService.getMemos();
    const memosWithReminders = await memoService.getMemosWithReminders();
    set({ memoCount: allMemos.length, reminderCount: memosWithReminders.length });
  },

  setCurrentView: (view) => {
    set({ currentView: view, currentFolderId: view === 'folder' ? get().currentFolderId : null });
    get().loadMemos();
  },

  setCurrentFolderId: (id) => {
    set({ currentFolderId: id, currentView: 'folder' });
    get().loadMemos();
  },

  setSelectedMemo: (memo) => set({ selectedMemo: memo }),

  openMemoModal: (memo) => {
    set({ selectedMemo: memo || null, isMemoModalOpen: true });
  },

  closeMemoModal: () => {
    set({ selectedMemo: null, isMemoModalOpen: false });
  },

  openFolderModal: () => set({ isFolderModalOpen: true }),
  closeFolderModal: () => set({ isFolderModalOpen: false }),
  openSettingsModal: () => set({ isSettingsModalOpen: true }),
  closeSettingsModal: () => set({ isSettingsModalOpen: false }),
  updateSettings: (newSettings) => {
    const currentSettings = get().settings;
    const updated = { ...currentSettings, ...newSettings };
    if (newSettings.databasePath) localStorage.setItem('db_path', newSettings.databasePath);
    if (newSettings.reminderSound) localStorage.setItem('reminder_sound', newSettings.reminderSound);
    if (newSettings.reminderRepeatCount) localStorage.setItem('reminder_repeat', String(newSettings.reminderRepeatCount));
    set({ settings: updated });

    if (newSettings.reminderSound !== undefined || newSettings.reminderRepeatCount !== undefined) {
      reminderService.restartReminderService(
        (memo) => get().showReminderToast(memo),
        updated.reminderSound,
        updated.reminderRepeatCount
      );
    }
  },

  createFolder: async (name) => {
    await folderService.createFolder(name);
    await get().loadFolders();
  },

  updateFolder: async (id, name) => {
    await folderService.updateFolder(id, name);
    await get().loadFolders();
  },

  deleteFolder: async (id) => {
    await folderService.deleteFolder(id);
    await get().loadFolders();
    await get().loadMemos();
    await get().loadCounts();
  },

  createMemo: async (title, content, folderId, reminderTime, images) => {
    await memoService.createMemo(title, content, folderId, reminderTime, images);
    await get().loadMemos();
    await get().loadCounts();
  },

  updateMemo: async (id, title, content, folderId, reminderTime, images) => {
    await memoService.updateMemo(id, title, content, folderId, reminderTime, images);
    await get().loadMemos();
  },

  deleteMemo: async (id) => {
    await memoService.deleteMemo(id);
    await get().loadMemos();
    await get().loadCounts();
  },

  moveMemoToFolder: async (memoId, folderId) => {
    await memoService.moveMemoToFolder(memoId, folderId);
    await get().loadMemos();
  },

  toggleMemoCompleted: async (id) => {
    await memoService.toggleMemoCompleted(id);
    await get().loadMemos();
    await get().loadCounts();
  },

  addReminderImage: async (memoId, data, filename, mimeType) => {
    const { addImage } = await import('../services/imageService');
    await addImage(memoId, data, filename, mimeType);
  },

  deleteMemoImage: async (imageId) => {
    const { deleteImage } = await import('../services/imageService');
    await deleteImage(imageId);
  },

  showReminderToast: (memo) => {
    set({ activeReminder: memo, isReminderToastOpen: true });
  },

  dismissReminderToast: () => {
    set({ isReminderToastOpen: false, activeReminder: null });
  },

  getTheme: () => {
    return (document.documentElement.getAttribute('data-theme') as 'light' | 'dark') || 'light';
  },

  toggleTheme: () => {
    const current = get().getTheme();
    const newTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  },

  toggleSidebar: () => {
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen }));
  },
}));