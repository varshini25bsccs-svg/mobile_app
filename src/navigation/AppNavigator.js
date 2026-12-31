import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PatientAuthScreen from '../screens/PatientAuthScreen';
import PatientDashboardScreen from '../screens/PatientDashboardScreen';

import DashboardScreen from '../screens/DashboardScreen';
import SamplesScreen from '../screens/SamplesScreen';
import AddSampleScreen from '../screens/AddSampleScreen';
import SampleDetailsScreen from '../screens/SampleDetailsScreen';
import BarcodeScannerScreen from '../screens/BarcodeScannerScreen';
import ResultEntryScreen from '../screens/ResultEntryScreen';
import ResultVerificationScreen from '../screens/ResultVerificationScreen';
import ReportsScreen from '../screens/ReportsScreen';
import AlertsScreen from '../screens/AlertsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';

const AuthStack = createNativeStackNavigator();
const AppStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <AuthStack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{ headerShown: false }}
      />
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: 'Staff Login' }}
      />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: 'Register Staff' }}
      />
      <AuthStack.Screen
        name="PatientAuth"
        component={PatientAuthScreen}
        options={{ title: 'Patient Portal' }}
      />
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.text,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 6,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'DashboardTab') iconName = 'grid-outline';
          else if (route.name === 'SamplesTab') iconName = 'flask-outline';
          else if (route.name === 'ReportsTab') iconName = 'document-text-outline';
          else if (route.name === 'ProfileTab') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{ title: 'Dashboard', headerShown: false }}
      />
      <Tab.Screen
        name="SamplesTab"
        component={SamplesScreen}
        options={{ title: 'Samples' }}
      />
      <Tab.Screen
        name="ReportsTab"
        component={ReportsScreen}
        options={{ title: 'Reports' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

function StaffNavigator() {
  return (
    <AppStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.text,
      }}
    >
      <AppStack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="AddSample"
        component={AddSampleScreen}
        options={{ title: 'Register Sample' }}
      />
      <AppStack.Screen
        name="SampleDetails"
        component={SampleDetailsScreen}
        options={{ title: 'Sample Details' }}
      />
      <AppStack.Screen
        name="BarcodeScanner"
        component={BarcodeScannerScreen}
        options={{ title: 'Scan Barcode' }}
      />
      <AppStack.Screen
        name="ResultEntry"
        component={ResultEntryScreen}
        options={{ title: 'Enter Test Results' }}
      />
      <AppStack.Screen
        name="ResultVerification"
        component={ResultVerificationScreen}
        options={{ title: 'Verify Result' }}
      />
      <AppStack.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{ title: 'Delay Alerts & Notifications' }}
      />
      <AppStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings & Security' }}
      />
    </AppStack.Navigator>
  );
}

function PatientNavigator() {
  return (
    <AppStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.white },
        headerTintColor: colors.text,
      }}
    >
      <AppStack.Screen
        name="PatientDashboard"
        component={PatientDashboardScreen}
        options={{ headerShown: false }}
      />
    </AppStack.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isPatient, initializing } = useAuth();

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : isPatient ? (
        <PatientNavigator />
      ) : (
        <StaffNavigator />
      )}
    </NavigationContainer>
  );
}
