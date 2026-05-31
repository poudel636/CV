import React, { useState, useEffect } from 'react';
import api from '../api';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    const params = {};
    if (search) params.search = search;
    if (roleFilter) params.role = roleFilter;
    api.get('/admin/users', { params }).then(res => setUsers(res.data.users)).finally(() => setLoading(false));
  }, [search, roleFilter]);

  const toggleStatus = async (id, current) => {
    await api.put(`/admin/users/${id}`, { isActive: !current });
    setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !current } : u));
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    await api.delete(`/admin/users/${id}`);
    setUsers(prev => prev.filter(u => u._id !== id));
  };

  const changeRole = async (id, role) => {
    await api.put(`/admin/users/${id}`, { role });
    setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.pageTitle}>User Management</h1>

      <div style={styles.toolbar}>
        <input
          style={styles.search} placeholder="🔍 Search users..."
          value={search} onChange={e => setSearch(e.target.value)}
        />
        <select style={styles.select} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="user">Job Seekers</option>
          <option value="jobposter">Employers</option>
          <option value="admin">Admins</option>
        </select>
        <span style={styles.count}>{users.length} users</span>
      </div>

      {loading ? <div style={styles.loading}>Loading...</div> : (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr>
                {['User', 'Email', 'Role', 'Status', 'CVs', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <div style={{ ...styles.avatar, backgroundColor: user.role === 'admin' ? '#DC2626' : user.role === 'jobposter' ? '#7C3AED' : '#2563EB' }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={styles.userName}>{user.name}</div>
                        {user.company && <div style={styles.userCompany}>{user.company}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>{user.email}</td>
                  <td style={styles.td}>
                    <select
                      style={styles.roleSelect}
                      value={user.role}
                      onChange={e => changeRole(user._id, e.target.value)}
                    >
                      <option value="user">Job Seeker</option>
                      <option value="jobposter">Employer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, backgroundColor: user.isActive ? '#D1FAE5' : '#FEE2E2', color: user.isActive ? '#059669' : '#DC2626' }}>
                      {user.isActive ? '✓ Active' : '✗ Inactive'}
                    </span>
                  </td>
                  <td style={styles.td}>{user.cvCount || 0}</td>
                  <td style={styles.td}>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td style={styles.td}>
                    <div style={styles.actions}>
                      <button style={{ ...styles.actionBtn, color: user.isActive ? '#D97706' : '#059669' }} onClick={() => toggleStatus(user._id, user.isActive)}>
                        {user.isActive ? '🚫 Ban' : '✓ Activate'}
                      </button>
                      <button style={{ ...styles.actionBtn, color: '#DC2626' }} onClick={() => deleteUser(user._id)}>
                        🗑️ Delete
                      </button>
                    </div>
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
  select: { padding: '10px 14px', borderRadius: 10, border: '1px solid #E5E7EB', fontSize: 14, outline: 'none', cursor: 'pointer' },
  count: { fontSize: 14, color: '#6B7280', fontWeight: 600, whiteSpace: 'nowrap' },
  loading: { textAlign: 'center', padding: 40, color: '#6B7280' },
  tableCard: { backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: 12, fontWeight: 700, color: '#6B7280', backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #F3F4F6' },
  td: { padding: '12px 16px', fontSize: 14, color: '#374151', verticalAlign: 'middle' },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, fontWeight: 700, flexShrink: 0 },
  userName: { fontWeight: 600, color: '#111827' },
  userCompany: { fontSize: 12, color: '#6B7280' },
  roleSelect: { padding: '4px 8px', borderRadius: 6, border: '1px solid #E5E7EB', fontSize: 13, cursor: 'pointer' },
  badge: { padding: '4px 10px', borderRadius: 6, fontSize: 12, fontWeight: 700 },
  actions: { display: 'flex', gap: 8 },
  actionBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, padding: '4px 8px', borderRadius: 6 },
};
