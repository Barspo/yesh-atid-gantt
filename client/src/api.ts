import { Department, GanttEvent, EventFormData } from './types';

const BASE_URL = '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || 'Request failed');
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getDepartments: () => fetchJSON<Department[]>(`${BASE_URL}/departments`),

  getEvents: (departmentIds?: number[]) => {
    const params = new URLSearchParams();
    if (departmentIds && departmentIds.length > 0) {
      params.set('department_id', departmentIds.join(','));
    }
    const qs = params.toString();
    return fetchJSON<GanttEvent[]>(`${BASE_URL}/events${qs ? '?' + qs : ''}`);
  },

  createEvent: (data: EventFormData) =>
    fetchJSON<GanttEvent>(`${BASE_URL}/events`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEvent: (id: number, data: EventFormData) =>
    fetchJSON<GanttEvent>(`${BASE_URL}/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  patchEvent: (id: number, data: Partial<EventFormData>) =>
    fetchJSON<GanttEvent>(`${BASE_URL}/events/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteEvent: (id: number) =>
    fetchJSON<void>(`${BASE_URL}/events/${id}`, { method: 'DELETE' }),
};
