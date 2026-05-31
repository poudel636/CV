import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/admin/jobs', { params: search ? { search } : {} })
      .then(res => setJobs(res.data.jobs))
      .finally(() => setLoading(false));
  }, [search]);

  const toggleFeatured = async (id) => {
    const res = await api.put(`/admin/jobs/${id}/featured`);
    setJobs(prev => prev.map(j => j._id === id ? { ...j, isFeatured: res.data.isFeatured } : j));
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    await api.delete(`/jobs/${id}`);
    setJobs(prev => prev.filter(j => j._id !== id));
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.pageTitle}>Job Management</h1>

      <div style={styles.toolbar}>
        <input style={styles.search} placeholder="🔍 Search jobs..." value={search} onChange={e => setSearch(e.target.value)} />
        <span style={styles.count}>{jobs.length} jobs</span>
      </div>

      {loading ? <div style={styles.loading}>Loading...</div> : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['Job Title', 'Company', 'Type', 'Location', 'Applicants', 'Featured', 'Posted', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => (
                <tr key={job._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.jobTitle}>{job.title}</div>
                    <div style={styles.jobCategory}>{job.category}</div>
                  </td>
                  <td style={styles.td}>{job.company}</td>
                  <td style={styles.td}>
                    <span style={styles.typeBadge}>{job.type}</span>
                  </td>
                  <td style={styles.td}>{job.location}</td>
                  <td style={styles.td}>
                    <span style={styles.appCount}>{job.applicationsCount}</span>
                  </td>
                  <td style={styles.td}>
                    <button
                      style={{ ...styles.featuredBtn, backgroundColor: job.isFeatured ? '#F59E0B' : '#F3F4F6', color: job.isFeatured ? '#fff' : '#6B7280' }}
                      onClick={() => toggleFeatured(job._id)}
                    >
                      ⭐ {job.isFeatured ? 'Featured' : 'Feature'}
                    </button>
                  </td>
                  <td style={styles.td}>{new Date(job.createdAt).toLocaleDateString()}</td>
                  <td style={styles.td}>
                    <button style={{ ...styles.actionBtn, color: '#DC2626' }} onClick={() => deleteJob(job._id)}>
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 20 },
  pageTitle: { fontSize: 28, fontWeight: 800, color: '#111827' },
  toolbar: { display: 'flex', gap: 12, alignItems: 'center' },
  search: { flex: 1, padding: '10px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 14, outline: 'none' },
  count: { fontSize: 14, color: '#6B7280', fontWeight: 600 },
  loading: { textAlign: 'center', padding: 40, color: '#6B7280' },
  tableCard: { backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 12, fontWeight: 700, color: '#6B7280', backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '12px 16px', fontSize: 14, color: '#374151', verticalAlign: 'middle' },
  jobTitle: { fontWeight: 600, color: '#111827' },
  jobCategory: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  typeBadge: { padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 600, backgroundColor: '#DBEAFE', color: '#2563EB' },
  appCount: { fontWeight: 700, color: '#2563EB' },
  featuredBtn: { padding: '5px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700 },
  actionBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '4px 8px', borderRadius: 6 },
};
