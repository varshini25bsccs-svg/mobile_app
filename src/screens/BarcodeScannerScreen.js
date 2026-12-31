import React, { useRef, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useSamples } from '../context/SampleContext';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '../theme';

export default function BarcodeScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const { findSampleByCode } = useSamples();
  const [torch, setTorch] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const scanLockRef = useRef(false);

  const handleLookup = (code) => {
    const match = findSampleByCode(code);
    if (match) {
      Alert.alert('Sample Found', `Opening ${match.sampleId}`, [
        {
          text: 'OK',
          onPress: () => {
            scanLockRef.current = false;
            navigation.replace('SampleDetails', { sampleId: match.sampleId });
          },
        },
      ]);
    } else {
      Alert.alert('Invalid Barcode', `No sample matched code: ${code}`, [
        {
          text: 'Try Again',
          onPress: () => {
            scanLockRef.current = false;
          },
        },
      ]);
    }
  };

  const handleBarCodeScanned = ({ data }) => {
    if (scanLockRef.current) return;
    scanLockRef.current = true;
    handleLookup(data);
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.infoText}>Checking camera permission...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {permission.granted ? (
        <View style={styles.cameraContainer}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            enableTorch={torch}
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'code128', 'code39', 'ean13', 'ean8'],
            }}
            onBarcodeScanned={handleBarCodeScanned}
          />
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.scanHint}>Align sample barcode or QR code inside the frame</Text>
            <TouchableOpacity
              style={styles.torchBtn}
              onPress={() => setTorch((t) => !t)}
            >
              <Ionicons
                name={torch ? 'flash' : 'flash-outline'}
                size={22}
                color={colors.white}
              />
              <Text style={styles.torchText}>{torch ? 'Flash On' : 'Flash Off'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.permissionBox}>
          <Ionicons name="camera-outline" size={48} color={colors.primary} />
          <Text style={styles.permTitle}>Camera Permission Required</Text>
          <Text style={styles.permText}>
            Allow camera access to scan sample barcodes and QR codes.
          </Text>
          <AppButton title="Grant Camera Permission" onPress={requestPermission} />
        </View>
      )}

      <View style={styles.manualBox}>
        <AppTextInput
          label="Manual Sample ID / Barcode Search"
          value={manualCode}
          onChangeText={setManualCode}
          placeholder="e.g. LL-261231-0001"
          autoCapitalize="characters"
        />
        <AppButton
          title="Find Sample"
          icon="search-outline"
          onPress={() => handleLookup(manualCode)}
          disabled={!manualCode.trim()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  infoText: { fontSize: fontSizes.md, color: colors.textSecondary },
  cameraContainer: { flex: 1, overflow: 'hidden', backgroundColor: colors.black },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  scanFrame: {
    width: 240,
    height: 180,
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: borderRadius.md,
  },
  scanHint: {
    color: colors.white,
    marginTop: spacing.md,
    fontSize: fontSizes.sm,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  torchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    backgroundColor: 'rgba(15,23,42,0.7)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  torchText: {
    color: colors.white,
    marginLeft: 6,
    fontWeight: fontWeights.semibold,
  },
  permissionBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  permTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  permText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  manualBox: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
