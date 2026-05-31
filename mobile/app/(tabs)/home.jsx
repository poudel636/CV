import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import SmartCVLogo from '../../components/SmartCVLogo';
import { cvAPI, jobAPI, applicationAPI } from '../../services/api';
import { COLORS } from '../../constants/config';

const DEMO_JOBS_HOME = [
  { _id: 'd1', title: 'Senior React Native Developer', company: 'TechCorp Solutions', location: 'San Francisco, CA', type: 'Full-time', salaryMin: 120000, salaryMax: 160000, isFeatured: true },
  { _id: 'd2', title: 'UI/UX Designer', company: 'Creative Studio', location: 'Remote', type: 'Remote', salaryMin: 70000, salaryMax: 95000, isFeatured: false },
  { _id: 'd3', title: 'Backend Node.js Engineer', company: 'DataFlow Inc', location: 'New York, NY', type: 'Full-time', salaryMin: 100000, salaryMax: 130000, isFeatured: true },
  { _id: 'd8', title: 'Data Scientist', company: 'AI Ventures', location: 'Boston, MA', type: 'Full-time', salaryMin: 110000, salaryMax: 145000, isFeatured: true },
];

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [cvs, setCVs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isJobPoster = user?.role === 'jobposter';

  const loadData = async () => {
    try {
      if (!isJobPoster) {
        const [cvsRes, jobsRes, appsRes] = await Promise.all([
          cvAPI.getAll(), jobAPI.getAll({ limit: 5 }), applicationAPI.getMy()
        ]);
        setCVs(cvsRes.data || []);
        setJobs(jobsRes.data?.jobs?.length > 0 ? jobsRes.data.jobs : DEMO_JOBS_HOME);
        setApplications(appsRes.data || []);
      } else {
        const myJobsRes = await jobAPI.getMyJobs();
        setJobs(myJobsRes.data || []);
      }
    } catch (err) {
      console.log('Home load error:', err?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = () => { setRefreshing(true); loadData(); };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <View style={styles.headerTop}>
          <SmartCVLogo size="small" />
          <TouchableOpacity onPress={() => router.push('/(tabs)/notifications')}>
            <Ionicons name="notifications-outline" size={26} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.greeting}>Good day, {user?.name?.split(' ')[0]} 👋</Text>
        <Text style={styles.subGreeting}>
          {isJobPoster ? 'Manage your job postings and find talent' : 'Ready to build your dream career?'}
        </Text>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {(!isJobPoster ? [
            { label: 'My CVs', value: cvs.length, icon: 'document-text' },
            { label: 'Applied', value: applications.length, icon: 'send' },
            { label: 'Interviews', value: applications.filter(a => a.status === 'interview').length, icon: 'calendar' },
          ] : [
            { label: 'Jobs Posted', value: jobs.length, icon: 'briefcase' },
            { label: 'Total Apps', value: jobs.reduce((s, j) => s + (j.applicationsCount || 0), 0), icon: 'people' },
          ]).map((s, i) => (
            <View key={i} style={styles.statCard}>
              <Ionicons name={s.icon} size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {(!isJobPoster ? [
            { icon: 'add-circle', label: 'Build CV', color: COLORS.primary, route: '/(tabs)/cv-builder' },
            { icon: 'briefcase', label: 'Find Jobs', color: COLORS.secondary, route: '/(tabs)/jobs' },
            { icon: 'mail', label: 'Cover Letter', color: COLORS.success, route: '/cover-letter' },
            { icon: 'diamond', label: 'Premium', color: COLORS.warning, route: '/subscription' },
          ] : [
            { icon: 'add-circle', label: 'Post Job', color: COLORS.primary, route: '/post-job' },
            { icon: 'people', label: 'Applicants', color: COLORS.secondary, route: '/(tabs)/jobs' },
            { icon: 'stats-chart', label: 'Analytics', color: COLORS.success, route: '/analytics' },
            { icon: 'megaphone', label: 'Promote', color: COLORS.warning, route: '/promote' },
          ]).map((a, i) => (
            <TouchableOpacity key={i} style={styles.actionCard} onPress={() => router.push(a.route)}>
              <View style={[styles.actionIcon, { backgroundColor: a.color + '20' }]}>
                <Ionicons name={a.icon} size={26} color={a.color} />
              </View>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent CVs (job seekers) */}
        {!isJobPoster && cvs.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent CVs</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/cv-builder')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {cvs.slice(0, 3).map(cv => (
              <TouchableOpacity key={cv._id} style={styles.cvCard} onPress={() => router.push(`/cv/${cv._id}`)}>
                <View style={[styles.cvIcon, { backgroundColor: cv.templateColor || COLORS.primary }]}>
                  <Ionicons name="document-text" size={22} color="#fff" />
                </View>
                <View style={styles.cvInfo}>
                  <Text style={styles.cvTitle}>{cv.title}</Text>
                  <Text style={styles.cvMeta}>{cv.templateId} template • {new Date(cv.updatedAt).toLocaleDateString()}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.gray} />
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* Featured Jobs */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{isJobPoster ? 'Your Jobs' : 'Latest Jobs'}</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/jobs')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {jobs.slice(0, 4).map(job => (
          <TouchableOpacity key={job._id} style={styles.jobCard} onPress={() => router.push(`/job/${job._id}`)}>
            <View style={styles.jobHeader}>
              <View style={styles.jobIconBg}>
                <Ionicons name="briefcase" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.jobInfo}>
                <Text style={styles.jobTitle}>{job.title}</Text>
                <Text style={styles.jobCompany}>{job.company}</Text>
              </View>
              {job.isFeatured && (
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredText}>Featured</Text>
                </View>
              )}
            </View>
            <View style={styles.jobTags}>
              <Tag icon="location-outline" text={job.location} />
              <Tag icon="time-outline" text={job.type} />
              {job.salaryMax > 0 && <Tag icon="cash-outline" text={`$${job.salaryMin/1000}k-$${job.salaryMax/1000}k`} />}
            </View>
          </TouchableOpacity>
        ))}

        {/* No CV prompt */}
        {!isJobPoster && cvs.length === 0 && (
          <View style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={48} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No CV yet</Text>
            <Text style={styles.emptyText}>Create your first professional CV with AI assistance</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/(tabs)/cv-builder')}>
              <Text style={styles.emptyBtnText}>Build My CV</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Tag({ icon, text }) {
  return (
    <View style={styles.tag}>
      <Ionicons name={icon} size={12} color={COLORS.gray} />
      <Text style={styles.tagText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 24, paddingHorizontal: 20, gap: 6 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  greeting: { color: '#fff', fontSize: 22, fontWeight: '700' },
  subGreeting: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  statCard: {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12,
    padding: 12, alignItems: 'center', gap: 4,
  },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11 },
  body: { padding: 20, gap: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { color: COLORS.primary, fontSize: 14, fontWeight: '600' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: {
    width: '47%', backgroundColor: '#fff', borderRadius: 14, padding: 16,
    alignItems: 'center', gap: 10, borderWidth: 1, borderColor: COLORS.border,
  },
  actionIcon: { width: 52, height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  cvCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 14, gap: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  cvIcon: { width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  cvInfo: { flex: 1 },
  cvTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  cvMeta: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  jobCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, gap: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  jobHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  jobIconBg: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center',
  },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  jobCompany: { fontSize: 13, color: COLORS.gray, marginTop: 2 },
  featuredBadge: { backgroundColor: COLORS.warning + '20', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  featuredText: { color: COLORS.warning, fontSize: 11, fontWeight: '700' },
  jobTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.lightGray, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4,
  },
  tagText: { fontSize: 12, color: COLORS.gray },
  emptyCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 32,
    alignItems: 'center', gap: 12, borderWidth: 1, borderColor: COLORS.border,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray, textAlign: 'center' },
  emptyBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 8 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
