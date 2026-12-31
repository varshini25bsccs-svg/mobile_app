import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppTextInput from '../components/AppTextInput';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function ResultEntryScreen({ route, navigation }) {
  const { sampleId } = route.params;
  const { user } = useAuth();
  const { getSampleById, getResultBySampleId, saveTestResult } = useSamples();
  const sample = getSampleById(sampleId);
  const existing = getResultBySampleId(sampleId);

  const [testName, setTestName] = useState(existing?.testName || sample?.testType || '');
  const [resultValue, setResultValue] = useState(existing?.resultValue || '');
  const [unit, setUnit] = useState(existing?.unit || '');
  const [referenceRange, setReferenceRange] = useState(existing?.referenceRange || '');
  const [remarks, setRemarks] = useState(existing?.remarks || '');
  const [testDate, setTestDate] = useState(
    existing?.testDate || new Date().toISOString().slice(0, 10)
  );
  const [saving, setSaving] = useState(false);

  if (!sample) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Sample not found.</Text>
      </SafeAreaView>
    );
  }

  const handleSave = async () => {
    if (!testName.trim() || !resultValue.trim() || !unit.trim() || !referenceRange.trim()) {
      Alert.alert('Validation Error', 'Please complete all required result fields.');
      return;
    }

    setSaving(true);
    try {
      await saveTestResult({
        sampleId: sample.sampleId,
        patientReference: sample.patientReference,
        testName: testName.trim(),
        resultValue: resultValue.trim(),
        unit: unit.trim(),
        referenceRange: referenceRange.trim(),
        remarks: remarks.trim(),
        testDate: testDate.trim(),
        technicianName: user?.fullName || 'Technician',
        technicianId: user?.id || 'TECH',
      });
      Alert.alert(
        'Result Saved',
        'Test result saved with status "Pending Verification".',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not save result.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Card>
            <Text style={styles.title}>Sample: {sample.sampleId}</Text>
            <Text style={styles.meta}>
              Patient Ref: {sample.patientReference} • {sample.patientName}
            </Text>

            <AppTextInput
              label="Test Name"
              value={testName}
              onChangeText={setTestName}
              placeholder="e.g. Fasting Blood Glucose"
            />
            <AppTextInput
              label="Result Value"
              value={resultValue}
              onChangeText={setResultValue}
              placeholder="e.g. 95"
            />
            <View style={styles.row}>
              <AppTextInput
                label="Unit"
                value={unit}
                onChangeText={setUnit}
                placeholder="mg/dL"
                style={styles.half}
              />
              <AppTextInput
                label="Test Date"
                value={testDate}
                onChangeText={setTestDate}
                placeholder="YYYY-MM-DD"
                style={styles.half}
              />
            </View>
            <AppTextInput
              label="Reference Range"
              value={referenceRange}
              onChangeText={setReferenceRange}
              placeholder="e.g. 70 - 100 mg/dL"
            />
            <AppTextInput
              label="Technician Remarks"
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Optional clinical remarks"
              multiline
              numberOfLines={3}
            />

            <View style={styles.buttonRow}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => navigation.goBack()}
                style={styles.half}
              />
              <AppButton
                title="Save Result"
                onPress={handleSave}
                loading={saving}
                style={styles.half}
              />
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  meta: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  buttonRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.sm },
});
