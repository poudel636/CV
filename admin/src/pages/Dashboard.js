import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(res => setData(res.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.loading}>Loading dashboard...</div>;
  if (!data) return <div>Failed to load data</div>;

  const { stats, recentUsers, recentJobs } = data;

  return (
    <div style={styles.container}>
      <h1 style={styles.pageTitle}>Dashboard Overview</h1>
      <p style={styles.pageSubtitle}>Welcome back, Admin. Here's what's happening on Smart CV.</p>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Total Users', value: stats.totalUsers, color: '#2563EB', bg: '#DBEAFE', icon: '👥' },
          { label: 'Total CVs', value: stats.totalCVs, color: '#7C3AED', bg: '#EDE9FE', icon: '📄' },
          { label: 'Jobs Posted', value: stats.totalJobs, color: '#059669', bg: '#D1FAE5', icon: '💼' },
          { label: 'Applications', value: stats.totalApplications, color: '#D97706', bg: '#FEF3C7', icon: '📋' },
          { label: 'Job Seekers', value: stats.activeUsers, color: '#2563EB', bg: '#DBEAFE', icon: '🎯' },
          { label: 'Employers', value: stats.jobPosters, color: '#7C3AED', bg: '#EDE9FE', icon: '🏢' },
        ].map((s, i) => (
          <div key={i} style={{ ...styles.statCard, borderTopColor: s.color }}>
            <div style={{ ...styles.statIcon, backgroundColor: s.bg }}>{s.icon}</div>
            <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.twoCol}>
        {/* Recent Users */}
        <div style={styles.tableCard}>
          <h3 style={styles.tableTitle}>Recent Users</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Name', 'Email', 'Role', 'Joined'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentUsers.map(user => (
                <tr key={user._id}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <div style={{ ...styles.avatar, backgroundColor: user.role === 'admin' ? '#DC2626' : user.role === 'jobposter' ? '#7C3AED' : '#2563EB' }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      {user.name}
                    </div>
                  </td>
                  <td style={styles.td}>{user.email}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, backgroundColor: user.role === 'admin' ? '#FEE2E2' : user.role === 'jobposter' ? '#EDE9FE' : '#DBEAFE', color: user.role === 'admin' ? '#DC2626' : user.role === 'jobposter' ? '#7C3AED' : '#2563EB' }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={styles.td}>{new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Jobs */}
        <div style={styles.tableCard}>
          <h3 style={styles.tableTitle}>Recent Jobs</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Title', 'Company', 'Posted'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentJobs.map(job => (
                <tr key={job._id}>
                  <td style={styles.td}>{job.title}</td>
                  <td style={styles.td}>{job.company}</td>
                  <td style={styles.td}>{new Date(job.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 24 },
  loading: { textAlign: 'center', padding: 40, color: '#6B7280' },
  pageTitle: { fontSize: 28, fontWeight: 800, color: '#111827' },
  pageSubtitle: { fontSize: 15, color: '#6B7280', marginTop: 4 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 },
  statCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 20, display: 'flex',
    flexDirection: 'column', alignItems: 'center', gap: 8,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderTop: '4px solid',
  },
  statIcon: { width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 },
  statValue: { fontSize: 32, fontWeight: 800 },
  statLabel: { fontSize: 13, color: '#6B7280', fontWeight: 600 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 },
  tableCard: { backgroundColor: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  tableTitle: { fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 16 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '8px 12px', fontSize: 12, fontWeight: 700, color: '#6B7280', borderBottom: '1px solid #E5E7EB', textTransform: 'uppercase' },
  td: { padding: '10px 12px', fontSize: 14, color: '#374151', borderBottom: '1px solid #F3F4F6' },
  userCell: { display: 'flex', alignItems: 'center', gap: 8 },
  avatar: { width: 28, height: 28, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700 },
  badge: { padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 },
};
