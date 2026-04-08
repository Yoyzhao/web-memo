import { api } from './api';
import { MemoWithImages } from '../types';

export const createMemo = async (
  title: string,
  content: string,
  folderId: number | null,
  reminderTime: string | null,
  images: { data: string; filename: string | null; mimeType: string }[]
): Promise<number> => {
  const result = await api.memos.create({
    title,
    content,
    folder_id: folderId,
    reminder_time: reminderTime,
    images: images.map(img => ({
      data: img.data,
      filename: img.filename,
      mime_type: img.mimeType
    }))
  });
  return result.id;
};

export const getMemos = async (): Promise<MemoWithImages[]> => {
  return await api.memos.getAll();
};

export const getMemoById = async (id: number): Promise<MemoWithImages | undefined> => {
  const memos = await api.memos.getAll();
  return memos.find((m: MemoWithImages) => m.id === id);
};

export const getMemosByFolder = async (folderId: number | null): Promise<MemoWithImages[]> => {
  return await api.memos.getByFolder(folderId);
};

export const getMemosWithReminders = async (): Promise<MemoWithImages[]> => {
  return await api.memos.getReminders();
};

export const updateMemo = async (
  id: number,
  title: string,
  content: string,
  folderId: number | null,
  reminderTime: string | null,
  images: { data: string; filename: string | null; mimeType: string }[]
): Promise<void> => {
  await api.memos.update(id, {
    title,
    content,
    folder_id: folderId,
    reminder_time: reminderTime,
    images: images.map(img => ({
      data: img.data,
      filename: img.filename,
      mime_type: img.mimeType
    }))
  });
};

export const deleteMemo = async (id: number): Promise<void> => {
  await api.memos.delete(id);
};

export const moveMemoToFolder = async (memoId: number, folderId: number | null): Promise<void> => {
  await api.memos.move(memoId, folderId);
};

export const toggleMemoCompleted = async (id: number): Promise<void> => {
  const memo = await getMemoById(id);
  if (memo) {
    await api.memos.toggle(id, !memo.is_completed);
  }
};