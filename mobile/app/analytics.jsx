import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { jobAPI, applicationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/config';

export default function AnalyticsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobAPI.getMyJobs()
      .then(res => setJobs(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const totalApplicants = jobs.reduce((s, j) => s + (j.applicationsCount || 0), 0);
  const totalViews = jobs.reduce((s, j) => s + (j.views || 0), 0);
  const featuredJobs = jobs.filter(j => j.isFeatured).length;
  const activeJobs = jobs.filter(j => j.isActive !== false).length;

  const conversionRate = totalViews > 0 ? ((totalApplicants / totalViews) * 100).toFixed(1) : 0;

  const STATS = [
    { label: 'Total Jobs', value: jobs.length, icon: 'briefcase', color: COLORS.primary },
    { label: 'Active Jobs', value: activeJobs, icon: 'checkmark-circle', color: COLORS.success },
    { label: 'Total Views', value: totalViews, icon: 'eye', color: COLORS.secondary },
    { label: 'Applicants', value: totalApplicants, icon: 'people', color: COLORS.warning },
    { label: 'Featured', value: featuredJobs, icon: 'star', color: '#F59E0B' },
    { label: 'Conversion', value: `${conversionRate}%`, icon: 'trending-up', color: COLORS.success },
  ];

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.success, '#047857']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="stats-chart" size={40} color="#fff" />
        <Text style={styles.headerTitle}>Job Analytics</Text>
        <Text style={styles.headerSub}>Performance overview for your postings</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Stats Grid */}
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          {STATS.map((s, i) => (
            <View key={i} style={[styles.statCard, { borderTopColor: s.color }]}>
              <View style={[styles.statIcon, { backgroundColor: s.color + '20' }]}>
                <Ionicons name={s.icon} size={22} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Per-job breakdown */}
        {jobs.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>Per Job Performance</Text>
            {jobs.map((job, i) => {
              const rate = job.views > 0 ? ((job.applicationsCount / job.views) * 100).toFixed(1) : 0;
              return (
                <View key={job._id} style={styles.jobRow}>
                  <View style={styles.jobRowLeft}>
                    <View style={[styles.jobNum, { backgroundColor: COLORS.primary + '20' }]}>
                      <Text style={[styles.jobNumText, { color: COLORS.primary }]}>{i + 1}</Text>
                    </View>
                    <View style={styles.jobRowInfo}>
                      <Text style={styles.jobRowTitle} numberOfLines={1}>{job.title}</Text>
                      <Text style={styles.jobRowSub}>{job.type} • {job.experienceLevel}</Text>
                    </View>
                  </View>
                  <View style={styles.jobRowStats}>
                    <View style={styles.miniStat}>
                      <Ionicons name="eye-outline" size={12} color={COLORS.gray} />
                      <Text style={styles.miniStatText}>{job.views || 0}</Text>
                    </View>
                    <View style={styles.miniStat}>
                      <Ionicons name="people-outline" size={12} color={COLORS.gray} />
                      <Text style={styles.miniStatText}>{job.applicationsCount || 0}</Text>
                    </View>
                    <View style={[styles.rateBadge, { backgroundColor: Number(rate) >= 5 ? COLORS.success + '20' : COLORS.warning + '20' }]}>
                      <Text style={[styles.rateText, { color: Number(rate) >= 5 ? COLORS.success : COLORS.warning }]}>{rate}%</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons name="stats-chart-outline" size={56} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No Data Yet</Text>
            <Text style={styles.emptyText}>Post jobs to start seeing analytics</Text>
            <TouchableOpacity style={styles.postBtn} onPress={() => router.push('/post-job')}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={styles.postBtnText}>Post a Job</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tips */}
        <Text style={styles.sectionTitle}>Tips to Improve Performance</Text>
        <View style={styles.tipsCard}>
          {[
            { icon: 'star-outline', tip: 'Feature your job to get 3x more visibility', color: COLORS.warning },
            { icon: 'create-outline', tip: 'Write detailed job descriptions to attract better candidates', color: COLORS.primary },
            { icon: 'cash-outline', tip: 'Include salary range to increase applications by 40%', color: COLORS.success },
            { icon: 'time-outline', tip: 'Respond to applicants within 48 hours for best results', color: COLORS.secondary },
          ].map((t, i) => (
            <View key={i} style={[styles.tipRow, i < 3 && styles.tipBorder]}>
              <View style={[styles.tipIcon, { backgroundColor: t.color + '20' }]}>
                <Ionicons name={t.icon} size={16} color={t.color} />
              </View>
              <Text style={styles.tipText}>{t.tip}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 28, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 14, paddingBottom: 40 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: '47%', backgroundColor: '#fff', borderRadius: 14, padding: 16,
    alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border,
    borderTopWidth: 3,
  },
  statIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 12, color: COLORS.gray },
  jobRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: COLORS.border,
  },
  jobRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  jobNum: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  jobNumText: { fontSize: 13, fontWeight: '800' },
  jobRowInfo: { flex: 1 },
  jobRowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  jobRowSub: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  jobRowStats: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  miniStat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  miniStatText: { fontSize: 12, color: COLORS.gray, fontWeight: '600' },
  rateBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  rateText: { fontSize: 11, fontWeight: '700' },
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', gap: 12, borderWidth: 1, borderColor: COLORS.border },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray },
  postBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, marginTop: 4 },
  postBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  tipsCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  tipBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tipIcon: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  tipText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
});
