import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView,
  Platform, Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import SmartCVLogo from '../../components/SmartCVLogo';
import { COLORS } from '../../constants/config';
import { Ionicons } from '@expo/vector-icons';
import api from '../../services/api';

// ─── Forgot Password Modal ────────────────────────────────────────────────────
// Step 1: enter email → Step 2: enter 6-digit OTP → Step 3: set new password
function ForgotPasswordModal({ visible, onClose }) {
  const [step, setStep] = useState(1); // 1=email, 2=otp, 3=newpass
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef([]);

  const reset = () => {
    setStep(1); setEmail(''); setOtp(['', '', '', '', '', '']);
    setNewPass(''); setConfirmPass(''); setLoading(false);
  };

  const handleClose = () => { reset(); onClose(); };

  // Step 1 — send OTP
  const sendOTP = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Alert.alert('Invalid Email', 'Please enter a valid email address.');
    }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      setStep(2);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to send code. Check your email and try again.');
    } finally { setLoading(false); }
  };

  // Step 2 — verify OTP
  const verifyOTP = async () => {
    const code = otp.join('');
    if (code.length < 6) return Alert.alert('Error', 'Please enter the full 6-digit code.');
    setLoading(true);
    try {
      await api.post('/auth/verify-otp', { email: email.trim().toLowerCase(), otp: code });
      setStep(3);
    } catch (err) {
      Alert.alert('Invalid Code', err.response?.data?.message || 'The code is incorrect or expired.');
    } finally { setLoading(false); }
  };

  // Step 3 — reset password
  const doReset = async () => {
    if (!newPass || newPass.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters.');
    if (newPass !== confirmPass) return Alert.alert('Error', 'Passwords do not match.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email: email.trim().toLowerCase(),
        otp: otp.join(''),
        password: newPass,
      });
      Alert.alert('Success! 🎉', 'Your password has been reset. You can now sign in.', [
        { text: 'Sign In', onPress: handleClose }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to reset password.');
    } finally { setLoading(false); }
  };

  const handleOtpChange = (val, idx) => {
    const digits = val.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    newOtp[idx] = digits.slice(-1);
    setOtp(newOtp);
    if (digits && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKey = (e, idx) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={m.overlay}>
        <View style={m.card}>
          {/* Step indicator */}
          <View style={m.steps}>
            {[1, 2, 3].map(s => (
              <View key={s} style={m.stepRow}>
                <View style={[m.stepDot, step >= s && m.stepDotActive]}>
                  {step > s
                    ? <Ionicons name="checkmark" size={12} color="#fff" />
                    : <Text style={[m.stepNum, step === s && m.stepNumActive]}>{s}</Text>
                  }
                </View>
                {s < 3 && <View style={[m.stepLine, step > s && m.stepLineActive]} />}
              </View>
            ))}
          </View>

          {/* ── Step 1: Email ── */}
          {step === 1 && (
            <>
              <View style={m.iconRow}>
                <Ionicons name="mail" size={40} color={COLORS.primary} />
              </View>
              <Text style={m.title}>Forgot Password?</Text>
              <Text style={m.subtitle}>Enter your registered email and we'll send a 6-digit code.</Text>
              <View style={m.inputBox}>
                <Ionicons name="mail-outline" size={18} color={COLORS.gray} />
                <TextInput
                  style={m.input}
                  placeholder="your@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholderTextColor={COLORS.textLight}
                  autoFocus
                />
              </View>
              <TouchableOpacity style={m.btn} onPress={sendOTP} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : (
                  <View style={m.btnRow}>
                    <Text style={m.btnText}>Send Code</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            </>
          )}

          {/* ── Step 2: OTP ── */}
          {step === 2 && (
            <>
              <View style={m.iconRow}>
                <Ionicons name="keypad" size={40} color={COLORS.primary} />
              </View>
              <Text style={m.title}>Enter Code</Text>
              <Text style={m.subtitle}>
                We sent a 6-digit code to{'\n'}
                <Text style={m.emailBold}>{email}</Text>
                {'\n'}Check your inbox (and spam folder).
              </Text>
              <View style={m.otpRow}>
                {otp.map((digit, idx) => (
                  <TextInput
                    key={idx}
                    ref={r => otpRefs.current[idx] = r}
                    style={[m.otpBox, digit && m.otpBoxFilled]}
                    value={digit}
                    onChangeText={v => handleOtpChange(v, idx)}
                    onKeyPress={e => handleOtpKey(e, idx)}
                    keyboardType="number-pad"
                    maxLength={1}
                    textAlign="center"
                    selectTextOnFocus
                  />
                ))}
              </View>
              <TouchableOpacity style={m.btn} onPress={verifyOTP} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : (
                  <View style={m.btnRow}>
                    <Text style={m.btnText}>Verify Code</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={m.resendBtn} onPress={() => { setOtp(['','','','','','']); sendOTP(); }}>
                <Text style={m.resendText}>Didn't receive it? Resend code</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ── Step 3: New Password ── */}
          {step === 3 && (
            <>
              <View style={m.iconRow}>
                <Ionicons name="lock-open" size={40} color={COLORS.success} />
              </View>
              <Text style={m.title}>New Password</Text>
              <Text style={m.subtitle}>Create a strong new password for your account.</Text>
              <View style={m.inputBox}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.gray} />
                <TextInput
                  style={m.input}
                  placeholder="New password (min. 6 chars)"
                  value={newPass}
                  onChangeText={setNewPass}
                  secureTextEntry={!showNew}
                  placeholderTextColor={COLORS.textLight}
                  autoFocus
                />
                <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                  <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.gray} />
                </TouchableOpacity>
              </View>
              <View style={m.inputBox}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.gray} />
                <TextInput
                  style={m.input}
                  placeholder="Confirm new password"
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  secureTextEntry
                  placeholderTextColor={COLORS.textLight}
                />
              </View>
              {newPass.length > 0 && confirmPass.length > 0 && (
                <View style={m.matchRow}>
                  <Ionicons
                    name={newPass === confirmPass ? 'checkmark-circle' : 'close-circle'}
                    size={14}
                    color={newPass === confirmPass ? COLORS.success : COLORS.danger}
                  />
                  <Text style={{ color: newPass === confirmPass ? COLORS.success : COLORS.danger, fontSize: 12 }}>
                    {newPass === confirmPass ? 'Passwords match' : 'Passwords do not match'}
                  </Text>
                </View>
              )}
              <TouchableOpacity style={[m.btn, { backgroundColor: COLORS.success }]} onPress={doReset} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : (
                  <View style={m.btnRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#fff" />
                    <Text style={m.btnText}>Reset Password</Text>
                  </View>
                )}
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={m.cancelBtn} onPress={handleClose}>
            <Text style={m.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const validateEmail = (val) => {
    if (!val) { setEmailError('Email is required'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError('Enter a valid email (e.g. john@gmail.com)');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleLogin = async () => {
    if (!validateEmail(email)) return;
    if (!password) return Alert.alert('Error', 'Please enter your password');
    setLoading(true);
    try {
      const user = await login(email.trim().toLowerCase(), password);
      if (user.role === 'admin') router.replace('/(tabs)/admin');
      else router.replace('/(tabs)/home');
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Invalid email or password');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LinearGradient colors={[COLORS.primary, COLORS.primaryDark]} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <SmartCVLogo size="medium" />
        <Text style={styles.headerTitle}>Welcome Back</Text>
        <Text style={styles.headerSub}>Sign in to continue building your career</Text>
      </LinearGradient>

      <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address</Text>
          <View style={[styles.inputWrapper, emailError && styles.inputWrapperError]}>
            <Ionicons name="mail-outline" size={20} color={emailError ? COLORS.danger : COLORS.gray} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="you@gmail.com"
              value={email}
              onChangeText={v => { setEmail(v); if (emailError) validateEmail(v); }}
              onBlur={() => validateEmail(email)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor={COLORS.textLight}
            />
          </View>
          {emailError ? (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle-outline" size={13} color={COLORS.danger} />
              <Text style={styles.errorText}>{emailError}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Password</Text>
            <TouchableOpacity onPress={() => setShowForgot(true)}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.gray} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass}
              placeholderTextColor={COLORS.textLight}
            />
            <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
              <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.gray} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>Sign In</Text>}
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.registerLink} onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.registerText}>
            Don't have an account? <Text style={styles.registerTextBold}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <ForgotPasswordModal visible={showForgot} onClose={() => setShowForgot(false)} />
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  header: { paddingTop: 60, paddingBottom: 40, paddingHorizontal: 24, alignItems: 'center', gap: 8 },
  backBtn: { position: 'absolute', top: 60, left: 20 },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '700', marginTop: 8 },
  headerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 14, textAlign: 'center' },
  form: { flex: 1, backgroundColor: COLORS.background },
  formContent: { padding: 24, gap: 20 },
  inputGroup: { gap: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  forgotText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, height: 52 },
  inputWrapperError: { borderColor: COLORS.danger },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  eyeBtn: { padding: 4 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  errorText: { fontSize: 12, color: COLORS.danger },
  loginBtn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8, elevation: 4, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  loginBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { color: COLORS.gray, fontSize: 14 },
  registerLink: { alignItems: 'center', paddingVertical: 8 },
  registerText: { color: COLORS.gray, fontSize: 15 },
  registerTextBold: { color: COLORS.primary, fontWeight: '700' },
});

// Modal styles
const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  card: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, gap: 14, paddingBottom: 36 },
  steps: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'center' },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.lightGray, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.border },
  stepDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepNum: { fontSize: 12, fontWeight: '700', color: COLORS.gray },
  stepNumActive: { color: '#fff' },
  stepLine: { width: 40, height: 2, backgroundColor: COLORS.border, marginHorizontal: 4 },
  stepLineActive: { backgroundColor: COLORS.primary },
  iconRow: { alignItems: 'center', paddingVertical: 4 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  subtitle: { fontSize: 14, color: COLORS.gray, textAlign: 'center', lineHeight: 21 },
  emailBold: { color: COLORS.primary, fontWeight: '700' },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.lightGray, borderRadius: 12, paddingHorizontal: 14, height: 52, borderWidth: 1, borderColor: COLORS.border },
  input: { flex: 1, fontSize: 15, color: COLORS.text },
  otpRow: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  otpBox: { width: 46, height: 56, borderRadius: 12, borderWidth: 2, borderColor: COLORS.border, backgroundColor: COLORS.lightGray, fontSize: 24, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  otpBoxFilled: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  resendBtn: { alignItems: 'center', paddingVertical: 4 },
  resendText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
  cancelBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  cancelText: { color: COLORS.gray, fontWeight: '600', fontSize: 15 },
});
