import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, Image
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { cvAPI } from '../../../services/api';
import { COLORS, TEMPLATES } from '../../../constants/config';

export default function CVPreviewScreen() {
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

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  if (!cv) return null;

  const template = TEMPLATES.find(t => t.id === cv.templateId) || TEMPLATES[0];
  const accentColor = cv.templateColor || template.color;

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>CV Preview</Text>
        <TouchableOpacity onPress={() => router.push(`/cv/${id}/share`)} style={styles.shareBtn}>
          <Ionicons name="share-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* CV Document */}
        <View style={styles.cvDocument}>
          {/* Header */}
          <View style={[styles.cvHeader, { backgroundColor: accentColor }]}>
            {cv.personalInfo?.photo ? (
              <Image source={{ uri: cv.personalInfo.photo }} style={styles.cvAvatarImage} />
            ) : (
              <View style={styles.cvAvatar}>
                <Text style={[styles.cvAvatarText, { color: accentColor }]}>
                  {cv.personalInfo?.fullName?.charAt(0)?.toUpperCase() || '?'}
                </Text>
              </View>
            )}
            <Text style={styles.cvName}>{cv.personalInfo?.fullName || 'Your Name'}</Text>
            <Text style={styles.cvJobTitle}>{cv.personalInfo?.jobTitle || ''}</Text>
            <View style={styles.cvContactRow}>
              {cv.personalInfo?.email ? <ContactItem icon="mail-outline" text={cv.personalInfo.email} /> : null}
              {cv.personalInfo?.phone ? <ContactItem icon="call-outline" text={cv.personalInfo.phone} /> : null}
              {cv.personalInfo?.city ? <ContactItem icon="location-outline" text={`${cv.personalInfo.city}${cv.personalInfo.country ? ', ' + cv.personalInfo.country : ''}`} /> : null}
            </View>
          </View>

          <View style={styles.cvBody}>
            {/* Summary */}
            {cv.personalInfo?.summary ? (
              <CVSection title="Professional Summary" accentColor={accentColor}>
                <Text style={styles.cvBodyText}>{cv.personalInfo.summary}</Text>
              </CVSection>
            ) : null}

            {/* Experience */}
            {cv.experience?.length > 0 && (
              <CVSection title="Work Experience" accentColor={accentColor}>
                {cv.experience.map((exp, i) => (
                  <View key={i} style={styles.cvEntry}>
                    <View style={styles.cvEntryHeader}>
                      <Text style={styles.cvEntryTitle}>{exp.position}</Text>
                      <Text style={styles.cvEntryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</Text>
                    </View>
                    <Text style={[styles.cvEntrySubtitle, { color: accentColor }]}>{exp.company}{exp.location ? ` | ${exp.location}` : ''}</Text>
                    {exp.description ? <Text style={styles.cvBodyText}>{exp.description}</Text> : null}
                  </View>
                ))}
              </CVSection>
            )}

            {/* Education */}
            {cv.education?.length > 0 && (
              <CVSection title="Education" accentColor={accentColor}>
                {cv.education.map((edu, i) => (
                  <View key={i} style={styles.cvEntry}>
                    <View style={styles.cvEntryHeader}>
                      <Text style={styles.cvEntryTitle}>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</Text>
                      <Text style={styles.cvEntryDate}>{edu.startDate} – {edu.endDate}</Text>
                    </View>
                    <Text style={[styles.cvEntrySubtitle, { color: accentColor }]}>{edu.institution}</Text>
                    {edu.gpa ? <Text style={styles.cvBodyText}>GPA: {edu.gpa}</Text> : null}
                  </View>
                ))}
              </CVSection>
            )}

            {/* Skills */}
            {cv.skills?.length > 0 && (
              <CVSection title="Skills" accentColor={accentColor}>
                <View style={styles.cvSkillsWrap}>
                  {cv.skills.map((skill, i) => (
                    <View key={i} style={[styles.cvSkillChip, { borderColor: accentColor }]}>
                      <Text style={[styles.cvSkillText, { color: accentColor }]}>{skill.name}</Text>
                    </View>
                  ))}
                </View>
              </CVSection>
            )}

            {/* Links */}
            {(cv.personalInfo?.linkedin || cv.personalInfo?.github) && (
              <CVSection title="Links" accentColor={accentColor}>
                {cv.personalInfo.linkedin ? <Text style={styles.cvBodyText}>LinkedIn: {cv.personalInfo.linkedin}</Text> : null}
                {cv.personalInfo.github ? <Text style={styles.cvBodyText}>GitHub: {cv.personalInfo.github}</Text> : null}
              </CVSection>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function CVSection({ title, accentColor, children }) {
  return (
    <View style={styles.cvSection}>
      <View style={[styles.cvSectionHeader, { borderLeftColor: accentColor }]}>
        <Text style={[styles.cvSectionTitle, { color: accentColor }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function ContactItem({ icon, text }) {
  return (
    <View style={styles.contactItem}>
      <Ionicons name={icon} size={11} color="rgba(255,255,255,0.9)" />
      <Text style={styles.contactText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topBar: {
    flexDirection: 'row', alignItems: 'center', paddingTop: 55, paddingBottom: 12,
    paddingHorizontal: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  topBarTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: COLORS.text },
  shareBtn: { padding: 4 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  cvDocument: { backgroundColor: '#fff', borderRadius: 4, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 8 },
  cvHeader: { padding: 24, alignItems: 'center', gap: 6 },
  cvAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  cvAvatarImage: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: '#fff', marginBottom: 4 },
  cvAvatarText: { fontSize: 30, fontWeight: '800' },
  cvName: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: 0.5 },
  cvJobTitle: { color: 'rgba(255,255,255,0.85)', fontSize: 15, fontWeight: '500' },
  cvContactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 4 },
  contactItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  contactText: { color: 'rgba(255,255,255,0.9)', fontSize: 11 },
  cvBody: { padding: 20, gap: 16 },
  cvSection: { gap: 10 },
  cvSectionHeader: { borderLeftWidth: 3, paddingLeft: 10 },
  cvSectionTitle: { fontSize: 14, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  cvEntry: { gap: 3, paddingLeft: 4 },
  cvEntryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cvEntryTitle: { fontSize: 14, fontWeight: '700', color: '#1a1a1a', flex: 1 },
  cvEntryDate: { fontSize: 11, color: '#888', marginLeft: 8 },
  cvEntrySubtitle: { fontSize: 13, fontWeight: '600' },
  cvBodyText: { fontSize: 12, color: '#555', lineHeight: 18 },
  cvSkillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cvSkillChip: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 4 },
  cvSkillText: { fontSize: 12, fontWeight: '600' },
});
