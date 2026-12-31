import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Card from '../components/Card';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function SettingsScreen() {
  const { user, updatePassword } = useAuth();
  const { settings, updateSettings } = useSamples();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || newPassword.length < 6) {
      Alert.alert(
        'Validation Error',
        'Enter your current password and a new password (min 6 characters).'
      );
      return;
    }
    setSaving(true);
    try {
      await updatePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      Alert.alert('Success', 'Password updated successfully.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Settings</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Delayed Sample Alerts</Text>
            <Switch
              value={settings.delayAlertsEnabled}
              onValueChange={(v) => updateSettings({ delayAlertsEnabled: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Approaching Deadline Alerts</Text>
            <Switch
              value={settings.approachingAlertsEnabled}
              onValueChange={(v) => updateSettings({ approachingAlertsEnabled: v })}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </Card>

        {user?.accountType === 'staff' ? (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Change Password</Text>
            <AppTextInput
              label="Current Password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
              autoCapitalize="none"
            />
            <AppTextInput
              label="New Password"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              autoCapitalize="none"
            />
            <AppButton
              title="Update Password"
              onPress={handleChangePassword}
              loading={saving}
            />
          </Card>
        ) : null}

        <Card>
          <Text style={styles.sectionTitle}>Application Information</Text>
          <Text style={styles.info}>App Name: LabLink</Text>
          <Text style={styles.info}>Version: 1.0.0</Text>
          <Text style={styles.info}>Platform: Android (Expo SDK 52)</Text>
          <Text style={styles.info}>Package: com.kprcas.lablink</Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  section: { marginBottom: spacing.md },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  switchLabel: { fontSize: fontSizes.sm, color: colors.text },
  info: { fontSize: fontSizes.sm, color: colors.textSecondary, paddingVertical: 3 },
});
