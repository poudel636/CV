import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, TextInput, RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import api from '../../services/api';
import { COLORS } from '../../constants/config';

export default function AdminScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = async () => {
    try {
      const [dashRes, usersRes, jobsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/jobs'),
      ]);
      setStats(dashRes.data.stats);
      setUsers(usersRes.data.users);
      setJobs(jobsRes.data.jobs);
    } catch (err) {
      Alert.alert('Error', 'Failed to load admin data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !currentStatus });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: !currentStatus } : u));
    } catch (err) {
      Alert.alert('Error', 'Failed to update user');
    }
  };

  const deleteUser = (userId) => {
    Alert.alert('Delete User', 'This will permanently delete the user and all their data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await api.delete(`/admin/users/${userId}`);
            setUsers(prev => prev.filter(u => u._id !== userId));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete user');
          }
        }
      }
    ]);
  };

  const toggleFeatured = async (jobId) => {
    try {
      const res = await api.put(`/admin/jobs/${jobId}/featured`);
      setJobs(prev => prev.map(j => j._id === jobId ? { ...j, isFeatured: res.data.isFeatured } : j));
    } catch (err) {
      Alert.alert('Error', 'Failed to update job');
    }
  };

  const sendBroadcast = async () => {
    if (!broadcastTitle || !broadcastMsg) return Alert.alert('Error', 'Please fill title and message');
    setSending(true);
    try {
      const res = await api.post('/admin/broadcast', { title: broadcastTitle, message: broadcastMsg });
      Alert.alert('Sent', res.data.message);
      setBroadcastTitle('');
      setBroadcastMsg('');
    } catch (err) {
      Alert.alert('Error', 'Failed to send broadcast');
    } finally {
      setSending(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1E3A5F', '#2563EB']} style={styles.header}>
        <Text style={styles.headerTitle}>🛡️ Admin Panel</Text>
        <Text style={styles.headerSub}>Smart CV Management Dashboard</Text>
      </LinearGradient>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={styles.tabBarContent}>
        {['dashboard', 'users', 'jobs', 'broadcast'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentPadding}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}
      >
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && stats && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Platform Overview</Text>
            <View style={styles.statsGrid}>
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: 'people', color: COLORS.primary },
                { label: 'Total CVs', value: stats.totalCVs, icon: 'document-text', color: COLORS.secondary },
                { label: 'Jobs Posted', value: stats.totalJobs, icon: 'briefcase', color: COLORS.success },
                { label: 'Applications', value: stats.totalApplications, icon: 'send', color: COLORS.warning },
                { label: 'Job Seekers', value: stats.activeUsers, icon: 'person', color: COLORS.primary },
                { label: 'Employers', value: stats.jobPosters, icon: 'business', color: COLORS.secondary },
              ].map((s, i) => (
                <View key={i} style={[styles.statCard, { borderLeftColor: s.color }]}>
                  <Ionicons name={s.icon} size={24} color={s.color} />
                  <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <View style={styles.tabContent}>
            <View style={styles.searchBar}>
              <Ionicons name="search-outline" size={18} color={COLORS.gray} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search users..."
                value={userSearch}
                onChangeText={setUserSearch}
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <Text style={styles.sectionTitle}>{filteredUsers.length} Users</Text>
            {filteredUsers.map(user => (
              <View key={user._id} style={styles.userCard}>
                <View style={[styles.userAvatar, { backgroundColor: user.role === 'admin' ? COLORS.danger : user.role === 'jobposter' ? COLORS.secondary : COLORS.primary }]}>
                  <Text style={styles.userAvatarText}>{user.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Text style={styles.userEmail}>{user.email}</Text>
                  <View style={styles.userMeta}>
                    <View style={[styles.roleBadge, { backgroundColor: user.role === 'admin' ? '#FEE2E2' : user.role === 'jobposter' ? '#EDE9FE' : '#DBEAFE' }]}>
                      <Text style={[styles.roleText, { color: user.role === 'admin' ? COLORS.danger : user.role === 'jobposter' ? COLORS.secondary : COLORS.primary }]}>
                        {user.role}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: user.isActive ? '#D1FAE5' : '#FEE2E2' }]}>
                      <Text style={[styles.statusText, { color: user.isActive ? COLORS.success : COLORS.danger }]}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.userActions}>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => toggleUserStatus(user._id, user.isActive)}>
                    <Ionicons name={user.isActive ? 'ban-outline' : 'checkmark-circle-outline'} size={18} color={user.isActive ? COLORS.warning : COLORS.success} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => deleteUser(user._id)}>
                    <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Jobs Tab */}
        {activeTab === 'jobs' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>{jobs.length} Jobs</Text>
            {jobs.map(job => (
              <View key={job._id} style={styles.jobCard}>
                <View style={styles.jobInfo}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.jobCompany}>{job.company}</Text>
                  <Text style={styles.jobMeta}>{job.applicationsCount} applicants • {job.type}</Text>
                </View>
                <View style={styles.jobActions}>
                  <TouchableOpacity
                    style={[styles.featuredBtn, job.isFeatured && styles.featuredBtnActive]}
                    onPress={() => toggleFeatured(job._id)}
                  >
                    <Ionicons name="star" size={16} color={job.isFeatured ? '#fff' : COLORS.warning} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Broadcast Tab */}
        {activeTab === 'broadcast' && (
          <View style={styles.tabContent}>
            <Text style={styles.sectionTitle}>Send Broadcast Notification</Text>
            <Text style={styles.broadcastDesc}>Send a notification to all users or a specific group</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                value={broadcastTitle}
                onChangeText={setBroadcastTitle}
                placeholder="Notification title"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Message</Text>
              <TextInput
                style={[styles.input, styles.inputMulti]}
                value={broadcastMsg}
                onChangeText={setBroadcastMsg}
                placeholder="Your message to users..."
                placeholderTextColor={COLORS.textLight}
                multiline
              />
            </View>

            <TouchableOpacity style={styles.broadcastBtn} onPress={sendBroadcast} disabled={sending}>
              {sending ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="megaphone" size={20} color="#fff" />
                  <Text style={styles.broadcastBtnText}>Send to All Users</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20, gap: 4 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  tabBar: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tabBarContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  tab: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: COLORS.lightGray },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: COLORS.gray },
  tabTextActive: { color: '#fff' },
  content: { flex: 1 },
  contentPadding: { padding: 16, paddingBottom: 30 },
  tabContent: { gap: 14 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: '47%', backgroundColor: '#fff', borderRadius: 12, padding: 14,
    alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border,
    borderLeftWidth: 4,
  },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 12, color: COLORS.gray, textAlign: 'center' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  userCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 12, gap: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  userAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  userAvatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  userInfo: { flex: 1, gap: 2 },
  userName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  userEmail: { fontSize: 12, color: COLORS.gray },
  userMeta: { flexDirection: 'row', gap: 6, marginTop: 4 },
  roleBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  roleText: { fontSize: 11, fontWeight: '700' },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  statusText: { fontSize: 11, fontWeight: '700' },
  userActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { padding: 6 },
  jobCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 14, gap: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  jobCompany: { fontSize: 13, color: COLORS.gray },
  jobMeta: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  jobActions: { gap: 8 },
  featuredBtn: {
    width: 34, height: 34, borderRadius: 8, backgroundColor: '#FEF3C7',
    justifyContent: 'center', alignItems: 'center',
  },
  featuredBtnActive: { backgroundColor: COLORS.warning },
  broadcastDesc: { fontSize: 14, color: COLORS.gray },
  inputGroup: { gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  input: {
    backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text,
  },
  inputMulti: { minHeight: 100, textAlignVertical: 'top' },
  broadcastBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: COLORS.danger, borderRadius: 14, paddingVertical: 16,
  },
  broadcastBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
