import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import {
  borderRadius,
  colors,
  fontSizes,
  fontWeights,
  shadows,
  spacing,
} from '../theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.heroSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="flask" size={56} color={colors.white} />
          </View>
          <Text style={styles.brandName}>LabLink</Text>
          <Text style={styles.tagline}>
            "Track Every Sample. Deliver Every Report."
          </Text>
          <Text style={styles.intro}>
            A modern diagnostic laboratory management platform to register
            samples, track processing stages, verify test results, and deliver
            secure PDF reports.
          </Text>
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Staff Login"
            icon="log-in-outline"
            onPress={() => navigation.navigate('Login')}
            style={styles.button}
          />
          <AppButton
            title="Register Staff Account"
            variant="outline"
            icon="person-add-outline"
            onPress={() => navigation.navigate('Register')}
            style={styles.button}
          />

          <TouchableOpacity
            style={styles.patientLink}
            onPress={() => navigation.navigate('PatientAuth')}
          >
            <Ionicons name="person-circle-outline" size={18} color={colors.secondary} />
            <Text style={styles.patientLinkText}>Patient Portal Access</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    justifyContent: 'space-between',
  },
  heroSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 112,
    height: 112,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    ...shadows.lg,
  },
  brandName: {
    fontSize: 36,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.semibold,
    color: colors.secondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  intro: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  actions: {
    gap: spacing.md,
  },
  button: {
    width: '100%',
  },
  patientLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
  patientLinkText: {
    marginLeft: 6,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.secondary,
  },
});
