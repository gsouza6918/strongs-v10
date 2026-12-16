import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  KeyRound,
  Eye,
  EyeOff,
  Loader2,
  ChevronDown,
  ChevronUp,
  Link2,
  ExternalLink,
  Copy,
  Check,
  ArrowLeft,
} from 'lucide-react';
import { User } from '../types';
import {
  registerWithEmail,
  loginWithEmail,
  loginWithGoogle,
  resendVerification,
  checkEmailVerified,
  requestPasswordReset,
  signOutFirebase,
  translateAuthError,
  AuthErrorInfo,
} from '../services/auth';
import { evaluatePasswordStrength, isValidEmail } from '../utils/security';
import { Button } from './Button';

interface AuthPageProps {
  pendingVerificationEmail: string | null;
  pendingLegacyAccountName?: string | null;
  onVerificationConfirmed: () => Promise<void>;
  onPrepareLegacyLink: (legacyUser: User) => void;
  onCancelLegacyLink: () => void;
  onAuthFeedbackLog: (
    action: string,
    severity: 'INFO' | 'WARN' | 'HIGH',
    details: string,
    email?: string
  ) => void;
}

const GoogleIcon = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const AuthPage: React.FC<AuthPageProps> = ({
  pendingVerificationEmail,
  pendingLegacyAccountName,
  onVerificationConfirmed,
  onPrepareLegacyLink,
  onCancelLegacyLink,
  onAuthFeedbackLog,
}) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER' | 'RESET'>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [busy, setBusy] = useState(false);
  const [errorInfo, setErrorInfo] = useState<AuthErrorInfo | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [copiedDomain, setCopiedDomain] = useState(false);

  // Legacy account mandatory migration state
  const [showLegacy, setShowLegacy] = useState(false);
  const [legacyUser, setLegacyUser] = useState('');
  const [legacyPass, setLegacyPass] = useState('');
  const [verifiedLegacyAccount, setVerifiedLegacyAccount] = useState<User | null>(null);
  const [linkEmail, setLinkEmail] = useState('');
  const [linkPassword, setLinkPassword] = useState('');
  const [linkConfirmPassword, setLinkConfirmPassword] = useState('');

  const strength = evaluatePasswordStrength(verifiedLegacyAccount ? linkPassword : password);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleCopyDomain = (domain: string) => {
    navigator.clipboard?.writeText(domain);
    setCopiedDomain(true);
    setTimeout(() => setCopiedDomain(false), 2000);
  };

  const renderErrorBox = () => {
    if (!errorInfo) return null;
    return (
      <div className="bg-red-500/10 border border-red-500/30 text-red-200 p-4 rounded-xl text-sm space-y-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle size={17} className="text-red-400 shrink-0 mt-0.5" />
          <span>{errorInfo.message}</span>
        </div>
        {errorInfo.needsConsoleSetup && (
          <div className="text-xs text-slate-200 bg-strongs-darker border border-white/10 rounded-lg p-3 space-y-2">
            <p className="font-semibold text-strongs-gold">Como resolver em 3 passos (Console Firebase):</p>
            <ol className="list-decimal list-inside space-y-1 text-slate-300">
              <li>
                Abra <strong>Authentication</strong> no projeto <code className="text-white">strongs-v2-51d43</code> e clique em <strong>Começar (Get started)</strong>.
              </li>
              <li>
                Em <strong>Sign-in method</strong>, ative <strong>E-mail/senha</strong> e <strong>Google</strong>.
              </li>
              {errorInfo.currentDomain && (
                <li>
                  Em <strong>Settings → Authorized domains</strong>, adicione:{' '}
                  <span className="inline-flex items-center gap-1.5 font-mono text-white bg-white/5 px-1.5 py-0.5 rounded">
                    {errorInfo.currentDomain}
                    <button
                      type="button"
                      onClick={() => handleCopyDomain(errorInfo.currentDomain!)}
                      className="text-strongs-gold hover:text-white"
                      title="Copiar domínio"
                    >
                      {copiedDomain ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </span>
                </li>
              )}
            </ol>
            {errorInfo.consoleUrl && (
              <a
                href={errorInfo.consoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-strongs-gold hover:underline font-semibold pt-1"
              >
                Abrir Firebase Authentication
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}
      </div>
    );
  };

  const handleGoogleSignIn = async () => {
    setErrorInfo(null);
    setInfoMessage(null);
    setBusy(true);
    try {
      const fbUser = await loginWithGoogle();
      onAuthFeedbackLog(
        'LOGIN_GOOGLE',
        'INFO',
        'Acesso verificado via conta Google (Gmail).',
        fbUser.email || undefined
      );
    } catch (err) {
      const parsed = translateAuthError(err);
      setErrorInfo(parsed);
      onAuthFeedbackLog('LOGIN_GOOGLE_FALHA', 'WARN', parsed.message);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo(null);
    setInfoMessage(null);

    if (!isValidEmail(email)) {
      setErrorInfo({ message: 'Informe um endereço de e-mail válido.' });
      return;
    }
    if (!password) {
      setErrorInfo({ message: 'Informe sua senha.' });
      return;
    }

    setBusy(true);
    try {
      const fbUser = await loginWithEmail(email, password, rememberMe);
      if (!fbUser.emailVerified) {
        onAuthFeedbackLog(
          'LOGIN_NAO_VERIFICADO',
          'WARN',
          'Tentativa de login com e-mail ainda não confirmado.',
          email
        );
      } else {
        onAuthFeedbackLog('LOGIN_EMAIL', 'INFO', 'Login realizado com e-mail verificado.', email);
      }
    } catch (err) {
      const parsed = translateAuthError(err);
      setErrorInfo(parsed);
      onAuthFeedbackLog('LOGIN_EMAIL_FALHA', 'WARN', parsed.message, email);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo(null);
    setInfoMessage(null);

    if (displayName.trim().length < 2) {
      setErrorInfo({ message: 'Informe um nome de exibição com pelo menos 2 caracteres.' });
      return;
    }
    if (!isValidEmail(email)) {
      setErrorInfo({ message: 'Digite um endereço de e-mail válido (ex: voce@gmail.com).' });
      return;
    }
    if (!strength.isValid) {
      setErrorInfo({
        message: 'Sua senha precisa ter ao menos 8 caracteres, letra minúscula e maiúscula ou número.',
      });
      return;
    }
    if (password !== confirmPassword) {
      setErrorInfo({ message: 'As senhas digitadas não coincidem.' });
      return;
    }

    setBusy(true);
    try {
      await registerWithEmail(displayName.trim(), email, password);
      setResendCooldown(60);
      onAuthFeedbackLog(
        'CADASTRO_EMAIL',
        'INFO',
        'Nova conta criada; link de verificação enviado.',
        email
      );
    } catch (err) {
      const parsed = translateAuthError(err);
      setErrorInfo(parsed);
      onAuthFeedbackLog('CADASTRO_FALHA', 'WARN', parsed.message, email);
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo(null);
    setInfoMessage(null);
    if (!isValidEmail(email)) {
      setErrorInfo({ message: 'Informe o e-mail cadastrado para recuperar sua senha.' });
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setInfoMessage(
        'Enviamos um link de redefinição de senha para o seu e-mail. Verifique sua caixa de entrada e spam.'
      );
      onAuthFeedbackLog('RESET_SENHA', 'INFO', 'Solicitação de redefinição de senha enviada.', email);
    } catch (err) {
      setErrorInfo(translateAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (resendCooldown > 0) return;
    setErrorInfo(null);
    setInfoMessage(null);
    setBusy(true);
    try {
      await resendVerification();
      setResendCooldown(60);
      setInfoMessage(
        'Novo e-mail de verificação enviado! Verifique sua caixa de entrada e a pasta de spam.'
      );
    } catch (err) {
      setErrorInfo(translateAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerification = async () => {
    setErrorInfo(null);
    setInfoMessage(null);
    setBusy(true);
    try {
      const verified = await checkEmailVerified();
      if (verified) {
        onAuthFeedbackLog(
          'EMAIL_VERIFICADO',
          'INFO',
          'Usuário confirmou o endereço de e-mail.',
          pendingVerificationEmail || undefined
        );
        await onVerificationConfirmed();
      } else {
        setErrorInfo({
          message:
            'Ainda não detectamos a confirmação. Clique no link enviado ao seu e-mail e tente novamente.',
        });
      }
    } catch (err) {
      setErrorInfo(translateAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  // --- LEGACY STEP 1: Verify old username/password -> ALWAYS require email link ---
  const handleVerifyLegacyCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo(null);
    setInfoMessage(null);
    if (!legacyUser.trim() || !legacyPass) {
      setErrorInfo({ message: 'Preencha usuário e senha da conta antiga.' });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/verify-legacy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: legacyUser.trim(), password: legacyPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorInfo({ message: data.error || 'Falha ao validar conta antiga.' });
        onAuthFeedbackLog(
          'LOGIN_LEGADO_FALHA',
          'WARN',
          `Falha de validação de conta antiga (${legacyUser.trim()}).`
        );
        return;
      }

      if (data.alreadyLinked && data.user?.email) {
        setInfoMessage(
          `A conta @${data.user.username} já possui o e-mail ${data.user.email} vinculado. Faça login normalmente usando esse e-mail ou Google.`
        );
        setShowLegacy(false);
        setEmail(data.user.email);
        return;
      }

      // Mandatory email linking step — NEVER log directly in without binding a verified email!
      setVerifiedLegacyAccount(data.user);
      setLinkEmail(data.user.email || '');
      setLegacyPass('');
      onAuthFeedbackLog(
        'MIGRACAO_LEGADO_INICIADA',
        'INFO',
        `Conta antiga @${data.user.username} validada; aguardando vinculação obrigatória de e-mail.`
      );
    } catch {
      setErrorInfo({ message: 'Erro de comunicação com o servidor.' });
    } finally {
      setBusy(false);
    }
  };

  // --- LEGACY STEP 2A: Link with Google ---
  const handleLegacyLinkWithGoogle = async () => {
    if (!verifiedLegacyAccount) return;
    setErrorInfo(null);
    setInfoMessage(null);
    setBusy(true);
    try {
      onPrepareLegacyLink(verifiedLegacyAccount);
      const fbUser = await loginWithGoogle();
      onAuthFeedbackLog(
        'MIGRACAO_LEGADO_GOOGLE',
        'INFO',
        `Conta antiga @${verifiedLegacyAccount.username} vinculada ao Google.`,
        fbUser.email || undefined
      );
    } catch (err) {
      onCancelLegacyLink();
      setErrorInfo(translateAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  // --- LEGACY STEP 2B: Link with Email + Verification ---
  const handleLegacyLinkWithEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedLegacyAccount) return;
    setErrorInfo(null);
    setInfoMessage(null);

    if (!isValidEmail(linkEmail)) {
      setErrorInfo({ message: 'Informe um e-mail válido para vincular à sua conta antiga.' });
      return;
    }
    if (!strength.isValid) {
      setErrorInfo({
        message: 'Crie uma nova senha forte com pelo menos 8 caracteres, letra minúscula e maiúscula ou número.',
      });
      return;
    }
    if (linkPassword !== linkConfirmPassword) {
      setErrorInfo({ message: 'As senhas digitadas não coincidem.' });
      return;
    }

    setBusy(true);
    try {
      onPrepareLegacyLink(verifiedLegacyAccount);
      await registerWithEmail(verifiedLegacyAccount.name, linkEmail, linkPassword);
      setResendCooldown(60);
      onAuthFeedbackLog(
        'MIGRACAO_LEGADO_EMAIL',
        'INFO',
        `Conta antiga @${verifiedLegacyAccount.username} vinculada ao e-mail; aguardando verificação.`,
        linkEmail
      );
    } catch (err) {
      onCancelLegacyLink();
      setErrorInfo(translateAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  // --- VIEW 1: MANDATORY EMAIL VERIFICATION GATE ---
  if (pendingVerificationEmail) {
    return (
      <div className="max-w-lg mx-auto my-8 animate-fadeIn">
        <div className="bg-strongs-surface border border-white/10 rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-strongs-gold/10 border border-strongs-gold/30 flex items-center justify-center text-strongs-gold shrink-0">
              <Mail size={24} />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold text-white leading-none">
                Confirme seu E-mail
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {pendingLegacyAccountName
                  ? `Última etapa para liberar sua conta antiga (${pendingLegacyAccountName}).`
                  : 'Verificação obrigatória para proteger sua conta.'}
              </p>
            </div>
          </div>

          <div className="bg-strongs-darker border border-white/10 rounded-xl p-4 text-sm text-slate-300 leading-relaxed">
            Enviamos um link de confirmação para{' '}
            <strong className="text-white">{pendingVerificationEmail}</strong>. Abra sua caixa de
            entrada (ou spam), clique no link de verificação e volte aqui para liberar seu acesso.
          </div>

          {renderErrorBox()}

          {infoMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 p-3.5 rounded-lg text-sm flex items-start gap-2.5">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          <div className="space-y-3">
            <Button fullWidth onClick={handleCheckVerification} disabled={busy}>
              {busy ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              Já verifiquei meu e-mail
            </Button>

            <Button
              fullWidth
              variant="secondary"
              onClick={handleResendVerification}
              disabled={busy || resendCooldown > 0}
            >
              <RefreshCw size={15} />
              {resendCooldown > 0
                ? `Reenviar em ${resendCooldown}s`
                : 'Reenviar e-mail de verificação'}
            </Button>

            <button
              type="button"
              onClick={() => {
                onCancelLegacyLink();
                signOutFirebase();
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-white py-2 transition-colors"
            >
              Usar outro e-mail ou sair
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- VIEW 2: MANDATORY LEGACY ACCOUNT EMAIL LINKING ---
  if (verifiedLegacyAccount) {
    return (
      <div className="max-w-md mx-auto my-6 animate-fadeIn">
        <div className="bg-strongs-surface border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setVerifiedLegacyAccount(null);
                setErrorInfo(null);
                setInfoMessage(null);
                onCancelLegacyLink();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
            >
              <ArrowLeft size={14} /> Voltar
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-strongs-gold">
              <Link2 size={14} />
              <span>Migração obrigatória de segurança</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-white leading-none">
              Vincule um E-mail à sua Conta
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Conta antiga confirmada:{' '}
              <strong className="text-white">
                {verifiedLegacyAccount.name} (@{verifiedLegacyAccount.username})
              </strong>
              . Para entrar e manter seu cargo e treinos salvos, vincule obrigatoriamente uma conta
              Google ou um e-mail verificado.
            </p>
          </div>

          {renderErrorBox()}

          <button
            type="button"
            disabled={busy}
            onClick={handleLegacyLinkWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
          >
            <GoogleIcon />
            <span>Vincular e Entrar com Google (Gmail)</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-white/10" />
            <span className="px-3 text-xs text-slate-500">ou vincule com e-mail</span>
            <div className="flex-grow border-t border-white/10" />
          </div>

          <form onSubmit={handleLegacyLinkWithEmail} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Seu e-mail pessoal
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  autoComplete="email"
                  value={linkEmail}
                  onChange={(e) => setLinkEmail(e.target.value)}
                  placeholder="seuemail@gmail.com"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Nova senha segura
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={linkPassword}
                  onChange={(e) => setLinkPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {linkPassword.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 flex-1 rounded-full ${
                          strength.score >= lvl
                            ? strength.score <= 2
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-[11px] text-slate-400">Força: {strength.label}</div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Confirmar nova senha
              </label>
              <div className="relative">
                <KeyRound
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={linkConfirmPassword}
                  onChange={(e) => setLinkConfirmPassword(e.target.value)}
                  placeholder="Repita sua nova senha"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                />
              </div>
            </div>

            <Button type="submit" fullWidth disabled={busy} className="py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}
              Vincular E-mail e Enviar Verificação
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // --- VIEW 3: STANDARD LOGIN / REGISTER / PASSWORD RESET ---
  return (
    <div className="max-w-md mx-auto my-6 animate-fadeIn">
      <div className="bg-strongs-surface border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <ShieldCheck size={14} className="text-strongs-gold" />
            <span>Acesso protegido</span>
            <span aria-hidden="true">·</span>
            <span>Verificação de identidade</span>
          </div>
          <h2 className="font-display text-4xl font-bold text-white tracking-tight leading-none">
            {mode === 'LOGIN' && 'Entrar na Strongs'}
            {mode === 'REGISTER' && 'Criar sua conta'}
            {mode === 'RESET' && 'Recuperar senha'}
          </h2>
          <p className="text-sm text-slate-400">
            {mode === 'LOGIN' && 'Acesse com Google ou seu e-mail verificado.'}
            {mode === 'REGISTER' && 'Cadastre-se com e-mail verificado ou conta Google.'}
            {mode === 'RESET' && 'Receba um link seguro para redefinir sua senha.'}
          </p>
        </div>

        {mode !== 'RESET' && (
          <div className="grid grid-cols-2 gap-1 p-1 bg-strongs-darker rounded-xl border border-white/5">
            <button
              type="button"
              onClick={() => {
                setMode('LOGIN');
                setErrorInfo(null);
                setInfoMessage(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                mode === 'LOGIN'
                  ? 'bg-strongs-surface-alt text-white border border-white/10'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('REGISTER');
                setErrorInfo(null);
                setInfoMessage(null);
              }}
              className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                mode === 'REGISTER'
                  ? 'bg-strongs-surface-alt text-white border border-white/10'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Criar conta
            </button>
          </div>
        )}

        {mode !== 'RESET' && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
            >
              <GoogleIcon />
              <span>Continuar com Google (Gmail)</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-white/10" />
              <span className="px-3 text-xs text-slate-500">ou com e-mail</span>
              <div className="flex-grow border-t border-white/10" />
            </div>
          </>
        )}

        {renderErrorBox()}

        {infoMessage && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 p-3.5 rounded-xl text-sm flex items-start gap-2.5">
            <CheckCircle2 size={17} className="text-emerald-400 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        {mode === 'LOGIN' && (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">E-mail</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@gmail.com"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-300">Senha</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('RESET');
                    setErrorInfo(null);
                    setInfoMessage(null);
                  }}
                  className="text-xs text-strongs-gold hover:underline"
                >
                  Esqueci a senha
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label="Mostrar ou ocultar senha"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-white/20 bg-strongs-darker accent-strongs-gold h-4 w-4"
              />
              Manter sessão ativa neste dispositivo
            </label>

            <Button type="submit" fullWidth disabled={busy} className="py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
              Entrar com E-mail
            </Button>
          </form>
        )}

        {mode === 'REGISTER' && (
          <form onSubmit={handleEmailRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Nome do Manager
              </label>
              <div className="relative">
                <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ex: Carlos Eduardo"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">E-mail</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@gmail.com"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Você receberá um link de confirmação obrigatório neste e-mail.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Senha</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  aria-label="Mostrar ou ocultar senha"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {password.length > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          strength.score >= lvl
                            ? strength.score <= 2
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Força: {strength.label}</span>
                    <span>
                      {strength.checks.length ? '✓' : '·'} 8+ chars ·{' '}
                      {strength.checks.upper ? '✓' : '·'} Maiúscula ·{' '}
                      {strength.checks.numberOrSymbol ? '✓' : '·'} Número
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Confirmar senha
              </label>
              <div className="relative">
                <KeyRound
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita sua senha"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <Button type="submit" fullWidth disabled={busy} className="py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
              Criar Conta e Enviar Verificação
            </Button>
          </form>
        )}

        {mode === 'RESET' && (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                E-mail cadastrado
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seuemail@gmail.com"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none transition-colors"
                />
              </div>
            </div>

            <Button type="submit" fullWidth disabled={busy} className="py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
              Enviar link de recuperação
            </Button>

            <button
              type="button"
              onClick={() => {
                setMode('LOGIN');
                setErrorInfo(null);
                setInfoMessage(null);
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-white py-1"
            >
              Voltar para o login
            </button>
          </form>
        )}

        {/* Legacy Account Mandatory Migration Drawer */}
        {mode === 'LOGIN' && (
          <div className="pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowLegacy(!showLegacy)}
              className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              <span>Possui uma conta antiga (apenas nome de usuário)?</span>
              {showLegacy ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showLegacy && (
              <form
                onSubmit={handleVerifyLegacyCredentials}
                className="mt-4 space-y-3 bg-strongs-darker p-4 rounded-xl border border-white/5"
              >
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Valide seu usuário e senha antigos. Em seguida, será{' '}
                  <strong className="text-slate-200">obrigatório vincular um e-mail verificado ou Google</strong>{' '}
                  para liberar o acesso e manter seus dados.
                </p>
                <input
                  type="text"
                  value={legacyUser}
                  onChange={(e) => setLegacyUser(e.target.value)}
                  placeholder="Usuário antigo"
                  className="w-full bg-strongs-surface border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                />
                <input
                  type="password"
                  value={legacyPass}
                  onChange={(e) => setLegacyPass(e.target.value)}
                  placeholder="Senha antiga"
                  className="w-full bg-strongs-surface border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                />
                <Button type="submit" variant="secondary" fullWidth disabled={busy}>
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Link2 size={15} />}
                  Validar e Vincular E-mail
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
