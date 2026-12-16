import React, { useState } from 'react';
import { Dumbbell, Users } from 'lucide-react';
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

  const switchTab = (tab: 'TREINOS' | 'EQUIPE') => {
    setActiveTab(tab);
    onTrackSimulator?.(tab === 'TREINOS' ? 'Simulador de Treinos' : 'Simulador de Equipe');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
            Simulador Tático
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Planeje evolução de atributos e simule a força geral da sua equipe.
          </p>
        </div>

        <div className="inline-flex bg-strongs-surface border border-white/10 rounded-xl p-1 w-full sm:w-auto">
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
