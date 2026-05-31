import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Linking, TextInput, Modal
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/config';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 'NPR 0',
    priceNum: 0,
    period: 'forever',
    color: COLORS.gray,
    icon: 'person-outline',
    features: [
      { text: '1 CV', included: true },
      { text: 'Basic templates (3)', included: true },
      { text: 'Apply to 5 jobs/month', included: true },
      { text: 'AI CV Score', included: false },
      { text: 'Unlimited CVs', included: false },
      { text: 'Premium templates', included: false },
      { text: 'Cover letter generator', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 'NPR 499',
    priceNum: 499,
    period: '/month',
    color: COLORS.primary,
    icon: 'star',
    popular: true,
    features: [
      { text: 'Unlimited CVs', included: true },
      { text: 'All 6 templates', included: true },
      { text: 'Unlimited job applications', included: true },
      { text: 'AI CV Score & analysis', included: true },
      { text: 'Cover letter generator', included: true },
      { text: 'CV sharing with link', included: true },
      { text: 'Priority support', included: false },
      { text: 'Featured job applications', included: false },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'NPR 999',
    priceNum: 999,
    period: '/month',
    color: COLORS.warning,
    icon: 'trophy',
    features: [
      { text: 'Everything in Pro', included: true },
      { text: 'Featured applications', included: true },
      { text: 'Priority support 24/7', included: true },
      { text: 'Advanced AI suggestions', included: true },
      { text: 'Employer profile views', included: true },
      { text: 'Job alert notifications', included: true },
      { text: 'Resume review by expert', included: true },
      { text: 'Interview preparation tips', included: true },
    ],
  },
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [paymentMethod, setPaymentMethod] = useState(null); // 'esewa' | 'khalti'
  const [showPayModal, setShowPayModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [phone, setPhone] = useState('');

  const plan = PLANS.find(p => p.id === selectedPlan) || PLANS[1];

  const handleSubscribe = () => {
    if (selectedPlan === 'free') {
      Alert.alert('Free Plan', 'You are already on the free plan.');
      return;
    }
    setPaymentMethod(null);
    setPhone('');
    setShowPayModal(true);
  };

  const handlePayment = async () => {
    if (!paymentMethod) return Alert.alert('Select Payment', 'Please choose eSewa or Khalti');
    if (!phone || phone.length < 10) return Alert.alert('Phone Required', 'Enter your 10-digit registered mobile number');

    setProcessing(true);
    await new Promise(r => setTimeout(r, 1500));
    setProcessing(false);
    setShowPayModal(false);

    const appUrl = paymentMethod === 'esewa' ? 'https://esewa.com.np' : 'https://khalti.com';
    const appName = paymentMethod === 'esewa' ? 'eSewa' : 'Khalti';

    Alert.alert(
      `Pay via ${appName}`,
      `Amount: ${plan.price}${plan.period}\nPlan: ${plan.name}\nMobile: ${phone}\n\nTap "Open ${appName}" to complete payment in the ${appName} app.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Open ${appName}`,
          onPress: () => {
            Linking.openURL(appUrl).catch(() =>
              Alert.alert(
                `${appName} Not Found`,
                `Please install the ${appName} app from the Play Store, or visit ${appUrl.replace('https://', '')} in your browser.`,
                [{ text: 'OK' }]
              )
            );
          }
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
        <Ionicons name="diamond" size={40} color="#FFD700" />
        <Text style={styles.headerTitle}>Smart CV Premium</Text>
        <Text style={styles.headerSub}>Unlock your full career potential</Text>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Value Props */}
        <View style={styles.valueRow}>
          {[
            { icon: 'flash', label: '3x more\ninterviews', color: COLORS.warning },
            { icon: 'trending-up', label: 'Higher\nsalary offers', color: COLORS.success },
            { icon: 'shield-checkmark', label: 'ATS-optimized\nCVs', color: COLORS.primary },
          ].map((v, i) => (
            <View key={i} style={styles.valueCard}>
              <View style={[styles.valueIcon, { backgroundColor: v.color + '20' }]}>
                <Ionicons name={v.icon} size={22} color={v.color} />
              </View>
              <Text style={styles.valueLabel}>{v.label}</Text>
            </View>
          ))}
        </View>

        {/* Plans */}
        <Text style={styles.sectionTitle}>Choose Your Plan</Text>
        {PLANS.map(p => (
          <TouchableOpacity
            key={p.id}
            style={[styles.planCard, selectedPlan === p.id && { borderColor: p.color, borderWidth: 2 }]}
            onPress={() => setSelectedPlan(p.id)}
            activeOpacity={0.85}
          >
            {p.popular && (
              <View style={[styles.popularBadge, { backgroundColor: p.color }]}>
                <Text style={styles.popularText}>⭐ Most Popular</Text>
              </View>
            )}
            <View style={styles.planTop}>
              <View style={[styles.planIcon, { backgroundColor: p.color + '20' }]}>
                <Ionicons name={p.icon} size={22} color={p.color} />
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>{p.name}</Text>
                <View style={styles.planPriceRow}>
                  <Text style={[styles.planPrice, { color: p.color }]}>{p.price}</Text>
                  <Text style={styles.planPeriod}>{p.period}</Text>
                </View>
              </View>
              <View style={[styles.planRadio, selectedPlan === p.id && { backgroundColor: p.color, borderColor: p.color }]}>
                {selectedPlan === p.id && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
            </View>
            <View style={styles.featureList}>
              {p.features.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <Ionicons
                    name={f.included ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={f.included ? p.color : COLORS.textLight}
                  />
                  <Text style={[styles.featureText, !f.included && styles.featureTextDisabled]}>{f.text}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ))}

        {/* Subscribe Button */}
        {selectedPlan !== 'free' && (
          <TouchableOpacity
            style={[styles.subscribeBtn, { backgroundColor: plan.color }]}
            onPress={handleSubscribe}
          >
            <Ionicons name="diamond-outline" size={20} color="#fff" />
            <Text style={styles.subscribeBtnText}>
              Subscribe to {plan.name} — {plan.price}{plan.period}
            </Text>
          </TouchableOpacity>
        )}

        {/* Payment Methods Info */}
        <Text style={styles.sectionTitle}>Accepted Payments</Text>
        <View style={styles.paymentRow}>
          <View style={[styles.paymentCard, { borderColor: '#60BB46' }]}>
            <View style={[styles.paymentIcon, { backgroundColor: '#60BB46' }]}>
              <Text style={styles.paymentIconText}>e</Text>
            </View>
            <View>
              <Text style={styles.paymentName}>eSewa</Text>
              <Text style={styles.paymentSub}>Nepal's #1 digital wallet</Text>
            </View>
          </View>
          <View style={[styles.paymentCard, { borderColor: '#5C2D91' }]}>
            <View style={[styles.paymentIcon, { backgroundColor: '#5C2D91' }]}>
              <Text style={styles.paymentIconText}>K</Text>
            </View>
            <View>
              <Text style={styles.paymentName}>Khalti</Text>
              <Text style={styles.paymentSub}>Fast & secure payments</Text>
            </View>
          </View>
        </View>

        <Text style={styles.disclaimer}>
          Cancel anytime. No hidden fees. Prices in Nepali Rupees (NPR).
        </Text>
      </ScrollView>

      {/* Payment Modal */}
      <Modal visible={showPayModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Complete Payment</Text>
            <Text style={styles.modalSub}>{plan?.name} Plan — {plan?.price}{plan?.period}</Text>

            <Text style={styles.modalLabel}>Select Payment Method</Text>
            <View style={styles.methodRow}>
              <TouchableOpacity
                style={[styles.methodBtn, paymentMethod === 'esewa' && styles.methodBtnActive, { borderColor: '#60BB46' }]}
                onPress={() => setPaymentMethod('esewa')}
              >
                <View style={[styles.methodIcon, { backgroundColor: '#60BB46' }]}>
                  <Text style={styles.methodIconText}>e</Text>
                </View>
                <Text style={styles.methodName}>eSewa</Text>
                {paymentMethod === 'esewa' && <Ionicons name="checkmark-circle" size={18} color="#60BB46" />}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.methodBtn, paymentMethod === 'khalti' && styles.methodBtnActive, { borderColor: '#5C2D91' }]}
                onPress={() => setPaymentMethod('khalti')}
              >
                <View style={[styles.methodIcon, { backgroundColor: '#5C2D91' }]}>
                  <Text style={styles.methodIconText}>K</Text>
                </View>
                <Text style={styles.methodName}>Khalti</Text>
                {paymentMethod === 'khalti' && <Ionicons name="checkmark-circle" size={18} color="#5C2D91" />}
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Registered Mobile Number</Text>
            <View style={styles.phoneInput}>
              <Ionicons name="call-outline" size={18} color={COLORS.gray} />
              <TextInput
                style={styles.phoneField}
                value={phone}
                onChangeText={setPhone}
                placeholder="98XXXXXXXX"
                keyboardType="phone-pad"
                placeholderTextColor={COLORS.textLight}
                maxLength={10}
              />
            </View>

            <TouchableOpacity
              style={[styles.payBtn, { backgroundColor: paymentMethod === 'esewa' ? '#60BB46' : paymentMethod === 'khalti' ? '#5C2D91' : COLORS.gray }]}
              onPress={handlePayment}
              disabled={processing}
            >
              {processing ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="lock-closed" size={16} color="#fff" />
                  <Text style={styles.payBtnText}>Pay {plan?.price} Securely</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setShowPayModal(false)}>
              <Text style={styles.cancelModalText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { paddingTop: 55, paddingBottom: 28, paddingHorizontal: 20, alignItems: 'center', gap: 8 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 4 },
  headerTitle: { color: '#fff', fontSize: 26, fontWeight: '900' },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 14, paddingBottom: 40 },
  valueRow: { flexDirection: 'row', gap: 10 },
  valueCard: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 12, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.border },
  valueIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  valueLabel: { fontSize: 11, fontWeight: '700', color: COLORS.text, textAlign: 'center', lineHeight: 15 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  planCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 12, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  popularBadge: { position: 'absolute', top: 0, right: 0, paddingHorizontal: 12, paddingVertical: 5, borderBottomLeftRadius: 12 },
  popularText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  planTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planIcon: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  planInfo: { flex: 1 },
  planName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  planPrice: { fontSize: 20, fontWeight: '900' },
  planPeriod: { fontSize: 13, color: COLORS.gray },
  planRadio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  featureList: { gap: 7 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { fontSize: 13, color: COLORS.text },
  featureTextDisabled: { color: COLORS.textLight },
  subscribeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 14, paddingVertical: 16 },
  subscribeBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  paymentRow: { flexDirection: 'row', gap: 12 },
  paymentCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1.5 },
  paymentIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  paymentIconText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  paymentName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  paymentSub: { fontSize: 11, color: COLORS.gray },
  disclaimer: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', lineHeight: 18 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 14 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  modalSub: { fontSize: 14, color: COLORS.gray },
  modalLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  methodRow: { flexDirection: 'row', gap: 12 },
  methodBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderRadius: 12, padding: 12, borderColor: COLORS.border },
  methodBtnActive: { backgroundColor: '#F0FDF4' },
  methodIcon: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  methodIconText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  methodName: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.text },
  phoneInput: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.lightGray, borderRadius: 10, paddingHorizontal: 14, height: 48 },
  phoneField: { flex: 1, fontSize: 16, color: COLORS.text },
  payBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, paddingVertical: 16 },
  payBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelModalBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  cancelModalText: { color: COLORS.gray, fontWeight: '600', fontSize: 15 },
});
