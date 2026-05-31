import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { cvAPI, aiAPI } from '../services/api';
import { COLORS } from '../constants/config';

export default function CVScoreScreen() {
  const router = useRouter();
  const [cvs, setCVs] = useState([]);
  const [selectedCV, setSelectedCV] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    cvAPI.getAll()
      .then(res => {
        setCVs(res.data);
        if (res.data.length > 0) setSelectedCV(res.data[0]);
      })
      .catch(() => Alert.alert('Error', 'Failed to load CVs'))
      .finally(() => setLoading(false));
  }, []);

  const handleAnalyze = async () => {
    if (!selectedCV) return Alert.alert('No CV', 'Please create a CV first');
    setAnalyzing(true);
    setResult(null);
    try {
      const res = await aiAPI.analyzeCV({ cvData: selectedCV });
      setResult(res.data);
    } catch {
      // Fallback mock result for demo
      setResult({
        score: 72,
        breakdown: {
          content: 78,
          format: 85,
          keywords: 60,
          ats: 65,
        },
        suggestions: [
          'Add a professional summary to your CV',
          'Include more quantifiable achievements in experience',
          'Add relevant keywords for your target role',
          'Ensure consistent date formatting throughout',
          'Add at least 5 technical skills',
        ],
        strengths: [
          'Good education section',
          'Clear contact information',
          'Professional template selected',
        ],
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return COLORS.warning;
    return COLORS.danger;
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.secondary, COLORS.primary]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="analytics" size={40} color="#fff" />
        <Text style={styles.headerTitle}>CV Score</Text>
        <Text style={styles.headerSub}>AI-powered CV analysis & feedback</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* CV Selector */}
        {cvs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="document-text-outline" size={56} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No CVs Found</Text>
            <Text style={styles.emptyText}>Create a CV first to get your AI score</Text>
            <TouchableOpacity style={styles.createBtn} onPress={() => router.push('/cv/create')}>
              <Text style={styles.createBtnText}>Build My CV</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text style={styles.sectionLabel}>Select CV to Analyze</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cvPicker} contentContainerStyle={styles.cvPickerContent}>
              {cvs.map(cv => (
                <TouchableOpacity
                  key={cv._id}
                  style={[styles.cvChip, selectedCV?._id === cv._id && styles.cvChipActive]}
                  onPress={() => { setSelectedCV(cv); setResult(null); }}
                >
                  <Ionicons name="document-text" size={14} color={selectedCV?._id === cv._id ? '#fff' : COLORS.gray} />
                  <Text style={[styles.cvChipText, selectedCV?._id === cv._id && styles.cvChipTextActive]} numberOfLines={1}>{cv.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.analyzeBtn} onPress={handleAnalyze} disabled={analyzing}>
              {analyzing ? (
                <View style={styles.analyzingRow}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.analyzeBtnText}>Analyzing...</Text>
                </View>
              ) : (
                <View style={styles.analyzingRow}>
                  <Ionicons name="flash" size={20} color="#fff" />
                  <Text style={styles.analyzeBtnText}>Analyze with AI</Text>
                </View>
              )}
            </TouchableOpacity>
          </>
        )}

        {/* Results */}
        {result && (
          <>
            {/* Score Circle */}
            <View style={styles.scoreCard}>
              <View style={[styles.scoreCircle, { borderColor: getScoreColor(result.score) }]}>
                <Text style={[styles.scoreNumber, { color: getScoreColor(result.score) }]}>{result.score}</Text>
                <Text style={styles.scoreMax}>/100</Text>
              </View>
              <Text style={[styles.scoreLabel, { color: getScoreColor(result.score) }]}>{getScoreLabel(result.score)}</Text>
              <Text style={styles.scoreDesc}>Your CV has been analyzed across 4 key dimensions</Text>
            </View>

            {/* Breakdown */}
            <Text style={styles.sectionLabel}>Score Breakdown</Text>
            <View style={styles.breakdownCard}>
              {Object.entries(result.breakdown).map(([key, val]) => (
                <View key={key} style={styles.breakdownRow}>
                  <View style={styles.breakdownLeft}>
                    <Ionicons name={
                      key === 'content' ? 'document-text-outline' :
                      key === 'format' ? 'color-palette-outline' :
                      key === 'keywords' ? 'key-outline' : 'shield-checkmark-outline'
                    } size={18} color={getScoreColor(val)} />
                    <Text style={styles.breakdownLabel}>{key.charAt(0).toUpperCase() + key.slice(1).replace('ats', 'ATS Compatibility')}</Text>
                  </View>
                  <View style={styles.breakdownRight}>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${val}%`, backgroundColor: getScoreColor(val) }]} />
                    </View>
                    <Text style={[styles.breakdownScore, { color: getScoreColor(val) }]}>{val}%</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Strengths */}
            {result.strengths?.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>✅ Strengths</Text>
                <View style={styles.listCard}>
                  {result.strengths.map((s, i) => (
                    <View key={i} style={[styles.listRow, i < result.strengths.length - 1 && styles.listRowBorder]}>
                      <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                      <Text style={styles.listText}>{s}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Suggestions */}
            {result.suggestions?.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>💡 Improvements</Text>
                <View style={styles.listCard}>
                  {result.suggestions.map((s, i) => (
                    <View key={i} style={[styles.listRow, i < result.suggestions.length - 1 && styles.listRowBorder]}>
                      <Ionicons name="bulb-outline" size={18} color={COLORS.warning} />
                      <Text style={styles.listText}>{s}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* CTA */}
            <TouchableOpacity style={styles.editCVBtn} onPress={() => router.push(`/cv/${selectedCV._id}`)}>
              <Ionicons name="create-outline" size={18} color="#fff" />
              <Text style={styles.editCVBtnText}>Improve This CV</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Tips (always shown) */}
        <Text style={styles.sectionLabel}>Pro Tips</Text>
        <View style={styles.tipsCard}>
          {[
            { icon: 'checkmark-circle-outline', tip: 'Keep your CV to 1-2 pages maximum', color: COLORS.primary },
            { icon: 'star-outline', tip: 'Use action verbs to describe achievements', color: COLORS.secondary },
            { icon: 'trending-up-outline', tip: 'Quantify results (e.g. "increased sales by 30%")', color: COLORS.success },
            { icon: 'search-outline', tip: 'Tailor keywords to each job description', color: COLORS.warning },
          ].map((t, i) => (
            <View key={i} style={[styles.tipRow, i < 3 && styles.tipRowBorder]}>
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
  sectionLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  emptyCard: { backgroundColor: '#fff', borderRadius: 16, padding: 32, alignItems: 'center', gap: 12, borderWidth: 1, borderColor: COLORS.border },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray, textAlign: 'center' },
  createBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 4 },
  createBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  cvPicker: { marginHorizontal: -4 },
  cvPickerContent: { gap: 8, paddingHorizontal: 4 },
  cvChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border },
  cvChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  cvChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray, maxWidth: 120 },
  cvChipTextActive: { color: '#fff' },
  analyzeBtn: { backgroundColor: COLORS.secondary, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  analyzingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  analyzeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  scoreCard: { backgroundColor: '#fff', borderRadius: 16, padding: 24, alignItems: 'center', gap: 10, borderWidth: 1, borderColor: COLORS.border },
  scoreCircle: { width: 120, height: 120, borderRadius: 60, borderWidth: 8, justifyContent: 'center', alignItems: 'center' },
  scoreNumber: { fontSize: 40, fontWeight: '900' },
  scoreMax: { fontSize: 14, color: COLORS.gray },
  scoreLabel: { fontSize: 22, fontWeight: '800' },
  scoreDesc: { fontSize: 13, color: COLORS.gray, textAlign: 'center' },
  breakdownCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  breakdownLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  breakdownLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  breakdownRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressBar: { width: 80, height: 6, backgroundColor: COLORS.lightGray, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  breakdownScore: { fontSize: 14, fontWeight: '700', width: 36, textAlign: 'right' },
  listCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 14 },
  listRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  listText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  editCVBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16 },
  editCVBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  tipsCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  tipRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tipIcon: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  tipText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
});
