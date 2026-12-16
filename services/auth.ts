import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  applyActionCode,
  checkActionCode,
  verifyPasswordResetCode,
  confirmPasswordReset,
  updateProfile,
  signOut,
  reload,
  ActionCodeSettings,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, applyAuthPersistence } from './firebase';
import { User, UserRole } from '../types';
import { OWNER_EMAILS, sanitizeText, sanitizeUrl } from '../utils/security';

export interface AuthErrorInfo {
  message: string;
  needsConsoleSetup?: boolean;
  currentDomain?: string;
  consoleUrl?: string;
}

const FIREBASE_AUTH_CONSOLE_URL =
  'https://console.firebase.google.com/project/strongs-v2-51d43/authentication/providers';

export const translateAuthError = (error: any): AuthErrorInfo => {
  const code = error?.code || '';
  const currentDomain = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/configuration-not-found':
      return {
        message:
          'O Firebase Authentication ainda não foi ativado neste projeto (strongs-v2-51d43). Ative o serviço no Console do Firebase para habilitar cadastros por e-mail e login com Google.',
        needsConsoleSetup: true,
        currentDomain,
        consoleUrl: FIREBASE_AUTH_CONSOLE_URL,
      };
    case 'auth/email-already-in-use':
      return { message: 'Este e-mail já está cadastrado. Faça login ou recupere sua senha.' };
    case 'auth/invalid-email':
      return { message: 'Formato de e-mail inválido.' };
    case 'auth/weak-password':
      return { message: 'A senha precisa ter pelo menos 8 caracteres com letras e números.' };
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return { message: 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.' };
    case 'auth/too-many-requests':
      return { message: 'Muitas tentativas seguidas. Aguarde alguns minutos por segurança.' };
    case 'auth/popup-closed-by-user':
      return { message: 'Login com Google cancelado antes da conclusão.' };
    case 'auth/popup-blocked':
      return {
        message: 'Pop-up bloqueado pelo navegador. Libere pop-ups para este site e tente novamente.',
      };
    case 'auth/account-exists-with-different-credential':
      return {
        message: 'Já existe uma conta com este e-mail usando outro método de acesso.',
      };
    case 'auth/expired-action-code':
      return {
        message: 'Este link expirou. Solicite um novo e-mail na tela de login.',
      };
    case 'auth/invalid-action-code':
      return {
        message: 'Este link é inválido ou já foi utilizado anteriormente.',
      };
    case 'auth/operation-not-allowed':
      return {
        message:
          'Este provedor de login ainda não está habilitado no Firebase Console (Authentication → Sign-in method).',
        needsConsoleSetup: true,
        currentDomain,
        consoleUrl: FIREBASE_AUTH_CONSOLE_URL,
      };
    case 'auth/unauthorized-domain':
      return {
        message: `O domínio "${currentDomain}" ainda não foi autorizado no Firebase Authentication.`,
        needsConsoleSetup: true,
        currentDomain,
        consoleUrl: FIREBASE_AUTH_CONSOLE_URL,
      };
    case 'auth/network-request-failed':
      return { message: 'Falha de rede ao conectar com o servidor de autenticação.' };
    default:
      return { message: error?.message || 'Erro inesperado na autenticação. Tente novamente.' };
  }
};

const getContinueActionSettings = (): ActionCodeSettings => {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://strongsbrazil.com';
  return {
    url: `${origin}/login`,
    handleCodeInApp: false,
  };
};

const sendVerificationSafely = async (user: FirebaseUser): Promise<void> => {
  try {
    await sendEmailVerification(user, getContinueActionSettings());
  } catch (err: any) {
    const code = err?.code || '';
    if (
      code === 'auth/unauthorized-continue-uri' ||
      code === 'auth/invalid-continue-uri' ||
      code === 'auth/missing-continue-uri'
    ) {
      await sendEmailVerification(user);
      return;
    }
    throw err;
  }
};

export const registerWithEmail = async (
  name: string,
  email: string,
  password: string
): Promise<FirebaseUser> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  await applyAuthPersistence(true);
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );
  const cleanName = sanitizeText(name, 60);
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName });
  }
  await sendVerificationSafely(credential.user);
  return credential.user;
};

export const loginWithEmail = async (
  email: string,
  password: string,
  rememberMe: boolean
): Promise<FirebaseUser> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  await applyAuthPersistence(rememberMe);
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );
  await reload(credential.user);
  return credential.user;
};

export const loginWithGoogle = async (): Promise<FirebaseUser> => {
  if (!auth || !googleProvider) throw new Error('Login com Google indisponível.');
  await applyAuthPersistence(true);
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
};

export const resendVerification = async (): Promise<void> => {
  if (!auth?.currentUser) throw new Error('Nenhum usuário conectado para verificar.');
  await sendVerificationSafely(auth.currentUser);
};

export const checkEmailVerified = async (): Promise<boolean> => {
  if (!auth?.currentUser) return false;
  await reload(auth.currentUser);
  return Boolean(auth.currentUser.emailVerified);
};

export const requestPasswordReset = async (email: string): Promise<void> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  const normalized = email.trim().toLowerCase();
  try {
    await sendPasswordResetEmail(auth, normalized, getContinueActionSettings());
  } catch (err: any) {
    const code = err?.code || '';
    if (
      code === 'auth/unauthorized-continue-uri' ||
      code === 'auth/invalid-continue-uri' ||
      code === 'auth/missing-continue-uri'
    ) {
      await sendPasswordResetEmail(auth, normalized);
      return;
    }
    throw err;
  }
};

