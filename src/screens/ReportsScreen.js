import React from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import AppButton from '../components/AppButton';
import StatusBadge from '../components/StatusBadge';
import { useSamples } from '../context/SampleContext';
import { generateAndShareReportPdf } from '../services/reportService';
import { formatDate } from '../utils/dateUtils';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

export default function ReportsScreen({ navigation }) {
  const { samples, results } = useSamples();

  const handleDownload = async (sample, result) => {
    try {
      await generateAndShareReportPdf({ sample, result });
    } catch (err) {
      Alert.alert('Report Error', err.message);
    }
  };

  const items = results.map((result) => ({
    result,
    sample: samples.find((s) => s.sampleId === result.sampleId),
  })).filter((entry) => Boolean(entry.sample));

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.result.id}
        contentContainerStyle={styles.list}
        renderItem={({ item: { sample, result } }) => {
          const isApproved = result.status === 'Approved';
          return (
            <Card style={styles.card}>
              <View style={styles.topRow}>
                <Text style={styles.sampleId}>{sample.sampleId}</Text>
                <StatusBadge label={result.status} />
              </View>
              <Text style={styles.patient}>{sample.patientName}</Text>
              <Text style={styles.meta}>
                {result.testName}: {result.resultValue} {result.unit}
              </Text>
              <Text style={styles.date}>Test Date: {formatDate(result.testDate)}</Text>

              <View style={styles.actions}>
                {isApproved ? (
                  <AppButton
                    title="Download PDF"
                    icon="download-outline"
                    onPress={() => handleDownload(sample, result)}
                  />
                ) : (
                  <AppButton
                    title="Review & Verify"
                    variant="secondary"
                    icon="shield-checkmark-outline"
                    onPress={() =>
                      navigation.navigate('ResultVerification', {
                        sampleId: sample.sampleId,
                      })
                    }
                  />
                )}
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No diagnostic reports available yet.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg, gap: spacing.md },
  card: { padding: spacing.md },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sampleId: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  patient: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  meta: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  date: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  actions: { marginTop: spacing.md },
  empty: { alignItems: 'center', paddingVertical: 64 },
  emptyText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});
