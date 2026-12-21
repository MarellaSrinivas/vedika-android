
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


export default function LoginScreen({
  onLoginSuccess,
  onRegisterPress,
}) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Google Play reviewer credentials
const REVIEWER_PHONE = '8297159220';
const REVIEWER_OTP = '260895';

  // SEND OTP
  const sendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post('/auth/otp/send', {
        phone: phone.trim(),
        purpose: 'LOGIN',
      });

      setOtpSent(true);

      Alert.alert(
        'OTP sent',
        'Please check your registered mobile number.',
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

  // VERIFY OTP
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
        purpose: 'LOGIN',
      });

      const data = response.data;

      if (!data?.token || !data?.refreshToken || !data?.user) {
        throw new Error(
          'The server returned an incomplete authentication response.',
        );
      }

      if (
        !['CUSTOMER', 'ROLE_CUSTOMER'].includes(
          String(data.user.role).toUpperCase(),
        )
      ) {
        throw new Error(
          'This app is for customers. Please use a customer account.',
        );
      }

      await saveTokens(data.token, data.refreshToken);

      onLoginSuccess?.(data);
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.message ||
          'OTP verification failed.',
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

  // GOOGLE PLAY REVIEWER LOGIN
const handleReviewerLogin = async () => {
  setLoading(true);
  setError('');

  try {
    const response = await api.post('/auth/reviewer/login', {
      phone: REVIEWER_PHONE,
      otp: REVIEWER_OTP,
    });

    const data = response.data;

    if (!data?.token || !data?.refreshToken || !data?.user) {
      throw new Error(
        'The server returned an incomplete authentication response.',
      );
    }

    if (
      !['CUSTOMER', 'ROLE_CUSTOMER'].includes(
        String(data.user.role).toUpperCase(),
      )
    ) {
      throw new Error(
        'Reviewer login must use a customer account.',
      );
    }

    await saveTokens(data.token, data.refreshToken);

    onLoginSuccess?.(data);
  } catch (e) {
    setError(
      e.response?.data?.message ||
        e.message ||
        'Google Play reviewer login failed.',
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' :  'height'}
      enabled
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
  showsVerticalScrollIndicator={false}
  automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
>
        {/* TOP BRANDING SECTION */}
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

        {/* WHITE LOGIN SECTION */}
        <View style={styles.loginContainer}>
          <View style={styles.formContent}>

            <Text style={styles.heading}>
              {otpSent ? 'Verify your number' : 'Welcome back'}
            </Text>

            <Text style={styles.subtitle}>
              {otpSent
                ? `Enter the OTP sent to +91 ${phone}`
                : 'Sign in to discover and book your perfect getaway.'}
            </Text>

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
                placeholder="10-digit mobile number"
                placeholderTextColor="#929892"
                value={phone}
                onChangeText={handlePhoneChange}
                keyboardType="phone-pad"
                maxLength={10}
                editable={!loading && !otpSent}
              />
            </View>

            {/* OTP INPUT */}
            {otpSent && (
              <>
                <Text style={styles.label}>
                  6-digit OTP
                </Text>

                <TextInput
                  style={[
                    styles.otpInput,
                    error && styles.inputError,
                  ]}
                  placeholder="Enter OTP"
                  placeholderTextColor="#929892"
                  value={otp}
                  onChangeText={value => {
                    setOtp(value.replace(/\D/g, '').slice(0, 6));
                    setError('');
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  editable={!loading}
                />
              </>
            )}

            {/* ERROR MESSAGE */}
            {!!error && (
              <Text style={styles.errorText}>
                {error}
              </Text>
            )}

            {/* CONTINUE / VERIFY BUTTON */}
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
                    {otpSent ? 'VERIFY & CONTINUE' : 'Continue'}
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

            {/* GOOGLE PLAY REVIEWER LOGIN */}
<Pressable
  style={({ pressed }) => [
    styles.reviewerButton,
    loading && styles.disabledButton,
    pressed && !loading && styles.pressedButton,
  ]}
  onPress={handleReviewerLogin}
  disabled={loading}
>
  {loading ? (
    <ActivityIndicator color={GREEN} />
  ) : (
    <Text style={styles.reviewerText}>
      Google Play Reviewer Login
    </Text>
  )}
</Pressable>

            {/* REGISTER LINK */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>
                New to Vedika?{' '}
              </Text>

              <Pressable onPress={onRegisterPress}>
                <Text style={styles.registerLink}>
                  Create account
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
    backgroundColor: CREAM,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
  },

  // HEADER
  header: {
    height: 400,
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
    width: 250,
    height: 250,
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

  // WHITE LOGIN SECTION
loginContainer: {
  flexGrow: 1,
  minHeight: 430,
  backgroundColor: '#FFFFFF',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  marginTop: -20,
  paddingHorizontal: 17,
  paddingTop: 30,
  paddingBottom: 24,
  justifyContent: 'flex-start',
},

  formContent: {
    width: '100%',
  },

  // HEADING
  heading: {
    color: '#102D23',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  subtitle: {
    color: '#515B55',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    marginBottom: 20,
  },

  // INPUT LABEL
  label: {
    color: '#263C31',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 7,
    marginTop: 5,
  },

  // PHONE INPUT
  phoneInputContainer: {
    height: 49,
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

  // OTP INPUT
  otpInput: {
    height: 49,
    borderWidth: 1,
    borderColor: '#D5DCD7',
    borderRadius: 13,
    paddingHorizontal: 14,
    color: '#263C31',
    fontSize: 14,
    backgroundColor: '#FFFFFF',
    letterSpacing: 3,
  },

  inputError: {
    borderColor: '#D92D20',
  },

  errorText: {
    color: '#B42318',
    fontSize: 12,
    marginTop: 9,
  },

  // CONTINUE BUTTON
  continueButton: {
    height: 49,
    backgroundColor: GREEN,
    borderRadius: 28,
    marginTop: 14,
    paddingHorizontal: 17,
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

  // REGISTER
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },

  registerText: {
    color: '#646D67',
    fontSize: 12,
  },

  registerLink: {
    color: GREEN,
    fontSize: 12,
    fontWeight: '800',
  },


  reviewerButton: {
  height: 46,
  borderWidth: 1,
  borderColor: '#1E3B30',
  borderRadius: 25,
  marginTop: 14,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#FFFFFF',
},

reviewerText: {
  color: '#1E3B30',
  fontSize: 12,
  fontWeight: '700',
},
});
