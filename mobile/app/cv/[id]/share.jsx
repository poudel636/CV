import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Share, ScrollView
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { cvAPI } from '../../../services/api';
import { COLORS } from '../../../constants/config';

// Build a plain-text version of the CV for sharing via WhatsApp, email, etc.
function buildCVText(cv) {
  const p = cv.personalInfo || {};
  const lines = [];

  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`📄 ${cv.title || 'My CV'}`);
  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push('');

  // Personal info
  if (p.fullName) lines.push(`👤 ${p.fullName}`);
  if (p.jobTitle) lines.push(`💼 ${p.jobTitle}`);
  if (p.email)    lines.push(`📧 ${p.email}`);
  if (p.phone)    lines.push(`📞 ${p.phone}`);
  if (p.city || p.country) lines.push(`📍 ${[p.city, p.country].filter(Boolean).join(', ')}`);
  if (p.linkedin) lines.push(`🔗 LinkedIn: ${p.linkedin}`);
  if (p.github)   lines.push(`💻 GitHub: ${p.github}`);
  lines.push('');

  // Summary
  if (p.summary) {
    lines.push('─── PROFESSIONAL SUMMARY ───');
    lines.push(p.summary);
    lines.push('');
  }

  // Experience
  if (cv.experience?.length > 0) {
    lines.push('─── WORK EXPERIENCE ───');
    cv.experience.forEach(exp => {
      lines.push(`• ${exp.position} @ ${exp.company}`);
      if (exp.location) lines.push(`  📍 ${exp.location}`);
      lines.push(`  📅 ${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`);
      if (exp.description) lines.push(`  ${exp.description}`);
    });
    lines.push('');
  }

  // Education
  if (cv.education?.length > 0) {
    lines.push('─── EDUCATION ───');
    cv.education.forEach(edu => {
      lines.push(`• ${edu.degree}${edu.field ? ' in ' + edu.field : ''}`);
      lines.push(`  🏫 ${edu.institution}`);
      lines.push(`  📅 ${edu.startDate} – ${edu.endDate}`);
      if (edu.gpa) lines.push(`  GPA: ${edu.gpa}`);
    });
    lines.push('');
  }

  // Skills
  if (cv.skills?.length > 0) {
    lines.push('─── SKILLS ───');
    lines.push(cv.skills.map(s => `${s.name} (${s.level})`).join(' • '));
    lines.push('');
  }

  lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`Shared via Smart CV App`);

  return lines.join('\n');
}

export default function CVShareScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [cv, setCV] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    cvAPI.getById(id)
      .then(res => setCV(res.data))
      .catch(() => Alert.alert('Error', 'Failed to load CV'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleShareText = async () => {
    if (!cv) return;
    setSharing(true);
    try {
      const text = buildCVText(cv);
      await Share.share({
        message: text,
        title: cv.title || 'My CV',
      });
    } catch (err) {
      if (err.message !== 'User did not share') {
        Alert.alert('Error', 'Could not open share menu.');
      }
    } finally {
      setSharing(false);
    }
  };

  const handleShareWhatsApp = async () => {
    if (!cv) return;
    setSharing(true);
    try {
      const text = buildCVText(cv);
      // Share.share opens the native share sheet — user picks WhatsApp from there
      await Share.share({ message: text });
    } catch {
    } finally {
      setSharing(false);
    }
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  if (!cv) return null;

  const cvText = buildCVText(cv);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.success, '#047857']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="share-social" size={44} color="#fff" />
        <Text style={styles.headerTitle}>Share CV</Text>
        <Text style={styles.headerSub}>{cv.title}</Text>
      </LinearGradient>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        {/* Info */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.primary} />
          <Text style={styles.infoText}>
            Your CV will be shared as formatted text — works on WhatsApp, email, Messenger, and any other app.
          </Text>
        </View>

        {/* Share buttons */}
        <TouchableOpacity style={styles.whatsappBtn} onPress={handleShareWhatsApp} disabled={sharing}>
          {sharing ? <ActivityIndicator color="#fff" /> : (
            <>
              <Text style={styles.whatsappIcon}>💬</Text>
              <Text style={styles.whatsappBtnText}>Share via WhatsApp / Any App</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.shareBtn} onPress={handleShareText} disabled={sharing}>
          {sharing ? <ActivityIndicator color="#fff" /> : (
            <>
              <Ionicons name="share-outline" size={20} color="#fff" />
              <Text style={styles.shareBtnText}>Share CV Text</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Preview */}
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Ionicons name="eye-outline" size={16} color={COLORS.gray} />
            <Text style={styles.previewLabel}>Preview of what will be shared</Text>
          </View>
          <Text style={styles.previewText}>{cvText}</Text>
        </View>

        <View style={styles.note}>
          <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.gray} />
          <Text style={styles.noteText}>
            Only the information you added to this CV will be shared.
          </Text>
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
  body: { flex: 1 },
  bodyContent: { padding: 20, gap: 14, paddingBottom: 40 },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: COLORS.primaryLight, borderRadius: 12, padding: 14 },
  infoText: { flex: 1, fontSize: 13, color: COLORS.primary, lineHeight: 19 },
  whatsappBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#25D366', borderRadius: 14, paddingVertical: 16,
    elevation: 3, shadowColor: '#25D366', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6,
  },
  whatsappIcon: { fontSize: 20 },
  whatsappBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  shareBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14,
  },
  shareBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  previewCard: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  previewHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.lightGray },
  previewLabel: { fontSize: 12, fontWeight: '600', color: COLORS.gray },
  previewText: { padding: 14, fontSize: 12, color: COLORS.text, lineHeight: 18, fontFamily: 'monospace' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  noteText: { flex: 1, fontSize: 12, color: COLORS.textLight, lineHeight: 17 },
});
