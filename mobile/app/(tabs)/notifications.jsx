import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { notificationAPI } from '../../services/api';
import { COLORS } from '../../constants/config';

const NOTIF_ICONS = {
  application_received: { icon: 'document-text', color: COLORS.primary },
  application_status:   { icon: 'information-circle', color: COLORS.secondary },
  interview_scheduled:  { icon: 'calendar', color: COLORS.success },
  job_offer:            { icon: 'trophy', color: COLORS.warning },
  application_rejected: { icon: 'close-circle', color: COLORS.danger },
  cv_viewed:            { icon: 'eye', color: COLORS.primary },
  new_job_match:        { icon: 'briefcase', color: COLORS.secondary },
  system:               { icon: 'settings', color: COLORS.gray },
  admin_message:        { icon: 'megaphone', color: COLORS.warning },
};

const FILTER_TABS = ['All', 'Unread', 'Jobs', 'Applications'];

// Demo notifications — each job-related one has a jobId so tapping navigates to that job
const DEMO_NOTIFICATIONS = [
  { _id: 'n1', type: 'new_job_match', title: '🔥 New Job Match!', message: 'Senior React Native Developer at TechCorp Solutions matches your profile. Salary: $120k-$160k', isRead: false, createdAt: new Date(Date.now() - 1800000).toISOString(), data: { jobId: 'd1' } },
  { _id: 'n2', type: 'new_job_match', title: '💼 Vacancy Open', message: 'UI/UX Designer position at Creative Studio is now open. Remote work available — 41 applicants so far.', isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString(), data: { jobId: 'd2' } },
  { _id: 'n3', type: 'admin_message', title: '📢 Platform Update', message: 'Smart CV now supports AI-powered cover letter generation. Try it from the home screen!', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: 'n4', type: 'new_job_match', title: '🚀 Hot Opportunity', message: 'Data Scientist role at AI Ventures — $110k-$145k. Only 29 applicants. Apply before it fills up!', isRead: false, createdAt: new Date(Date.now() - 7200000).toISOString(), data: { jobId: 'd8' } },
  { _id: 'n5', type: 'system', title: '✅ Profile Complete', message: 'Your profile is 80% complete. Add your skills and bio to attract more employers.', isRead: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { _id: 'n6', type: 'new_job_match', title: '📍 Jobs Near You', message: '5 new jobs posted in your area this week. Backend Engineer, DevOps, and more — check them out!', isRead: true, createdAt: new Date(Date.now() - 259200000).toISOString(), data: { jobId: 'd3' } },
  { _id: 'n7', type: 'admin_message', title: '🎯 Tip: Boost Your CV Score', message: 'CVs with a score above 80 get 3x more views from employers. Use the AI analyzer to improve yours.', isRead: true, createdAt: new Date(Date.now() - 345600000).toISOString() },
  { _id: 'n8', type: 'new_job_match', title: '⏰ Deadline Reminder', message: 'The DevOps Engineer role at CloudBase closes in 2 days. Don\'t miss your chance to apply!', isRead: false, createdAt: new Date(Date.now() - 43200000).toISOString(), data: { jobId: 'd5' } },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');

  const loadNotifications = async () => {
    try {
      const res = await notificationAPI.getAll();
      const apiNotifs = res.data.notifications || [];
      setNotifications(apiNotifs.length > 0 ? apiNotifs : DEMO_NOTIFICATIONS);
      setUnreadCount(apiNotifs.length > 0 ? (res.data.unreadCount || 0) : DEMO_NOTIFICATIONS.filter(n => !n.isRead).length);
    } catch {
      setNotifications(DEMO_NOTIFICATIONS);
      setUnreadCount(DEMO_NOTIFICATIONS.filter(n => !n.isRead).length);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadNotifications(); }, []);

  const markRead = async (id) => {
    try {
      // Only call API for real notifications (not demo ones starting with 'n')
      if (!id.startsWith('n')) await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
    } catch {}
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const deleteNotif = async (id) => {
    try {
      if (!id.startsWith('n')) await notificationAPI.delete(id);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch {}
  };

  // Handle tap — navigate to job if it has a jobId, else mark read
  const handleNotifPress = (notif) => {
    if (!notif.isRead) markRead(notif._id);
    const jobId = notif.data?.jobId || notif.data?.applicationId;
    if (notif.type === 'new_job_match' && jobId) {
      router.push(`/job/${jobId}`);
    } else if (['application_status', 'interview_scheduled', 'job_offer', 'application_rejected'].includes(notif.type) && jobId) {
      router.push(`/job/${notif.data?.jobId || ''}`);
    }
  };

  const getFiltered = () => {
    switch (activeFilter) {
      case 'Unread': return notifications.filter(n => !n.isRead);
      case 'Jobs': return notifications.filter(n => ['new_job_match', 'cv_viewed'].includes(n.type));
      case 'Applications': return notifications.filter(n =>
        ['application_received', 'application_status', 'interview_scheduled', 'job_offer', 'application_rejected'].includes(n.type)
      );
      default: return notifications;
    }
  };

  const filtered = getFiltered();

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSub}>{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}</Text>
          </View>
          {unreadCount > 0 && (
            <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
              <Ionicons name="checkmark-done-outline" size={16} color="#fff" />
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        {FILTER_TABS.map(tab => (
          <TouchableOpacity key={tab} style={[styles.filterTab, activeFilter === tab && styles.filterTabActive]} onPress={() => setActiveFilter(tab)}>
            <Text style={[styles.filterTabText, activeFilter === tab && styles.filterTabTextActive]}>{tab}</Text>
            {tab === 'Unread' && unreadCount > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{unreadCount}</Text></View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadNotifications(); }} />}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBg}>
              <Ionicons name="notifications-off-outline" size={48} color={COLORS.textLight} />
            </View>
            <Text style={styles.emptyTitle}>
              {activeFilter === 'Unread' ? 'No unread notifications' :
               activeFilter === 'Jobs' ? 'No job notifications yet' :
               activeFilter === 'Applications' ? 'No application updates yet' : 'No notifications yet'}
            </Text>
            <Text style={styles.emptyText}>
              {activeFilter === 'Jobs' ? 'Enable job alerts to get notified about new vacancies' :
               activeFilter === 'Applications' ? 'Submit applications to receive status updates' :
               'Activity from your applications and job matches will appear here'}
            </Text>
            {activeFilter !== 'Unread' && (
              <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/(tabs)/jobs')}>
                <Ionicons name="briefcase-outline" size={16} color="#fff" />
                <Text style={styles.emptyBtnText}>Browse Jobs</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filtered.map(notif => {
            const config = NOTIF_ICONS[notif.type] || NOTIF_ICONS.system;
            const isClickable = notif.type === 'new_job_match' || notif.data?.jobId;
            return (
              <TouchableOpacity
                key={notif._id}
                style={[styles.notifCard, !notif.isRead && styles.notifCardUnread, isClickable && styles.notifCardClickable]}
                onPress={() => handleNotifPress(notif)}
                activeOpacity={0.75}
              >
                <View style={[styles.notifIconBg, { backgroundColor: config.color + '20' }]}>
                  <Ionicons name={config.icon} size={22} color={config.color} />
                </View>
                <View style={styles.notifContent}>
                  <Text style={styles.notifTitle}>{notif.title}</Text>
                  <Text style={styles.notifMessage} numberOfLines={2}>{notif.message}</Text>
                  <View style={styles.notifFooter}>
                    <Text style={styles.notifTime}>{formatTime(notif.createdAt)}</Text>
                    {isClickable && (
                      <View style={styles.viewJobBadge}>
                        <Ionicons name="arrow-forward" size={10} color={config.color} />
                        <Text style={[styles.viewJobText, { color: config.color }]}>View Job</Text>
                      </View>
                    )}
                  </View>
                </View>
                <View style={styles.notifRight}>
                  {!notif.isRead && <View style={styles.unreadDot} />}
                  <TouchableOpacity onPress={(e) => { e.stopPropagation?.(); deleteNotif(notif._id); }} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="close" size={16} color={COLORS.textLight} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

function formatTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString();
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 },
  markAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  markAllText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  filterBar: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterTab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: COLORS.lightGray, borderWidth: 1, borderColor: COLORS.border },
  filterTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterTabText: { fontSize: 13, fontWeight: '600', color: COLORS.gray },
  filterTabTextActive: { color: '#fff' },
  badge: { backgroundColor: COLORS.danger, borderRadius: 10, minWidth: 18, height: 18, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 10, paddingBottom: 30 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyIconBg: { width: 96, height: 96, borderRadius: 48, backgroundColor: COLORS.lightGray, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray, textAlign: 'center', lineHeight: 20, paddingHorizontal: 20 },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, marginTop: 4 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  notifCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 14, gap: 12, borderWidth: 1, borderColor: COLORS.border },
  notifCardUnread: { borderColor: COLORS.primary + '50', backgroundColor: '#EFF6FF' },
  notifCardClickable: { borderLeftWidth: 3, borderLeftColor: COLORS.secondary },
  notifIconBg: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  notifContent: { flex: 1, gap: 3 },
  notifTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  notifMessage: { fontSize: 13, color: COLORS.gray, lineHeight: 18 },
  notifFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  notifTime: { fontSize: 11, color: COLORS.textLight },
  viewJobBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  viewJobText: { fontSize: 11, fontWeight: '700' },
  notifRight: { alignItems: 'center', gap: 8 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  deleteBtn: { padding: 2 },
});
