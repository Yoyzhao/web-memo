import { MemoImage } from '../types';

export const addImage = async (
  memoId: number,
  data: string,
  filename: string | null,
  mimeType: string
): Promise<number> => {
  return 0;
};

export const getImagesByMemoId = async (memoId: number): Promise<MemoImage[]> => {
  return [];
};

export const deleteImage = async (imageId: number): Promise<void> => {
};