import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { jobAPI } from '../services/api';
import { COLORS } from '../constants/config';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship', 'Remote'];
const EXP_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];
const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Design', 'Sales', 'Other'];

export default function PostJobScreen() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', company: '', location: '', type: 'Full-time',
    category: 'Technology', description: '', experienceLevel: 'Mid',
    salaryMin: '', salaryMax: '', salaryCurrency: 'USD',
    requirements: [''], responsibilities: [''], skills: [''],
    deadline: ''
  });

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const updateArray = (key, index, val) => setForm(prev => {
    const arr = [...prev[key]];
    arr[index] = val;
    return { ...prev, [key]: arr };
  });

  const addArrayItem = (key) => setForm(prev => ({ ...prev, [key]: [...prev[key], ''] }));
  const removeArrayItem = (key, index) => setForm(prev => ({ ...prev, [key]: prev[key].filter((_, i) => i !== index) }));

  const handleSubmit = async () => {
    if (!form.title || !form.company || !form.location || !form.description) {
      return Alert.alert('Error', 'Please fill all required fields');
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        salaryMin: Number(form.salaryMin) || 0,
        salaryMax: Number(form.salaryMax) || 0,
        requirements: form.requirements.filter(r => r.trim()),
        responsibilities: form.responsibilities.filter(r => r.trim()),
        skills: form.skills.filter(s => s.trim()),
      };
      await jobAPI.create(payload);
      Alert.alert('Success', 'Job posted successfully!', [
        { text: 'View Jobs', onPress: () => router.replace('/(tabs)/jobs') }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to post job');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.secondary, COLORS.primary]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post a Job</Text>
        <Text style={styles.headerSub}>Find the perfect candidate for your team</Text>
      </LinearGradient>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentPadding}>
        <FormInput label="Job Title *" value={form.title} onChangeText={v => update('title', v)} placeholder="e.g. Senior React Developer" />
        <FormInput label="Company *" value={form.company} onChangeText={v => update('company', v)} placeholder="Your company name" />
        <FormInput label="Location *" value={form.location} onChangeText={v => update('location', v)} placeholder="e.g. New York, NY or Remote" />

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Job Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {JOB_TYPES.map(t => (
              <TouchableOpacity key={t} style={[styles.chip, form.type === t && styles.chipActive]} onPress={() => update('type', t)}>
                <Text style={[styles.chipText, form.type === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Experience Level</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {EXP_LEVELS.map(l => (
              <TouchableOpacity key={l} style={[styles.chip, form.experienceLevel === l && styles.chipActive]} onPress={() => update('experienceLevel', l)}>
                <Text style={[styles.chipText, form.experienceLevel === l && styles.chipTextActive]}>{l}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {CATEGORIES.map(c => (
              <TouchableOpacity key={c} style={[styles.chip, form.category === c && styles.chipActive]} onPress={() => update('category', c)}>
                <Text style={[styles.chipText, form.category === c && styles.chipTextActive]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.salaryRow}>
          <View style={{ flex: 1 }}>
            <FormInput label="Min Salary" value={form.salaryMin} onChangeText={v => update('salaryMin', v)} placeholder="50000" keyboardType="numeric" />
          </View>
          <View style={{ flex: 1 }}>
            <FormInput label="Max Salary" value={form.salaryMax} onChangeText={v => update('salaryMax', v)} placeholder="80000" keyboardType="numeric" />
          </View>
        </View>

        <FormInput label="Job Description *" value={form.description} onChangeText={v => update('description', v)} placeholder="Describe the role, team, and what you're looking for..." multiline />

        <ArrayInput label="Requirements" items={form.requirements} onUpdate={(i, v) => updateArray('requirements', i, v)} onAdd={() => addArrayItem('requirements')} onRemove={(i) => removeArrayItem('requirements', i)} placeholder="e.g. 3+ years of React experience" />
        <ArrayInput label="Responsibilities" items={form.responsibilities} onUpdate={(i, v) => updateArray('responsibilities', i, v)} onAdd={() => addArrayItem('responsibilities')} onRemove={(i) => removeArrayItem('responsibilities', i)} placeholder="e.g. Build and maintain web applications" />
        <ArrayInput label="Required Skills" items={form.skills} onUpdate={(i, v) => updateArray('skills', i, v)} onAdd={() => addArrayItem('skills')} onRemove={(i) => removeArrayItem('skills', i)} placeholder="e.g. React, Node.js, MongoDB" />

        <FormInput label="Application Deadline" value={form.deadline} onChangeText={v => update('deadline', v)} placeholder="YYYY-MM-DD" />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>Post Job</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function FormInput({ label, multiline, ...props }) {
  return (
    <View style={styles.inputGroup}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, multiline && styles.inputMulti]}
        multiline={multiline}
        placeholderTextColor={COLORS.textLight}
        {...props}
      />
    </View>
  );
}

function ArrayInput({ label, items, onUpdate, onAdd, onRemove, placeholder }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      {items.map((item, i) => (
        <View key={i} style={styles.arrayRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={item}
            onChangeText={v => onUpdate(i, v)}
            placeholder={placeholder}
            placeholderTextColor={COLORS.textLight}
          />
          {items.length > 1 && (
            <TouchableOpacity onPress={() => onRemove(i)} style={styles.removeBtn}>
              <Ionicons name="close-circle" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          )}
        </View>
      ))}
      <TouchableOpacity style={styles.addBtn} onPress={onAdd}>
        <Ionicons name="add" size={16} color={COLORS.primary} />
        <Text style={styles.addBtnText}>Add {label.slice(0, -1)}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 24, paddingHorizontal: 20, gap: 6 },
  backBtn: { marginBottom: 8 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  content: { flex: 1 },
  contentPadding: { padding: 20, gap: 16, paddingBottom: 40 },
  inputGroup: { gap: 8 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  input: {
    backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: COLORS.border,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: COLORS.text,
  },
  inputMulti: { minHeight: 100, textAlignVertical: 'top' },
  chipRow: { gap: 8 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.gray },
  chipTextActive: { color: '#fff' },
  salaryRow: { flexDirection: 'row', gap: 12 },
  arrayRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  removeBtn: { padding: 4 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, marginTop: 8,
  },
  submitBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
