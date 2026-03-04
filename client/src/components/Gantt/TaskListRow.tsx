import { Task } from 'gantt-task-react';
import { GanttEvent } from '../../types';

interface TaskListRowProps {
  tasks: Task[];
  rowHeight: number;
  rowWidth: string;
  onExpanderClick: (task: Task) => void;
  eventMap: Map<string, GanttEvent>;
}

const TaskListRow = ({ tasks, rowHeight, onExpanderClick, eventMap }: TaskListRowProps) => {
  return (
    <div>
      {tasks.map(task => {
        const isProject = task.type === 'project';
        const evt = eventMap.get(task.id);
        const color = isProject
          ? task.styles?.progressColor || 'var(--ya-blue)'
          : evt?.department_color || 'var(--text-secondary)';

        return (
          <div
            key={task.id}
            style={{
              height: rowHeight,
              display: 'flex',
              alignItems: 'center',
              padding: isProject ? '0 12px' : '0 12px 0 12px',
              paddingRight: isProject ? '12px' : '28px',
              fontSize: '13px',
              fontWeight: isProject ? 600 : 400,
              color: isProject ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: isProject ? 'var(--bg-secondary)' : 'var(--bg-primary)',
              borderBottom: '1px solid var(--border-light)',
              borderLeft: '1px solid var(--border)',
              cursor: isProject ? 'pointer' : 'default',
              gap: '8px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            }}
            onClick={() => isProject && onExpanderClick(task)}
          >
            {isProject && (
              <span style={{
                fontSize: '10px',
                color: 'var(--text-light)',
                transition: 'transform 0.2s',
                transform: task.hideChildren ? 'rotate(-90deg)' : 'rotate(0deg)',
              }}>
                ▼
              </span>
            )}
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: color,
              flexShrink: 0,
            }} />
            <span style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {task.name}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default TaskListRow;
