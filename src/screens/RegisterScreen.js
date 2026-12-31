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
import { STAFF_ROLES } from '../models/sample';
import { validateRegisterForm } from '../utils/validation';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { signUpStaff } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: STAFF_ROLES[1], // Laboratory Technician
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleRegister = async () => {
    const formErrors = validateRegisterForm(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setLoading(true);
    try {
      await signUpStaff(form);
      Alert.alert('Success', 'Staff account created successfully.');
    } catch (err) {
      Alert.alert('Registration Failed', err.message || 'Unable to register.');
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
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Create Staff Account</Text>
          <Text style={styles.subtitle}>
            Register to manage samples and diagnostic reports
          </Text>

          <Card>
            <AppTextInput
              label="Full Name"
              value={form.fullName}
              onChangeText={(t) => updateField('fullName', t)}
              placeholder="Dr. Priya Nair"
              leftIcon="person-outline"
              error={errors.fullName}
            />

            <AppTextInput
              label="Email Address"
              value={form.email}
              onChangeText={(t) => updateField('email', t)}
              placeholder="priya@laboratory.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail-outline"
              error={errors.email}
            />

            <AppTextInput
              label="Phone Number"
              value={form.phone}
              onChangeText={(t) => updateField('phone', t)}
              placeholder="+91 9876543210"
              keyboardType="phone-pad"
              leftIcon="call-outline"
              error={errors.phone}
            />

            <Text style={styles.roleLabel}>Staff Role</Text>
            <View style={styles.roleGroup}>
              {STAFF_ROLES.map((role) => {
                const selected = form.role === role;
                return (
                  <TouchableOpacity
                    key={role}
                    onPress={() => updateField('role', role)}
                    style={[
                      styles.roleChip,
                      selected ? styles.roleChipSelected : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleChipText,
                        selected ? styles.roleChipTextSelected : null,
                      ]}
                    >
                      {role}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {errors.role ? <Text style={styles.errorText}>{errors.role}</Text> : null}

            <AppTextInput
              label="Password"
              value={form.password}
              onChangeText={(t) => updateField('password', t)}
              placeholder="Minimum 6 characters"
              secureTextEntry
              autoCapitalize="none"
              leftIcon="lock-closed-outline"
              error={errors.password}
            />

            <AppTextInput
              label="Confirm Password"
              value={form.confirmPassword}
              onChangeText={(t) => updateField('confirmPassword', t)}
              placeholder="Re-enter password"
              secureTextEntry
              autoCapitalize="none"
              leftIcon="shield-checkmark-outline"
              error={errors.confirmPassword}
            />

            <AppButton
              title="Register"
              onPress={handleRegister}
              loading={loading}
              icon="checkmark-circle-outline"
              style={styles.submitBtn}
            />

            <AppButton
              title="Back to Login"
              variant="outline"
              onPress={() => navigation.navigate('Login')}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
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
  roleLabel: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 8,
  },
  roleGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  roleChipSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  roleChipText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
  },
  roleChipTextSelected: {
    color: colors.primary,
    fontWeight: fontWeights.bold,
  },
  errorText: {
    fontSize: fontSizes.xs,
    color: colors.danger,
    marginBottom: spacing.sm,
  },
  submitBtn: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
});
