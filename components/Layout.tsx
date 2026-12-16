import React, { useState, useEffect } from 'react';
import { User, Confederation, ConfTier } from '../types';
import {
  Menu,
  X,
  LogOut,
  Shield,
  Circle,
  UserPlus,
  Briefcase,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
} from 'lucide-react';
import { sanitizeUrl } from '../utils/security';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  onNavigate: (page: string) => void;
  currentPage: string;
  onLogout: () => void;
  confederations: Confederation[];
  onTrackExternal?: (label: string) => void;
  onTrackMaletas?: () => void;
}

const STORY_IMAGES = [
  'https://i.imgur.com/1U084Wh.png',
  'https://i.imgur.com/hcC9Hrt.png',
  'https://i.imgur.com/EebQZSn.png',
];

export const Layout: React.FC<LayoutProps> = ({
  children,
  currentUser,
  onNavigate,
  currentPage,
  onLogout,
  confederations,
  onTrackExternal,
  onTrackMaletas,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isMaletasExpanded, setIsMaletasExpanded] = useState(false);
  const [isFabsVisible, setIsFabsVisible] = useState(true);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    const elem = document.getElementById('maletas-image-container');
    if (!elem) return;

    if (!document.fullscreenElement) {
      elem.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isMaletasExpanded) {
      setCurrentStoryIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setCurrentStoryIndex((prev) => (prev + 1) % STORY_IMAGES.length);
    }, 20000);
    return () => clearInterval(timer);
  }, [isMaletasExpanded, currentStoryIndex]);

  const activeConfs = confederations.filter((c) => c.active !== false);

  const getTierRingStyle = (tier: ConfTier) => {
    switch (tier) {
      case ConfTier.SUPREME:
        return 'border-purple-400/80 animate-glow-supreme';
      case ConfTier.DIAMOND:
        return 'border-cyan-400/80 animate-glow-diamond';
      default:
        return 'border-white/15';
    }
  };

  const isStaff =
    currentUser && ['ADMIN', 'OWNER', 'MOD', 'MANAGER'].includes(currentUser.role);

  const navLinks = [
    { page: 'home', label: 'Início' },
    { page: 'confederations', label: 'Confederações' },
    { page: 'rankings', label: 'Rankings' },
    { page: 'simulador', label: 'Simulador' },
    { page: 'guides', label: 'Guias' },
    { page: 'recrutamento', label: 'Recrutamento' },
  ];

  const handleOpenMaletas = () => {
    setIsMaletasExpanded(true);
    onTrackMaletas?.();
  };

  return (
    <div className="min-h-screen flex flex-col bg-strongs-darker text-slate-200 relative">
      {/* 3-Zone Top Navigation Header */}
      <header className="sticky top-0 z-50 bg-strongs-darker/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-strongs-gold rounded-lg"
          >
            {!imgError ? (
              <img
                src="https://i.imgur.com/w4Yb9ZC.png"
                onError={() => setImgError(true)}
                alt="Strongs Brazil"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-white/20 group-hover:border-strongs-gold transition-colors"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-strongs-gold text-strongs-darker font-display font-bold flex items-center justify-center text-sm">
                SB
              </span>
            )}
            <span className="font-display text-2xl font-bold tracking-wider text-white group-hover:text-strongs-gold transition-colors">
              STRONGS <span className="text-strongs-gold">BRAZIL</span>
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Text Links */}
          <nav className="hidden md:flex items-center gap-5" aria-label="Navegação principal">
            {navLinks.map((item) => {
              const active =
                currentPage === item.page ||
                (item.page === 'guides' && currentPage === 'guide-detail');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-white border-strongs-gold'
                      : 'text-slate-400 border-transparent hover:text-white hover:border-white/25'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {currentUser && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors flex items-center gap-1.5 ${
                  currentPage === 'admin'
                    ? 'text-strongs-gold border-strongs-gold'
                    : 'text-slate-300 border-transparent hover:text-strongs-gold'
                }`}
              >
                <Shield size={14} />
                <span>{isStaff ? 'Painel Admin' : 'Meu Painel'}</span>
              </button>
            )}
          </nav>

          {/* Zone 3: Single Primary Account Action */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {currentUser ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="flex items-center gap-2 text-sm text-slate-200 hover:text-strongs-gold transition-colors whitespace-nowrap shrink-0"
                >
                  {currentUser.photoURL ? (
                    <img
                      src={sanitizeUrl(currentUser.photoURL)}
                      alt={currentUser.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover border border-white/20"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-strongs-surface-alt border border-white/15 flex items-center justify-center text-xs font-bold text-strongs-gold">
                      {(currentUser.name || 'M').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="font-medium max-w-[130px] truncate">{currentUser.name}</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                  title="Sair da conta"
                  aria-label="Sair da conta"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="bg-strongs-gold hover:bg-[#ffd633] text-strongs-darker font-semibold text-sm px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Entrar
              </button>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            className="md:hidden p-2 text-slate-200 hover:text-strongs-gold rounded-lg"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Abrir menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-strongs-dark border-t border-white/10 px-4 py-4 space-y-1.5 animate-fadeIn">
            {navLinks.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => {
                  onNavigate(item.page);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === item.page
                    ? 'bg-strongs-gold text-strongs-darker font-semibold'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))}

            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === 'admin'
                    ? 'bg-strongs-gold text-strongs-darker font-semibold'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {isStaff ? 'Painel Admin' : 'Meu Painel'}
              </button>
            )}

            <div className="pt-3 mt-2 border-t border-white/10">
              {currentUser ? (
                <div className="flex items-center justify-between px-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{currentUser.name}</div>
                    <div className="text-xs text-slate-400">{currentUser.role}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 px-3 py-2 rounded-lg bg-red-500/10"
                  >
                    <LogOut size={14} /> Sair
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('login');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full bg-strongs-gold text-strongs-darker font-semibold text-sm py-2.5 rounded-lg"
                >
                  Entrar / Cadastrar
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Active Confederations Ticker Strip */}
      {activeConfs.length > 0 && (
        <div className="relative border-b border-white/[0.06] bg-strongs-dark/70 py-2.5 overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-strongs-darker to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-strongs-darker to-transparent z-10 pointer-events-none" />

          <div className="flex w-full overflow-hidden">
            <div className="flex items-center space-x-10 animate-scroll w-max pr-10">
              {[0, 1].map((dup) =>
                activeConfs.map((conf, i) => (
                  <div
                    key={`${dup}-${conf.id}-${i}`}
                    className="flex items-center gap-2.5 shrink-0 opacity-85 hover:opacity-100 transition-opacity"
                  >
                    {conf.imageUrl ? (
                      <img
                        src={sanitizeUrl(conf.imageUrl)}
                        alt={conf.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`w-7 h-7 rounded-full border object-contain bg-black/40 ${getTierRingStyle(
                          conf.tier
                        )}`}
                      />
                    ) : (
                      <div
                        className={`w-7 h-7 rounded-full border bg-strongs-surface flex items-center justify-center ${getTierRingStyle(
                          conf.tier
                        )}`}
                      >
                        <Circle size={12} className="text-slate-500" />
                      </div>
                    )}
                    <span className="font-display text-base tracking-wider text-slate-200 uppercase">
                      {conf.name}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">{children}</main>

      {/* "Consiga Maletas" Stories Carousel Modal */}
      {isMaletasExpanded && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
          <div className="bg-strongs-surface w-full max-w-5xl h-[85vh] rounded-2xl border border-emerald-500/40 shadow-2xl flex flex-col overflow-hidden relative">
            <div className="flex justify-between items-center px-5 py-3.5 border-b border-white/10">
              <h3 className="text-xl font-display font-bold text-white flex items-center gap-2 tracking-wide">
                <Briefcase size={20} className="text-emerald-400" /> Consiga Maletas
              </h3>
              <button
                type="button"
                onClick={() => setIsMaletasExpanded(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>

            <div
              id="maletas-image-container"
              className="flex-1 overflow-hidden relative bg-black flex items-center justify-center"
            >
              {/* Stories 20s Progress Bars */}
              <div className="absolute top-4 left-4 right-14 flex gap-2 z-20">
                {STORY_IMAGES.map((_, idx) => (
                  <div
                    key={idx}
                    className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm"
                  >
                    <div
                      key={`progress-${idx}-${currentStoryIndex}`}
                      className={`h-full bg-white ${
                        idx === currentStoryIndex
                          ? ''
                          : idx < currentStoryIndex
                          ? 'w-full'
                          : 'w-0'
                      }`}
                      style={
                        idx === currentStoryIndex
                          ? { animation: 'storyProgress 20s linear forwards' }
                          : {}
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Fullscreen Toggle */}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="absolute top-2.5 right-3.5 z-20 p-2 text-white bg-black/40 hover:bg-black/70 rounded-full transition-colors"
                title={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
                aria-label="Alternar tela cheia"
              >
                {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>

              {/* Prev / Next */}
              <button
                type="button"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/50 hover:bg-black/80 rounded-full text-white z-20 transition-colors"
                onClick={() =>
                  setCurrentStoryIndex((prev) => (prev > 0 ? prev - 1 : STORY_IMAGES.length - 1))
                }
                aria-label="Imagem anterior"
              >
                <ChevronLeft size={26} />
              </button>

              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/50 hover:bg-black/80 rounded-full text-white z-20 transition-colors"
                onClick={() => setCurrentStoryIndex((prev) => (prev + 1) % STORY_IMAGES.length)}
                aria-label="Próxima imagem"
              >
                <ChevronRight size={26} />
              </button>

              <img
                key={currentStoryIndex}
                src={STORY_IMAGES[currentStoryIndex]}
                alt={`Consiga Maletas - Slide ${currentStoryIndex + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain animate-fadeIn"
              />
            </div>

            <div className="p-4 border-t border-white/10 flex flex-col sm:flex-row gap-3 justify-end bg-strongs-dark">
              <button
                type="button"
                onClick={() => setIsMaletasExpanded(false)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-300 hover:text-white border border-white/10 hover:bg-white/5 transition-colors"
              >
                Retornar ao Site
              </button>
              <a
                href="https://wa.me/5579988126434?text=Ol%C3%A1%2C%20eu%20vim%20pelo%20site%20da%20Strongs%20Brazil.%20Gostaria%20de%20or%C3%A7ar%20o%20seu%20servi%C3%A7o%20com%20o%20cupom%20do%20site.%20%3A%29"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackExternal?.('WhatsApp Consiga Maletas')}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Buttons with < / > minimize/maximize */}
      {currentPage !== 'simulador' && (
        <div className="fixed bottom-6 right-5 z-40 flex flex-col items-end gap-3">
          {isFabsVisible ? (
            <>
              <button
                type="button"
                onClick={() => setIsFabsVisible(false)}
                className="bg-strongs-surface text-slate-400 hover:text-white p-2 rounded-full shadow-lg border border-white/15 transition-colors"
                title="Minimizar botões"
                aria-label="Minimizar botões"
              >
                <ChevronRight size={18} />
              </button>

              {currentPage !== 'rankings' && (
                <button
                  type="button"
                  onClick={() => onNavigate('recrutamento')}
                  className="bg-strongs-gold text-strongs-darker p-3.5 rounded-full shadow-lg border border-white/30 hover:scale-105 transition-transform group relative"
                  title="Recrutamento"
                  aria-label="Ir para Recrutamento"
                >
                  <UserPlus size={24} strokeWidth={2.2} />
                  <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-strongs-darker border border-white/10 text-white px-2.5 py-1 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-semibold">
                    Recrutamento
                  </span>
                </button>
              )}

              {currentPage !== 'rankings' && (
                <button
                  type="button"
                  onClick={handleOpenMaletas}
                  className="bg-strongs-surface text-white px-3.5 py-2.5 rounded-full shadow-lg border border-emerald-500/60 hover:border-emerald-400 hover:scale-105 transition-all flex items-center gap-2"
                  title="Consiga Maletas"
                >
                  <Briefcase size={18} className="text-emerald-400" />
                  <span className="font-semibold text-xs hidden sm:inline whitespace-nowrap">
                    Consiga Maletas
                  </span>
                </button>
              )}

              <a
                href="https://chat.whatsapp.com/BgVkLvb5y2BLBga2PKoJrk"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackExternal?.('Grupo WhatsApp Strongs')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2.5 rounded-full shadow-lg border border-white/20 hover:scale-105 transition-all flex items-center gap-2"
                title="Junte-se ao nosso grupo"
              >
                <MessageCircle size={18} />
                <span className="font-semibold text-xs hidden sm:inline whitespace-nowrap">
                  Junte-se ao nosso grupo
                </span>
              </a>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsFabsVisible(true)}
              className="bg-strongs-surface text-white p-3.5 rounded-full shadow-lg border border-white/20 hover:border-strongs-gold hover:text-strongs-gold transition-colors"
              title="Mostrar botões"
              aria-label="Mostrar botões"
            >
              <ChevronLeft size={20} />
            </button>
          )}
        </div>
      )}

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.06] bg-strongs-darker py-8 px-4 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display text-base font-bold text-slate-300 tracking-wider">
              STRONGS BRAZIL
            </span>{' '}
            · © {new Date().getFullYear()} Desordem e Regresso.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button onClick={() => onNavigate('rankings')} className="hover:text-slate-200 transition-colors">
              Rankings
            </button>
            <button onClick={() => onNavigate('confederations')} className="hover:text-slate-200 transition-colors">
              Confederações
            </button>
            <button onClick={() => onNavigate('simulador')} className="hover:text-slate-200 transition-colors">
              Simulador
            </button>
            <a
              href="/guias"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('guides');
              }}
              className="hover:text-slate-200 transition-colors"
            >
              Guias Top Eleven
            </a>
            <button onClick={() => onNavigate('recrutamento')} className="hover:text-slate-200 transition-colors">
              Recrutamento
            </button>
            <a
              href="/privacidade"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="hover:text-slate-200 transition-colors"
            >
              Política de Privacidade
            </a>
            <a
              href="/termos"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('terms');
              }}
              className="hover:text-slate-200 transition-colors"
            >
              Termos de Uso
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
