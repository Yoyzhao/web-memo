const API_BASE = 'http://localhost:3001/api';

const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
};

export const api = {
  health: () => fetchApi('/health'),

  folders: {
    getAll: () => fetchApi('/folders'),
    create: (name: string) => fetchApi('/folders', { method: 'POST', body: JSON.stringify({ name }) }),
    update: (id: number, name: string) => fetchApi(`/folders/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
    delete: (id: number) => fetchApi(`/folders/${id}`, { method: 'DELETE' }),
  },

  memos: {
    getAll: () => fetchApi('/memos'),
    getByFolder: (folderId: number | null) => fetchApi(`/memos/folder/${folderId}`),
    getReminders: () => fetchApi('/memos/reminders'),
    create: (data: { title: string; content: string; folder_id: number | null; reminder_time: string | null; images: { data: string; filename: string | null; mime_type: string }[] }) =>
      fetchApi('/memos', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: { title: string; content: string; folder_id: number | null; reminder_time: string | null; images: { data: string; filename: string | null; mime_type: string }[] }) =>
      fetchApi(`/memos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi(`/memos/${id}`, { method: 'DELETE' }),
    move: (id: number, folder_id: number | null) => fetchApi(`/memos/${id}/move`, { method: 'PUT', body: JSON.stringify({ folder_id }) }),
    toggle: (id: number, is_completed: boolean) => fetchApi(`/memos/${id}/toggle`, { method: 'PUT', body: JSON.stringify({ is_completed }) }),
  },
};