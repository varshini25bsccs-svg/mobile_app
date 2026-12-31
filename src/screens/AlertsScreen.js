import React from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import { useSamples } from '../context/SampleContext';
import { colors, fontSizes, fontWeights, spacing } from '../theme';

const SEVERITY_COLORS = {
  danger: { border: colors.danger, bg: colors.dangerLight, text: colors.danger, icon: 'alert-circle' },
  warning: { border: colors.warning, bg: colors.warningLight, text: colors.warning, icon: 'time' },
  success: { border: colors.success, bg: colors.successLight, text: colors.success, icon: 'checkmark-circle' },
};

export default function AlertsScreen({ navigation }) {
  const { alerts } = useSamples();

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const palette = SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.warning;
          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('SampleDetails', { sampleId: item.sampleId })
              }
            >
              <Card
                style={[
                  styles.card,
                  { borderLeftWidth: 4, borderLeftColor: palette.border },
                ]}
              >
                <View style={styles.row}>
                  <Ionicons name={palette.icon} size={22} color={palette.text} />
                  <Text style={[styles.badge, { color: palette.text }]}>
                    {item.delayDuration}
                  </Text>
                </View>
                <Text style={styles.sampleId}>{item.sampleId}</Text>
                <Text style={styles.meta}>
                  {item.testType} • {item.currentStage}
                </Text>
                <Text style={styles.meta}>
                  Ref: {item.patientReference} • Tech: {item.technicianName}
                </Text>
              </Card>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No active delay alerts.</Text>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  badge: { fontSize: fontSizes.xs, fontWeight: fontWeights.bold },
  sampleId: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  meta: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  empty: { alignItems: 'center', paddingVertical: 64 },
  emptyText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
});
