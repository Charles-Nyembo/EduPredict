import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, type Persistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Metro resolves the React Native-specific Firebase Auth entry on native platforms.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const getReactNativePersistence = (require('firebase/auth') as {
  getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
}).getReactNativePersistence;

const firebaseConfig = {
  apiKey: 'AIzaSyBs4ffyffDQPgsL44JvICu9TYUxuEXgwYc',
  authDomain: 'edupredict-155a9.firebaseapp.com',
  projectId: 'edupredict-155a9',
  storageBucket: 'edupredict-155a9.firebasestorage.app',
  messagingSenderId: '679375572000',
  appId: '1:679375572000:web:ce0f408d946d288b6b0045',
  databaseURL: 'https://edupredict-155a9-default-rtdb.firebaseio.com',
};

const configurationComplete = Boolean(firebaseConfig.apiKey && firebaseConfig.appId);
const realtimeDatabaseUrl = process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL || firebaseConfig.databaseURL;

export const firebaseConfigured = configurationComplete;
export const app = configurationComplete
  ? getApps().length ? getApp() : initializeApp(firebaseConfig)
  : undefined;
export const auth = app
  ? Platform.OS === 'web'
    ? getAuth(app)
    : (() => {
        try {
          if (!getReactNativePersistence) return getAuth(app);
          return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
        } catch {
          return getAuth(app);
        }
      })()
  : undefined;
export const firestore = app ? getFirestore(app) : undefined;
export const realtimeDatabase = app && realtimeDatabaseUrl ? getDatabase(app, realtimeDatabaseUrl) : undefined;
