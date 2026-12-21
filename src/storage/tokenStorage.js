import * as Keychain from 'react-native-keychain';

const TOKEN_SERVICE = 'com.thevedika.auth';

export const saveTokens = async (token, refreshToken) => {
  await Keychain.setGenericPassword(
    'vedika-session',
    JSON.stringify({ token, refreshToken }),
    { service: TOKEN_SERVICE },
  );
};

export const getTokens = async () => {
  const credentials = await Keychain.getGenericPassword({ service: TOKEN_SERVICE });
  if (!credentials) return null;
  try {
    return JSON.parse(credentials.password);
  } catch {
    return null;
  }
};

export const clearTokens = async () => {
  await Keychain.resetGenericPassword({ service: TOKEN_SERVICE });
};
