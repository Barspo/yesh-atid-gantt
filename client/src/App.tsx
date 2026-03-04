import { useState, useMemo } from 'react';
import { Toaster } from 'react-hot-toast';
import Header from './components/Layout/Header';
import Toolbar from './components/Layout/Toolbar';
import GanttChart from './components/Gantt/GanttChart';
import EventModal from './components/EventModal/EventModal';
import { useEvents } from './hooks/useEvents';
import { useDepartments } from './hooks/useDepartments';
import { ViewModeType, GanttEvent, EventFormData } from './types';

function App() {
  const [viewMode, setViewMode] = useState<ViewModeType>('Month');
  const [activeDepartments, setActiveDepartments] = useState<number[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<GanttEvent | null>(null);

  const filterDeps = useMemo(
    () => (activeDepartments.length > 0 ? activeDepartments : undefined),
    [activeDepartments]
  );

  const { events, loading, createEvent, updateEvent, patchEvent, deleteEvent } = useEvents(filterDeps);
  const { departments } = useDepartments();

  const handleAddEvent = () => {
    setEditingEvent(null);
    setModalOpen(true);
  };

  const handleEditEvent = (event: GanttEvent) => {
    setEditingEvent(event);
    setModalOpen(true);
  };

  const handleSave = async (data: EventFormData) => {
    if (editingEvent) {
      await updateEvent(editingEvent.id, data);
    } else {
      await createEvent(data);
    }
    setModalOpen(false);
    setEditingEvent(null);
  };

  const handleDelete = async (id: number) => {
    await deleteEvent(id);
    setModalOpen(false);
    setEditingEvent(null);
  };

  const handleDateChange = async (eventId: number, startDate: string, endDate: string) => {
    await patchEvent(eventId, { start_date: startDate, end_date: endDate });
  };

  const handleProgressChange = async (eventId: number, progress: number) => {
    await patchEvent(eventId, { progress });
  };

  const toggleDepartment = (deptId: number) => {
    setActiveDepartments(prev =>
      prev.includes(deptId) ? prev.filter(id => id !== deptId) : [...prev, deptId]
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <Toolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        departments={departments}
        activeDepartments={activeDepartments}
        onToggleDepartment={toggleDepartment}
        onAddEvent={handleAddEvent}
      />
      <main style={{ flex: 1, padding: '0 24px 24px' }}>
        {loading ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '400px',
            color: 'var(--text-secondary)',
            fontSize: '18px',
          }}>
            טוען נתונים...
          </div>
        ) : (
          <GanttChart
            events={events}
            departments={departments}
            viewMode={viewMode}
            onEditEvent={handleEditEvent}
            onDateChange={handleDateChange}
            onProgressChange={handleProgressChange}
          />
        )}
      </main>

      {modalOpen && (
        <EventModal
          event={editingEvent}
          departments={departments}
          onSave={handleSave}
          onDelete={editingEvent ? () => handleDelete(editingEvent.id) : undefined}
          onClose={() => { setModalOpen(false); setEditingEvent(null); }}
        />
      )}

      <Toaster
        position="bottom-left"
        toastOptions={{
          style: {
            fontFamily: 'var(--font-family)',
            direction: 'rtl',
          },
        }}
      />
    </div>
  );
}

export default App;
