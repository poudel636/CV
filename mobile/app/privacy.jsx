import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Switch
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/config';

export default function PrivacyScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    profilePublic: true,
    cvVisibleToEmployers: true,
    emailNotifications: true,
    pushNotifications: true,
    jobAlerts: true,
    applicationUpdates: true,
    marketingEmails: false,
    twoFactor: false,
  });

  const toggle = (key) => setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account, all CVs, and application history. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account', style: 'destructive',
          onPress: () => Alert.alert('Request Sent', 'Account deletion request submitted. You will receive a confirmation email.')
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1E3A5F', COLORS.primary]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="shield-checkmark" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.headerTitle}>Privacy & Security</Text>
        <Text style={styles.headerSub}>Control your data and account security</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Profile Privacy */}
        <SectionHeader title="Profile Privacy" icon="person-circle-outline" />
        <View style={styles.settingsCard}>
          <ToggleRow
            icon="eye-outline"
            label="Public Profile"
            desc="Allow others to find your profile"
            value={settings.profilePublic}
            onToggle={() => toggle('profilePublic')}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="document-text-outline"
            label="CV Visible to Employers"
            desc="Employers can view your CVs"
            value={settings.cvVisibleToEmployers}
            onToggle={() => toggle('cvVisibleToEmployers')}
          />
        </View>

        {/* Notifications */}
        <SectionHeader title="Notifications" icon="notifications-outline" />
        <View style={styles.settingsCard}>
          <ToggleRow
            icon="mail-outline"
            label="Email Notifications"
            desc="Receive updates via email"
            value={settings.emailNotifications}
            onToggle={() => toggle('emailNotifications')}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="phone-portrait-outline"
            label="Push Notifications"
            desc="In-app alerts and reminders"
            value={settings.pushNotifications}
            onToggle={() => toggle('pushNotifications')}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="briefcase-outline"
            label="Job Alerts"
            desc="New jobs matching your profile"
            value={settings.jobAlerts}
            onToggle={() => toggle('jobAlerts')}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="send-outline"
            label="Application Updates"
            desc="Status changes on your applications"
            value={settings.applicationUpdates}
            onToggle={() => toggle('applicationUpdates')}
          />
          <View style={styles.rowDivider} />
          <ToggleRow
            icon="megaphone-outline"
            label="Marketing Emails"
            desc="Tips, features and promotions"
            value={settings.marketingEmails}
            onToggle={() => toggle('marketingEmails')}
          />
        </View>

        {/* Security */}
        <SectionHeader title="Security" icon="lock-closed-outline" />
        <View style={styles.settingsCard}>
          <ToggleRow
            icon="key-outline"
            label="Two-Factor Authentication"
            desc="Extra layer of account security"
            value={settings.twoFactor}
            onToggle={() => toggle('twoFactor')}
          />
          <View style={styles.rowDivider} />
          <TouchableOpacity style={styles.actionRow} onPress={() => router.push('/change-password')}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBg, { backgroundColor: COLORS.primary + '20' }]}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.primary} />
              </View>
              <View>
                <Text style={styles.actionLabel}>Change Password</Text>
                <Text style={styles.actionDesc}>Update your account password</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>

        {/* Data & Privacy */}
        <SectionHeader title="Data & Privacy" icon="server-outline" />
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.actionRow} onPress={() => Alert.alert('Download Data', 'Your data export will be emailed to you within 24 hours.')}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBg, { backgroundColor: COLORS.success + '20' }]}>
                <Ionicons name="download-outline" size={18} color={COLORS.success} />
              </View>
              <View>
                <Text style={styles.actionLabel}>Download My Data</Text>
                <Text style={styles.actionDesc}>Export all your account data</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </TouchableOpacity>
          <View style={styles.rowDivider} />
          <TouchableOpacity style={styles.actionRow} onPress={() => Alert.alert('Privacy Policy', 'Opening privacy policy...')}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIconBg, { backgroundColor: COLORS.secondary + '20' }]}>
                <Ionicons name="document-text-outline" size={18} color={COLORS.secondary} />
              </View>
              <View>
                <Text style={styles.actionLabel}>Privacy Policy</Text>
                <Text style={styles.actionDesc}>How we handle your data</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <SectionHeader title="Danger Zone" icon="warning-outline" color={COLORS.danger} />
        <TouchableOpacity style={styles.deleteCard} onPress={handleDeleteAccount}>
          <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
          <View style={styles.deleteInfo}>
            <Text style={styles.deleteTitle}>Delete Account</Text>
            <Text style={styles.deleteDesc}>Permanently remove your account and all data</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function SectionHeader({ title, icon, color }) {
  return (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={16} color={color || COLORS.primary} />
      <Text style={[styles.sectionTitle, color && { color }]}>{title}</Text>
    </View>
  );
}

function ToggleRow({ icon, label, desc, value, onToggle }) {
  return (
    <View style={styles.toggleRow}>
      <View style={[styles.actionIconBg, { backgroundColor: COLORS.primary + '15' }]}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={styles.toggleInfo}>
        <Text style={styles.actionLabel}>{label}</Text>
        <Text style={styles.actionDesc}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.border, true: COLORS.primary + '80' }}
        thumbColor={value ? COLORS.primary : '#f4f3f4'}
      />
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
  scrollContent: { padding: 20, gap: 10, paddingBottom: 40 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  settingsCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', paddingHorizontal: 16 },
  rowDivider: { height: 1, backgroundColor: COLORS.border },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  toggleInfo: { flex: 1 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  actionLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionIconBg: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  actionLabel: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  actionDesc: { fontSize: 12, color: COLORS.gray, marginTop: 1 },
  deleteCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FEF2F2', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#FECACA' },
  deleteInfo: { flex: 1 },
  deleteTitle: { fontSize: 15, fontWeight: '700', color: COLORS.danger },
  deleteDesc: { fontSize: 12, color: '#EF4444', marginTop: 2 },
});
