import React from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Card from '../components/Card';
import AppButton from '../components/AppButton';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { generateAndShareReportPdf } from '../services/reportService';
import { formatDate } from '../utils/dateUtils';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function PatientDashboardScreen() {
  const { user, signOut } = useAuth();
  const { samples, results } = useSamples();

  // Strict patient isolation: only show records belonging to this patient's Patient ID
  const mySamples = samples.filter(
    (s) => s.patientId.toUpperCase() === (user?.patientId || '').toUpperCase()
  );

  const handleDownload = async (sample, result) => {
    if (!result || result.status !== 'Approved') {
      Alert.alert(
        'Report Pending',
        'Only verified reports are available for patient download.'
      );
      return;
    }
    try {
      await generateAndShareReportPdf({ sample, result });
    } catch (err) {
      Alert.alert('Download Failed', err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Hello, {user?.fullName}</Text>
          <Text style={styles.sub}>Patient ID: {user?.patientId}</Text>
        </View>
        <AppButton
          title="Logout"
          variant="outline"
          onPress={signOut}
          style={styles.logoutBtn}
        />
      </View>

      <FlatList
        data={mySamples}
        keyExtractor={(item) => item.sampleId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const result = results.find((r) => r.sampleId === item.sampleId);
          const verified = result?.status === 'Approved';
          return (
            <Card style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.sampleId}>{item.sampleId}</Text>
                <StatusBadge label={verified ? 'Verified' : item.status} />
              </View>
              <Text style={styles.testType}>{item.testType}</Text>
              <Text style={styles.date}>Received: {formatDate(item.receivedDate)}</Text>
              {verified ? (
                <AppButton
                  title="Download Verified Report"
                  icon="download-outline"
                  variant="secondary"
                  onPress={() => handleDownload(item, result)}
                  style={styles.mt}
                />
              ) : (
                <Text style={styles.pendingNote}>
                  Report is currently being processed or awaiting verification.
                </Text>
              )}
            </Card>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No samples found linked to Patient ID {user?.patientId}.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  sub: { fontSize: fontSizes.xs, color: colors.secondary, marginTop: 2 },
  logoutBtn: { paddingHorizontal: 14, paddingVertical: 8, minHeight: 38 },
  list: { padding: spacing.lg, gap: spacing.md },
  card: { padding: spacing.md },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sampleId: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  testType: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginTop: 4,
  },
  date: { fontSize: fontSizes.xs, color: colors.textSecondary, marginTop: 2 },
  mt: { marginTop: spacing.md },
  pendingNote: {
    fontSize: fontSizes.xs,
    color: colors.warning,
    marginTop: spacing.sm,
  },
  empty: { paddingVertical: 64, alignItems: 'center' },
  emptyText: { fontSize: fontSizes.sm, color: colors.textSecondary, textAlign: 'center' },
});
