import { GithubAuthProvider, GoogleAuthProvider, signInWithPopup, type Auth } from 'firebase/auth';

export async function connecterGoogle(auth: Auth) {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
}

export async function connecterGithub(auth: Auth, _code: (code: string) => void, _signal: AbortSignal) {
  const provider = new GithubAuthProvider();
  provider.addScope('user:email');
  await signInWithPopup(auth, provider);
}

// Changer l’isolation du document exige une navigation complète.
export function changerModeWeb(connecte: boolean) {
  const url = new URL(window.location.href);
  const login = url.searchParams.get('connexion') === 'oauth';
  if (!connecte && !login && window.crossOriginIsolated) {
    url.pathname = '/';
    url.search = '';
    url.hash = '';
    url.searchParams.set('connexion', 'oauth');
  } else if (connecte && login) {
    url.pathname = '/';
    url.search = '';
    url.hash = '';
  } else {
    return false;
  }
  window.location.replace(url.href);
  return true;
}
