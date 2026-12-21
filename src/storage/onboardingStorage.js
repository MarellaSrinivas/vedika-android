import * as Keychain from 'react-native-keychain';

const ONBOARDING_SERVICE = 'com.thevedika.onboarding';

export const hasCompletedOnboarding = async () => {
  const credentials = await Keychain.getGenericPassword({ service: ONBOARDING_SERVICE });
  return credentials?.password === 'completed';
};

export const markOnboardingCompleted = async () => {
  await Keychain.setGenericPassword('vedika-onboarding', 'completed', {
    service: ONBOARDING_SERVICE,
  });
};
