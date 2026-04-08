import { invoke } from '@tauri-apps/api/core';

const invokeApi = async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
  return invoke<T>(cmd, args);
};

export interface Folder {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface MemoImage {
  id: number;
  memo_id: number;
  data: string;
  filename: string | null;
  mime_type: string;
  created_at: string;
}

export interface Memo {
  id: number;
  folder_id: number | null;
  title: string;
  content: string;
  reminder_time: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
  images: MemoImage[];
}

export interface CreateMemoData {
  title: string;
  content: string;
  folder_id: number | null;
  reminder_time: string | null;
  images: { data: string; filename: string | null; mime_type: string }[];
}

export interface UpdateMemoData {
  title: string;
  content: string;
  folder_id: number | null;
  reminder_time: string | null;
  images: { data: string; filename: string | null; mime_type: string }[];
}

export const api = {
  health: () => Promise.resolve({ status: 'ok' }),

  database: {
    getPath: () => invokeApi<string>('get_database_path'),
    setPath: (path: string) => invokeApi<void>('set_database_path', { newPath: path }),
    migrate: (newPath: string) => invokeApi<string>('migrate_database', { newPath }),
  },

  folders: {
    getAll: () => invokeApi<Folder[]>('get_folders'),
    create: (name: string) => invokeApi<Folder>('create_folder', { name }),
    update: (id: number, name: string) => invokeApi<Folder>('update_folder', { id, name }),
    delete: (id: number) => invokeApi<void>('delete_folder', { id }),
  },

  memos: {
    getAll: () => invokeApi<Memo[]>('get_memos'),
    getByFolder: (folderId: number | null) => invokeApi<Memo[]>('get_memos_by_folder', { folderId }),
    getReminders: () => invokeApi<Memo[]>('get_reminders'),
    create: (data: CreateMemoData) => invokeApi<Memo>('create_memo', { data }),
    update: (id: number, data: UpdateMemoData) => invokeApi<Memo>('update_memo', { id, data }),
    delete: (id: number) => invokeApi<void>('delete_memo', { id }),
    move: (id: number, folderId: number | null) => invokeApi<void>('move_memo', { id, folderId }),
    toggle: (id: number, isCompleted: boolean) => invokeApi<void>('toggle_memo', { id, isCompleted }),
  },
};