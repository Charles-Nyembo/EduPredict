import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const base: ExpoConfig = { ...config, name: config.name ?? 'EduPredict', slug: config.slug ?? 'EduPredict' };
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  if (!iosClientId) return base;
  if (!iosClientId.endsWith('.apps.googleusercontent.com')) {
    throw new Error('Identifiant client OAuth Google iOS incorrect.');
  }

  return {
    ...base,
    plugins: [
      ...(config.plugins ?? []),
      ['@react-native-google-signin/google-signin', {
        iosUrlScheme: iosClientId.split('.').reverse().join('.'),
      }],
    ],
  };
};
