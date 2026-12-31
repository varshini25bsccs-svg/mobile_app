import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { SampleProvider } from './src/context/SampleContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <SampleProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </SampleProvider>
    </AuthProvider>
  );
}
