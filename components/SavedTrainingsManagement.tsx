import React, { useState } from 'react';
import { Dumbbell, Trash2, Play, Search, Target } from 'lucide-react';
import { AppData, User, SavedTraining, TIER_ICONS, TIER_LABELS } from '../types';
import { saveData } from '../services/storage';

interface SavedTrainingsManagementProps {
  data: AppData;
  currentUser: User;
  onUpdateData: (data: AppData) => void;
  onUpdateSavedTrainings?: (trainings: SavedTraining[]) => void;
  onNavigateToSimulator?: () => void;
}

export const SavedTrainingsManagement: React.FC<SavedTrainingsManagementProps> = ({
  data,
  currentUser,
  onUpdateData,
  onUpdateSavedTrainings,
  onNavigateToSimulator,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const userTrainings = (data.savedTrainings || []).filter((t) => t.userId === currentUser.id);

  const filteredTrainings = userTrainings.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.positions.join(', ').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    const newSavedTrainings = (data.savedTrainings || []).filter((t) => t.id !== id);
    const updatedData = {
      ...data,
      savedTrainings: newSavedTrainings,
    };
    saveData(updatedData);
    onUpdateData(updatedData);
    onUpdateSavedTrainings?.(newSavedTrainings);
    setConfirmDeleteId(null);
  };

  const handleLoad = (training: SavedTraining) => {
    localStorage.setItem('loadTraining', JSON.stringify(training));
    if (onNavigateToSimulator) {
      onNavigateToSimulator();
    } else {
      window.location.href = '/simulador';
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <Dumbbell size={20} className="text-strongs-gold" /> Meus Treinos Salvos
        </h3>
        <p className="text-sm text-slate-400 mt-0.5">
          Carregue ou gerencie os planos de treino criados no simulador.
        </p>
      </div>

      <div className="bg-strongs-surface border border-white/[0.08] rounded-xl p-5 space-y-5">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Buscar por nome ou posição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-strongs-darker border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
          />
        </div>

        <div className="space-y-3">
          {filteredTrainings.length === 0 ? (
            <div className="text-center py-12 bg-strongs-darker rounded-xl border border-white/5 space-y-2">
              <Dumbbell className="mx-auto text-slate-600" size={36} />
              <p className="text-sm text-slate-300">Nenhum treino salvo encontrado.</p>
              <p className="text-xs text-slate-500">
                Acesse o Simulador para criar e salvar seus treinos personalizados.
              </p>
            </div>
          ) : (
            filteredTrainings.map((training) => (
              <div
                key={training.id}
                className="bg-strongs-darker border border-white/[0.08] rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-white/20 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-semibold text-white truncate">{training.name}</h4>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                    <span className="inline-flex items-center gap-1 text-strongs-gold font-medium">
                      <Target size={12} /> {(training.positions || []).length > 0 ? training.positions.join(', ') : 'Sem posição'}
                    </span>
                    {training.tier && training.tier !== 'NONE' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-slate-200">
                          <img
                            src={TIER_ICONS[training.tier]}
                            alt={TIER_LABELS[training.tier]}
                            className="w-4 h-4 object-contain"
                            referrerPolicy="no-referrer"
                          />
                          {TIER_LABELS[training.tier]}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {(training.drillSteps || []).length} etapas
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(training.createdAt).toLocaleDateString('pt-BR')}</span>
                  </div>

                  {(training.drillSteps || []).length > 0 && (
                    <div className="mt-2.5 pl-3 border-l border-white/10 space-y-0.5">
                      {(training.drillSteps || []).slice(0, 3).map((step, idx) => (
                        <div key={idx} className="text-xs text-slate-400">
                          <span className="text-white font-mono">{step.count}x</span> {step.drillName}
                        </div>
                      ))}
                      {(training.drillSteps || []).length > 3 && (
                        <div className="text-xs text-slate-500">
                          + {(training.drillSteps || []).length - 3} etapas adicionais
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => handleLoad(training)}
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 bg-strongs-gold hover:bg-[#ffd633] text-strongs-darker px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
                  >
                    <Play size={14} /> Carregar
                  </button>

                  {confirmDeleteId === training.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(training.id)}
                        className="px-3 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-lg"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-2 text-xs text-slate-400 hover:text-white"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(training.id)}
                      className="p-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/20 transition-colors"
                      title="Excluir treino"
                      aria-label="Excluir treino"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
