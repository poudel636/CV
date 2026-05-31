import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, RefreshControl
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { applicationAPI } from '../../../services/api';
import { COLORS } from '../../../constants/config';

const STATUS_CONFIG = {
  pending:   { label: 'Pending',   color: COLORS.warning,   icon: 'time-outline' },
  reviewed:  { label: 'Reviewed',  color: COLORS.primary,   icon: 'eye-outline' },
  interview: { label: 'Interview', color: COLORS.secondary, icon: 'calendar-outline' },
  offered:   { label: 'Offered',   color: COLORS.success,   icon: 'trophy-outline' },
  rejected:  { label: 'Rejected',  color: COLORS.danger,    icon: 'close-circle-outline' },
  withdrawn: { label: 'Withdrawn', color: COLORS.gray,      icon: 'remove-circle-outline' },
};

export default function JobApplicationsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadApplications = async () => {
    try {
      const res = await applicationAPI.getJobApplications(id);
      setApplications(res.data || []);
    } catch {
      Alert.alert('Error', 'Failed to load applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadApplications(); }, [id]);

  const handleStatusUpdate = (appId, currentStatus) => {
    const statuses = ['pending', 'reviewed', 'interview', 'offered', 'rejected'];
    Alert.alert(
      'Update Status',
      'Select new status for this application:',
      [
        ...statuses.filter(s => s !== currentStatus).map(s => ({
          text: STATUS_CONFIG[s].label,
          onPress: async () => {
            try {
              await applicationAPI.updateStatus(appId, { status: s });
              setApplications(prev => prev.map(a => a._id === appId ? { ...a, status: s } : a));
            } catch {
              Alert.alert('Error', 'Failed to update status');
            }
          }
        })),
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  const counts = Object.keys(STATUS_CONFIG).reduce((acc, s) => {
    acc[s] = applications.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.secondary, COLORS.primary]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Applications</Text>
        <Text style={styles.headerSub}>{applications.length} total applicant{applications.length !== 1 ? 's' : ''}</Text>
      </LinearGradient>

      {/* Status Summary */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.summaryRow} contentContainerStyle={styles.summaryContent}>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) =>
          counts[key] > 0 ? (
            <View key={key} style={[styles.summaryChip, { backgroundColor: cfg.color + '20', borderColor: cfg.color + '40' }]}>
              <Text style={[styles.summaryCount, { color: cfg.color }]}>{counts[key]}</Text>
              <Text style={[styles.summaryLabel, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          ) : null
        )}
      </ScrollView>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadApplications(); }} />}
      >
        {applications.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No applications yet</Text>
            <Text style={styles.emptyText}>Applications will appear here once candidates apply</Text>
          </View>
        ) : (
          applications.map(app => {
            const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG.pending;
            return (
              <View key={app._id} style={styles.appCard}>
                <View style={styles.appTop}>
                  <View style={[styles.appAvatar, { backgroundColor: COLORS.primary }]}>
                    <Text style={styles.appAvatarText}>
                      {app.applicant?.name?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                  </View>
                  <View style={styles.appInfo}>
                    <Text style={styles.appName}>{app.applicant?.name || 'Unknown'}</Text>
                    <Text style={styles.appEmail}>{app.applicant?.email || ''}</Text>
                    <Text style={styles.appDate}>Applied {new Date(app.createdAt).toLocaleDateString()}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: cfg.color + '20' }]}>
                    <Ionicons name={cfg.icon} size={12} color={cfg.color} />
                    <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                </View>

                {app.cv && (
                  <View style={styles.cvRow}>
                    <Ionicons name="document-text-outline" size={14} color={COLORS.gray} />
                    <Text style={styles.cvName}>{app.cv.title || 'Submitted CV'}</Text>
                  </View>
                )}

                {app.coverLetter ? (
                  <Text style={styles.coverLetterPreview} numberOfLines={2}>{app.coverLetter}</Text>
                ) : null}

                <TouchableOpacity
                  style={[styles.updateBtn, { borderColor: cfg.color }]}
                  onPress={() => handleStatusUpdate(app._id, app.status)}
                >
                  <Ionicons name="swap-horizontal-outline" size={14} color={cfg.color} />
                  <Text style={[styles.updateBtnText, { color: cfg.color }]}>Update Status</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20, gap: 4 },
  backBtn: { marginBottom: 8 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  summaryRow: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  summaryContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  summaryChip: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', minWidth: 70 },
  summaryCount: { fontSize: 18, fontWeight: '800' },
  summaryLabel: { fontSize: 11, fontWeight: '600' },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 12, paddingBottom: 30 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray, textAlign: 'center' },
  appCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, gap: 10, borderWidth: 1, borderColor: COLORS.border },
  appTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  appAvatar: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  appAvatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  appInfo: { flex: 1 },
  appName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  appEmail: { fontSize: 13, color: COLORS.gray },
  appDate: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cvRow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.lightGray, borderRadius: 8, padding: 8 },
  cvName: { fontSize: 13, color: COLORS.gray },
  coverLetterPreview: { fontSize: 13, color: COLORS.gray, lineHeight: 18, fontStyle: 'italic' },
  updateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingVertical: 8 },
  updateBtnText: { fontSize: 13, fontWeight: '700' },
});
