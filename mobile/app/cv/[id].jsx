import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Image
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { cvAPI } from '../../services/api';
import { COLORS, TEMPLATES } from '../../constants/config';

export default function CVDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [cv, setCV] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cvAPI.getById(id)
      .then(res => setCV(res.data))
      .catch(() => Alert.alert('Error', 'Failed to load CV'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = () => {
    Alert.alert('Delete CV', 'Are you sure you want to delete this CV?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await cvAPI.delete(id);
            router.replace('/(tabs)/cv-builder');
          } catch {
            Alert.alert('Error', 'Failed to delete CV');
          }
        }
      }
    ]);
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  if (!cv) return null;

  const template = TEMPLATES.find(t => t.id === cv.templateId) || TEMPLATES[0];
  const scoreColor = cv.aiScore >= 80 ? COLORS.success : cv.aiScore >= 60 ? COLORS.warning : COLORS.danger;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[cv.templateColor || template.color, COLORS.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        {cv.personalInfo?.photo ? (
          <Image source={{ uri: cv.personalInfo.photo }} style={styles.cvPhotoHeader} />
        ) : (
          <View style={styles.cvIconBg}>
            <Ionicons name="document-text" size={32} color={cv.templateColor || template.color} />
          </View>
        )}
        <Text style={styles.cvTitle}>{cv.title}</Text>
        <Text style={styles.cvMeta}>{template.name} Template • Updated {new Date(cv.updatedAt).toLocaleDateString()}</Text>
        {cv.aiScore > 0 && (
          <View style={[styles.scoreBadge, { backgroundColor: scoreColor }]}>
            <Ionicons name="analytics" size={14} color="#fff" />
            <Text style={styles.scoreText}>AI Score: {cv.aiScore}/100</Text>
          </View>
        )}
      </LinearGradient>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <ActionBtn icon="eye-outline" label="Preview" color={COLORS.primary} onPress={() => router.push(`/cv/${id}/preview`)} />
          <ActionBtn icon="share-outline" label="Share" color={COLORS.success} onPress={() => router.push(`/cv/${id}/share`)} />
          <ActionBtn icon="copy-outline" label="Duplicate" color={COLORS.warning} onPress={async () => {
            try { await cvAPI.duplicate(id); Alert.alert('Done', 'CV duplicated'); router.replace('/(tabs)/cv-builder'); }
            catch { Alert.alert('Error', 'Failed to duplicate'); }
          }} />
          <ActionBtn icon="trash-outline" label="Delete" color={COLORS.danger} onPress={handleDelete} />
        </View>

        {/* Personal Info */}
        <Section title="Personal Information">
          <InfoRow label="Name" value={cv.personalInfo?.fullName} />
          <InfoRow label="Job Title" value={cv.personalInfo?.jobTitle} />
          <InfoRow label="Email" value={cv.personalInfo?.email} />
          <InfoRow label="Phone" value={cv.personalInfo?.phone} />
          <InfoRow label="Location" value={[cv.personalInfo?.city, cv.personalInfo?.country].filter(Boolean).join(', ')} />
          {cv.personalInfo?.linkedin && <InfoRow label="LinkedIn" value={cv.personalInfo.linkedin} />}
          {cv.personalInfo?.github && <InfoRow label="GitHub" value={cv.personalInfo.github} />}
          {cv.personalInfo?.summary && (
            <View style={styles.summaryBox}>
              <Text style={styles.infoLabel}>Summary</Text>
              <Text style={styles.summaryText}>{cv.personalInfo.summary}</Text>
            </View>
          )}
        </Section>

        {/* Experience */}
        {cv.experience?.length > 0 && (
          <Section title={`Experience (${cv.experience.length})`}>
            {cv.experience.map((exp, i) => (
              <View key={i} style={styles.entryCard}>
                <Text style={styles.entryTitle}>{exp.position}</Text>
                <Text style={styles.entrySubtitle}>{exp.company}{exp.location ? ` • ${exp.location}` : ''}</Text>
                <Text style={styles.entryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</Text>
                {exp.description ? <Text style={styles.entryDesc}>{exp.description}</Text> : null}
              </View>
            ))}
          </Section>
        )}

        {/* Education */}
        {cv.education?.length > 0 && (
          <Section title={`Education (${cv.education.length})`}>
            {cv.education.map((edu, i) => (
              <View key={i} style={styles.entryCard}>
                <Text style={styles.entryTitle}>{edu.degree} in {edu.field}</Text>
                <Text style={styles.entrySubtitle}>{edu.institution}</Text>
                <Text style={styles.entryDate}>{edu.startDate} – {edu.endDate}</Text>
                {edu.gpa ? <Text style={styles.entryDesc}>GPA: {edu.gpa}</Text> : null}
              </View>
            ))}
          </Section>
        )}

        {/* Skills */}
        {cv.skills?.length > 0 && (
          <Section title={`Skills (${cv.skills.length})`}>
            <View style={styles.skillsWrap}>
              {cv.skills.map((skill, i) => (
                <View key={i} style={styles.skillChip}>
                  <Text style={styles.skillName}>{skill.name}</Text>
                  <Text style={styles.skillLevel}>{skill.level}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* AI Suggestions */}
        {cv.aiSuggestions?.length > 0 && (
          <Section title="AI Suggestions">
            {cv.aiSuggestions.map((s, i) => (
              <View key={i} style={styles.suggestionRow}>
                <Ionicons name="bulb-outline" size={14} color={COLORS.warning} />
                <Text style={styles.suggestionText}>{s}</Text>
              </View>
            ))}
          </Section>
        )}
      </ScrollView>
    </View>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function ActionBtn({ icon, label, color, onPress }) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { borderColor: color + '40' }]} onPress={onPress}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.actionBtnText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 55, paddingBottom: 24, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 8 },
  cvIconBg: { width: 70, height: 70, borderRadius: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  cvPhotoHeader: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: '#fff' },
  cvTitle: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  cvMeta: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  scoreBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 6 },
  scoreText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  body: { flex: 1 },
  bodyContent: { padding: 20, gap: 16, paddingBottom: 40 },
  actionsRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: '#fff' },
  actionBtnText: { fontSize: 13, fontWeight: '700' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  sectionCard: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoLabel: { fontSize: 13, color: COLORS.gray, fontWeight: '600', padding: 12, paddingBottom: 4 },
  infoValue: { fontSize: 14, color: COLORS.text, fontWeight: '500', maxWidth: '55%', textAlign: 'right' },
  summaryBox: { padding: 12 },
  summaryText: { fontSize: 14, color: COLORS.gray, lineHeight: 20, marginTop: 4 },
  entryCard: { padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 3 },
  entryTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  entrySubtitle: { fontSize: 13, color: COLORS.gray },
  entryDate: { fontSize: 12, color: COLORS.textLight },
  entryDesc: { fontSize: 13, color: COLORS.gray, lineHeight: 18, marginTop: 4 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 },
  skillChip: { backgroundColor: COLORS.primaryLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center' },
  skillName: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  skillLevel: { color: COLORS.primary, fontSize: 10, opacity: 0.7 },
  suggestionRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  suggestionText: { flex: 1, fontSize: 13, color: COLORS.gray, lineHeight: 18 },
});
