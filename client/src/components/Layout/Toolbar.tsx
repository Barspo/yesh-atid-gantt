import { Department, ViewModeType } from '../../types';
import { VIEW_MODE_LABELS, VIEW_MODES, PARTY_COLORS } from '../../constants';

interface ToolbarProps {
  viewMode: ViewModeType;
  onViewModeChange: (mode: ViewModeType) => void;
  departments: Department[];
  activeDepartments: number[];
  onToggleDepartment: (id: number) => void;
  onAddEvent: () => void;
}

const Toolbar = ({
  viewMode,
  onViewModeChange,
  departments,
  activeDepartments,
  onToggleDepartment,
  onAddEvent,
}: ToolbarProps) => {
  return (
    <div style={{
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      flexWrap: 'wrap',
      background: 'var(--bg-primary)',
      borderBottom: '1px solid var(--border)',
    }}>
      {/* View mode switcher */}
      <div style={{
        display: 'flex',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        border: '1px solid var(--border)',
      }}>
        {VIEW_MODES.map(mode => (
          <button
            key={mode}
            onClick={() => onViewModeChange(mode)}
            style={{
              padding: '8px 16px',
              fontSize: '14px',
              fontWeight: viewMode === mode ? 600 : 400,
              background: viewMode === mode ? PARTY_COLORS.blue : 'white',
              color: viewMode === mode ? 'white' : 'var(--text-primary)',
              borderLeft: '1px solid var(--border)',
              transition: 'all 0.2s',
            }}
          >
            {VIEW_MODE_LABELS[mode]}
          </button>
        ))}
      </div>

      {/* Department filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
        {departments.map(dept => {
          const isActive = activeDepartments.length === 0 || activeDepartments.includes(dept.id);
          return (
            <button
              key={dept.id}
              onClick={() => onToggleDepartment(dept.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: 500,
                background: isActive ? dept.color + '18' : 'var(--bg-secondary)',
                color: isActive ? dept.color : 'var(--text-light)',
                border: `1.5px solid ${isActive ? dept.color : 'transparent'}`,
                transition: 'all 0.2s',
                opacity: isActive ? 1 : 0.5,
              }}
            >
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: dept.color,
                flexShrink: 0,
              }} />
              {dept.name}
            </button>
          );
        })}
      </div>

      {/* Add event button */}
      <button
        onClick={onAddEvent}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 20px',
          borderRadius: 'var(--radius-md)',
          fontSize: '14px',
          fontWeight: 600,
          background: PARTY_COLORS.orange,
          color: 'white',
          transition: 'all 0.2s',
          boxShadow: `0 2px 8px ${PARTY_COLORS.orange}40`,
        }}
        onMouseEnter={e => {
          (e.target as HTMLButtonElement).style.transform = 'translateY(-1px)';
          (e.target as HTMLButtonElement).style.boxShadow = `0 4px 12px ${PARTY_COLORS.orange}60`;
        }}
        onMouseLeave={e => {
          (e.target as HTMLButtonElement).style.transform = 'translateY(0)';
          (e.target as HTMLButtonElement).style.boxShadow = `0 2px 8px ${PARTY_COLORS.orange}40`;
        }}
      >
        <span style={{ fontSize: '18px', lineHeight: 1 }}>+</span>
        הוסף אירוע
      </button>
    </div>
  );
};

export default Toolbar;
