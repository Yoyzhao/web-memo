import { api } from './api';
import { Folder } from '../types';

export const createFolder = async (name: string): Promise<number> => {
  const result = await api.folders.create(name);
  return result.id;
};

export const getFolders = async (): Promise<Folder[]> => {
  return await api.folders.getAll();
};

export const getFolderById = async (id: number): Promise<Folder | undefined> => {
  const folders = await api.folders.getAll();
  return folders.find((f: Folder) => f.id === id);
};

export const updateFolder = async (id: number, name: string): Promise<void> => {
  await api.folders.update(id, name);
};

export const deleteFolder = async (id: number): Promise<void> => {
  await api.folders.delete(id);
};

export const getMemoCountByFolder = async (folderId: number): Promise<number> => {
  const memos = await api.memos.getByFolder(folderId);
  return memos.length;
};