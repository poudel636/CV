import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import SmartCVLogo from '../components/SmartCVLogo';
import { COLORS } from '../constants/config';

const APP_VERSION = '1.0.0';
const BUILD = '2024.1';

const FEATURES = [
  { icon: 'document-text', label: 'AI CV Builder', desc: '6 professional templates with AI assistance', color: COLORS.primary },
  { icon: 'analytics', label: 'CV Score', desc: 'AI-powered analysis and improvement tips', color: COLORS.secondary },
  { icon: 'briefcase', label: 'Job Board', desc: 'Browse and apply to thousands of jobs', color: COLORS.success },
  { icon: 'mail', label: 'Cover Letters', desc: 'AI-generated personalized cover letters', color: COLORS.warning },
  { icon: 'notifications', label: 'Smart Alerts', desc: 'Real-time job and application notifications', color: '#EC4899' },
  { icon: 'share-social', label: 'CV Sharing', desc: 'Share your CV with a public link', color: '#06B6D4' },
];

const TECH_STACK = [
  { label: 'React Native', color: '#61DAFB', bg: '#E0F7FA' },
  { label: 'Node.js', color: '#339933', bg: '#E8F5E9' },
  { label: 'MongoDB', color: '#47A248', bg: '#E8F5E9' },
  { label: 'AI Powered', color: COLORS.secondary, bg: '#EDE9FE' },
  { label: 'Expo', color: '#000020', bg: '#F3F4F6' },
  { label: 'Socket.io', color: '#010101', bg: '#F3F4F6' },
];

export default function AboutScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.secondary, COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <SmartCVLogo size="large" />
        <Text style={styles.appName}>Smart CV</Text>
        <Text style={styles.tagline}>Build. Apply. Get Hired.</Text>
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>v{APP_VERSION} • Build {BUILD}</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Mission */}
        <View style={styles.missionCard}>
          <Text style={styles.missionTitle}>Our Mission</Text>
          <Text style={styles.missionText}>
            Smart CV empowers job seekers with AI-driven tools to create standout CVs, discover opportunities, and land their dream jobs — all from their mobile device.
          </Text>
        </View>

        {/* Features */}
        <Text style={styles.sectionTitle}>What We Offer</Text>
        <View style={styles.featuresGrid}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: f.color + '20' }]}>
                <Ionicons name={f.icon} size={24} color={f.color} />
              </View>
              <Text style={styles.featureLabel}>{f.label}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>

        {/* Tech Stack */}
        <Text style={styles.sectionTitle}>Built With</Text>
        <View style={styles.techRow}>
          {TECH_STACK.map((t, i) => (
            <View key={i} style={[styles.techBadge, { backgroundColor: t.bg }]}>
              <Text style={[styles.techText, { color: t.color }]}>{t.label}</Text>
            </View>
          ))}
        </View>

        {/* Rating */}
        <View style={styles.ratingCard}>
          <Ionicons name="star" size={32} color={COLORS.warning} />
          <Text style={styles.ratingTitle}>Enjoying Smart CV?</Text>
          <Text style={styles.ratingText}>Your feedback helps us improve and reach more job seekers</Text>
          <TouchableOpacity style={styles.ratingBtn} onPress={() => Alert.alert('Thank you!', 'Rating feature coming soon on app stores.')}>
            <Ionicons name="star-outline" size={16} color="#fff" />
            <Text style={styles.ratingBtnText}>Rate the App</Text>
          </TouchableOpacity>
        </View>

        {/* Links */}
        <Text style={styles.sectionTitle}>Links</Text>
        <View style={styles.linksCard}>
          {[
            { icon: 'globe-outline', label: 'Website', url: 'https://smartcv.app', color: COLORS.primary },
            { icon: 'document-text-outline', label: 'Privacy Policy', url: 'https://smartcv.app/privacy', color: COLORS.secondary },
            { icon: 'reader-outline', label: 'Terms of Service', url: 'https://smartcv.app/terms', color: COLORS.success },
            { icon: 'mail-outline', label: 'Contact Us', url: 'mailto:hello@smartcv.app', color: COLORS.warning },
          ].map((link, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.linkRow, i < 3 && styles.linkRowBorder]}
              onPress={() => Linking.openURL(link.url).catch(() => Alert.alert('Error', 'Could not open link'))}
            >
              <View style={[styles.linkIcon, { backgroundColor: link.color + '20' }]}>
                <Ionicons name={link.icon} size={18} color={link.color} />
              </View>
              <Text style={styles.linkLabel}>{link.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Social */}
        <Text style={styles.sectionTitle}>Follow Us</Text>
        <View style={styles.socialRow}>
          {[
            { icon: 'logo-twitter', color: '#1DA1F2', label: 'Twitter' },
            { icon: 'logo-linkedin', color: '#0A66C2', label: 'LinkedIn' },
            { icon: 'logo-instagram', color: '#E1306C', label: 'Instagram' },
            { icon: 'logo-github', color: '#333', label: 'GitHub' },
          ].map((s, i) => (
            <TouchableOpacity key={i} style={styles.socialBtn} onPress={() => Alert.alert(s.label, 'Coming soon!')}>
              <Ionicons name={s.icon} size={24} color={s.color} />
              <Text style={styles.socialLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2024 Smart CV. All rights reserved.</Text>
          <Text style={styles.footerSub}>Made with ❤️ for job seekers worldwide</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 32, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 4 },
  appName: { color: '#fff', fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  tagline: { color: 'rgba(255,255,255,0.85)', fontSize: 15, fontStyle: 'italic' },
  versionBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5 },
  versionText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16, paddingBottom: 40 },
  missionCard: { backgroundColor: COLORS.primaryLight, borderRadius: 16, padding: 20, gap: 8 },
  missionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.primary },
  missionText: { fontSize: 14, color: COLORS.primary, lineHeight: 22, opacity: 0.85 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureCard: { width: '47%', backgroundColor: '#fff', borderRadius: 14, padding: 16, gap: 8, borderWidth: 1, borderColor: COLORS.border },
  featureIcon: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  featureLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  featureDesc: { fontSize: 12, color: COLORS.gray, lineHeight: 16 },
  techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  techBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  techText: { fontSize: 13, fontWeight: '700' },
  ratingCard: { backgroundColor: '#fff', borderRadius: 16, padding: 24, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.border },
  ratingTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  ratingText: { fontSize: 13, color: COLORS.gray, textAlign: 'center', lineHeight: 18 },
  ratingBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.warning, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 4 },
  ratingBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  linksCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  linkRowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  linkIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  linkLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: COLORS.text },
  socialRow: { flexDirection: 'row', gap: 10 },
  socialBtn: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border },
  socialLabel: { fontSize: 11, fontWeight: '600', color: COLORS.gray },
  footer: { alignItems: 'center', gap: 4, paddingTop: 8 },
  footerText: { fontSize: 13, color: COLORS.gray },
  footerSub: { fontSize: 12, color: COLORS.textLight },
});
