import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Dumbbell, Users, Maximize2, Minimize2 } from 'lucide-react';
import { TrainingSimulator } from './TrainingSimulator';
import { TeamSimulator } from './TeamSimulator';
import { AppData, User, SavedTraining } from '../types';

interface SimulatorPageProps {
  currentUser: User | null;
  data: AppData;
  onDataChange: (d: AppData) => void;
  onUpdateSavedTrainings: (trainings: SavedTraining[]) => Promise<void>;
  onTrackSimulator?: (tabName: string) => void;
}

export const SimulatorPage: React.FC<SimulatorPageProps> = ({
  currentUser,
  data,
  onDataChange,
  onUpdateSavedTrainings,
  onTrackSimulator,
}) => {
  const [activeTab, setActiveTab] = useState<'TREINOS' | 'EQUIPE'>('TREINOS');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const switchTab = (tab: 'TREINOS' | 'EQUIPE') => {
    setActiveTab(tab);
    onTrackSimulator?.(tab === 'TREINOS' ? 'Simulador de Treinos' : 'Simulador de Equipe');
  };

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    try {
      const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> };
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else if ((doc as any).webkitFullscreenElement && doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // Fallback CSS fullscreen already exited
    }
  }, []);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    try {
      const el = containerRef.current as (HTMLDivElement & {
        webkitRequestFullscreen?: () => Promise<void>;
      }) | null;
      if (el?.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el?.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Fallback CSS viewport fullscreen remains active (e.g. iOS Safari or sandboxed iframe)
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  // Sync state when user exits native browser fullscreen via Esc
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const nativeActive = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      if (!nativeActive) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Support Esc key when in CSS fallback fullscreen and lock background body scroll
  useEffect(() => {
    if (!isFullscreen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[90] bg-strongs-darker overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar animate-fadeIn'
          : 'space-y-6 animate-fadeIn'
      }
    >
      <Helmet>
        <title>Simulador de Treinos Top Eleven Grátis (Planilha) | Strongs Brazil</title>
        <meta
          name="description"
          content="Simule treinos do Top Eleven gratuitamente: calcule atributos brancos e cinzas, dedução de Tier, regra dos 180%, eficiência de exercícios e salve seu elenco."
        />
        <meta
          name="keywords"
          content="simulador de treinos top eleven, planilha de treino top eleven, simulador top eleven gratis, calcular treino top eleven, atributos brancos e cinzas top eleven, regra dos 180 top eleven, jogadores mutantes top eleven"
        />
        <link rel="canonical" href="https://strongsbrazil.com/simulador" />
      </Helmet>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
            Simulador Tático
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Planeje evolução de atributos e simule a força geral da sua equipe.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="inline-flex bg-strongs-surface border border-white/10 rounded-xl p-1 flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => switchTab('TREINOS')}
              className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'TREINOS'
                  ? 'bg-strongs-gold text-strongs-darker'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Dumbbell size={15} /> Simulador de Treinos
            </button>
            <button
              type="button"
              onClick={() => switchTab('EQUIPE')}
              className={`flex-1 sm:flex-initial px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                activeTab === 'EQUIPE'
                  ? 'bg-strongs-gold text-strongs-darker'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users size={15} /> Simulador de Equipe
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Sair da tela cheia (Esc)' : 'Expandir simulador em tela cheia'}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
              isFullscreen
                ? 'bg-strongs-gold/15 border-strongs-gold/50 text-strongs-gold hover:bg-strongs-gold/25'
                : 'bg-strongs-surface border-white/15 text-slate-200 hover:text-white hover:border-white/30'
            }`}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}</span>
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'TREINOS' ? (
          <TrainingSimulator
            currentUser={currentUser}
            data={data}
            onDataChange={onDataChange}
            onUpdateSavedTrainings={onUpdateSavedTrainings}
          />
        ) : (
          <TeamSimulator />
        )}
      </div>
    </div>
  );
};
