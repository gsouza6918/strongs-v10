import React from 'react';
import { ShieldCheck, FileText, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from './Button';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onNavigate: (page: string) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ type, onNavigate }) => {
  const isPrivacy = type === 'privacy';

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Button variant="secondary" onClick={() => onNavigate('home')}>
          <ArrowLeft size={16} /> Voltar ao início
        </Button>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              isPrivacy
                ? 'bg-strongs-gold/15 border-strongs-gold/40 text-strongs-gold font-semibold'
                : 'border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Política de Privacidade
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              !isPrivacy
                ? 'bg-strongs-gold/15 border-strongs-gold/40 text-strongs-gold font-semibold'
                : 'border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            Termos de Uso
          </button>
        </div>
      </div>

      <article className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6 shadow-xl">
        <header className="border-b border-slate-800 pb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-strongs-gold">
            {isPrivacy ? <ShieldCheck size={15} /> : <FileText size={15} />}
            {isPrivacy ? 'Conformidade LGPD & Google OAuth' : 'Regras da Comunidade'}
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-wide">
            {isPrivacy ? 'Política de Privacidade' : 'Termos de Uso'}
          </h1>
          <p className="text-xs text-slate-400">
            Aplicação: <strong className="text-slate-200">Strongs Brazil</strong> (https://strongsbrazil.com) · Última atualização: 15 de dezembro de 2026
          </p>
        </header>

        {isPrivacy ? (
          <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
            <p>
              A <strong className="text-white">Strongs Brazil</strong> é um portal comunitário brasileiro voltado a jogadores e confederações de Top Eleven, oferecendo notícias, rankings comunitários, gestão de confederações, recrutamento e simulador de treinos. Operamos em conformidade com a <strong className="text-white">Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)</strong> e com a <strong className="text-white">Política de Dados do Usuário dos Serviços de API do Google</strong>.
            </p>

            <section className="space-y-2.5">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                1. Quais dados coletamos
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong className="text-white">Login com Google (OAuth 2.0):</strong> solicitamos exclusivamente os escopos básicos de identificação (<code className="text-strongs-gold">email</code> e <code className="text-strongs-gold">profile</code>), coletando apenas nome de exibição, endereço de e-mail verificado e foto de perfil pública.
                </li>
                <li>
                  <strong className="text-white">Cadastro por E-mail e Senha:</strong> nome de exibição, e-mail (com verificação obrigatória) e credenciais criptografadas gerenciadas pelo Firebase Authentication.
                </li>
                <li>
                  <strong className="text-white">Dados de uso do portal:</strong> treinos salvos no Simulador, candidaturas enviadas voluntariamente no formulário de Recrutamento e registros administrativos de confederações para membros autorizados.
                </li>
                <li>
                  <strong className="text-white">Métricas e auditoria de segurança:</strong> páginas acessadas, categoria de dispositivo (Desktop, Tablet ou Mobile) e eventos de segurança (como tentativas de login) usados para proteger a comunidade e aprimorar o site.
                </li>
              </ul>
            </section>

            <div className="bg-strongs-gold/10 border border-strongs-gold/30 rounded-xl p-4 text-xs sm:text-sm text-slate-200">
              <strong className="text-strongs-gold">Uso Limitado de Dados do Google:</strong> o uso e a transferência de informações recebidas das APIs do Google pela <strong>Strongs Brazil</strong> seguem integralmente a <em>Google API Services User Data Policy</em>, incluindo os requisitos de Uso Limitado. Não acessamos Gmail, Google Drive, Agenda ou Contatos.
            </div>

            <section className="space-y-2.5">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                2. Como utilizamos os dados
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Autenticar usuários com segurança e controlar permissões de acesso por cargo.</li>
                <li>Sincronizar treinos salvos no Simulador e preferências entre dispositivos.</li>
                <li>Processar candidaturas de recrutamento e atualizar rankings comunitários.</li>
                <li>Prevenir abusos, acessos indevidos e manter registros de segurança.</li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                3. Compartilhamento e Segurança
              </h2>
              <p>
                <strong className="text-white">Não vendemos, alugamos nem comercializamos dados pessoais.</strong> Os dados são armazenados com criptografia em trânsito (HTTPS/TLS) na infraestrutura do <strong className="text-white">Google Firebase</strong> (Firebase Authentication e Firebase Realtime Database), acessíveis apenas conforme o nível de permissão do sistema.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                4. Seus direitos e exclusão de conta (LGPD)
              </h2>
              <p>
                Você pode revogar o acesso da Strongs Brazil à sua conta Google a qualquer momento em{' '}
                <a
                  href="https://myaccount.google.com/permissions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-strongs-gold underline inline-flex items-center gap-1"
                >
                  myaccount.google.com/permissions <ExternalLink size={12} />
                </a>
                . Para solicitar acesso, correção ou exclusão definitiva da sua conta e dados associados, entre em contato com a administração da comunidade pelos canais oficiais da Strongs Brazil.
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
            <p>
              Ao acessar ou criar uma conta na <strong className="text-white">Strongs Brazil</strong>, você concorda com estes Termos de Uso e com a nossa{' '}
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="text-strongs-gold underline font-semibold"
              >
                Política de Privacidade
              </button>
              .
            </p>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                1. Finalidade do Portal
              </h2>
              <p>
                A Strongs Brazil é uma comunidade independente de jogadores e confederações de Top Eleven, oferecendo notícias, rankings, ferramentas de gerenciamento e simulador de treinos. Não possuímos vínculo oficial com a Nordeus.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                2. Conta e Responsabilidades
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>O acesso às áreas logadas requer Login com Google ou e-mail devidamente verificado.</li>
                <li>Cada usuário é responsável pela segurança de suas credenciais e pelas ações realizadas na conta.</li>
                <li>Tentativas de abuso, automação maliciosa ou violação das regras da comunidade podem resultar em suspensão ou exclusão da conta.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white border-l-4 border-strongs-gold pl-3">
                3. Cargos e Disponibilidade
              </h2>
              <p>
                Cargos internos (Membro, Capitão, Moderador e Administrador) são concedidos pela gestão da Strongs Brazil. O serviço é gratuito e pode passar por manutenções técnicas periódicas.
              </p>
            </section>
          </div>
        )}
      </article>
    </div>
  );
};
