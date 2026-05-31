import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/config';

export default function SmartCVLogo({ size = 'large', light = false }) {
  const isLarge = size === 'large';
  const iconSize = isLarge ? 64 : 40;
  const fontSize = isLarge ? 28 : 18;
  const subSize = isLarge ? 12 : 10;

  return (
    <View style={styles.container}>
      {/* Logo Icon */}
      <View style={[styles.logoIcon, { width: iconSize, height: iconSize, borderRadius: iconSize * 0.22 }]}>
        <View style={styles.cvLines}>
          <View style={[styles.line, styles.lineShort, { backgroundColor: light ? COLORS.primary : '#fff' }]} />
          <View style={[styles.line, styles.lineLong, { backgroundColor: light ? COLORS.primary : '#fff' }]} />
          <View style={[styles.line, styles.lineMedium, { backgroundColor: light ? COLORS.primary : '#fff' }]} />
          <View style={[styles.line, styles.lineShort, { backgroundColor: light ? COLORS.primary : '#fff' }]} />
        </View>
        <View style={[styles.sparkle, { backgroundColor: light ? COLORS.warning : COLORS.warning }]} />
      </View>

      {/* App Name */}
      <View style={styles.textContainer}>
        <Text style={[styles.appName, { fontSize, color: light ? COLORS.dark : '#fff' }]}>
          Smart<Text style={{ color: light ? COLORS.primary : COLORS.warning }}>CV</Text>
        </Text>
        {isLarge && (
          <Text style={[styles.tagline, { fontSize: subSize, color: light ? COLORS.gray : 'rgba(255,255,255,0.8)' }]}>
            Build Your Future
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 10 },
  logoIcon: {
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cvLines: { gap: 4, width: '80%' },
  line: { height: 3, borderRadius: 2 },
  lineShort: { width: '40%' },
  lineLong: { width: '100%' },
  lineMedium: { width: '70%' },
  sparkle: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  textContainer: { alignItems: 'center' },
  appName: { fontWeight: '800', letterSpacing: 0.5 },
  tagline: { letterSpacing: 1, textTransform: 'uppercase', marginTop: 2 },
});
