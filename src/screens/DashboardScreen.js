import React from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { useSamples } from '../context/SampleContext';
import { getTodayDisplay } from '../utils/dateUtils';
import {
  borderRadius,
  colors,
  fontSizes,
  fontWeights,
  shadows,
  spacing,
} from '../theme';

function StatCard({ label, value, color, bg, icon }) {
  return (
    <View style={[styles.statCard, { backgroundColor: bg }]}>
      <View style={styles.statTop}>
        <Ionicons name={icon} size={20} color={color} />
        <Text style={[styles.statValue, { color }]}>{value}</Text>
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({ label, icon, color, onPress }) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.actionIcon, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { stats, alerts } = useSamples();

  const handleLogout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to log out of LabLink?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.greeting}>
              Welcome, {user?.fullName || 'Staff Member'}
            </Text>
            <Text style={styles.date}>{getTodayDisplay()}</Text>
            <Text style={styles.role}>{user?.role || 'Laboratory Staff'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => navigation.navigate('Alerts')}
            >
              <Ionicons name="notifications-outline" size={22} color={colors.text} />
              {alerts.some((a) => a.type === 'delayed') ? (
                <View style={styles.alertDot} />
              ) : null}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={22} color={colors.danger} />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Laboratory Overview</Text>
        <View style={styles.statsGrid}>
          <StatCard
            label="Total Samples"
            value={stats.total}
            color={colors.primary}
            bg={colors.primaryLight}
            icon="flask-outline"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            color={colors.info}
            bg={colors.infoLight}
            icon="sync-outline"
          />
          <StatCard
            label="Delayed Samples"
            value={stats.delayed}
            color={colors.danger}
            bg={colors.dangerLight}
            icon="alert-circle-outline"
          />
          <StatCard
            label="Awaiting Verify"
            value={stats.awaitingVerification}
            color={colors.warning}
            bg={colors.warningLight}
            icon="time-outline"
          />
          <StatCard
            label="Verified Reports"
            value={stats.verified}
            color={colors.secondary}
            bg={colors.secondaryLight}
            icon="shield-checkmark-outline"
          />
          <StatCard
            label="Delivered"
            value={stats.delivered}
            color={colors.success}
            bg={colors.successLight}
            icon="checkmark-done-outline"
          />
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Card style={styles.actionsCard}>
          <View style={styles.actionsGrid}>
            <QuickAction
              label="Register Sample"
              icon="add-circle-outline"
              color={colors.primary}
              onPress={() => navigation.navigate('AddSample')}
            />
            <QuickAction
              label="Scan Barcode"
              icon="qr-code-outline"
              color={colors.secondary}
              onPress={() => navigation.navigate('BarcodeScanner')}
            />
            <QuickAction
              label="View Samples"
              icon="list-outline"
              color={colors.info}
              onPress={() => navigation.navigate('SamplesTab')}
            />
            <QuickAction
              label="Enter Results"
              icon="create-outline"
              color={colors.warning}
              onPress={() => navigation.navigate('SamplesTab')}
            />
            <QuickAction
              label="View Reports"
              icon="document-text-outline"
              color={colors.success}
              onPress={() => navigation.navigate('ReportsTab')}
            />
            <QuickAction
              label="Delay Alerts"
              icon="notifications-outline"
              color={colors.danger}
              onPress={() => navigation.navigate('Alerts')}
            />
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  date: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  role: {
    fontSize: fontSizes.xs,
    color: colors.primary,
    fontWeight: fontWeights.semibold,
    marginTop: 2,
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  alertDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
  },
  sectionTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  statCard: {
    width: '47%',
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    ...shadows.sm,
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
  },
  statLabel: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
  actionsCard: { padding: spacing.md },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionBtn: {
    width: '32%',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.text,
    textAlign: 'center',
  },
});
