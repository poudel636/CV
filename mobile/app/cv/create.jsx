import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator, Image
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { cvAPI, aiAPI } from '../../services/api';
import { COLORS, TEMPLATES } from '../../constants/config';

const STEPS = ['Personal', 'Experience', 'Education', 'Skills', 'Template', 'Review'];

export default function CreateCVScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiScore, setAiScore] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [cvPhoto, setCvPhoto] = useState(null);
  const [cvData, setCVData] = useState({
    title: 'My Professional CV', templateId: 'modern', templateColor: '#2563EB',
    personalInfo: { fullName: '', email: '', phone: '', address: '', city: '', country: '', linkedin: '', github: '', website: '', jobTitle: '', summary: '' },
    experience: [], education: [], skills: [], languages: [], certifications: [], projects: [],
  });

  const updatePersonal = (key, val) => setCVData(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [key]: val } }));
  const addExperience = () => setCVData(prev => ({ ...prev, experience: [...prev.experience, { company: '', position: '', startDate: '', endDate: '', current: false, description: '', location: '' }] }));
  const updateExperience = (index, key, val) => setCVData(prev => { const exp = [...prev.experience]; exp[index] = { ...exp[index], [key]: val }; return { ...prev, experience: exp }; });
  const removeExperience = (index) => setCVData(prev => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));
  const addEducation = () => setCVData(prev => ({ ...prev, education: [...prev.education, { institution: '', degree: '', field: '', startDate: '', endDate: '', gpa: '' }] }));
  const updateEducation = (index, key, val) => setCVData(prev => { const edu = [...prev.education]; edu[index] = { ...edu[index], [key]: val }; return { ...prev, education: edu }; });
  const removeEducation = (index) => setCVData(prev => ({ ...prev, education: prev.education.filter((_, i) => i !== index) }));
  const addSkill = () => setCVData(prev => ({ ...prev, skills: [...prev.skills, { name: '', level: 'Intermediate', category: 'Technical' }] }));
  const updateSkill = (index, key, val) => setCVData(prev => { const skills = [...prev.skills]; skills[index] = { ...skills[index], [key]: val }; return { ...prev, skills }; });
  const removeSkill = (index) => setCVData(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));

  const analyzeCV = async () => {
    setAnalyzing(true);
    try {
      const res = await aiAPI.analyzeCV({ cvData });
      setAiScore(res.data.score);
      setAiSuggestions(res.data.suggestions);
    } catch { } finally { setAnalyzing(false); }
  };

  const handleSave = async () => {
    if (!cvData.personalInfo.fullName) return Alert.alert('Error', 'Please enter your full name');
    setSaving(true);
    try {
      const payload = { ...cvData };
      // Store photo in personalInfo.photo so preview can access it
      if (cvPhoto) payload.personalInfo = { ...payload.personalInfo, photo: cvPhoto };
      if (aiScore) { payload.aiScore = aiScore; payload.aiSuggestions = aiSuggestions; }
      const res = await cvAPI.create(payload);
      Alert.alert('Success', 'CV created successfully!', [
        { text: 'View CV', onPress: () => router.replace(`/cv/${res.data._id}`) }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to create CV');
    } finally { setSaving(false); }
  };

  const renderStep = () => {
    switch (step) {
      case 0: return <PersonalStep data={cvData.personalInfo} update={updatePersonal} cvTitle={cvData.title} setTitle={v => setCVData(p => ({ ...p, title: v }))} photo={cvPhoto} setPhoto={setCvPhoto} />;
      case 1: return <ExperienceStep items={cvData.experience} add={addExperience} update={updateExperience} remove={removeExperience} />;
      case 2: return <EducationStep items={cvData.education} add={addEducation} update={updateEducation} remove={removeEducation} />;
      case 3: return <SkillsStep items={cvData.skills} add={addSkill} update={updateSkill} remove={removeSkill} />;
      case 4: return <TemplateStep selected={cvData.templateId} color={cvData.templateColor} onSelect={(id, color) => setCVData(p => ({ ...p, templateId: id, templateColor: color }))} />;
      case 5: return <ReviewStep cvData={cvData} aiScore={aiScore} suggestions={aiSuggestions} onAnalyze={analyzeCV} analyzing={analyzing} />;
      default: return null;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Build Your CV</Text>
        <Text style={styles.headerSub}>Step {step + 1} of {STEPS.length}: {STEPS[step]}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / STEPS.length) * 100}%` }]} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stepsRow}>
          {STEPS.map((s, i) => (
            <TouchableOpacity key={i} style={[styles.stepDot, i <= step && styles.stepDotActive]} onPress={() => i < step && setStep(i)}>
              {i < step ? <Ionicons name="checkmark" size={12} color="#fff" /> : <Text style={[styles.stepDotText, i === step && styles.stepDotTextActive]}>{i + 1}</Text>}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </LinearGradient>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentPadding}>{renderStep()}</ScrollView>
      <View style={styles.footer}>
        {step > 0 && (
          <TouchableOpacity style={styles.prevBtn} onPress={() => setStep(s => s - 1)}>
            <Ionicons name="arrow-back" size={18} color={COLORS.primary} />
            <Text style={styles.prevBtnText}>Back</Text>
          </TouchableOpacity>
        )}
        {step < STEPS.length - 1 ? (
          <TouchableOpacity style={styles.nextBtn} onPress={() => setStep(s => s + 1)}>
            <Text style={styles.nextBtnText}>Next</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : (<><Ionicons name="checkmark-circle" size={18} color="#fff" /><Text style={styles.saveBtnText}>Save CV</Text></>)}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function PersonalStep({ data, update, cvTitle, setTitle, photo, setPhoto }) {
  const [errors, setErrors] = useState({});

  const pickPhoto = () => {
    Alert.alert('Add Profile Photo', 'Choose source', [
      { text: 'Camera', onPress: async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Permission needed', 'Camera permission required');
        const r = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });
        if (!r.canceled) setPhoto(r.assets[0].uri);
      }},
      { text: 'Gallery', onPress: async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Permission needed', 'Gallery permission required');
        const r = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 });
        if (!r.canceled) setPhoto(r.assets[0].uri);
      }},
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const validate = (key, val) => {
    let err = '';
    if (key === 'fullName' && val.length > 0 && val.trim().split(' ').length < 2) err = 'Please enter your full name (first and last)';
    if (key === 'email' && val.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) err = 'Enter a valid email (e.g. john@gmail.com)';
    if (key === 'phone' && val.length > 0 && !/^[+\d\s\-()]{7,15}$/.test(val)) err = 'Enter a valid phone number';
    if (key === 'linkedin' && val.length > 0 && !val.includes('linkedin.com')) err = 'Should be a LinkedIn URL (e.g. linkedin.com/in/yourname)';
    if (key === 'github' && val.length > 0 && !val.includes('github.com')) err = 'Should be a GitHub URL (e.g. github.com/yourname)';
    if (key === 'summary' && val.length > 0 && val.length < 30) err = 'Summary should be at least 30 characters';
    setErrors(prev => ({ ...prev, [key]: err }));
  };

  const handleChange = (key, val) => { update(key, val); validate(key, val); };

  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Personal Information</Text>
      <View style={styles.photoSection}>
        <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.photoPreview} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={28} color={COLORS.primary} />
              <Text style={styles.photoPlaceholderText}>Add Photo</Text>
            </View>
          )}
          <View style={styles.photoEditBadge}><Ionicons name="camera" size={12} color="#fff" /></View>
        </TouchableOpacity>
        <View style={styles.photoInfo}>
          <Text style={styles.photoTitle}>Profile Photo</Text>
          <Text style={styles.photoSubtitle}>A professional photo increases response rate by 40%</Text>
          {photo && <TouchableOpacity onPress={() => setPhoto(null)}><Text style={styles.photoRemove}>Remove photo</Text></TouchableOpacity>}
        </View>
      </View>
      <ValidatedInput label="CV Title" value={cvTitle} onChangeText={setTitle} placeholder="e.g. Software Engineer CV" />
      <ValidatedInput label="Full Name *" value={data.fullName} onChangeText={v => handleChange('fullName', v)} placeholder="John Doe" error={errors.fullName} />
      <ValidatedInput label="Job Title" value={data.jobTitle} onChangeText={v => update('jobTitle', v)} placeholder="e.g. Software Engineer" />
      <ValidatedInput label="Email *" value={data.email} onChangeText={v => handleChange('email', v)} placeholder="john@gmail.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
      <ValidatedInput label="Phone" value={data.phone} onChangeText={v => handleChange('phone', v)} placeholder="+1 234 567 8900" keyboardType="phone-pad" error={errors.phone} />
      <ValidatedInput label="City" value={data.city} onChangeText={v => update('city', v)} placeholder="New York" />
      <ValidatedInput label="Country" value={data.country} onChangeText={v => update('country', v)} placeholder="United States" />
      <ValidatedInput label="LinkedIn" value={data.linkedin} onChangeText={v => handleChange('linkedin', v)} placeholder="linkedin.com/in/johndoe" autoCapitalize="none" error={errors.linkedin} />
      <ValidatedInput label="GitHub" value={data.github} onChangeText={v => handleChange('github', v)} placeholder="github.com/johndoe" autoCapitalize="none" error={errors.github} />
      <ValidatedInput label="Professional Summary" value={data.summary} onChangeText={v => handleChange('summary', v)} placeholder="Brief professional summary (min. 30 characters)..." multiline error={errors.summary} hint={data.summary.length > 0 ? `${data.summary.length} characters` : null} />
    </View>
  );
}

function ExperienceStep({ items, add, update, remove }) {
  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Work Experience</Text>
      {items.map((exp, i) => (
        <View key={i} style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>Experience {i + 1}</Text>
            <TouchableOpacity onPress={() => remove(i)}><Ionicons name="trash-outline" size={18} color={COLORS.danger} /></TouchableOpacity>
          </View>
          <FormInput label="Company" value={exp.company} onChangeText={v => update(i, 'company', v)} placeholder="Company Name" />
          <FormInput label="Position" value={exp.position} onChangeText={v => update(i, 'position', v)} placeholder="Job Title" />
          <FormInput label="Location" value={exp.location} onChangeText={v => update(i, 'location', v)} placeholder="City, Country" />
          <View style={styles.dateRow}>
            <View style={{ flex: 1 }}><FormInput label="Start Date" value={exp.startDate} onChangeText={v => update(i, 'startDate', v)} placeholder="Jan 2020" /></View>
            <View style={{ flex: 1 }}><FormInput label="End Date" value={exp.endDate} onChangeText={v => update(i, 'endDate', v)} placeholder="Present" /></View>
          </View>
          <FormInput label="Description" value={exp.description} onChangeText={v => update(i, 'description', v)} placeholder="Describe your responsibilities..." multiline />
        </View>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={add}>
        <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
        <Text style={styles.addBtnText}>Add Experience</Text>
      </TouchableOpacity>
    </View>
  );
}

function EducationStep({ items, add, update, remove }) {
  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Education</Text>
      {items.map((edu, i) => (
        <View key={i} style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemTitle}>Education {i + 1}</Text>
            <TouchableOpacity onPress={() => remove(i)}><Ionicons name="trash-outline" size={18} color={COLORS.danger} /></TouchableOpacity>
          </View>
          <FormInput label="Institution" value={edu.institution} onChangeText={v => update(i, 'institution', v)} placeholder="University Name" />
          <FormInput label="Degree" value={edu.degree} onChangeText={v => update(i, 'degree', v)} placeholder="Bachelor's, Master's..." />
          <FormInput label="Field of Study" value={edu.field} onChangeText={v => update(i, 'field', v)} placeholder="Computer Science" />
          <View style={styles.dateRow}>
            <View style={{ flex: 1 }}><FormInput label="Start Date" value={edu.startDate} onChangeText={v => update(i, 'startDate', v)} placeholder="Sep 2018" /></View>
            <View style={{ flex: 1 }}><FormInput label="End Date" value={edu.endDate} onChangeText={v => update(i, 'endDate', v)} placeholder="Jun 2022" /></View>
          </View>
          <FormInput label="GPA (optional)" value={edu.gpa} onChangeText={v => update(i, 'gpa', v)} placeholder="3.8/4.0" />
        </View>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={add}>
        <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
        <Text style={styles.addBtnText}>Add Education</Text>
      </TouchableOpacity>
    </View>
  );
}

function SkillsStep({ items, add, update, remove }) {
  const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Skills</Text>
      {items.map((skill, i) => (
        <View key={i} style={styles.skillRow}>
          <View style={{ flex: 2 }}><FormInput label="" value={skill.name} onChangeText={v => update(i, 'name', v)} placeholder="Skill name" /></View>
          <View style={styles.levelPicker}>
            {LEVELS.map(l => (
              <TouchableOpacity key={l} style={[styles.levelBtn, skill.level === l && styles.levelBtnActive]} onPress={() => update(i, 'level', l)}>
                <Text style={[styles.levelBtnText, skill.level === l && styles.levelBtnTextActive]}>{l[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={() => remove(i)} style={styles.removeBtn}><Ionicons name="close-circle" size={20} color={COLORS.danger} /></TouchableOpacity>
        </View>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={add}>
        <Ionicons name="add-circle-outline" size={20} color={COLORS.primary} />
        <Text style={styles.addBtnText}>Add Skill</Text>
      </TouchableOpacity>
    </View>
  );
}

function TemplateStep({ selected, color, onSelect }) {
  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Choose Template</Text>
      <Text style={styles.stepSubtitle}>Select a template that best represents your style</Text>
      <View style={styles.templatesGrid}>
        {TEMPLATES.map(t => (
          <TouchableOpacity key={t.id} style={[styles.templateCard, selected === t.id && styles.templateCardSelected]} onPress={() => onSelect(t.id, t.color)}>
            <View style={[styles.templatePreview, { backgroundColor: t.color }]}>
              <View style={styles.templateLines}>
                <View style={[styles.tLine, { width: '60%', backgroundColor: 'rgba(255,255,255,0.9)' }]} />
                <View style={[styles.tLine, { width: '40%', backgroundColor: 'rgba(255,255,255,0.6)' }]} />
                <View style={[styles.tLine, { width: '80%', backgroundColor: 'rgba(255,255,255,0.4)' }]} />
                <View style={[styles.tLine, { width: '70%', backgroundColor: 'rgba(255,255,255,0.4)' }]} />
              </View>
            </View>
            <Text style={[styles.templateName, selected === t.id && { color: COLORS.primary }]}>{t.name}</Text>
            {selected === t.id && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} style={styles.templateCheck} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function ReviewStep({ cvData, aiScore, suggestions, onAnalyze, analyzing }) {
  const scoreColor = aiScore >= 80 ? COLORS.success : aiScore >= 60 ? COLORS.warning : COLORS.danger;
  return (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Review & AI Analysis</Text>
      <View style={styles.scoreCard}>
        <Text style={styles.scoreCardTitle}>🤖 AI CV Score</Text>
        {aiScore ? (
          <>
            <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
              <Text style={[styles.scoreNumber, { color: scoreColor }]}>{aiScore}</Text>
              <Text style={styles.scoreMax}>/100</Text>
            </View>
            {suggestions.length > 0 && (
              <View style={styles.suggestions}>
                <Text style={styles.suggestionsTitle}>Suggestions to improve:</Text>
                {suggestions.map((s, i) => (
                  <View key={i} style={styles.suggestionRow}>
                    <Ionicons name="bulb-outline" size={14} color={COLORS.warning} />
                    <Text style={styles.suggestionText}>{s}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        ) : (
          <TouchableOpacity style={styles.analyzeBtn} onPress={onAnalyze} disabled={analyzing}>
            {analyzing ? <ActivityIndicator color="#fff" /> : (<><Ionicons name="analytics" size={18} color="#fff" /><Text style={styles.analyzeBtnText}>Analyze My CV</Text></>)}
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.summaryCard}>
        <SummaryRow label="Name" value={cvData.personalInfo.fullName} />
        <SummaryRow label="Job Title" value={cvData.personalInfo.jobTitle} />
        <SummaryRow label="Template" value={cvData.templateId} />
        <SummaryRow label="Experience" value={`${cvData.experience.length} entries`} />
        <SummaryRow label="Education" value={`${cvData.education.length} entries`} />
        <SummaryRow label="Skills" value={`${cvData.skills.length} skills`} />
      </View>
    </View>
  );
}

function SummaryRow({ label, value }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value || 'Not set'}</Text>
    </View>
  );
}

function ValidatedInput({ label, multiline, error, hint, ...props }) {
  const hasError = !!error;
  return (
    <View style={styles.formField}>
      {label ? <Text style={styles.formLabel}>{label}</Text> : null}
      <TextInput style={[styles.formInput, multiline && styles.formInputMulti, hasError && styles.formInputError]} multiline={multiline} placeholderTextColor={COLORS.textLight} {...props} />
      {hasError && (<View style={styles.errorRow}><Ionicons name="alert-circle-outline" size={13} color={COLORS.danger} /><Text style={styles.errorText}>{error}</Text></View>)}
      {!hasError && hint && <Text style={styles.hintText}>{hint}</Text>}
    </View>
  );
}

function FormInput({ label, multiline, ...props }) {
  return (
    <View style={styles.formField}>
      {label ? <Text style={styles.formLabel}>{label}</Text> : null}
      <TextInput style={[styles.formInput, multiline && styles.formInputMulti]} multiline={multiline} placeholderTextColor={COLORS.textLight} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 16, paddingHorizontal: 20, gap: 6 },
  backBtn: { marginBottom: 8 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  progressBar: { height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2, marginTop: 8 },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 2 },
  stepsRow: { gap: 8, paddingVertical: 8 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  stepDotActive: { backgroundColor: '#fff' },
  stepDotText: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '700' },
  stepDotTextActive: { color: COLORS.primary },
  content: { flex: 1 },
  contentPadding: { padding: 20, paddingBottom: 30 },
  footer: { flexDirection: 'row', padding: 16, gap: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: COLORS.border },
  prevBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 14 },
  prevBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
  nextBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 14 },
  nextBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  saveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.success, borderRadius: 12, paddingVertical: 14 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  stepContent: { gap: 14 },
  stepTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  stepSubtitle: { fontSize: 14, color: COLORS.gray },
  formField: { gap: 6 },
  formLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  formInput: { backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  formInputMulti: { minHeight: 80, textAlignVertical: 'top' },
  formInputError: { borderColor: COLORS.danger, borderWidth: 1.5 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  errorText: { fontSize: 12, color: COLORS.danger, flex: 1 },
  hintText: { fontSize: 11, color: COLORS.textLight, marginTop: 3 },
  itemCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, gap: 10, borderWidth: 1, borderColor: COLORS.border },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  dateRow: { flexDirection: 'row', gap: 10 },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed', borderRadius: 12, paddingVertical: 14 },
  addBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 15 },
  skillRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  levelPicker: { flexDirection: 'row', gap: 4 },
  levelBtn: { width: 28, height: 28, borderRadius: 6, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.lightGray, borderWidth: 1, borderColor: COLORS.border },
  levelBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  levelBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.gray },
  levelBtnTextActive: { color: '#fff' },
  removeBtn: { padding: 4 },
  templatesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  templateCard: { width: '47%', borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: COLORS.border, position: 'relative' },
  templateCardSelected: { borderColor: COLORS.primary },
  templatePreview: { height: 100, padding: 12, justifyContent: 'center' },
  templateLines: { gap: 6 },
  tLine: { height: 4, borderRadius: 2 },
  templateName: { padding: 10, fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  templateCheck: { position: 'absolute', top: 8, right: 8 },
  scoreCard: { backgroundColor: '#fff', borderRadius: 14, padding: 20, gap: 16, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  scoreCardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  scoreCircle: { width: 100, height: 100, borderRadius: 50, borderWidth: 6, justifyContent: 'center', alignItems: 'center' },
  scoreNumber: { fontSize: 32, fontWeight: '800' },
  scoreMax: { fontSize: 12, color: COLORS.gray },
  suggestions: { width: '100%', gap: 8 },
  suggestionsTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  suggestionRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  suggestionText: { flex: 1, fontSize: 13, color: COLORS.gray, lineHeight: 18 },
  analyzeBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.secondary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  analyzeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  summaryCard: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  summaryLabel: { fontSize: 14, color: COLORS.gray },
  summaryValue: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  photoSection: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  photoBtn: { position: 'relative' },
  photoPreview: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: COLORS.primary },
  photoPlaceholder: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed', gap: 4 },
  photoPlaceholderText: { fontSize: 10, color: COLORS.primary, fontWeight: '700' },
  photoEditBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: COLORS.primary, borderRadius: 10, padding: 4, borderWidth: 2, borderColor: '#fff' },
  photoInfo: { flex: 1, gap: 4 },
  photoTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  photoSubtitle: { fontSize: 12, color: COLORS.gray, lineHeight: 16 },
  photoRemove: { fontSize: 12, color: COLORS.danger, fontWeight: '600', marginTop: 4 },
});
