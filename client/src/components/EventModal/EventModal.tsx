import { useState } from 'react';
import { GanttEvent, Department, EventFormData } from '../../types';
import toast from 'react-hot-toast';

interface EventModalProps {
  event: GanttEvent | null;
  departments: Department[];
  onSave: (data: EventFormData) => Promise<void>;
  onDelete?: () => Promise<void>;
  onClose: () => void;
}

const EventModal = ({ event, departments, onSave, onDelete, onClose }: EventModalProps) => {
  const [form, setForm] = useState<EventFormData>({
    title: event?.title || '',
    description: event?.description || '',
    department_id: event?.department_id || (departments[0]?.id || 1),
    start_date: event?.start_date || new Date().toISOString().split('T')[0],
    end_date: event?.end_date || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    progress: event?.progress || 0,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('נא להזין כותרת');
      return;
    }
    if (form.end_date < form.start_date) {
      toast.error('תאריך סיום חייב להיות אחרי תאריך התחלה');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      toast.success(event ? 'האירוע עודכן בהצלחה' : 'האירוע נוצר בהצלחה');
    } catch (err: any) {
      toast.error(err.message || 'שגיאה בשמירת האירוע');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await onDelete?.();
      toast.success('האירוע נמחק בהצלחה');
    } catch {
      toast.error('שגיאה במחיקת האירוע');
    }
  };

  const selectedDept = departments.find(d => d.id === form.department_id);

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
    fontSize: '14px',
    fontFamily: 'var(--font-family)',
    direction: 'rtl',
    background: 'white',
    transition: 'border-color 0.2s',
    outline: 'none',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: '6px',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        backdropFilter: 'blur(4px)',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: 'white',
        borderRadius: 'var(--radius-xl)',
        padding: '28px',
        width: '100%',
        maxWidth: '480px',
        maxHeight: '90vh',
        overflow: 'auto',
        boxShadow: 'var(--shadow-lg)',
        direction: 'rtl',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>
            {event ? 'עריכת אירוע' : 'אירוע חדש'}
          </h2>
          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-secondary)',
              fontSize: '18px',
              color: 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Title */}
          <div>
            <label style={labelStyle}>כותרת *</label>
            <input
              style={inputStyle}
              type="text"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="הזן כותרת לאירוע..."
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>תיאור</label>
            <textarea
              style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="תיאור האירוע (אופציונלי)..."
            />
          </div>

          {/* Department */}
          <div>
            <label style={labelStyle}>מחלקה *</label>
            <div style={{ position: 'relative' }}>
              <select
                style={{
                  ...inputStyle,
                  appearance: 'none',
                  paddingRight: selectedDept ? '32px' : '12px',
                  cursor: 'pointer',
                }}
                value={form.department_id}
                onChange={e => setForm({ ...form, department_id: Number(e.target.value) })}
              >
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
              {selectedDept && (
                <span style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: selectedDept.color,
                  pointerEvents: 'none',
                }} />
              )}
            </div>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>תאריך התחלה *</label>
              <input
                style={inputStyle}
                type="date"
                value={form.start_date}
                onChange={e => setForm({ ...form, start_date: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>תאריך סיום *</label>
              <input
                style={inputStyle}
                type="date"
                value={form.end_date}
                onChange={e => setForm({ ...form, end_date: e.target.value })}
              />
            </div>
          </div>

          {/* Progress */}
          <div>
            <label style={labelStyle}>התקדמות ({Math.round(form.progress * 100)}%)</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={form.progress}
              onChange={e => setForm({ ...form, progress: parseFloat(e.target.value) })}
              style={{
                width: '100%',
                accentColor: selectedDept?.color || 'var(--ya-blue)',
                height: '6px',
              }}
            />
          </div>

          {/* Buttons */}
          <div style={{
            display: 'flex',
            gap: '10px',
            marginTop: '8px',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '10px 24px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--ya-blue)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '14px',
                  opacity: saving ? 0.6 : 1,
                  transition: 'all 0.2s',
                }}
              >
                {saving ? 'שומר...' : event ? 'עדכן' : 'צור אירוע'}
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  fontWeight: 500,
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
              >
                ביטול
              </button>
            </div>

            {event && onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                style={{
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: confirmDelete ? '#dc2626' : '#fef2f2',
                  color: confirmDelete ? 'white' : '#dc2626',
                  fontWeight: 500,
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
              >
                {confirmDelete ? 'אישור מחיקה' : 'מחק'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;
