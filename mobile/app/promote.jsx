import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { jobAPI } from '../services/api';
import { COLORS } from '../constants/config';

const PLANS = [
  {
    id: 'basic',
    name: 'Basic Boost',
    price: '$9.99',
    duration: '7 days',
    color: COLORS.primary,
    icon: 'rocket-outline',
    features: ['2x more visibility', 'Highlighted in search', 'Email to matched candidates'],
  },
  {
    id: 'pro',
    name: 'Pro Feature',
    price: '$24.99',
    duration: '14 days',
    color: COLORS.secondary,
    icon: 'star-outline',
    features: ['5x more visibility', 'Featured badge on listing', 'Priority in search results', 'Push notifications to candidates', 'Analytics dashboard'],
    popular: true,
  },
  {
    id: 'premium',
    name: 'Premium Spotlight',
    price: '$49.99',
    duration: '30 days',
    color: COLORS.warning,
    icon: 'trophy-outline',
    features: ['10x more visibility', 'Top of all search results', 'Homepage featured section', 'Dedicated email campaign', 'Advanced analytics', 'Dedicated support'],
  },
];

export default function PromoteScreen() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobAPI.getMyJobs()
      .then(res => {
        const data = res.data || [];
        setJobs(data);
        if (data.length > 0) setSelectedJob(data[0]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePromote = () => {
    const plan = PLANS.find(p => p.id === selectedPlan);
    Alert.alert(
      'Confirm Promotion',
      `Promote "${selectedJob?.title}" with ${plan.name} for ${plan.price}/${plan.duration}?\n\nPayment integration coming soon.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => Alert.alert('Success', 'Your job promotion request has been submitted. Our team will activate it shortly.') },
      ]
    );
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.warning, '#D97706']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="megaphone" size={40} color="#fff" />
        <Text style={styles.headerTitle}>Promote Your Job</Text>
        <Text style={styles.headerSub}>Reach more qualified candidates faster</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Job Selector */}
        {jobs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="briefcase-outline" size={56} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No Jobs to Promote</Text>
            <Text style={styles.emptyText}>Post a job first before promoting it</Text>
            <TouchableOpacity style={styles.postBtn} onPress={() => router.push('/post-job')}>
              <Ionicons name="add" size={16} color="#fff" />
              <Text style={styles.postBtnText}>Post a Job</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Select Job to Promote</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.jobPicker}>
              {jobs.map(job => (
                <TouchableOpacity
                  key={job._id}
                  style={[styles.jobChip, selectedJob?._id === job._id && styles.jobChipActive]}
                  onPress={() => setSelectedJob(job)}
                >
                  <Ionicons name="briefcase" size={14} color={selectedJob?._id === job._id ? '#fff' : COLORS.gray} />
                  <Text style={[styles.jobChipText, selectedJob?._id === job._id && styles.jobChipTextActive]} numberOfLines={1}>
                    {job.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Why Promote */}
            <View style={styles.whyCard}>
              <Text style={styles.whyTitle}>Why Promote?</Text>
              <View style={styles.whyGrid}>
                {[
                  { icon: 'eye', label: 'More Views', value: 'Up to 10x', color: COLORS.primary },
                  { icon: 'people', label: 'More Applies', value: 'Up to 5x', color: COLORS.success },
                  { icon: 'flash', label: 'Faster Hire', value: '3x faster', color: COLORS.warning },
                ].map((w, i) => (
                  <View key={i} style={styles.whyItem}>
                    <View style={[styles.whyIcon, { backgroundColor: w.color + '20' }]}>
                      <Ionicons name={w.icon} size={20} color={w.color} />
                    </View>
                    <Text style={[styles.whyValue, { color: w.color }]}>{w.value}</Text>
                    <Text style={styles.whyLabel}>{w.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Plans */}
            <Text style={styles.sectionTitle}>Choose a Plan</Text>
            {PLANS.map(plan => (
              <TouchableOpacity
                key={plan.id}
                style={[styles.planCard, selectedPlan === plan.id && { borderColor: plan.color, borderWidth: 2 }]}
                onPress={() => setSelectedPlan(plan.id)}
                activeOpacity={0.85}
              >
                {plan.popular && (
                  <View style={[styles.popularBadge, { backgroundColor: plan.color }]}>
                    <Text style={styles.popularText}>Most Popular</Text>
                  </View>
                )}
                <View style={styles.planTop}>
                  <View style={[styles.planIcon, { backgroundColor: plan.color + '20' }]}>
                    <Ionicons name={plan.icon} size={24} color={plan.color} />
                  </View>
                  <View style={styles.planInfo}>
                    <Text style={styles.planName}>{plan.name}</Text>
                    <Text style={styles.planDuration}>{plan.duration}</Text>
                  </View>
                  <View style={styles.planPriceBox}>
                    <Text style={[styles.planPrice, { color: plan.color }]}>{plan.price}</Text>
                  </View>
                  <View style={[styles.planRadio, selectedPlan === plan.id && { backgroundColor: plan.color, borderColor: plan.color }]}>
                    {selectedPlan === plan.id && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                </View>
                <View style={styles.planFeatures}>
                  {plan.features.map((f, i) => (
                    <View key={i} style={styles.featureRow}>
                      <Ionicons name="checkmark-circle" size={14} color={plan.color} />
                      <Text style={styles.featureText}>{f}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.promoteBtn, { backgroundColor: PLANS.find(p => p.id === selectedPlan)?.color || COLORS.warning }]}
              onPress={handlePromote}
            >
              <Ionicons name="megaphone" size={20} color="#fff" />
              <Text style={styles.promoteBtnText}>
                Promote for {PLANS.find(p => p.id === selectedPlan)?.price}
              </Text>
            </TouchableOpacity>

            <Text style={styles.disclaimer}>
              * Payment processing coming soon. Promotions will be activated manually by our team.
            </Text>
          </>
        )}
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
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', gap: 12, borderWidth: 1, borderColor: COLORS.border },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray },
  postBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12, marginTop: 4 },
  postBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  jobPicker: { gap: 8, paddingBottom: 4 },
  jobChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border },
  jobChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  jobChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray, maxWidth: 140 },
  jobChipTextActive: { color: '#fff' },
  whyCard: { backgroundColor: COLORS.primaryLight, borderRadius: 16, padding: 16, gap: 12 },
  whyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  whyGrid: { flexDirection: 'row', gap: 10 },
  whyItem: { flex: 1, alignItems: 'center', gap: 6 },
  whyIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  whyValue: { fontSize: 16, fontWeight: '800' },
  whyLabel: { fontSize: 11, color: COLORS.gray },
  planCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  popularBadge: { position: 'absolute', top: 0, right: 0, paddingHorizontal: 12, paddingVertical: 4, borderBottomLeftRadius: 10 },
  popularText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  planTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planIcon: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  planInfo: { flex: 1 },
  planName: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  planDuration: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  planPriceBox: {},
  planPrice: { fontSize: 20, fontWeight: '900' },
  planRadio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  planFeatures: { gap: 6 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { fontSize: 13, color: COLORS.gray },
  promoteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 14, paddingVertical: 16 },
  promoteBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  disclaimer: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', lineHeight: 18 },
});
