import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { authAPI } from '../services/api';
import { COLORS } from '../constants/config';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow] = useState({ current: false, new: false, confirm: false });
  const [loading, setLoading] = useState(false);

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  const toggleShow = (key) => setShow(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSubmit = async () => {
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      return Alert.alert('Error', 'Please fill all fields');
    }
    if (form.newPassword.length < 6) {
      return Alert.alert('Error', 'New password must be at least 6 characters');
    }
    if (form.newPassword !== form.confirmPassword) {
      return Alert.alert('Error', 'New passwords do not match');
    }
    if (form.currentPassword === form.newPassword) {
      return Alert.alert('Error', 'New password must be different from current password');
    }

    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      Alert.alert('Success', 'Password changed successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const getStrength = (pwd) => {
    if (!pwd) return null;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { label: 'Weak', color: COLORS.danger, width: '25%' };
    if (score === 2) return { label: 'Fair', color: COLORS.warning, width: '50%' };
    if (score === 3) return { label: 'Good', color: COLORS.primary, width: '75%' };
    return { label: 'Strong', color: COLORS.success, width: '100%' };
  };

  const strength = getStrength(form.newPassword);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="lock-closed" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.headerTitle}>Change Password</Text>
        <Text style={styles.headerSub}>Keep your account secure</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Security Tips */}
        <View style={styles.tipsCard}>
          <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.primary} />
          <Text style={styles.tipsText}>Use a mix of letters, numbers and symbols for a strong password</Text>
        </View>

        {/* Fields */}
        <View style={styles.formCard}>
          <PasswordField
            label="Current Password"
            icon="lock-closed-outline"
            value={form.currentPassword}
            onChangeText={v => update('currentPassword', v)}
            show={show.current}
            onToggle={() => toggleShow('current')}
            placeholder="Enter current password"
          />
          <View style={styles.divider} />
          <PasswordField
            label="New Password"
            icon="lock-open-outline"
            value={form.newPassword}
            onChangeText={v => update('newPassword', v)}
            show={show.new}
            onToggle={() => toggleShow('new')}
            placeholder="Min. 6 characters"
          />
          {form.newPassword.length > 0 && strength && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthBar}>
                <View style={[styles.strengthFill, { width: strength.width, backgroundColor: strength.color }]} />
              </View>
              <Text style={[styles.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <PasswordField
            label="Confirm New Password"
            icon="checkmark-circle-outline"
            value={form.confirmPassword}
            onChangeText={v => update('confirmPassword', v)}
            show={show.confirm}
            onToggle={() => toggleShow('confirm')}
            placeholder="Repeat new password"
          />
          {form.confirmPassword.length > 0 && (
            <View style={styles.matchRow}>
              <Ionicons
                name={form.newPassword === form.confirmPassword ? 'checkmark-circle' : 'close-circle'}
                size={16}
                color={form.newPassword === form.confirmPassword ? COLORS.success : COLORS.danger}
              />
              <Text style={{ color: form.newPassword === form.confirmPassword ? COLORS.success : COLORS.danger, fontSize: 13 }}>
                {form.newPassword === form.confirmPassword ? 'Passwords match' : 'Passwords do not match'}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.submitBtnText}>Update Password</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function PasswordField({ label, icon, value, onChangeText, show, onToggle, placeholder }) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldRow}>
        <Ionicons name={icon} size={18} color={COLORS.gray} style={styles.fieldIcon} />
        <TextInput
          style={styles.fieldInput}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          secureTextEntry={!show}
        />
        <TouchableOpacity onPress={onToggle} style={styles.eyeBtn}>
          <Ionicons name={show ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.gray} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 28, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 4 },
  headerIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16, paddingBottom: 40 },
  tipsCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.primaryLight, borderRadius: 12, padding: 14 },
  tipsText: { flex: 1, fontSize: 13, color: COLORS.primary, lineHeight: 18 },
  formCard: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', padding: 16, gap: 4 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  fieldRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.lightGray, borderRadius: 10, paddingHorizontal: 12, height: 48 },
  fieldIcon: { marginRight: 8 },
  fieldInput: { flex: 1, fontSize: 15, color: COLORS.text },
  eyeBtn: { padding: 4 },
  strengthContainer: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  strengthBar: { flex: 1, height: 4, backgroundColor: COLORS.border, borderRadius: 2, overflow: 'hidden' },
  strengthFill: { height: '100%', borderRadius: 2 },
  strengthLabel: { fontSize: 12, fontWeight: '700', width: 50 },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  cancelBtnText: { color: COLORS.gray, fontWeight: '600', fontSize: 15 },
});
