import React, { useState } from 'react';
import api from '../api';

export default function Broadcast() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState('');

  const send = async (e) => {
    e.preventDefault();
    if (!title || !message) return;
    setSending(true);
    setResult('');
    try {
      const res = await api.post('/admin/broadcast', { title, message, targetRole: targetRole || undefined });
      setResult(res.data.message);
      setTitle('');
      setMessage('');
      setTargetRole('');
    } catch (err) {
      setResult('Failed to send broadcast');
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.pageTitle}>Broadcast Notifications</h1>
      <p style={styles.subtitle}>Send notifications to all users or specific groups</p>

      <div style={styles.card}>
        <form onSubmit={send} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Target Audience</label>
            <select style={styles.select} value={targetRole} onChange={e => setTargetRole(e.target.value)}>
              <option value="">All Users</option>
              <option value="user">Job Seekers Only</option>
              <option value="jobposter">Employers Only</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Notification Title *</label>
            <input
              style={styles.input} value={title} onChange={e => setTitle(e.target.value)}
              placeholder="e.g. New Feature Available!" required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Message *</label>
            <textarea
              style={styles.textarea} value={message} onChange={e => setMessage(e.target.value)}
              placeholder="Write your message to users..." required rows={5}
            />
          </div>

          {result && (
            <div style={{ ...styles.result, backgroundColor: result.includes('Failed') ? '#FEE2E2' : '#D1FAE5', color: result.includes('Failed') ? '#DC2626' : '#059669' }}>
              {result}
            </div>
          )}

          <button type="submit" style={styles.btn} disabled={sending}>
            {sending ? '📤 Sending...' : '📢 Send Broadcast'}
          </button>
        </form>
      </div>

      {/* Tips */}
      <div style={styles.tipsCard}>
        <h3 style={styles.tipsTitle}>💡 Tips for effective broadcasts</h3>
        <ul style={styles.tipsList}>
          <li>Keep titles short and attention-grabbing (under 50 characters)</li>
          <li>Be specific about what action users should take</li>
          <li>Use broadcasts sparingly to avoid notification fatigue</li>
          <li>Target specific user groups when the message is role-specific</li>
        </ul>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 700 },
  pageTitle: { fontSize: 28, fontWeight: 800, color: '#111827' },
  subtitle: { fontSize: 15, color: '#6B7280', marginTop: -12 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: 8 },
  label: { fontSize: 14, fontWeight: 600, color: '#374151' },
  select: { padding: '12px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 15, outline: 'none', cursor: 'pointer' },
  input: { padding: '12px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 15, outline: 'none' },
  textarea: { padding: '12px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 15, outline: 'none', resize: 'vertical', fontFamily: 'inherit' },
  result: { padding: '12px 16px', borderRadius: 10, fontSize: 14, fontWeight: 600 },
  btn: {
    padding: '14px', backgroundColor: '#DC2626', color: '#fff', border: 'none',
    borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer',
  },
  tipsCard: { backgroundColor: '#FEF3C7', borderRadius: 14, padding: 20 },
  tipsTitle: { fontSize: 15, fontWeight: 700, color: '#92400E', marginBottom: 12 },
  tipsList: { paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 },
};
