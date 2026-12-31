import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import { colors, spacing, typography } from '../theme';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={typography.title}>LabLink</Text>
        <Text style={styles.subtitle}>
          Smart lab management for Android devices.
        </Text>

        <Card style={styles.card}>
          <Text style={typography.heading}>Getting Started</Text>
          <Text style={styles.body}>
            Your Expo React Native project is configured and ready for development.
          </Text>
        </Card>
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
    padding: spacing.lg,
    justifyContent: 'center',
  },
  subtitle: {
    ...typography.subtitle,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  card: {
    marginTop: spacing.sm,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
});
