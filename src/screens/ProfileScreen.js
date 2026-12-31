import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { user, signOut, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!fullName.trim()) {
      Alert.alert('Validation Error', 'Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ fullName, phone });
      setEditing(false);
      Alert.alert('Profile Updated', 'Your details have been saved.');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Confirm Logout', 'Do you want to sign out of LabLink?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.headerCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={38} color={colors.white} />
          </View>
          <Text style={styles.name}>{user?.fullName || 'Staff Member'}</Text>
          <Text style={styles.role}>{user?.role || user?.accountType}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Details</Text>
          {editing ? (
            <>
              <AppTextInput
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
              />
              <AppTextInput
                label="Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <View style={styles.row}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={() => setEditing(false)}
                  style={styles.half}
                />
                <AppButton
                  title="Save"
                  onPress={handleSave}
                  loading={saving}
                  style={styles.half}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.infoLine}>Email: {user?.email}</Text>
              <Text style={styles.infoLine}>Phone: {user?.phone || '—'}</Text>
              <Text style={styles.infoLine}>Role: {user?.role || user?.accountType}</Text>
              {user?.accountType === 'staff' ? (
                <AppButton
                  title="Edit Profile"
                  variant="outline"
                  icon="create-outline"
                  onPress={() => setEditing(true)}
                  style={styles.mt}
                />
              ) : null}
            </>
          )}
        </Card>

        <Card style={styles.section}>
          <AppButton
            title="Settings & Security"
            variant="secondary"
            icon="settings-outline"
            onPress={() => navigation.navigate('Settings')}
            style={styles.mb}
          />
          <AppButton
            title="Logout"
            variant="danger"
            icon="log-out-outline"
            onPress={handleLogout}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  headerCard: { alignItems: 'center', marginBottom: spacing.md },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  role: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.secondary,
    marginTop: 2,
  },
  email: { fontSize: fontSizes.xs, color: colors.textSecondary, marginTop: 2 },
  section: { marginBottom: spacing.md },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoLine: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    paddingVertical: 4,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  mt: { marginTop: spacing.md },
  mb: { marginBottom: spacing.sm },
});
