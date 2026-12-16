import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  MailCheck,
} from 'lucide-react';
import { Button } from './Button';
import {
  applyEmailActionCode,
  applyRecoverEmailCode,
  confirmResetPassword,
  translateAuthError,
  verifyResetPasswordCode,
} from '../services/auth';
import { evaluatePasswordStrength } from '../utils/security';
import { SecurityEventSeverity } from '../types';

interface AuthActionPageProps {
  onEmailVerified: () => Promise<void>;
  onNavigate: (page: string) => void;
  onLogEvent?: (action: string, severity: SecurityEventSeverity, details: string, email?: string) => void;
}

type ActionStatus = 'loading' | 'success' | 'reset-form' | 'error';

export const AuthActionPage: React.FC<AuthActionPageProps> = ({
  onEmailVerified,
  onNavigate,
  onLogEvent,
}) => {
  const [status, setStatus] = useState<ActionStatus>('loading');
  const [title, setTitle] = useState('Processando solicitação...');
  const [message, setMessage] = useState('Aguarde um instante enquanto validamos seu link com segurança.');
  const [resetEmail, setResetEmail] = useState('');
  const [resetOobCode, setResetOobCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const hasProcessedRef = useRef(false);

  useEffect(() => {
    if (hasProcessedRef.current) return;
    hasProcessedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const oobCode = params.get('oobCode');

    if (!mode || !oobCode) {
      setStatus('error');
      setTitle('Link inválido ou incompleto');
      setMessage('Este endereço de verificação está incompleto ou já expirou. Volte para a tela de login para solicitar um novo e-mail.');
      return;
    }

    const runAction = async () => {
      try {
        if (mode === 'verifyEmail') {
          await applyEmailActionCode(oobCode);
          await onEmailVerified();
          setStatus('success');
          setTitle('E-mail verificado com sucesso!');
          setMessage('Sua conta na Strongs Brazil foi confirmada e já está liberada para acesso.');
          onLogEvent?.('EMAIL_VERIFICADO_LINK', 'INFO', 'E-mail confirmado pela página personalizada /auth/action.');
        } else if (mode === 'resetPassword') {
          const email = await verifyResetPasswordCode(oobCode);
          setResetEmail(email);
          setResetOobCode(oobCode);
          setStatus('reset-form');
          setTitle('Criar nova senha');
          setMessage(`Defina uma nova senha forte para a conta ${email}.`);
        } else if (mode === 'recoverEmail') {
          const recoveredEmail = await applyRecoverEmailCode(oobCode);
          setStatus('success');
          setTitle('E-mail restaurado com sucesso!');
          setMessage(
            recoveredEmail
              ? `O endereço ${recoveredEmail} foi restaurado na sua conta Strongs Brazil.`
              : 'Seu endereço de e-mail foi restaurado com segurança.'
          );
          onLogEvent?.('EMAIL_RESTAURADO', 'WARN', 'Recuperação de e-mail concluída.', recoveredEmail || undefined);
        } else {
          setStatus('error');
          setTitle('Ação não reconhecida');
          setMessage('Este link não corresponde a uma ação válida de verificação ou recuperação.');
        }
      } catch (err) {
        const translated = translateAuthError(err);
        setStatus('error');
        setTitle('Não foi possível validar o link');
        setMessage(translated.message);
      }
    };

    runAction();
  }, [onEmailVerified, onLogEvent]);

  const strength = evaluatePasswordStrength(newPassword);

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!strength.isValid) {
      setFormError('A nova senha precisa ter pelo menos 8 caracteres, com letras e números.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('As senhas digitadas não conferem.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmResetPassword(resetOobCode, newPassword);
      setStatus('success');
      setTitle('Senha redefinida com sucesso!');
      setMessage('Sua nova senha já está ativa. Agora você pode entrar normalmente na Strongs Brazil.');
      onLogEvent?.('SENHA_REDEFINIDA', 'INFO', 'Redefinição de senha concluída via /auth/action.', resetEmail);
    } catch (err) {
      setFormError(translateAuthError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-md bg-slate-900/85 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-center gap-3 mb-6">
          <img
            src="https://i.imgur.com/w4Yb9ZC.png"
            alt="Strongs Brazil"
            referrerPolicy="no-referrer"
            className="w-11 h-11 object-contain"
          />
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-strongs-gold font-bold">
              Strongs Brazil
            </p>
            <p className="text-xs text-slate-400">Verificação Segura de Conta</p>
          </div>
        </div>

        {status === 'loading' && (
          <div className="text-center py-8 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-strongs-gold/10 border border-strongs-gold/30 flex items-center justify-center">
              <Loader2 size={28} className="animate-spin text-strongs-gold" />
            </div>
            <h1 className="text-xl font-bold text-white">{title}</h1>
            <p className="text-sm text-slate-400">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center py-4 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <MailCheck size={32} className="text-emerald-400" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-white">{title}</h1>
              <p className="text-sm text-slate-300 leading-relaxed">{message}</p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2">
              <Button
                variant="primary"
                className="w-full justify-center"
                onClick={() => onNavigate('login')}
              >
                Acessar minha conta <ArrowRight size={16} />
              </Button>
              <Button
                variant="secondary"
                className="w-full justify-center"
                onClick={() => onNavigate('home')}
              >
                Voltar para o início
              </Button>
            </div>
          </div>
        )}

        {status === 'reset-form' && (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            <div className="text-center space-y-1.5 mb-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-strongs-gold/15 border border-strongs-gold/30 flex items-center justify-center mb-3">
                <KeyRound size={22} className="text-strongs-gold" />
              </div>
              <h1 className="text-xl font-bold text-white">{title}</h1>
              <p className="text-xs text-slate-400">{message}</p>
            </div>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                <span>{formError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Nova senha</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-strongs-gold"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Mostrar ou ocultar senha"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {newPassword.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 rounded-full ${
                          strength.score >= lvl
                            ? strength.score >= 3
                              ? 'bg-emerald-400'
                              : 'bg-amber-400'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Força: <strong className="text-slate-200">{strength.label}</strong></span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      {strength.isValid && <CheckCircle2 size={12} />}
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Confirmar nova senha
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a nova senha"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-strongs-gold"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={submitting}
              className="w-full justify-center mt-2"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Salvando...
                </>
              ) : (
                <>
                  <ShieldCheck size={16} /> Salvar nova senha
                </>
              )}
            </Button>
          </form>
        )}

        {status === 'error' && (
          <div className="text-center py-4 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
              <AlertCircle size={32} className="text-red-400" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-white">{title}</h1>
              <p className="text-sm text-slate-300 leading-relaxed">{message}</p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2">
              <Button
                variant="primary"
                className="w-full justify-center"
                onClick={() => onNavigate('login')}
              >
                Ir para Login / Cadastro
              </Button>
              <Button
                variant="secondary"
                className="w-full justify-center"
                onClick={() => onNavigate('home')}
              >
                Voltar para o início
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
