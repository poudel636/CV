import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator, Share
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { aiAPI, cvAPI } from '../services/api';
import { COLORS } from '../constants/config';

export default function CoverLetterScreen() {
  const router = useRouter();
  const [cvs, setCVs] = useState([]);
  const [selectedCV, setSelectedCV] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [generating, setGenerating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loadingCVs, setLoadingCVs] = useState(true);

  useEffect(() => {
    cvAPI.getAll()
      .then(res => {
        const data = res.data || [];
        setCVs(data);
        if (data.length > 0) setSelectedCV(data[0]);
      })
      .catch(() => {})
      .finally(() => setLoadingCVs(false));
  }, []);

  const buildFallbackLetter = () => {
    const name = selectedCV?.personalInfo?.fullName || 'Applicant';
    const role = selectedCV?.personalInfo?.jobTitle || 'professional';
    const skills = selectedCV?.skills?.slice(0, 3).map(s => s.name || s).join(', ') || 'relevant skills';
    return `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. As an experienced ${role} with expertise in ${skills}, I am confident that my background aligns well with your requirements.

${jobDescription ? `Having reviewed the job description, I am particularly excited about the opportunity to contribute to ${company}'s mission. ` : ''}My experience has equipped me with the skills necessary to excel in this role and make meaningful contributions from day one.

I am passionate about delivering high-quality work and thrive in collaborative environments. I would welcome the opportunity to discuss how my background and skills can benefit ${company}.

Thank you for considering my application. I look forward to the possibility of contributing to your team.

Sincerely,
${name}`;
  };

  const generate = async () => {
    if (!jobTitle || !company) return Alert.alert('Error', 'Please enter job title and company name');
    if (!selectedCV && cvs.length > 0) return Alert.alert('Error', 'Please select a CV');

    setGenerating(true);
    try {
      const res = await aiAPI.generateCoverLetter({
        cvData: selectedCV,
        jobTitle,
        company,
        jobDescription
      });
      if (res.data?.coverLetter) {
        setCoverLetter(res.data.coverLetter);
        // No alert — just show the result silently
      } else {
        setCoverLetter(buildFallbackLetter());
      }
    } catch {
      setCoverLetter(buildFallbackLetter());
    } finally {
      setGenerating(false);
    }
  };

  const handleShare = async () => {
    if (!coverLetter) return;
    try {
      await Share.share({
        message: coverLetter,
        title: `Cover Letter - ${jobTitle} at ${company}`
      });
    } catch {}
  };

  const handleCopy = () => {
    // Clipboard not available without expo-clipboard, show share instead
    handleShare();
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.success, '#047857']} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Ionicons name="mail" size={36} color="#fff" />
        <Text style={styles.headerTitle}>Cover Letter Generator</Text>
        <Text style={styles.headerSub}>AI-powered personalized cover letters</Text>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentPadding}>

        {/* CV Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Your CV</Text>
          {loadingCVs ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : cvs.length === 0 ? (
            <View style={styles.noCVCard}>
              <Ionicons name="document-text-outline" size={32} color={COLORS.textLight} />
              <Text style={styles.noCVText}>No CVs found. You can still generate a letter by filling in the details below.</Text>
              <TouchableOpacity style={styles.createCVBtn} onPress={() => router.push('/cv/create')}>
                <Text style={styles.createCVBtnText}>Create a CV</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cvRow}>
              {cvs.map(cv => (
                <TouchableOpacity
                  key={cv._id}
                  style={[styles.cvChip, selectedCV?._id === cv._id && styles.cvChipActive]}
                  onPress={() => setSelectedCV(cv)}
                >
                  <Ionicons name="document-text" size={14} color={selectedCV?._id === cv._id ? '#fff' : COLORS.gray} />
                  <Text style={[styles.cvChipText, selectedCV?._id === cv._id && styles.cvChipTextActive]} numberOfLines={1}>
                    {cv.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Job Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Details</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Job Title *</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="briefcase-outline" size={18} color={COLORS.gray} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={jobTitle}
                onChangeText={setJobTitle}
                placeholder="e.g. Software Engineer"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Company *</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="business-outline" size={18} color={COLORS.gray} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={company}
                onChangeText={setCompany}
                placeholder="e.g. Google"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Job Description <Text style={styles.optional}>(optional — improves quality)</Text></Text>
            <TextInput
              style={[styles.inputBare, styles.inputMulti]}
              value={jobDescription}
              onChangeText={setJobDescription}
              placeholder="Paste the job description here for a more tailored letter..."
              placeholderTextColor={COLORS.textLight}
              multiline
            />
          </View>
        </View>

        <TouchableOpacity style={styles.generateBtn} onPress={generate} disabled={generating}>
          {generating ? (
            <View style={styles.generatingRow}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.generateBtnText}>Generating...</Text>
            </View>
          ) : (
            <View style={styles.generatingRow}>
              <Ionicons name="sparkles" size={20} color="#fff" />
              <Text style={styles.generateBtnText}>Generate with AI</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Generated Letter */}
        {coverLetter.length > 0 && (
          <View style={styles.letterCard}>
            <View style={styles.letterHeader}>
              <View style={styles.letterTitleRow}>
                <Ionicons name="checkmark-circle" size={18} color={COLORS.success} />
                <Text style={styles.letterTitle}>Cover Letter Ready</Text>
              </View>
              <View style={styles.letterActions}>
                <TouchableOpacity style={styles.letterActionBtn} onPress={() => setEditing(!editing)}>
                  <Ionicons name={editing ? 'checkmark' : 'create-outline'} size={18} color={editing ? COLORS.success : COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.letterActionBtn} onPress={handleShare}>
                  <Ionicons name="share-outline" size={18} color={COLORS.success} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.letterActionBtn} onPress={generate}>
                  <Ionicons name="refresh-outline" size={18} color={COLORS.secondary} />
                </TouchableOpacity>
              </View>
            </View>

            {editing ? (
              <TextInput
                style={styles.letterEdit}
                value={coverLetter}
                onChangeText={setCoverLetter}
                multiline
                autoFocus
              />
            ) : (
              <Text style={styles.letterText}>{coverLetter}</Text>
            )}

            <TouchableOpacity style={styles.shareFullBtn} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={18} color="#fff" />
              <Text style={styles.shareFullBtnText}>Share Cover Letter</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 24, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  content: { flex: 1 },
  contentPadding: { padding: 20, gap: 20, paddingBottom: 40 },
  section: { gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  noCVCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center', gap: 10, borderWidth: 1, borderColor: COLORS.border },
  noCVText: { fontSize: 13, color: COLORS.gray, textAlign: 'center', lineHeight: 18 },
  createCVBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 8 },
  createCVBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  cvRow: { gap: 10 },
  cvChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border },
  cvChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  cvChipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray, maxWidth: 130 },
  cvChipTextActive: { color: '#fff' },
  inputGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  optional: { fontSize: 11, color: COLORS.textLight, fontWeight: '400' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, height: 48 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  inputBare: { backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  inputMulti: { minHeight: 100, textAlignVertical: 'top' },
  generateBtn: { backgroundColor: COLORS.success, borderRadius: 14, paddingVertical: 16, alignItems: 'center', elevation: 4, shadowColor: COLORS.success, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  generatingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  generateBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  letterCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, gap: 14, borderWidth: 1, borderColor: COLORS.border },
  letterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  letterTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  letterTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  letterActions: { flexDirection: 'row', gap: 8 },
  letterActionBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: COLORS.lightGray, justifyContent: 'center', alignItems: 'center' },
  letterText: { fontSize: 14, color: COLORS.text, lineHeight: 24 },
  letterEdit: { fontSize: 14, color: COLORS.text, lineHeight: 24, borderWidth: 1, borderColor: COLORS.primary, borderRadius: 8, padding: 12, minHeight: 200, textAlignVertical: 'top' },
  shareFullBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.success, borderRadius: 12, paddingVertical: 12 },
  shareFullBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
