import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '../theme';

export default function BarcodeDisplay({
  value,
  sampleId,
  size = 140,
  onPrint,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.qrWrapper}>
        <QRCode
          value={String(value || sampleId || 'LABLINK')}
          size={size}
          color={colors.text}
          backgroundColor={colors.white}
        />
      </View>
      <Text style={styles.barcodeText}>{value}</Text>
      {sampleId ? <Text style={styles.sampleId}>{sampleId}</Text> : null}
      {onPrint ? (
        <TouchableOpacity style={styles.printBtn} onPress={onPrint}>
          <Ionicons name="print-outline" size={16} color={colors.primary} />
          <Text style={styles.printText}>Print Barcode Label</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  qrWrapper: {
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  barcodeText: {
    marginTop: spacing.sm,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    letterSpacing: 1.5,
    color: colors.text,
  },
  sampleId: {
    marginTop: 2,
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
  },
  printBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.primaryLight,
  },
  printText: {
    marginLeft: 6,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    color: colors.primary,
  },
});
