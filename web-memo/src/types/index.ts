export interface Folder {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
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
}

export interface MemoImage {
  id: number;
  memo_id: number;
  data: string;
  filename: string | null;
  mime_type: string;
  created_at: string;
}

export interface MemoWithImages extends Memo {
  images: MemoImage[];
  folder_name?: string;
}

export type ViewMode = 'all' | 'reminders' | 'calendar' | 'folder';
