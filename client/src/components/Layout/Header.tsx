const Header = () => {
  return (
    <header style={{
      background: 'linear-gradient(135deg, var(--ya-blue) 0%, #1a2ed0 100%)',
      color: 'white',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      boxShadow: 'var(--shadow-md)',
      position: 'relative',
      zIndex: 10,
    }}>
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '10px',
        background: 'var(--ya-orange)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: '20px',
        flexShrink: 0,
      }}>
        יע
      </div>
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, lineHeight: 1.2 }}>
          יש עתיד - לוח גנט
        </h1>
        <p style={{ fontSize: '13px', opacity: 0.8, fontWeight: 300, marginTop: '2px' }}>
          ניהול לוח זמנים מרכזי למחלקות המפלגה
        </p>
      </div>
      <div style={{
        position: 'absolute',
        left: '24px',
        top: '50%',
        transform: 'translateY(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '13px',
        opacity: 0.7,
      }}>
        <span>{new Date().toLocaleDateString('he-IL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>
    </header>
  );
};

export default Header;
