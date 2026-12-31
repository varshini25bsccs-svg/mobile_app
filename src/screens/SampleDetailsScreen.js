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
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import StatusBadge from '../components/StatusBadge';
import BarcodeDisplay from '../components/BarcodeDisplay';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { PROCESSING_STAGES } from '../models/sample';
import { formatDateTime } from '../utils/dateUtils';
import { generateAndShareReportPdf, printBarcodeHtml } from '../services/reportService';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );
}

export default function SampleDetailsScreen({ route, navigation }) {
  const { sampleId } = route.params;
  const { user } = useAuth();
  const { getSampleById, getResultBySampleId, updateSampleStage } = useSamples();
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  const sample = getSampleById(sampleId);
  const result = getResultBySampleId(sampleId);

  if (!sample) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>Sample not found.</Text>
      </SafeAreaView>
    );
  }

  const currentIdx = PROCESSING_STAGES.indexOf(sample.currentStage);
  const nextStage =
    currentIdx >= 0 && currentIdx < PROCESSING_STAGES.length - 1
      ? PROCESSING_STAGES[currentIdx + 1]
      : null;

  const handleAdvanceStage = async () => {
    if (!nextStage) return;
    setUpdating(true);
    try {
      await updateSampleStage({
        sampleId: sample.sampleId,
        nextStage,
        remarks,
        staff: user,
      });
      setRemarks('');
      Alert.alert('Stage Updated', `Sample moved to "${nextStage}".`);
    } catch (err) {
      Alert.alert('Update Failed', err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleViewReport = async () => {
    if (!result || result.status !== 'Approved') {
      Alert.alert(
        'Report Not Ready',
        'Only approved and verified results can be generated as final reports.'
      );
      return;
    }
    try {
      await generateAndShareReportPdf({ sample, result });
    } catch (err) {
      Alert.alert('PDF Error', err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.section}>
          <View style={styles.topRow}>
            <Text style={styles.sampleId}>{sample.sampleId}</Text>
            <StatusBadge label={sample.status} />
          </View>
          <BarcodeDisplay
            value={sample.barcodeNumber}
            sampleId={sample.sampleId}
            onPrint={() => printBarcodeHtml({ sample })}
          />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Patient & Sample Details</Text>
          <InfoRow label="Patient Name" value={sample.patientName} />
          <InfoRow label="Patient ID" value={sample.patientId} />
          <InfoRow label="Test Type" value={sample.testType} />
          <InfoRow label="Priority" value={sample.priority} />
          <InfoRow label="Technician" value={sample.technicianName} />
          <InfoRow label="Current Stage" value={sample.currentStage} />
          <InfoRow label="Collected" value={formatDateTime(sample.collectionDate)} />
          <InfoRow label="Received" value={formatDateTime(sample.receivedDate)} />
          <InfoRow label="Expected Due" value={formatDateTime(sample.expectedCompletionDate)} />
          {sample.isDelayed ? (
            <InfoRow label="Delay" value={sample.delayLabel} />
          ) : null}
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.actionStack}>
            <AppButton
              title="Scan Another Barcode"
              icon="qr-code-outline"
              variant="outline"
              onPress={() => navigation.navigate('BarcodeScanner')}
            />
            <AppButton
              title={result ? 'Edit / View Test Results' : 'Enter Test Results'}
              icon="create-outline"
              variant="secondary"
              onPress={() =>
                navigation.navigate('ResultEntry', { sampleId: sample.sampleId })
              }
            />
            {result && result.status === 'Pending Verification' ? (
              <AppButton
                title="Verify Result"
                icon="shield-checkmark-outline"
                onPress={() =>
                  navigation.navigate('ResultVerification', {
                    sampleId: sample.sampleId,
                  })
                }
              />
            ) : null}
            <AppButton
              title="View / Download Report PDF"
              icon="document-text-outline"
              onPress={handleViewReport}
            />
          </View>
        </Card>

        {nextStage ? (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Update Processing Stage</Text>
            <Text style={styles.nextStageText}>
              Next Stage: <Text style={styles.bold}>{nextStage}</Text>
            </Text>
            <AppTextInput
              label="Remarks (optional)"
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Enter stage update remarks"
            />
            <AppButton
              title={`Move to ${nextStage}`}
              onPress={handleAdvanceStage}
              loading={updating}
              icon="arrow-forward-circle-outline"
            />
          </Card>
        ) : null}

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Processing Timeline</Text>
          {(sample.processingHistory || []).map((entry, idx) => (
            <View key={entry.id || idx} style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineStage}>{entry.newStage}</Text>
                <Text style={styles.timelineMeta}>
                  {entry.staffName} • {entry.date} {entry.time}
                </Text>
                {entry.remarks ? (
                  <Text style={styles.timelineRemarks}>{entry.remarks}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: fontSizes.md, color: colors.danger },
  section: { marginBottom: spacing.md },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sampleId: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  infoLabel: { fontSize: fontSizes.sm, color: colors.textSecondary },
  infoValue: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  actionStack: { gap: spacing.sm },
  nextStageText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  bold: { fontWeight: fontWeights.bold, color: colors.primary },
  timelineItem: { flexDirection: 'row', marginBottom: spacing.md },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginTop: 5,
    marginRight: spacing.md,
  },
  timelineContent: { flex: 1 },
  timelineStage: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  timelineMeta: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  timelineRemarks: {
    fontSize: fontSizes.xs,
    color: colors.text,
    marginTop: 2,
  },
});
