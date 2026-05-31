import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const NAV = [
  { path: '/', label: '📊 Dashboard', icon: '📊' },
  { path: '/users', label: '👥 Users', icon: '👥' },
  { path: '/jobs', label: '💼 Jobs', icon: '💼' },
  { path: '/applications', label: '📋 Applications', icon: '📋' },
  { path: '/broadcast', label: '📢 Broadcast', icon: '📢' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoIcon}>
          <div style={styles.logoLines}>
            <div style={{ ...styles.line, width: '60%' }} />
            <div style={{ ...styles.line, width: '100%' }} />
            <div style={{ ...styles.line, width: '75%' }} />
          </div>
        </div>
        <div>
          <div style={styles.logoText}>Smart<span style={{ color: '#F59E0B' }}>CV</span></div>
          <div style={styles.logoSub}>Admin Panel</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        {NAV.map(item => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              ...styles.navItem,
              ...(location.pathname === item.path ? styles.navItemActive : {})
            }}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            <span>{item.label.split(' ').slice(1).join(' ')}</span>
          </button>
        ))}
      </nav>

      <button onClick={logout} style={styles.logoutBtn}>
        🚪 Logout
      </button>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 240, backgroundColor: '#1E3A5F', display: 'flex',
    flexDirection: 'column', padding: '24px 16px', gap: 8, minHeight: '100vh',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 12, padding: '0 8px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  logoIcon: {
    width: 44, height: 44, backgroundColor: '#2563EB', borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 10,
  },
  logoLines: { display: 'flex', flexDirection: 'column', gap: 4, width: '100%' },
  line: { height: 3, backgroundColor: '#fff', borderRadius: 2 },
  logoText: { color: '#fff', fontSize: 20, fontWeight: 800 },
  logoSub: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2 },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
    borderRadius: 10, border: 'none', cursor: 'pointer', width: '100%',
    textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: 14,
    fontWeight: 600, backgroundColor: 'transparent', transition: 'all 0.2s',
  },
  navItemActive: { backgroundColor: '#2563EB', color: '#fff' },
  navIcon: { fontSize: 18 },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
    borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer',
    color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: 600,
    backgroundColor: 'transparent', marginTop: 'auto',
  },
};
