import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import SmartCVLogo from '../../components/SmartCVLogo';
import { COLORS } from '../../constants/config';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <LinearGradient colors={[COLORS.primary, COLORS.primaryDark, '#0F172A']} style={styles.container}>
      {/* Background circles */}
      <View style={[styles.circle, styles.circle1]} />
      <View style={[styles.circle, styles.circle2]} />

      <View style={styles.content}>
        <SmartCVLogo size="large" />

        <View style={styles.features}>
          {['🎯 AI-Powered CV Builder', '📄 6 Professional Templates', '💼 Job Board & Applications', '✉️ Auto Cover Letter Generator'].map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/(auth)/register')}>
            <Text style={styles.primaryBtnText}>Get Started Free</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.secondaryBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>Join 10,000+ professionals building better CVs</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  circle: { position: 'absolute', borderRadius: 999, opacity: 0.1, backgroundColor: '#fff' },
  circle1: { width: 300, height: 300, top: -80, right: -80 },
  circle2: { width: 200, height: 200, bottom: 100, left: -60 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30, gap: 32 },
  features: { gap: 12, width: '100%' },
  featureRow: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  featureText: { color: '#fff', fontSize: 15, fontWeight: '500' },
  buttons: { width: '100%', gap: 12 },
  primaryBtn: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryBtnText: { color: COLORS.primary, fontSize: 17, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  footer: { color: 'rgba(255,255,255,0.6)', fontSize: 13, textAlign: 'center' },
});
