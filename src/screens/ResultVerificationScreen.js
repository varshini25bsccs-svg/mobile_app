import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Card from '../components/Card';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { formatDateTime } from '../utils/dateUtils';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function ResultVerificationScreen({ route, navigation }) {
  const { sampleId } = route.params;
  const { user } = useAuth();
  const { getSampleById, getResultBySampleId, verifyTestResult } = useSamples();
  const sample = getSampleById(sampleId);
  const result = getResultBySampleId(sampleId);
  const [reason, setReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const canVerify =
    user?.role === 'Lab Reviewer' || user?.role === 'Laboratory Administrator';

  if (!sample || !result) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>No submitted result found for this sample.</Text>
      </SafeAreaView>
    );
  }

  const handleDecision = async (decision) => {
    if (!canVerify) {
      Alert.alert(
        'Access Denied',
        'Only a Lab Reviewer or Laboratory Administrator can verify results.'
      );
      return;
    }
    if (decision === 'Rejected' && !reason.trim()) {
      Alert.alert('Reason Required', 'Please provide a reason for returning this result.');
      return;
    }

    setProcessing(true);
    try {
      await verifyTestResult({
        sampleId,
        decision,
        reason,
        reviewer: user,
      });
      Alert.alert(
        decision === 'Approved' ? 'Result Approved' : 'Result Returned',
        decision === 'Approved'
          ? 'The result is now verified and ready for report delivery.'
          : 'The result has been returned for correction.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Verification Failed', err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.section}>
          <View style={styles.topRow}>
            <Text style={styles.sampleId}>{sample.sampleId}</Text>
            <StatusBadge label={result.status} />
          </View>
          <Text style={styles.meta}>Patient Ref: {sample.patientReference}</Text>
          <Text style={styles.meta}>Test: {result.testName}</Text>
          <Text style={styles.resultBox}>
            {result.resultValue} {result.unit}
          </Text>
          <Text style={styles.meta}>Reference Range: {result.referenceRange}</Text>
          <Text style={styles.meta}>Technician: {result.technicianName}</Text>
          <Text style={styles.meta}>
            Submitted: {formatDateTime(result.submittedAt)}
          </Text>
          {result.remarks ? (
            <Text style={styles.remarks}>Remarks: {result.remarks}</Text>
          ) : null}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Reviewer Decision</Text>
          {!canVerify ? (
            <Text style={styles.accessNotice}>
              Your current role ({user?.role}) cannot verify results. Sign in as a Lab Reviewer or Administrator.
            </Text>
          ) : null}
          <AppTextInput
            label="Rejection / Return Reason (required if rejecting)"
            value={reason}
            onChangeText={setReason}
            placeholder="Enter reason for returning the result..."
            multiline
            numberOfLines={3}
          />
          <View style={styles.actions}>
            <AppButton
              title="Approve Result"
              icon="checkmark-circle-outline"
              onPress={() => handleDecision('Approved')}
              loading={processing}
              disabled={!canVerify}
            />
            <AppButton
              title="Reject / Return for Correction"
              variant="danger"
              icon="close-circle-outline"
              onPress={() => handleDecision('Rejected')}
              loading={processing}
              disabled={!canVerify}
            />
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  section: { marginBottom: spacing.md },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sampleId: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  meta: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  resultBox: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    marginVertical: spacing.md,
  },
  remarks: {
    fontSize: fontSizes.sm,
    color: colors.text,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  accessNotice: {
    fontSize: fontSizes.xs,
    color: colors.danger,
    marginBottom: spacing.md,
  },
  actions: { gap: spacing.sm },
});
