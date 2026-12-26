import Constants, { ExecutionEnvironment } from 'expo-constants';
import { GithubAuthProvider, GoogleAuthProvider, signInWithCredential, type Auth } from 'firebase/auth';
import { Platform } from 'react-native';

export function changerModeWeb(_connecte: boolean) {
  return false;
}

export async function connecterGoogle(auth: Auth) {
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    throw new Error('Google nécessite une version Android ou iOS installée d’EduPredict. Dans Expo Go, utilisez GitHub ou le courriel.');
  }
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  if (Platform.OS === 'ios' && !iosClientId) {
    throw new Error('La connexion Google doit être configurée pour cette version iOS.');
  }
  // Le module natif ne doit pas être chargé au démarrage dans Expo Go.
  const { GoogleSignin } = await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({
    webClientId: '679375572000-ivlc1vb343gvsn0pfckahac4fdp2lbls.apps.googleusercontent.com',
    iosClientId,
  });
  if (!await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true })) {
    throw new Error('Les services Google Play sont indisponibles sur cet appareil.');
  }
  const result = await GoogleSignin.signIn();
  if (result.type === 'cancelled') return;
  if (!result.data.idToken) throw new Error('Google n’a pas transmis de jeton d’identité.');
  await signInWithCredential(auth, GoogleAuthProvider.credential(result.data.idToken));
}

type ReponseGithub = {
  user_code?: string;
  device_code?: string;
  interval?: number;
  expires_in?: number;
  access_token?: string;
  error?: string;
};

async function demanderGithub(path: string, params: Record<string, string>, signal: AbortSignal): Promise<ReponseGithub> {
  const response = await fetch('https://github.com/login/' + path, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
    signal,
  });
  if (response.status === 404) throw new Error('GitHub ne reconnaît pas l’application EduPredict. Vérifiez le Client ID OAuth enregistré dans Firebase.');
  if (!response.ok) throw new Error('GitHub est inaccessible. Réessayez dans quelques instants.');
  return response.json();
}

// Réutiliser l’identifiant public de la même application OAuth que Firebase Web.
async function clientGithub(auth: Auth, signal: AbortSignal) {
  const { apiKey, authDomain } = auth.app.options;
  const response = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=' + apiKey, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ providerId: 'github.com', continueUri: 'https://' + authDomain + '/__/auth/handler' }),
    signal,
  });
  const data = await response.json();
  const uri = data.authUri && new URL(data.authUri);
  const id = uri && uri.origin === 'https://github.com' && uri.searchParams.get('client_id');
  if (!id) throw new Error('Vérifiez le fournisseur GitHub dans Firebase Authentication.');
  return id as string;
}

export async function connecterGithub(auth: Auth, afficherCode: (code: string) => void, signal: AbortSignal) {
  const clientId = await clientGithub(auth, signal);
  const device = await demanderGithub('device/code', { client_id: clientId, scope: 'user:email' }, signal);
  if (!device.user_code || !device.device_code || !device.expires_in) {
    throw new Error('Vérifiez le Client ID GitHub dans Firebase et activez « Enable Device Flow » sur GitHub.');
  }
  if (signal.aborted) return;
  afficherCode(device.user_code);
  const expiration = Date.now() + device.expires_in * 1000;
  let interval = device.interval ?? 5;
  while (!signal.aborted) {
    await new Promise<void>(resolve => setTimeout(resolve, interval * 1000));
    if (signal.aborted) return;
    if (Date.now() >= expiration) break;
    const token = await demanderGithub('oauth/access_token', {
      client_id: clientId,
      device_code: device.device_code,
      grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
    }, signal);
    if (signal.aborted) return;
    if (token.error === 'authorization_pending') continue;
    if (token.error === 'slow_down') {
      interval = Math.max(interval + 5, token.interval ?? 0);
      continue;
    }
    if (token.error === 'expired_token') break;
    if (token.error === 'access_denied') throw new Error('Autorisation GitHub refusée.');
    if (!token.access_token) throw new Error('GitHub n’a pas pu autoriser la connexion.');
    await signInWithCredential(auth, GithubAuthProvider.credential(token.access_token));
    return;
  }
  throw new Error('Le code GitHub a expiré. Relancez la connexion.');
}
