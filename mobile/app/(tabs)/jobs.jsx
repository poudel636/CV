import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { jobAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/config';

const JOB_TYPES = ['All', 'Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'];

const DEMO_JOBS = [
  { _id: 'd1', title: 'Senior React Native Developer', company: 'TechCorp Solutions', location: 'San Francisco, CA', type: 'Full-time', experienceLevel: 'Senior', salaryMin: 120000, salaryMax: 160000, salaryCurrency: 'USD', applicationsCount: 24, isFeatured: true, createdAt: new Date(Date.now() - 86400000).toISOString(), description: 'We are looking for a Senior React Native Developer to join our growing mobile team.' },
  { _id: 'd2', title: 'UI/UX Designer', company: 'Creative Studio', location: 'Remote', type: 'Remote', experienceLevel: 'Mid', salaryMin: 70000, salaryMax: 95000, salaryCurrency: 'USD', applicationsCount: 41, isFeatured: false, createdAt: new Date(Date.now() - 172800000).toISOString(), description: 'Join our design team to craft beautiful user experiences for our products.' },
  { _id: 'd3', title: 'Backend Node.js Engineer', company: 'DataFlow Inc', location: 'New York, NY', type: 'Full-time', experienceLevel: 'Mid', salaryMin: 100000, salaryMax: 130000, salaryCurrency: 'USD', applicationsCount: 18, isFeatured: true, createdAt: new Date(Date.now() - 259200000).toISOString(), description: 'Build scalable APIs and microservices for our data platform.' },
  { _id: 'd4', title: 'Marketing Intern', company: 'GrowthHQ', location: 'Austin, TX', type: 'Internship', experienceLevel: 'Entry', salaryMin: 20000, salaryMax: 30000, salaryCurrency: 'USD', applicationsCount: 67, isFeatured: false, createdAt: new Date(Date.now() - 345600000).toISOString(), description: 'Exciting internship opportunity to learn digital marketing from industry experts.' },
  { _id: 'd5', title: 'DevOps Engineer', company: 'CloudBase', location: 'Seattle, WA', type: 'Full-time', experienceLevel: 'Senior', salaryMin: 130000, salaryMax: 170000, salaryCurrency: 'USD', applicationsCount: 12, isFeatured: false, createdAt: new Date(Date.now() - 432000000).toISOString(), description: 'Manage and scale our cloud infrastructure on AWS and GCP.' },
  { _id: 'd6', title: 'Freelance Content Writer', company: 'ContentPro', location: 'Remote', type: 'Contract', experienceLevel: 'Entry', salaryMin: 30000, salaryMax: 50000, salaryCurrency: 'USD', applicationsCount: 33, isFeatured: false, createdAt: new Date(Date.now() - 518400000).toISOString(), description: 'Write engaging blog posts and articles for our clients across various industries.' },
  { _id: 'd7', title: 'Part-time Customer Support', company: 'HelpDesk Pro', location: 'Chicago, IL', type: 'Part-time', experienceLevel: 'Entry', salaryMin: 25000, salaryMax: 35000, salaryCurrency: 'USD', applicationsCount: 55, isFeatured: false, createdAt: new Date(Date.now() - 604800000).toISOString(), description: 'Provide excellent customer support via chat and email for our SaaS platform.' },
  { _id: 'd8', title: 'Data Scientist', company: 'AI Ventures', location: 'Boston, MA', type: 'Full-time', experienceLevel: 'Mid', salaryMin: 110000, salaryMax: 145000, salaryCurrency: 'USD', applicationsCount: 29, isFeatured: true, createdAt: new Date(Date.now() - 691200000).toISOString(), description: 'Apply machine learning to solve real-world business problems at scale.' },
  { _id: 'd9', title: 'Remote Project Manager', company: 'AgileWorks', location: 'Remote', type: 'Remote', experienceLevel: 'Senior', salaryMin: 90000, salaryMax: 120000, salaryCurrency: 'USD', applicationsCount: 38, isFeatured: false, createdAt: new Date(Date.now() - 777600000).toISOString(), description: 'Lead cross-functional teams to deliver software projects on time and budget.' },
  { _id: 'd10', title: 'iOS Developer Intern', company: 'AppFactory', location: 'Los Angeles, CA', type: 'Internship', experienceLevel: 'Entry', salaryMin: 22000, salaryMax: 32000, salaryCurrency: 'USD', applicationsCount: 44, isFeatured: false, createdAt: new Date(Date.now() - 864000000).toISOString(), description: 'Learn iOS development while building real features for our consumer apps.' },
];

export default function JobsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const isJobPoster = user?.role === 'jobposter';

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadJobs = async (reset = false) => {
    try {
      const currentPage = reset ? 1 : page;
      if (isJobPoster) {
        const res = await jobAPI.getMyJobs();
        setJobs(res.data);
      } else {
        const params = { page: currentPage, limit: 10 };
        if (search) params.search = search;
        if (selectedType !== 'All') params.type = selectedType;
        const res = await jobAPI.getAll(params);
        const apiJobs = res.data.jobs || [];
        // Merge demo jobs when API has no data
        const allJobs = apiJobs.length > 0 ? apiJobs : DEMO_JOBS;
        setJobs(reset ? allJobs : [...jobs, ...allJobs]);
        setTotalPages(res.data.pages || 1);
        if (reset) setPage(1);
      }
    } catch (err) {
      // On network error, show demo jobs so screen is never empty
      setJobs(DEMO_JOBS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Client-side filter for demo jobs
  const displayJobs = jobs.filter(job => {
    const matchSearch = !search ||
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase());
    const matchType = selectedType === 'All' || job.type === selectedType;
    return matchSearch && matchType;
  });

  useEffect(() => { loadJobs(true); }, [search, selectedType]);

  const handleDeleteJob = (id) => {
    Alert.alert('Delete Job', 'Remove this job posting?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await jobAPI.delete(id);
            setJobs(prev => prev.filter(j => j._id !== id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete job');
          }
        }
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>{isJobPoster ? 'My Job Postings' : 'Find Jobs'}</Text>
          {isJobPoster && (
            <TouchableOpacity style={styles.postBtn} onPress={() => router.push('/post-job')}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.postBtnText}>Post Job</Text>
            </TouchableOpacity>
          )}
        </View>

        {!isJobPoster && (
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={COLORS.gray} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search jobs, companies..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor={COLORS.textLight}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color={COLORS.gray} />
              </TouchableOpacity>
            )}
          </View>
        )}
      </LinearGradient>

      {!isJobPoster && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow} contentContainerStyle={styles.filterContent}>
          {JOB_TYPES.map(type => (
            <TouchableOpacity
              key={type}
              style={[styles.filterChip, selectedType === type && styles.filterChipActive]}
              onPress={() => setSelectedType(type)}
            >
              <Text style={[styles.filterChipText, selectedType === type && styles.filterChipTextActive]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadJobs(true); }} />}
        >
          {displayJobs.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="briefcase-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyTitle}>{isJobPoster ? 'No jobs posted yet' : 'No jobs found'}</Text>
              <Text style={styles.emptyText}>{isJobPoster ? 'Post your first job to find talent' : 'Try different search terms'}</Text>
              {isJobPoster && (
                <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/post-job')}>
                  <Text style={styles.emptyBtnText}>Post a Job</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            displayJobs.map(job => (
              <TouchableOpacity key={job._id} style={styles.jobCard} onPress={() => router.push(`/job/${job._id}`)}>
                <View style={styles.jobTop}>
                  <View style={styles.jobIconBg}>
                    <Ionicons name="briefcase" size={22} color={COLORS.primary} />
                  </View>
                  <View style={styles.jobInfo}>
                    <Text style={styles.jobTitle}>{job.title}</Text>
                    <Text style={styles.jobCompany}>{job.company}</Text>
                  </View>
                  <View style={styles.jobRight}>
                    {job.isFeatured && (
                      <View style={styles.featuredBadge}>
                        <Text style={styles.featuredText}>⭐ Featured</Text>
                      </View>
                    )}
                    {isJobPoster && (
                      <TouchableOpacity onPress={() => handleDeleteJob(job._id)} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                <View style={styles.jobTags}>
                  <JobTag icon="location-outline" text={job.location} />
                  <JobTag icon="time-outline" text={job.type} />
                  <JobTag icon="trending-up-outline" text={job.experienceLevel} />
                  {job.salaryMax > 0 && <JobTag icon="cash-outline" text={`$${Math.round(job.salaryMin/1000)}k-$${Math.round(job.salaryMax/1000)}k`} />}
                </View>

                <View style={styles.jobFooter}>
                  <Text style={styles.jobDate}>{new Date(job.createdAt).toLocaleDateString()}</Text>
                  <View style={styles.appCount}>
                    <Ionicons name="people-outline" size={14} color={COLORS.gray} />
                    <Text style={styles.appCountText}>{job.applicationsCount} applicants</Text>
                  </View>
                  {isJobPoster && (
                    <TouchableOpacity style={styles.viewAppsBtn} onPress={() => router.push(`/job/${job._id}/applications`)}>
                      <Text style={styles.viewAppsBtnText}>View Applications</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            ))
          )}

          {!isJobPoster && page < totalPages && (
            <TouchableOpacity style={styles.loadMoreBtn} onPress={() => { setPage(p => p + 1); loadJobs(); }}>
              <Text style={styles.loadMoreText}>Load More Jobs</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function JobTag({ icon, text }) {
  return (
    <View style={styles.tag}>
      <Ionicons name={icon} size={12} color={COLORS.gray} />
      <Text style={styles.tagText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 16, paddingHorizontal: 20, gap: 12 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  postBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
  },
  postBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, paddingHorizontal: 14, height: 46, gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  filterRow: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: COLORS.lightGray, borderWidth: 1, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray },
  filterChipTextActive: { color: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 12, paddingBottom: 30 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray },
  emptyBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 8 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  jobCard: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16, gap: 12,
    borderWidth: 1, borderColor: COLORS.border,
  },
  jobTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  jobIconBg: {
    width: 46, height: 46, borderRadius: 12,
    backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center',
  },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  jobCompany: { fontSize: 13, color: COLORS.gray, marginTop: 2 },
  jobRight: { alignItems: 'flex-end', gap: 6 },
  featuredBadge: { backgroundColor: '#FEF3C7', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  featuredText: { color: '#D97706', fontSize: 11, fontWeight: '700' },
  deleteBtn: { padding: 4 },
  jobTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.lightGray, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4,
  },
  tagText: { fontSize: 12, color: COLORS.gray },
  jobFooter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  jobDate: { fontSize: 12, color: COLORS.textLight, flex: 1 },
  appCount: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  appCountText: { fontSize: 12, color: COLORS.gray },
  viewAppsBtn: { backgroundColor: COLORS.primaryLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 },
  viewAppsBtnText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  loadMoreBtn: {
    backgroundColor: '#fff', borderRadius: 12, paddingVertical: 14,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.border,
  },
  loadMoreText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
});
