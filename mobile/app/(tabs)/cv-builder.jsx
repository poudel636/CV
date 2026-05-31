import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, RefreshControl
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { cvAPI } from '../../services/api';
import { COLORS, TEMPLATES } from '../../constants/config';

export default function CVBuilderScreen() {
  const [cvs, setCVs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const loadCVs = async () => {
    try {
      const res = await cvAPI.getAll();
      setCVs(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { loadCVs(); }, []);

  const handleDelete = (id) => {
    Alert.alert('Delete CV', 'Are you sure you want to delete this CV?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await cvAPI.delete(id);
            setCVs(prev => prev.filter(c => c._id !== id));
          } catch (err) {
            Alert.alert('Error', 'Failed to delete CV');
          }
        }
      }
    ]);
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await cvAPI.duplicate(id);
      setCVs(prev => [res.data, ...prev]);
    } catch (err) {
      Alert.alert('Error', 'Failed to duplicate CV');
    }
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <Text style={styles.headerTitle}>My CVs</Text>
        <Text style={styles.headerSub}>{cvs.length} CV{cvs.length !== 1 ? 's' : ''} created</Text>
      </LinearGradient>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadCVs(); }} />}
      >
        {/* Create New CV Button */}
        <TouchableOpacity style={styles.createCard} onPress={() => router.push('/cv/create')}>
          <LinearGradient colors={[COLORS.primary, COLORS.secondary]} style={styles.createGradient}>
            <Ionicons name="add-circle" size={40} color="#fff" />
            <Text style={styles.createTitle}>Create New CV</Text>
            <Text style={styles.createSub}>AI-powered builder with 6 templates</Text>
          </LinearGradient>
        </TouchableOpacity>

        {cvs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No CVs yet</Text>
            <Text style={styles.emptyText}>Create your first CV to get started</Text>
          </View>
        ) : (
          cvs.map(cv => {
            const template = TEMPLATES.find(t => t.id === cv.templateId) || TEMPLATES[0];
            return (
              <View key={cv._id} style={styles.cvCard}>
                <View style={[styles.cvColorBar, { backgroundColor: cv.templateColor || template.color }]} />
                <View style={styles.cvContent}>
                  <View style={styles.cvHeader}>
                    <View>
                      <Text style={styles.cvTitle}>{cv.title}</Text>
                      <Text style={styles.cvMeta}>
                        {template.name} • Updated {new Date(cv.updatedAt).toLocaleDateString()}
                      </Text>
                    </View>
                    {cv.aiScore > 0 && (
                      <View style={[styles.scoreBadge, { backgroundColor: cv.aiScore >= 70 ? COLORS.success : COLORS.warning }]}>
                        <Text style={styles.scoreText}>{cv.aiScore}%</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.cvStats}>
                    <StatChip icon="briefcase-outline" text={`${cv.experience?.length || 0} exp`} />
                    <StatChip icon="school-outline" text={`${cv.education?.length || 0} edu`} />
                    <StatChip icon="code-slash-outline" text={`${cv.skills?.length || 0} skills`} />
                    {cv.isPublic && <StatChip icon="share-outline" text="Shared" color={COLORS.success} />}
                  </View>

                  <View style={styles.cvActions}>
                    <ActionBtn icon="create-outline" label="Edit" onPress={() => router.push(`/cv/${cv._id}`)} color={COLORS.primary} />
                    <ActionBtn icon="eye-outline" label="Preview" onPress={() => router.push(`/cv/${cv._id}/preview`)} color={COLORS.secondary} />
                    <ActionBtn icon="share-outline" label="Share" onPress={() => router.push(`/cv/${cv._id}/share`)} color={COLORS.success} />
                    <ActionBtn icon="copy-outline" label="Copy" onPress={() => handleDuplicate(cv._id)} color={COLORS.warning} />
                    <ActionBtn icon="trash-outline" label="Delete" onPress={() => handleDelete(cv._id)} color={COLORS.danger} />
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

function StatChip({ icon, text, color }) {
  return (
    <View style={styles.statChip}>
      <Ionicons name={icon} size={12} color={color || COLORS.gray} />
      <Text style={[styles.statChipText, color && { color }]}>{text}</Text>
    </View>
  );
}

function ActionBtn({ icon, label, onPress, color }) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { borderColor: color + '40' }]} onPress={onPress}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={[styles.actionBtnText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 4 },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 14, paddingBottom: 30 },
  createCard: { borderRadius: 16, overflow: 'hidden' },
  createGradient: { padding: 24, alignItems: 'center', gap: 8 },
  createTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  createSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  emptyState: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: 14, color: COLORS.gray },
  cvCard: {
    backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    flexDirection: 'row', borderWidth: 1, borderColor: COLORS.border,
  },
  cvColorBar: { width: 6 },
  cvContent: { flex: 1, padding: 14, gap: 10 },
  cvHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cvTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  cvMeta: { fontSize: 12, color: COLORS.gray, marginTop: 2 },
  scoreBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  scoreText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  cvStats: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  statChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.lightGray, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
  },
  statChipText: { fontSize: 11, color: COLORS.gray },
  cvActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5,
  },
  actionBtnText: { fontSize: 12, fontWeight: '600' },
});
