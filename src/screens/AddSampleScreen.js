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
import { useSamples } from '../context/SampleContext';
import { PRIORITIES, TEST_TYPES } from '../models/sample';
import { validateSampleForm } from '../utils/validation';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '../theme';

export default function AddSampleScreen({ navigation }) {
  const { user } = useAuth();
  const { addSample } = useSamples();
  const now = new Date();
  const [form, setForm] = useState({
    patientId: '',
    patientName: '',
    patientPhone: '',
    testType: TEST_TYPES[0],
    collectionDate: now.toISOString().slice(0, 10),
    collectionTime: now.toTimeString().slice(0, 5),
    priority: 'Normal',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const handleSave = async () => {
    const formErrors = validateSampleForm(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setLoading(true);
    try {
      const collectionIso = new Date(
        `${form.collectionDate}T${form.collectionTime}:00`
      ).toISOString();
      const created = await addSample(
        {
          ...form,
          collectionDate: Number.isNaN(new Date(collectionIso).getTime())
            ? new Date().toISOString()
            : collectionIso,
        },
        user
      );

      Alert.alert(
        'Sample Registered',
        `Sample ID: ${created.sampleId}\nBarcode: ${created.barcodeNumber}`,
        [
          {
            text: 'View Details',
            onPress: () =>
              navigation.replace('SampleDetails', { sampleId: created.sampleId }),
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not register sample.');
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
          <Card>
            <AppTextInput
              label="Patient ID"
              value={form.patientId}
              onChangeText={(t) => updateField('patientId', t)}
              placeholder="PAT-1007"
              autoCapitalize="characters"
              error={errors.patientId}
            />
            <AppTextInput
              label="Patient Name"
              value={form.patientName}
              onChangeText={(t) => updateField('patientName', t)}
              placeholder="Full name"
              error={errors.patientName}
            />
            <AppTextInput
              label="Patient Phone Number"
              value={form.patientPhone}
              onChangeText={(t) => updateField('patientPhone', t)}
              placeholder="9876543210"
              keyboardType="phone-pad"
              error={errors.patientPhone}
            />

            <Text style={styles.label}>Test Type</Text>
            <View style={styles.chipGroup}>
              {TEST_TYPES.map((type) => {
                const active = form.testType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => updateField('testType', type)}
                    style={[styles.chip, active ? styles.chipActive : null]}
                  >
                    <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.row}>
              <AppTextInput
                label="Collection Date"
                value={form.collectionDate}
                onChangeText={(t) => updateField('collectionDate', t)}
                placeholder="YYYY-MM-DD"
                style={styles.half}
                error={errors.collectionDate}
              />
              <AppTextInput
                label="Collection Time"
                value={form.collectionTime}
                onChangeText={(t) => updateField('collectionTime', t)}
                placeholder="HH:MM"
                style={styles.half}
                error={errors.collectionTime}
              />
            </View>

            <Text style={styles.label}>Sample Priority</Text>
            <View style={styles.chipGroup}>
              {PRIORITIES.map((p) => {
                const active = form.priority === p;
                return (
                  <TouchableOpacity
                    key={p}
                    onPress={() => updateField('priority', p)}
                    style={[styles.chip, active ? styles.chipActive : null]}
                  >
                    <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
                      {p}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <AppTextInput
              label="Additional Notes"
              value={form.notes}
              onChangeText={(t) => updateField('notes', t)}
              placeholder="Optional instructions or clinical notes"
              multiline
              numberOfLines={3}
            />

            <AppButton
              title="Register Sample"
              onPress={handleSave}
              loading={loading}
              icon="checkmark-circle-outline"
            />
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
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    marginBottom: 8,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: fontWeights.medium,
  },
  chipTextActive: {
    color: colors.primary,
    fontWeight: fontWeights.bold,
  },
});
