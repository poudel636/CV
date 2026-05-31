import React, { useState, useEffect } from 'react';
import api from '../api';

const STATUS_COLORS = {
  pending:    { bg: '#FEF3C7', color: '#D97706' },
  reviewed:   { bg: '#DBEAFE', color: '#2563EB' },
  shortlisted:{ bg: '#EDE9FE', color: '#7C3AED' },
  interview:  { bg: '#D1FAE5', color: '#059669' },
  offered:    { bg: '#D1FAE5', color: '#059669' },
  rejected:   { bg: '#FEE2E2', color: '#DC2626' },
  withdrawn:  { bg: '#F3F4F6', color: '#6B7280' },
};

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [stats, setStats] = useState({});

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      // Use admin jobs endpoint then fetch applications per job
      const jobsRes = await api.get('/admin/jobs?limit=50');
      const jobs = jobsRes.data.jobs || [];

      const appResults = await Promise.allSettled(
        jobs.map(j => api.get(`/applications/job/${j._id}`))
      );

      const allApps = appResults
        .filter(r => r.status === 'fulfilled')
        .flatMap(r => r.value.data || []);

      setApplications(allApps);

      // Compute stats
      const s = {};
      allApps.forEach(a => { s[a.status] = (s[a.status] || 0) + 1; });
      setStats(s);
    } catch (err) {
      console.error('Failed to load applications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId, newStatus) => {
    try {
      await api.put(`/applications/${appId}/status`, { status: newStatus });
      setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: newStatus } : a));
    } catch {
      alert('Failed to update status');
    }
  };

  const filtered = applications.filter(app => {
    const matchSearch = !search ||
      app.applicant?.name?.toLowerCase().includes(search.toLowerCase()) ||
      app.applicant?.email?.toLowerCase().includes(search.toLowerCase()) ||
      app.job?.title?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || app.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div style={styles.container}>
      <h1 style={styles.pageTitle}>Applications</h1>
      <p style={styles.subtitle}>Monitor and manage all job applications</p>

      {/* Stats Row */}
      <div style={styles.statsRow}>
        {[
          { label: 'Total', value: applications.length, color: '#2563EB' },
          { label: 'Pending', value: stats.pending || 0, color: '#D97706' },
          { label: 'Interview', value: stats.interview || 0, color: '#059669' },
          { label: 'Offered', value: stats.offered || 0, color: '#7C3AED' },
          { label: 'Rejected', value: stats.rejected || 0, color: '#DC2626' },
        ].map((s, i) => (
          <div key={i} style={{ ...styles.statChip, borderColor: s.color }}>
            <div style={{ ...styles.statNum, color: s.color }}>{s.value}</div>
            <div style={styles.statLbl}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={styles.filterRow}>
        <input
          style={styles.searchInput}
          placeholder="Search applicant, job..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select style={styles.select} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          {Object.keys(STATUS_COLORS).map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div style={styles.loading}>Loading applications...</div>
      ) : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Applicant', 'Job', 'CV', 'Status', 'Applied', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(app => {
                const sc = STATUS_COLORS[app.status] || STATUS_COLORS.pending;
                return (
                  <tr key={app._id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.userCell}>
                        <div style={styles.avatar}>{app.applicant?.name?.charAt(0)?.toUpperCase() || '?'}</div>
                        <div>
                          <div style={styles.userName}>{app.applicant?.name || 'Unknown'}</div>
                          <div style={styles.userEmail}>{app.applicant?.email || ''}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.jobTitle}>{app.job?.title || '—'}</div>
                      <div style={styles.jobCompany}>{app.job?.company || ''}</div>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.cvBadge}>{app.cv?.title || 'Submitted CV'}</span>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: sc.bg, color: sc.color }}>
                        {app.status}
                      </span>
                    </td>
                    <td style={styles.td}>{new Date(app.createdAt || app.appliedAt).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      <select
                        style={styles.statusSelect}
                        value={app.status}
                        onChange={e => updateStatus(app._id, e.target.value)}
                      >
                        {Object.keys(STATUS_COLORS).map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={styles.empty}>
              {applications.length === 0 ? 'No applications yet' : 'No results match your search'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 20 },
  pageTitle: { fontSize: 28, fontWeight: 800, color: '#111827', margin: 0 },
  subtitle: { fontSize: 15, color: '#6B7280', margin: 0 },
  statsRow: { display: 'flex', gap: 12 },
  statChip: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: '14px 16px', textAlign: 'center', borderWidth: 2, borderStyle: 'solid', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' },
  statNum: { fontSize: 26, fontWeight: 800 },
  statLbl: { fontSize: 12, color: '#6B7280', fontWeight: 600, marginTop: 2 },
  filterRow: { display: 'flex', gap: 12 },
  searchInput: { flex: 1, padding: '10px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 14, outline: 'none' },
  select: { padding: '10px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 14, outline: 'none', backgroundColor: '#fff' },
  loading: { textAlign: 'center', padding: 40, color: '#6B7280' },
  tableCard: { backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 12, fontWeight: 700, color: '#6B7280', backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '12px 16px', fontSize: 14, color: '#374151', verticalAlign: 'middle' },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, fontWeight: 700, flexShrink: 0 },
  userName: { fontWeight: 600, color: '#111827', fontSize: 14 },
  userEmail: { fontSize: 12, color: '#6B7280' },
  jobTitle: { fontWeight: 600, color: '#111827', fontSize: 14 },
  jobCompany: { fontSize: 12, color: '#6B7280' },
  cvBadge: { fontSize: 12, color: '#2563EB', backgroundColor: '#DBEAFE', padding: '3px 8px', borderRadius: 6 },
  badge: { padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700, textTransform: 'capitalize' },
  statusSelect: { padding: '6px 10px', borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 13, cursor: 'pointer', outline: 'none' },
  empty: { textAlign: 'center', padding: 40, color: '#6B7280', fontSize: 15 },
};
