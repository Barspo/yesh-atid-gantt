import { useState, useEffect, useCallback } from 'react';
import { GanttEvent, EventFormData } from '../types';
import { api } from '../api';

export function useEvents(filterDepartments?: number[]) {
  const [events, setEvents] = useState<GanttEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getEvents(filterDepartments);
      setEvents(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterDepartments?.join(',')]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const createEvent = async (data: EventFormData) => {
    const newEvent = await api.createEvent(data);
    setEvents(prev => [...prev, newEvent]);
    return newEvent;
  };

  const updateEvent = async (id: number, data: EventFormData) => {
    const updated = await api.updateEvent(id, data);
    setEvents(prev => prev.map(e => (e.id === id ? updated : e)));
    return updated;
  };

  const patchEvent = async (id: number, data: Partial<EventFormData>) => {
    const updated = await api.patchEvent(id, data);
    setEvents(prev => prev.map(e => (e.id === id ? updated : e)));
    return updated;
  };

  const deleteEvent = async (id: number) => {
    await api.deleteEvent(id);
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  return { events, loading, error, fetchEvents, createEvent, updateEvent, patchEvent, deleteEvent };
}
