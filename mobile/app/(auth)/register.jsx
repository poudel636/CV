import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import SmartCVLogo from '../../components/SmartCVLogo';
import { COLORS } from '../../constants/config';
import { Ionicons } from '@expo/vector-icons';

export default function RegisterScreen() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'user', company: '' });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { register } = useAuth();
  const router = useRouter();

  const update = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Full name is required';
    else if (form.name.trim().split(' ').length < 2) newErrors.name = 'Enter first and last name';

    if (!form.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Enter a valid email (e.g. john@gmail.com)';

    if (form.phone && !/^[+\d\s\-()]{7,15}$/.test(form.phone)) newErrors.phone = 'Enter a valid phone number';

    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (!form.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    if (form.role === 'jobposter' && !form.company.trim()) newErrors.company = 'Company name is required for employers';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      router.replace('/(tabs)/home');
    } catch (err) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={[COLORS.secondary, COLORS.primary]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <SmartCVLogo size="medium" />
        <Text style={styles.headerTitle}>Create Account</Text>
        <Text style={styles.headerSub}>Start building your professional CV today</Text>
      </LinearGradient>

      <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
        {/* Role Selection */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>I am a...</Text>
          <View style={styles.roleRow}>
            {[
              { id: 'user', label: '👤 Job Seeker', desc: 'Build CVs & apply for jobs' },
              { id: 'jobposter', label: '🏢 Employer', desc: 'Post jobs & hire talent' }
            ].map(r => (
              <TouchableOpacity
                key={r.id}
                style={[styles.roleCard, form.role === r.id && styles.roleCardActive]}
                onPress={() => update('role', r.id)}
              >
                <Text style={[styles.roleLabel, form.role === r.id && styles.roleLabelActive]}>{r.label}</Text>
                <Text style={[styles.roleDesc, form.role === r.id && styles.roleDescActive]}>{r.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ValidatedField icon="person-outline" label="Full Name *" placeholder="John Doe" value={form.name} onChangeText={v => update('name', v)} error={errors.name} autoCapitalize="words" />
        <ValidatedField icon="mail-outline" label="Email Address *" placeholder="you@gmail.com" value={form.email} onChangeText={v => update('email', v)} error={errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <ValidatedField icon="call-outline" label="Phone Number" placeholder="+977 98XXXXXXXX" value={form.phone} onChangeText={v => update('phone', v)} error={errors.phone} keyboardType="phone-pad" />

        {form.role === 'jobposter' && (
          <ValidatedField icon="business-outline" label="Company Name *" placeholder="Your Company Ltd." value={form.company} onChangeText={v => update('company', v)} error={errors.company} />
        )}

        <ValidatedField
          icon="lock-closed-outline" label="Password *" placeholder="Min. 6 characters"
          value={form.password} onChangeText={v => update('password', v)} error={errors.password}
          secureTextEntry={!showPass}
          rightIcon={<TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}><Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.gray} /></TouchableOpacity>}
        />
        <ValidatedField
          icon="lock-closed-outline" label="Confirm Password *" placeholder="Repeat password"
          value={form.confirmPassword} onChangeText={v => update('confirmPassword', v)} error={errors.confirmPassword}
          secureTextEntry={!showConfirm}
          rightIcon={<TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}><Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.gray} /></TouchableOpacity>}
        />

        <TouchableOpacity style={styles.registerBtn} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.registerBtnText}>Create Account</Text>}
        </TouchableOpacity>

        <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(auth)/login')}>
          <Text style={styles.loginText}>
            Already have an account? <Text style={styles.loginTextBold}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ValidatedField({ icon, label, error, rightIcon, ...props }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        <Ionicons name={icon} size={20} color={error ? COLORS.danger : COLORS.gray} style={styles.inputIcon} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholderTextColor={COLORS.textLight} {...props} />
        {rightIcon}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color={COLORS.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 60, paddingBottom: 40, paddingHorizontal: 24, alignItems: 'center', gap: 8 },
  backBtn: { position: 'absolute', top: 60, left: 20 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '700', marginTop: 8 },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center' },
  form: { flex: 1, backgroundColor: COLORS.background },
  formContent: { padding: 24, gap: 16, paddingBottom: 40 },
  inputGroup: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  roleRow: { flexDirection: 'row', gap: 12 },
  roleCard: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, backgroundColor: '#fff', gap: 4 },
  roleCardActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  roleLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  roleLabelActive: { color: COLORS.primary },
  roleDesc: { fontSize: 11, color: COLORS.gray },
  roleDescActive: { color: COLORS.primary },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, height: 52 },
  inputWrapperError: { borderColor: COLORS.danger },
  inputIcon: { marginRight: 10 },
  input: { fontSize: 15, color: COLORS.text },
  eyeBtn: { padding: 4 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  errorText: { fontSize: 12, color: COLORS.danger, flex: 1 },
  registerBtn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  registerBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  loginLink: { alignItems: 'center', paddingVertical: 8 },
  loginText: { color: COLORS.gray, fontSize: 15 },
  loginTextBold: { color: COLORS.primary, fontWeight: '700' },
});
