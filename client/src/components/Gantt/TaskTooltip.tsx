import { Task } from 'gantt-task-react';
import { GanttEvent } from '../../types';

interface TaskTooltipProps {
  task: Task;
  event: GanttEvent | null;
}

const TaskTooltip = ({ task, event }: TaskTooltipProps) => {
  const formatDate = (d: Date) => d.toLocaleDateString('he-IL', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const durationDays = Math.ceil(
    (task.end.getTime() - task.start.getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div style={{
      background: 'white',
      borderRadius: 'var(--radius-md)',
      padding: '12px 16px',
      boxShadow: 'var(--shadow-lg)',
      border: '1px solid var(--border)',
      direction: 'rtl',
      minWidth: '200px',
      fontFamily: 'var(--font-family)',
    }}>
      <div style={{
        fontWeight: 600,
        fontSize: '14px',
        marginBottom: '8px',
        color: 'var(--text-primary)',
      }}>
        {task.name}
      </div>
      {event && (
        <>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '6px',
            fontSize: '12px',
            color: 'var(--text-secondary)',
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: event.department_color,
            }} />
            {event.department_name}
          </div>
          {event.description && (
            <div style={{
              fontSize: '12px',
              color: 'var(--text-secondary)',
              marginBottom: '8px',
              lineHeight: 1.5,
            }}>
              {event.description}
            </div>
          )}
        </>
      )}
      <div style={{
        fontSize: '12px',
        color: 'var(--text-secondary)',
        display: 'flex',
        justifyContent: 'space-between',
        gap: '16px',
      }}>
        <span>{formatDate(task.start)} — {formatDate(task.end)}</span>
        <span>{durationDays} ימים</span>
      </div>
      <div style={{
        marginTop: '8px',
        background: 'var(--bg-secondary)',
        borderRadius: '4px',
        height: '6px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${task.progress}%`,
          height: '100%',
          background: event?.department_color || 'var(--ya-blue)',
          borderRadius: '4px',
          transition: 'width 0.3s',
        }} />
      </div>
      <div style={{
        fontSize: '11px',
        color: 'var(--text-light)',
        marginTop: '4px',
        textAlign: 'left',
      }}>
        {Math.round(task.progress)}% הושלם
      </div>
    </div>
  );
};

export default TaskTooltip;
