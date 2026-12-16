import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  Coins,
  Percent,
  Smartphone,
  ChevronDown,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { JoinApplication } from '../types';
import { Button } from './Button';
import { sanitizeText } from '../utils/security';

interface JoinUsPageProps {
  onSubmitApplication: (app: JoinApplication) => void;
  onNavigateHome: () => void;
}

const COUNTRIES = [
  { code: 'BR', name: 'Brasil', ddi: '+55', flag: '🇧🇷' },
  { code: 'PT', name: 'Portugal', ddi: '+351', flag: '🇵🇹' },
  { code: 'US', name: 'Estados Unidos', ddi: '+1', flag: '🇺🇸' },
  { code: 'AR', name: 'Argentina', ddi: '+54', flag: '🇦🇷' },
  { code: 'UY', name: 'Uruguai', ddi: '+598', flag: '🇺🇾' },
  { code: 'PY', name: 'Paraguai', ddi: '+595', flag: '🇵🇾' },
  { code: 'GB', name: 'Reino Unido', ddi: '+44', flag: '🇬🇧' },
  { code: 'ES', name: 'Espanha', ddi: '+34', flag: '🇪🇸' },
  { code: 'FR', name: 'França', ddi: '+33', flag: '🇫🇷' },
  { code: 'IT', name: 'Itália', ddi: '+39', flag: '🇮🇹' },
  { code: 'DE', name: 'Alemanha', ddi: '+49', flag: '🇩🇪' },
  { code: 'AO', name: 'Angola', ddi: '+244', flag: '🇦🇴' },
  { code: 'MZ', name: 'Moçambique', ddi: '+258', flag: '🇲🇿' },
];

export const JoinUsPage: React.FC<JoinUsPageProps> = ({
  onSubmitApplication,
  onNavigateHome,
}) => {
  const [name, setName] = useState('');
  const [greens, setGreens] = useState('');
  const [tokens, setTokens] = useState('');
  const [percent, setPercent] = useState('');
  const [ddd, setDdd] = useState('');
  const [phone, setPhone] = useState('');
  const [hasAttributed, setHasAttributed] = useState<'YES' | 'NO' | ''>('');
  const [attributedCount, setAttributedCount] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const isAttributedValid =
      hasAttributed === 'NO' || (hasAttributed === 'YES' && attributedCount !== '');

    if (
      !name.trim() ||
      !greens ||
      !tokens ||
      !percent ||
      !ddd.trim() ||
      !phone.trim() ||
      hasAttributed === '' ||
      !isAttributedValid
    ) {
      setValidationError('Preencha todos os campos obrigatórios antes de enviar sua candidatura.');
      return;
    }

    const app: JoinApplication = {
      id: Date.now().toString(),
      name: sanitizeText(name, 80),
      greens: Math.max(0, parseInt(greens, 10) || 0),
      tokens: Math.max(0, parseInt(tokens, 10) || 0),
      teamPercentage: Math.max(0, parseInt(percent, 10) || 0),
      whatsapp: `${selectedCountry.ddi} (${sanitizeText(ddd, 5)}) ${sanitizeText(phone, 20)}`,
      hasAttributedPlayers: hasAttributed === 'YES',
      attributedPlayersCount:
        hasAttributed === 'YES' ? Math.max(0, parseInt(attributedCount, 10) || 0) : 0,
      status: 'PENDING',
      date: new Date().toISOString(),
    };

    onSubmitApplication(app);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 animate-fadeIn">
        <div className="bg-strongs-surface border border-white/10 rounded-2xl p-8 space-y-5">
          <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto text-emerald-400">
            <Send size={28} />
          </div>
          <h2 className="font-display text-4xl font-bold text-white">Solicitação Enviada</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Seu cadastro para uma de nossas confederações foi recebido com sucesso. Um de nossos
            administradores entrará em contato pelo WhatsApp informado.
          </p>
          <Button onClick={onNavigateHome}>Voltar ao Início</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn space-y-6">
      <div className="pb-5 border-b border-white/[0.08]">
        <h2 className="font-display text-4xl font-bold text-white tracking-tight leading-none">
          Recrutamento <span className="text-strongs-gold">Strongs</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1.5">
          Preencha os dados do seu clube para se candidatar a uma vaga em nossas confederações.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-strongs-surface border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        {validationError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-200 p-3.5 rounded-xl text-sm flex items-start gap-2.5">
            <AlertTriangle size={17} className="text-red-400 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Nome Completo *
            </label>
            <div className="relative">
              <Users size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como devemos te chamar?"
                className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Maletas Verdes *
            </label>
            <div className="relative">
              <Briefcase size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400" />
              <input
                type="number"
                min="0"
                value={greens}
                onChange={(e) => setGreens(e.target.value)}
                placeholder="Ex: 1500"
                className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white font-mono placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tokens *</label>
            <div className="relative">
              <Coins size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-strongs-gold" />
              <input
                type="number"
                min="0"
                value={tokens}
                onChange={(e) => setTokens(e.target.value)}
                placeholder="Ex: 400"
                className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white font-mono placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Porcentagem do Time (%) *
            </label>
            <div className="relative">
              <Percent size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="number"
                min="0"
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
                placeholder="Ex: 120"
                className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-10 pr-3.5 text-sm text-white font-mono placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">WhatsApp *</label>
            <div className="flex gap-2">
              <div className="relative shrink-0">
                <select
                  value={selectedCountry.code}
                  onChange={(e) => {
                    const c = COUNTRIES.find((item) => item.code === e.target.value);
                    if (c) setSelectedCountry(c);
                  }}
                  className="appearance-none w-[104px] bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-3 pr-7 text-sm text-white focus:border-strongs-gold focus:outline-none cursor-pointer"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code} className="bg-strongs-dark">
                      {c.flag} {c.ddi}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>

              <input
                type="text"
                value={ddd}
                onChange={(e) => setDdd(e.target.value)}
                maxLength={selectedCountry.code === 'BR' ? 2 : 4}
                placeholder="DDD"
                className="w-16 bg-strongs-darker border border-white/10 rounded-xl py-2.5 text-center text-sm text-white font-mono placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />

              <div className="relative flex-1">
                <Smartphone
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="99999-9999"
                  className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-sm text-white font-mono placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="md:col-span-2 pt-4 border-t border-white/10 space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Possui jogadores atributados? *
            </label>
            <div className="flex gap-3">
              {[
                { val: 'YES', label: 'Sim' },
                { val: 'NO', label: 'Não' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    setHasAttributed(opt.val as 'YES' | 'NO');
                    if (opt.val === 'NO') setAttributedCount('');
                  }}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                    hasAttributed === opt.val
                      ? 'bg-strongs-gold text-strongs-darker border-strongs-gold'
                      : 'bg-strongs-darker text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {hasAttributed === 'YES' && (
            <div className="md:col-span-2 animate-fadeIn">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Quantos jogadores atributados? *
              </label>
              <input
                type="number"
                min="1"
                value={attributedCount}
                onChange={(e) => setAttributedCount(e.target.value)}
                placeholder="Ex: 5"
                className="w-full bg-strongs-darker border border-white/10 rounded-xl py-2.5 px-3.5 text-sm text-white font-mono placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />
            </div>
          )}
        </div>

        <Button type="submit" fullWidth className="py-3">
          Enviar Candidatura
        </Button>
      </form>
    </div>
  );
};
