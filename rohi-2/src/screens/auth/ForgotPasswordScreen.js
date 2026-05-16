import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { authAPI } from '../../services/api';
import ErrorBanner from '../../components/ErrorBanner';

const STEPS = { EMAIL: 'email', OTP: 'otp', NEW_PASSWORD: 'new_password', DONE: 'done' };

export default function ForgotPasswordScreen({ navigation }) {
  const [step, setStep] = useState(STEPS.EMAIL);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const clearError = () => setError(null);

  // ── Step 1: request OTP ──────────────────────────────────────────────────
  const handleRequestOTP = async () => {
    if (!email) { setError(new Error('Please enter your email address.')); return; }
    clearError();
    setIsLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setStep(STEPS.OTP);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: verify OTP ───────────────────────────────────────────────────
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) { setError(new Error('Please enter the 6-digit code.')); return; }
    clearError();
    setIsLoading(true);
    try {
      await authAPI.verifyOTP(email, otp);
      setStep(STEPS.NEW_PASSWORD);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 3: set new password ─────────────────────────────────────────────
  const handleResetPassword = async () => {
    if (newPassword.length < 8) {
      setError(new Error('Password must be at least 8 characters.'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(new Error('Passwords do not match.'));
      return;
    }
    clearError();
    setIsLoading(true);
    try {
      await authAPI.resetPassword(email, otp, newPassword);
      setStep(STEPS.DONE);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Render helpers ───────────────────────────────────────────────────────
  const STEP_META = {
    [STEPS.EMAIL]: {
      icon: 'email-outline',
      title: 'Forgot Password',
      subtitle: 'Enter your email and we\'ll send you a reset code.',
    },
    [STEPS.OTP]: {
      icon: 'shield-key-outline',
      title: 'Enter Code',
      subtitle: `We sent a 6-digit code to ${email}`,
    },
    [STEPS.NEW_PASSWORD]: {
      icon: 'lock-reset',
      title: 'New Password',
      subtitle: 'Choose a strong password for your account.',
    },
    [STEPS.DONE]: {
      icon: 'check-circle-outline',
      title: 'Password Reset!',
      subtitle: 'Your password has been updated. You can now log in.',
    },
  };

  const meta = STEP_META[step];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        {/* Icon + heading */}
        <View style={styles.header}>
          <View style={[styles.iconCircle, step === STEPS.DONE && styles.iconCircleDone]}>
            <MaterialCommunityIcons
              name={meta.icon}
              size={40}
              color={step === STEPS.DONE ? '#1abc9c' : '#1abc9c'}
            />
          </View>
          <Text style={styles.title}>{meta.title}</Text>
          <Text style={styles.subtitle}>{meta.subtitle}</Text>
        </View>

        {/* Step progress dots */}
        {step !== STEPS.DONE && (
          <View style={styles.dots}>
            {[STEPS.EMAIL, STEPS.OTP, STEPS.NEW_PASSWORD].map((s, i) => (
              <View
                key={s}
                style={[
                  styles.dot,
                  [STEPS.EMAIL, STEPS.OTP, STEPS.NEW_PASSWORD].indexOf(step) >= i && styles.dotActive,
                ]}
              />
            ))}
          </View>
        )}

        <ErrorBanner error={error} onRetry={
          step === STEPS.EMAIL ? handleRequestOTP :
          step === STEPS.OTP ? handleVerifyOTP :
          handleResetPassword
        } />

        {/* ── Step 1: Email ── */}
        {step === STEPS.EMAIL && (
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <MaterialCommunityIcons name="email-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor="#666"
                value={email}
                onChangeText={v => { setEmail(v); clearError(); }}
                autoCapitalize="none"
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
              />
            </View>
            <ActionButton label="Send Code" onPress={handleRequestOTP} isLoading={isLoading} />
          </View>
        )}

        {/* ── Step 2: OTP ── */}
        {step === STEPS.OTP && (
          <View style={styles.form}>
            <TextInput
              style={styles.otpInput}
              placeholder="------"
              placeholderTextColor="#444"
              value={otp}
              onChangeText={v => { setOtp(v.replace(/\D/g, '').slice(0, 6)); clearError(); }}
              keyboardType="number-pad"
              maxLength={6}
              textContentType="oneTimeCode"
            />
            <ActionButton label="Verify Code" onPress={handleVerifyOTP} isLoading={isLoading} />
            <TouchableOpacity style={styles.resendBtn} onPress={handleRequestOTP} disabled={isLoading}>
              <Text style={styles.resendText}>Resend code</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Step 3: New password ── */}
        {step === STEPS.NEW_PASSWORD && (
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <MaterialCommunityIcons name="lock-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="New password"
                placeholderTextColor="#666"
                value={newPassword}
                onChangeText={v => { setNewPassword(v); clearError(); }}
                secureTextEntry
                textContentType="newPassword"
              />
            </View>
            <View style={styles.inputGroup}>
              <MaterialCommunityIcons name="lock-check-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Confirm password"
                placeholderTextColor="#666"
                value={confirmPassword}
                onChangeText={v => { setConfirmPassword(v); clearError(); }}
                secureTextEntry
                textContentType="newPassword"
              />
            </View>
            <ActionButton label="Reset Password" onPress={handleResetPassword} isLoading={isLoading} />
          </View>
        )}

        {/* ── Step 4: Done ── */}
        {step === STEPS.DONE && (
          <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.replace('Login')}>
            <Text style={styles.doneBtnText}>Back to Login</Text>
          </TouchableOpacity>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const ActionButton = ({ label, onPress, isLoading }) => (
  <TouchableOpacity style={[styles.btn, isLoading && styles.btnDisabled]} onPress={onPress} disabled={isLoading}>
    {isLoading
      ? <ActivityIndicator color="#121212" />
      : <Text style={styles.btnText}>{label}</Text>
    }
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  backBtn: { padding: 20 },
  inner: { flex: 1, paddingHorizontal: 30, paddingTop: 10 },

  header: { alignItems: 'center', marginBottom: 32 },
  iconCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(26, 188, 156, 0.12)',
    borderWidth: 1, borderColor: 'rgba(26, 188, 156, 0.3)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 20,
  },
  iconCircleDone: { backgroundColor: 'rgba(26, 188, 156, 0.2)', borderColor: '#1abc9c' },
  title: { color: '#FFF', fontSize: 26, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { color: '#888', fontSize: 14, textAlign: 'center', lineHeight: 20 },

  dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: 28, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#333' },
  dotActive: { backgroundColor: '#1abc9c', width: 24 },

  form: { width: '100%' },
  inputGroup: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1A1A1A', borderRadius: 15,
    marginBottom: 15, paddingHorizontal: 15,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#FFF', paddingVertical: 18, fontSize: 16 },

  otpInput: {
    backgroundColor: '#1A1A1A', borderRadius: 15, marginBottom: 15,
    color: '#FFF', fontSize: 32, fontWeight: 'bold', textAlign: 'center',
    paddingVertical: 18, letterSpacing: 12,
  },

  btn: {
    backgroundColor: '#1abc9c', padding: 18, borderRadius: 15,
    alignItems: 'center', marginTop: 4,
    shadowColor: '#1abc9c', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 5, elevation: 5,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#121212', fontSize: 16, fontWeight: 'bold' },

  resendBtn: { marginTop: 16, alignItems: 'center' },
  resendText: { color: '#1abc9c', fontSize: 14 },

  doneBtn: {
    backgroundColor: '#1abc9c', padding: 18, borderRadius: 15,
    alignItems: 'center', marginTop: 16,
  },
  doneBtnText: { color: '#121212', fontSize: 16, fontWeight: 'bold' },
});
