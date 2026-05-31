import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.user.role !== 'admin') {
        setError('Access denied. Admin accounts only.');
        return;
      }
      localStorage.setItem('adminToken', res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoSection}>
          <div style={styles.logoIcon}>
            <div style={styles.logoLines}>
              <div style={{ ...styles.line, width: '60%' }} />
              <div style={{ ...styles.line, width: '100%' }} />
              <div style={{ ...styles.line, width: '75%' }} />
            </div>
          </div>
          <div style={styles.logoText}>Smart<span style={{ color: '#F59E0B' }}>CV</span></div>
          <div style={styles.logoSub}>Admin Panel</div>
        </div>

        <h2 style={styles.title}>Sign in to Admin</h2>
        <p style={styles.subtitle}>Manage your Smart CV platform</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleLogin} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              style={styles.input} placeholder="admin@smartcv.com" required
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              style={styles.input} placeholder="Enter your password" required
            />
          </div>
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #1E3A5F 0%, #2563EB 100%)',
  },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 40, width: 400,
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
  },
  logoSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 24 },
  logoIcon: {
    width: 60, height: 60, backgroundColor: '#2563EB', borderRadius: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14,
  },
  logoLines: { display: 'flex', flexDirection: 'column', gap: 5, width: '100%' },
  line: { height: 3, backgroundColor: '#fff', borderRadius: 2 },
  logoText: { fontSize: 28, fontWeight: 800, color: '#111827' },
  logoSub: { fontSize: 12, color: '#6B7280', letterSpacing: 1, textTransform: 'uppercase' },
  title: { fontSize: 22, fontWeight: 700, color: '#111827', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 24 },
  error: {
    backgroundColor: '#FEE2E2', color: '#DC2626', padding: '10px 14px',
    borderRadius: 8, fontSize: 14, marginBottom: 16,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, fontWeight: 600, color: '#374151' },
  input: {
    padding: '12px 14px', borderRadius: 10, border: '1px solid #E5E7EB',
    fontSize: 15, color: '#111827', outline: 'none',
  },
  btn: {
    padding: '14px', backgroundColor: '#2563EB', color: '#fff', border: 'none',
    borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', marginTop: 8,
  },
};
