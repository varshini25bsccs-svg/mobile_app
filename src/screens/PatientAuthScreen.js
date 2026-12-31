import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { validateEmail, validatePassword, validatePhone } from '../utils/validation';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function PatientAuthScreen({ navigation }) {
  const { signInPatient, signUpPatient } = useAuth();
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    if (emailErr) return Alert.alert('Validation Error', emailErr);
    if (passErr) return Alert.alert('Validation Error', passErr);

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInPatient({ email, password });
      } else {
        if (!fullName.trim()) throw new Error('Full name is required.');
        if (!patientId.trim()) throw new Error('Patient ID is required to link your reports.');
        const phoneErr = validatePhone(phone);
        if (phoneErr) throw new Error(phoneErr);
        await signUpPatient({ fullName, email, phone, patientId, password });
      }
    } catch (err) {
      Alert.alert('Authentication Failed', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Patient Portal</Text>
          <Text style={styles.subtitle}>
            {mode === 'login'
              ? 'Sign in to view and download your verified reports'
              : 'Link your Patient ID to securely access your reports'}
          </Text>

          <Card>
            {mode === 'register' ? (
              <>
                <AppTextInput
                  label="Full Name"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Aarav Sharma"
                  leftIcon="person-outline"
                />
                <AppTextInput
                  label="Patient ID (from your lab receipt)"
                  value={patientId}
                  onChangeText={setPatientId}
                  placeholder="PAT-1004"
                  autoCapitalize="characters"
                  leftIcon="id-card-outline"
                />
                <AppTextInput
                  label="Phone Number"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="9876543210"
                  keyboardType="phone-pad"
                  leftIcon="call-outline"
                />
              </>
            ) : null}

            <AppTextInput
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="patient@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail-outline"
            />
            <AppTextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              secureTextEntry
              autoCapitalize="none"
              leftIcon="lock-closed-outline"
            />

            <AppButton
              title={mode === 'login' ? 'Patient Login' : 'Create & Link Account'}
              onPress={handleSubmit}
              loading={loading}
              variant="secondary"
            />
          </Card>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {mode === 'login' ? 'New patient? ' : 'Already linked? '}
            </Text>
            <TouchableOpacity
              onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              <Text style={styles.switchLink}>
                {mode === 'login' ? 'Link Account' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>

          <AppButton
            title="Back to Welcome"
            variant="ghost"
            onPress={() => navigation.goBack()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.xl, justifyContent: 'center' },
  title: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  switchText: { color: colors.textSecondary, fontSize: fontSizes.md },
  switchLink: {
    color: colors.secondary,
    fontWeight: fontWeights.bold,
    fontSize: fontSizes.md,
  },
});