export const applyEmailActionCode = async (oobCode: string): Promise<void> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  await applyActionCode(auth, oobCode);
  if (auth.currentUser) {
    await reload(auth.currentUser);
  }
};

export const verifyResetPasswordCode = async (oobCode: string): Promise<string> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  return verifyPasswordResetCode(auth, oobCode);
};

export const confirmResetPassword = async (
  oobCode: string,
  newPassword: string
): Promise<void> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  await confirmPasswordReset(auth, oobCode, newPassword);
};

export const applyRecoverEmailCode = async (oobCode: string): Promise<string> => {
  if (!auth) throw new Error('Serviço de autenticação indisponível.');
  const info = await checkActionCode(auth, oobCode);
  await applyActionCode(auth, oobCode);
  return info.data.email || '';
};

export const signOutFirebase = async (): Promise<void> => {
  if (!auth) return;
  await signOut(auth);
};

/**
 * Syncs a verified Firebase Auth user with the `strongs_db/users` directory.
 * Supports mandatory legacy account migration (`legacyLinkUserId`) preserving the
 * original user id, role, manager permissions, and saved trainings while stripping
 * the old plaintext password.
 */
export const buildSyncedUserRecord = (
  fbUser: FirebaseUser,
  existingUsers: User[],
  legacyLinkUserId?: string | null
): { user: User; updatedList: User[]; isNew: boolean; linkedLegacy?: boolean } => {
  const email = (fbUser.email || '').toLowerCase();
  const isGoogle = fbUser.providerData.some((p) => p.providerId === 'google.com');
  const provider = isGoogle ? 'google' : 'password';
  const nowIso = new Date().toISOString();
  const isOwnerEmail = OWNER_EMAILS.includes(email);

  // 1. Mandatory legacy migration merge if legacyLinkUserId was verified
  if (legacyLinkUserId) {
    const legacyIdx = existingUsers.findIndex((u) => u.id === legacyLinkUserId);
    if (legacyIdx >= 0) {
      const legacyPrev = existingUsers[legacyIdx];
      const cleanLegacy = { ...legacyPrev };
      delete cleanLegacy.password; // Remove plaintext legacy password permanently

      const merged: User = {
        ...cleanLegacy,
        firebaseUid: fbUser.uid,
        email,
        emailVerified: Boolean(fbUser.emailVerified || isGoogle),
        authProvider: provider,
        photoURL: sanitizeUrl(fbUser.photoURL || legacyPrev.photoURL || ''),
        name: legacyPrev.name || sanitizeText(fbUser.displayName || email.split('@')[0], 60),
        role: isOwnerEmail ? UserRole.OWNER : legacyPrev.role,
        lastLoginAt: nowIso,
      };

      // Deduplicate any auto-created duplicate row with the same firebaseUid/email
      const updatedList = existingUsers
        .map((u, i) => (i === legacyIdx ? merged : u))
        .filter(
          (u, i) =>
            i === legacyIdx ||
            (u.firebaseUid !== fbUser.uid &&
              u.id !== fbUser.uid &&
              !(email && u.email?.toLowerCase() === email))
        );

      return { user: merged, updatedList, isNew: false, linkedLegacy: true };
    }
  }

  // 2. Match existing modern/migrated user by UID or Email
  const existingIdx = existingUsers.findIndex(
    (u) =>
      u.firebaseUid === fbUser.uid ||
      u.id === fbUser.uid ||
      (email && u.email?.toLowerCase() === email)
  );

  if (existingIdx >= 0) {
    const prev = existingUsers[existingIdx];
    const cleanPrev = { ...prev };
    delete cleanPrev.password;

    const synced: User = {
      ...cleanPrev,
      firebaseUid: fbUser.uid,
      email,
      emailVerified: Boolean(fbUser.emailVerified || isGoogle),
      authProvider: provider,
      photoURL: sanitizeUrl(fbUser.photoURL || prev.photoURL || ''),
      name: prev.name || sanitizeText(fbUser.displayName || email.split('@')[0], 60),
      role: isOwnerEmail ? UserRole.OWNER : prev.role,
      lastLoginAt: nowIso,
    };

    const updatedList = [...existingUsers];
    updatedList[existingIdx] = synced;
    return { user: synced, updatedList, isNew: false };
  }

  // 3. Create brand new verified user record
  const baseUsername = (email.split('@')[0] || 'manager')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .slice(0, 24);
  const newUser: User = {
    id: fbUser.uid,
    firebaseUid: fbUser.uid,
    username: baseUsername || `user_${fbUser.uid.slice(0, 6)}`,
    email,
    emailVerified: Boolean(fbUser.emailVerified || isGoogle),
    authProvider: provider,
    photoURL: sanitizeUrl(fbUser.photoURL || ''),
    name: sanitizeText(fbUser.displayName || baseUsername || 'Manager', 60),
    role: isOwnerEmail ? UserRole.OWNER : UserRole.USER,
    createdAt: nowIso,
    lastLoginAt: nowIso,
  };

  return { user: newUser, updatedList: [...existingUsers, newUser], isNew: true };
};
