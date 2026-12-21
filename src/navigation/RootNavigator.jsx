import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import AuthNavigator from './AuthNavigator';
import UserTabNavigator from './UserTabNavigator';
import { clearTokens, getTokens, saveTokens } from '../storage/tokenStorage';
import { hasCompletedOnboarding, markOnboardingCompleted } from '../storage/onboardingStorage';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import api from '../api/api';

export default function RootNavigator() {
  const [user, setUser] = useState(null);
  const [checkingStartup, setCheckingStartup] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const restoreSession = async () => {
    try {
      const tokens = await getTokens();
      if (!tokens?.token || !tokens?.refreshToken) return;

      const refreshed = await api.post('/auth/token/refresh', {
        refreshToken: tokens.refreshToken,
      });
      const data = refreshed.data;
      if (data?.token && data?.refreshToken) {
        await saveTokens(data.token, data.refreshToken);
        setUser(data.user || null);
      } else {
        await clearTokens();
      }
    } catch {
      await clearTokens();
    }
  };

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        const completed = await hasCompletedOnboarding();
        if (!mounted) return;

        if (!completed) {
          setShowOnboarding(true);
          return;
        }

        await restoreSession();
      } finally {
        if (mounted) setCheckingStartup(false);
      }
    };

    initialize();
    return () => {
      mounted = false;
    };
  }, []);

  const handleOnboardingComplete = async () => {
    await markOnboardingCompleted();
    setShowOnboarding(false);
    setCheckingStartup(true);
    await restoreSession();
    setCheckingStartup(false);
  };

  const handleLoginSuccess = data => setUser(data.user || data);

  const handleLogout = async () => {
    try {
      const tokens = await getTokens();
      if (tokens?.refreshToken) {
        await api.post('/auth/logout', { refreshToken: tokens.refreshToken });
      }
    } catch {
      // Local logout still proceeds if the server is unavailable.
    } finally {
      await clearTokens();
      setUser(null);
    }
  };

  const role = String(user?.role || '').toUpperCase();
  let content;

  if (checkingStartup) {
    content = (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#526447" />
        <Text style={styles.text}>Loading Vedika...</Text>
      </View>
    );
  } else if (showOnboarding) {
    content = <OnboardingScreen onComplete={handleOnboardingComplete} />;
  } else if (!user) {
    content = <AuthNavigator onLoginSuccess={handleLoginSuccess} />;
  } else if (['CUSTOMER', 'ROLE_CUSTOMER', 'ROLE_USER'].includes(role)) {
    content = <UserTabNavigator user={user} onLogout={handleLogout} />;
  } else {
    content = (
      <View style={styles.loading}>
        <Text style={styles.text}>This application is for customer accounts.</Text>
        <Text onPress={handleLogout} style={styles.link}>Logout</Text>
      </View>
    );
  }

  return <NavigationContainer>{content}</NavigationContainer>;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F7F2',
    padding: 24,
  },
  text: {
    marginTop: 12,
    color: '#526447',
    fontSize: 15,
    textAlign: 'center',
  },
  link: {
    marginTop: 20,
    color: '#526447',
    fontWeight: '800',
  },
});
