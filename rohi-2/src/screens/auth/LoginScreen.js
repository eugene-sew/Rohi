import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, StatusBar, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import ErrorBanner from '../../components/ErrorBanner';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null); // Error object, not string

  const clearError = () => setError(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setError(new Error('Please enter your email and password.'));
      return;
    }
    clearError();
    setIsLoading(true);
    try {
      await login(email, password);
      // Navigation is automatic — AuthContext sets user, RootNavigator switches to AppStack
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const hasError = !!error;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        <View style={styles.logoContainer}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="sheep" size={70} color="#1abc9c" />
          </View>
          <Text style={styles.logoText}>Rohi</Text>
          <Text style={styles.tagline}>FCC Footscray</Text>
        </View>

        <View style={styles.form}>
          <View style={[styles.inputGroup, hasError && styles.inputGroupError]}>
            <MaterialCommunityIcons name="email-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              value={email}
              onChangeText={v => { setEmail(v); clearError(); }}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
            />
          </View>

          <View style={[styles.inputGroup, hasError && styles.inputGroupError]}>
            <MaterialCommunityIcons name="lock-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              secureTextEntry
              value={password}
              onChangeText={v => { setPassword(v); clearError(); }}
              textContentType="password"
              autoComplete="password"
            />
          </View>

          <ErrorBanner error={error} onRetry={handleLogin} />

          <TouchableOpacity
            style={[styles.loginBtn, isLoading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading
              ? <ActivityIndicator color="#FFF" />
              : <Text style={styles.loginText}>Login</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotBtn} onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
  logoContainer: { alignItems: 'center', marginBottom: 50 },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  logoText: { color: '#FFF', fontSize: 42, fontWeight: 'bold', letterSpacing: 2 },
  tagline: { color: '#1abc9c', fontSize: 14, marginTop: 5, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 2 },
  form: { width: '100%' },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', borderRadius: 15, marginBottom: 15, paddingHorizontal: 15 },
  inputGroupError: { borderWidth: 1, borderColor: '#e74c3c' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#FFF', paddingVertical: 18, fontSize: 16 },
  loginBtn: {
    backgroundColor: '#1abc9c',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#1abc9c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  loginText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  forgotBtn: { marginTop: 20, alignItems: 'center' },
  forgotText: { color: '#666', fontSize: 14 },
  loginBtnDisabled: { opacity: 0.7 },
});
