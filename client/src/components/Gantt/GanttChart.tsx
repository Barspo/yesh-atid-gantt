import { useMemo } from 'react';
import { Gantt, Task, ViewMode } from 'gantt-task-react';
import "gantt-task-react/dist/index.css";
import { GanttEvent, Department, ViewModeType } from '../../types';
import { COLUMN_WIDTH } from '../../constants';
import TaskTooltip from './TaskTooltip';
import TaskListHeader from './TaskListHeader';
import TaskListRow from './TaskListRow';

interface GanttChartProps {
  events: GanttEvent[];
  departments: Department[];
  viewMode: ViewModeType;
  onEditEvent: (event: GanttEvent) => void;
  onDateChange: (eventId: number, startDate: string, endDate: string) => void;
  onProgressChange: (eventId: number, progress: number) => void;
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const GanttChart = ({
  events,
  departments,
  viewMode,
  onEditEvent,
  onDateChange,
  onProgressChange,
}: GanttChartProps) => {
  const { tasks, eventMap } = useMemo(() => {
    const map = new Map<string, GanttEvent>();

    // Group events by department
    const grouped = new Map<number, GanttEvent[]>();
    for (const evt of events) {
      if (!grouped.has(evt.department_id)) {
        grouped.set(evt.department_id, []);
      }
      grouped.get(evt.department_id)!.push(evt);
    }

    const taskList: Task[] = [];

    // Sort departments by their sort_order
    const sortedDepts = [...departments].sort((a, b) => a.sort_order - b.sort_order);

    for (const dept of sortedDepts) {
      const deptEvents = grouped.get(dept.id) || [];
      if (deptEvents.length === 0 && events.length > 0) continue;

      // Add department as a project row
      const deptId = `dept-${dept.id}`;
      const deptStart = deptEvents.length > 0
        ? new Date(Math.min(...deptEvents.map(e => new Date(e.start_date).getTime())))
        : new Date();
      const deptEnd = deptEvents.length > 0
        ? new Date(Math.max(...deptEvents.map(e => new Date(e.end_date).getTime())))
        : new Date();

      taskList.push({
        start: deptStart,
        end: deptEnd,
        name: dept.name,
        id: deptId,
        type: 'project',
        progress: deptEvents.length > 0
          ? (deptEvents.reduce((sum, e) => sum + e.progress, 0) / deptEvents.length) * 100
          : 0,
        hideChildren: false,
        styles: {
          backgroundColor: dept.color + '30',
          backgroundSelectedColor: dept.color + '50',
          progressColor: dept.color,
          progressSelectedColor: dept.color,
        },
      });

      // Add events under this department
      for (const evt of deptEvents) {
        const taskId = `event-${evt.id}`;
        map.set(taskId, evt);

        taskList.push({
          start: new Date(evt.start_date),
          end: new Date(evt.end_date),
          name: evt.title,
          id: taskId,
          type: 'task',
          progress: evt.progress * 100,
          project: deptId,
          styles: {
            backgroundColor: evt.department_color + 'cc',
            backgroundSelectedColor: evt.department_color,
            progressColor: evt.department_color,
            progressSelectedColor: evt.department_color,
          },
        });
      }
    }

    // If no events at all, add a placeholder
    if (taskList.length === 0) {
      taskList.push({
        start: new Date(),
        end: new Date(Date.now() + 86400000),
        name: 'אין אירועים להצגה',
        id: 'placeholder',
        type: 'task',
        progress: 0,
        isDisabled: true,
        styles: {
          backgroundColor: '#e2e8f0',
          backgroundSelectedColor: '#e2e8f0',
          progressColor: '#cbd5e1',
          progressSelectedColor: '#cbd5e1',
        },
      });
    }

    return { tasks: taskList, eventMap: map };
  }, [events, departments]);

  const handleDateChange = (task: Task) => {
    const evt = eventMap.get(task.id);
    if (evt) {
      onDateChange(evt.id, formatDate(task.start), formatDate(task.end));
    }
  };

  const handleProgressChange = (task: Task) => {
    const evt = eventMap.get(task.id);
    if (evt) {
      onProgressChange(evt.id, task.progress / 100);
    }
  };

  const handleDoubleClick = (task: Task) => {
    const evt = eventMap.get(task.id);
    if (evt) {
      onEditEvent(evt);
    }
  };

  const handleClick = (task: Task) => {
    const evt = eventMap.get(task.id);
    if (evt) {
      onEditEvent(evt);
    }
  };

  const ganttViewMode: ViewMode = ViewMode[viewMode as keyof typeof ViewMode] || ViewMode.Month;

  return (
    <div style={{
      background: 'var(--bg-primary)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-md)',
      overflow: 'hidden',
      border: '1px solid var(--border)',
    }}>
      <Gantt
        tasks={tasks}
        viewMode={ganttViewMode}
        onDateChange={handleDateChange}
        onProgressChange={handleProgressChange}
        onDoubleClick={handleDoubleClick}
        onClick={handleClick}
        columnWidth={COLUMN_WIDTH[viewMode]}
        listCellWidth="155px"
        rowHeight={42}
        headerHeight={50}
        barCornerRadius={6}
        barFill={75}
        fontSize="13px"
        todayColor="rgba(32, 56, 240, 0.08)"
        projectBackgroundColor="#f1f5f9"
        projectProgressColor="var(--ya-blue)"
        projectProgressSelectedColor="var(--ya-blue)"
        rtl={true}
        locale="he"
        TooltipContent={({ task }) => {
          const evt = eventMap.get(task.id);
          return <TaskTooltip task={task} event={evt || null} />;
        }}
        TaskListHeader={TaskListHeader}
        TaskListTable={({ tasks, rowHeight, rowWidth, onExpanderClick }) => (
          <TaskListRow
            tasks={tasks}
            rowHeight={rowHeight}
            rowWidth={rowWidth}
            onExpanderClick={onExpanderClick}
            eventMap={eventMap}
          />
        )}
      />
    </div>
  );
};

export default GanttChart;
