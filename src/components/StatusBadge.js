import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { borderRadius, colors, fontSizes, fontWeights } from '../theme';

const STATUS_MAP = {
  Registered: { bg: colors.infoLight, text: colors.info },
  Processing: { bg: colors.primaryLight, text: colors.primary },
  Delayed: { bg: colors.dangerLight, text: colors.danger },
  'Awaiting Verification': { bg: colors.warningLight, text: colors.warning },
  'Pending Verification': { bg: colors.warningLight, text: colors.warning },
  Verified: { bg: colors.secondaryLight, text: colors.secondary },
  Approved: { bg: colors.successLight, text: colors.success },
  Completed: { bg: colors.successLight, text: colors.success },
  Rejected: { bg: colors.dangerLight, text: colors.danger },
  STAT: { bg: colors.dangerLight, text: colors.danger },
  Urgent: { bg: colors.warningLight, text: colors.warning },
  Normal: { bg: colors.divider, text: colors.textSecondary },
};

export default function StatusBadge({ label, style }) {
  const palette = STATUS_MAP[label] || {
    bg: colors.divider,
    text: colors.textSecondary,
  };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
});
