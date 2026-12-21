
import React, { useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import api from '../../api/api';
import { saveTokens } from '../../storage/tokenStorage';

const GREEN = '#1E3B30';
const DARK_GREEN = '#003D27';
const LIGHT_GREEN = '#174B36';
const CREAM = '#F5F5F2';

export default function RegisterScreen({
  onRegisterSuccess,
  onLoginPress,
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // SEND OTP
  const sendOtp = async () => {
    if (fullName.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }

    if (
      email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      setError('Enter a valid email address.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/auth/otp/send', {
        phone: phone.trim(),
        purpose: 'REGISTER',
      });

      setOtpSent(true);

      Alert.alert(
        'OTP sent',
        'Please verify your mobile number to create your account.',
      );
    } catch (e) {
      setError(
        e.response?.data?.message ||
          'Unable to send OTP. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  // VERIFY OTP AND REGISTER
  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/otp/verify', {
        phone: phone.trim(),
        otp: otp.trim(),
        purpose: 'REGISTER',
        fullName: fullName.trim(),
        email: email.trim() || null,
      });

      const data = response.data;

      if (!data?.token || !data?.refreshToken || !data?.user) {
        throw new Error('Incomplete registration response.');
      }

      await saveTokens(data.token, data.refreshToken);

      onRegisterSuccess?.(data);
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.message ||
          'Registration failed.',
      );
    } finally {
      setLoading(false);
    }
  };

  // PHONE NUMBER CHANGE
  const handlePhoneChange = value => {
    setPhone(value.replace(/\D/g, '').slice(0, 10));
    setOtpSent(false);
    setOtp('');
    setError('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      enabled={Platform.OS === 'ios'}
    >
      <StatusBar
        backgroundColor={DARK_GREEN}
        barStyle="light-content"
      />

<ScrollView
  style={styles.scroll}
  contentContainerStyle={styles.scrollContent}
  keyboardShouldPersistTaps="handled"
  keyboardDismissMode="on-drag"
  showsVerticalScrollIndicator={true}
  nestedScrollEnabled={true}
  automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
>
        {/* BRAND HEADER */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.logoBox}>
              <Image
                source={require('../../../assets/vedika-logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
                accessibilityLabel="Vedika logo"
              />
            </View>
          </View>
        </View>

        {/* WHITE REGISTRATION SECTION */}
        <View style={styles.registerContainer}>

          <View style={styles.formContent}>

            {/* BACK TO LOGIN */}
            <Pressable
              onPress={onLoginPress}
              disabled={loading}
              style={styles.backButton}
            >
              <Text style={styles.backText}>
                ‹  Back to login
              </Text>
            </Pressable>

            {/* HEADING */}
            <Text style={styles.heading}>
              {otpSent ? 'Verify your number' : 'Create account'}
            </Text>

            <Text style={styles.subtitle}>
              {otpSent
                ? `Enter the OTP sent to +91 ${phone}`
                : 'Join Vedika and start planning your special moments.'}
            </Text>

            {/* FULL NAME */}
            <Text style={styles.label}>
              Full name
            </Text>

            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={value => {
                setFullName(value);
                setError('');
              }}
              placeholder="Your full name"
              placeholderTextColor="#929892"
              autoCapitalize="words"
              editable={!loading && !otpSent}
            />

            {/* EMAIL */}
            <Text style={styles.label}>
              Email address (optional)
            </Text>

            <TextInput
              style={styles.input}
              value={email}
              onChangeText={value => {
                setEmail(value);
                setError('');
              }}
              placeholder="you@example.com"
              placeholderTextColor="#929892"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading && !otpSent}
            />

            {/* MOBILE NUMBER */}
            <Text style={styles.label}>
              Mobile number
            </Text>

            <View
              style={[
                styles.phoneInputContainer,
                error && !otpSent && styles.inputError,
              ]}
            >
              <View style={styles.countryCode}>
                <Text style={styles.flag}>🇮🇳</Text>

                <Text style={styles.countryText}>
                  +91
                </Text>
              </View>

              <View style={styles.inputDivider} />

              <TextInput
                style={styles.phoneInput}
                value={phone}
                onChangeText={handlePhoneChange}
                placeholder="10-digit mobile number"
                placeholderTextColor="#929892"
                keyboardType="phone-pad"
                maxLength={10}
                editable={!loading && !otpSent}
              />
            </View>

            {/* OTP */}
            {otpSent && (
              <>
                <Text style={styles.label}>
                  6-digit OTP
                </Text>

                <TextInput
                  style={[
                    styles.input,
                    styles.otpInput,
                    error && styles.inputError,
                  ]}
                  value={otp}
                  onChangeText={value => {
                    setOtp(value.replace(/\D/g, '').slice(0, 6));
                    setError('');
                  }}
                  placeholder="Enter OTP"
                  placeholderTextColor="#929892"
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!loading}
                />
              </>
            )}

            {/* ERROR */}
            {!!error && (
              <Text style={styles.errorText}>
                {error}
              </Text>
            )}

            {/* MAIN BUTTON */}
            <Pressable
              style={({ pressed }) => [
                styles.continueButton,
                loading && styles.disabledButton,
                pressed && !loading && styles.pressedButton,
              ]}
              onPress={otpSent ? verifyOtp : sendOtp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.continueText}>
                    {otpSent
                      ? 'VERIFY & CREATE ACCOUNT'
                      : 'CREATE ACCOUNT'}
                  </Text>

                  <Text style={styles.arrow}>
                    →
                  </Text>
                </>
              )}
            </Pressable>

            {/* RESEND OTP */}
            {otpSent && (
              <Pressable
                onPress={sendOtp}
                disabled={loading}
                style={styles.resendContainer}
              >
                <Text style={styles.resendText}>
                  Resend OTP
                </Text>
              </Pressable>
            )}

            {/* LOGIN LINK */}
            <View style={styles.loginLinkContainer}>
              <Text style={styles.loginLinkText}>
                Already have an account?{' '}
              </Text>

              <Pressable onPress={onLoginPress}>
                <Text style={styles.loginLink}>
                  Sign in
                </Text>
              </Pressable>
            </View>

          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// STYLES
const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#F5F5F2',
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  // HEADER
  header: {
    height: 220,
    backgroundColor: DARK_GREEN,
    justifyContent: 'center',
    alignItems: 'center',
  },

  brandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // LOGO
  logoBox: {
    width: 125,
    height: 125,
    borderRadius: 30,
    backgroundColor: LIGHT_GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    overflow: 'hidden',
  },

  logoImage: {
    width: '100%',
    height: '100%',
  },

  // WHITE REGISTER SECTION
  registerContainer: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -22,
    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 30,
  },

  formContent: {
    width: '100%',
  },

  // BACK BUTTON
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    paddingVertical: 4,
  },

  backText: {
    color: GREEN,
    fontSize: 13,
    fontWeight: '700',
  },

  // HEADING
  heading: {
    color: '#102D23',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  subtitle: {
    color: '#515B55',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    marginBottom: 15,
  },

  // LABELS
  label: {
    color: '#263C31',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 7,
    marginTop: 12,
  },

  // TEXT INPUT
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D5DCD7',
    borderRadius: 13,
    paddingHorizontal: 13,
    color: '#263C31',
    fontSize: 13,
    backgroundColor: '#FFFFFF',
  },

  // PHONE INPUT
  phoneInputContainer: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D5DCD7',
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    backgroundColor: '#FFFFFF',
  },

  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 11,
  },

  flag: {
    fontSize: 16,
  },

  countryText: {
    color: '#283B31',
    fontSize: 12,
    fontWeight: '600',
  },

  inputDivider: {
    width: 1,
    height: 23,
    backgroundColor: '#D5DCD7',
  },

  phoneInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 11,
    color: '#263C31',
    fontSize: 13,
  },

  otpInput: {
    letterSpacing: 3,
  },

  inputError: {
    borderColor: '#D92D20',
  },

  // ERROR
  errorText: {
    color: '#B42318',
    fontSize: 12,
    marginTop: 9,
  },

  // BUTTON
  continueButton: {
    height: 52,
    backgroundColor: GREEN,
    borderRadius: 28,
    marginTop: 20,
    paddingHorizontal: 19,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  continueText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  arrow: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 25,
  },

  disabledButton: {
    opacity: 0.65,
  },

  pressedButton: {
    opacity: 0.82,
  },

  // RESEND OTP
  resendContainer: {
    alignSelf: 'center',
    paddingVertical: 12,
  },

  resendText: {
    color: GREEN,
    fontSize: 12,
    fontWeight: '700',
  },

  // LOGIN LINK
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
  },

  loginLinkText: {
    color: '#646D67',
    fontSize: 12,
  },

  loginLink: {
    color: GREEN,
    fontSize: 12,
    fontWeight: '800',
  },

});
