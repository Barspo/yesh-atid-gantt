const TaskListHeader = ({ headerHeight }: { headerHeight: number }) => {
  return (
    <div style={{
      height: headerHeight,
      display: 'flex',
      alignItems: 'center',
      padding: '0 12px',
      fontWeight: 600,
      fontSize: '13px',
      color: 'var(--text-secondary)',
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      borderLeft: '1px solid var(--border)',
    }}>
      מחלקה / אירוע
    </div>
  );
};

export default TaskListHeader;
