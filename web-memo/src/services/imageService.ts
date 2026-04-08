import { MemoImage } from '../types';

export const addImage = async (
  _memoId: number,
  _data: string,
  _filename: string | null,
  _mimeType: string
): Promise<number> => {
  return 0;
};

export const getImagesByMemoId = async (_memoId: number): Promise<MemoImage[]> => {
  return [];
};

export const deleteImage = async (_imageId: number): Promise<void> => {
};