import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import {
  AppData,
  User,
  UserRole,
  Member,
  Confederation,
  NewsPost,
  JoinApplication,
  ArchivedSeason,
  Top100Entry,
  GameResult,
  Attendance,
  GlobalSettings,
  ConfTier,
  SavedTraining,
  EspionagemEntry,
  CopaStrongsParticipant,
} from '../types';
import { Button } from './Button';
import {
  Trash2,
  ShieldCheck,
  ClipboardList,
  UserPlus,
  History,
  Users,
  Edit3,
  X,
  Save,
  CheckCircle2,
  MinusCircle,
  UserMinus,
  UserCheck,
  Dumbbell,
  ArrowLeft,
  Settings,
  Lock,
  Plus,
  Archive,
  AlertTriangle,
  Globe,
  MessageCircle,
  Trophy,
  Search,
  BarChart3,
  MailCheck,
  MailWarning,
} from 'lucide-react';
import { DEFAULT_NEWS_COVER } from '../services/storage';
import { calculateTop100Points } from '../utils';
import { sanitizeUrl, generateSafeId, isPrimaryOwner } from '../utils/security';
import { SavedTrainingsManagement } from './SavedTrainingsManagement';
import { EspionagemManagement } from './EspionagemManagement';
import { AnalyticsDashboard } from './AnalyticsDashboard';

interface AdminPanelProps {
  data: AppData;
  currentUser: User;
  onSaveMember: (member: Member) => void;
  onDeleteMember: (memberId: string) => void;
  onUpdateUsers: (users: User[]) => void;
  onDeleteUser: (userId: string) => void;
  onUpdateConfs: (confs: Confederation[]) => void;
  onUpdateNews: (news: NewsPost[]) => void;
  onUpdateTop100: (history: Top100Entry[]) => void;
  onUpdateJoinApps: (apps: JoinApplication[]) => void;
  onUpdateSeasons: (seasons: ArchivedSeason[]) => void;
  onUpdateSettings: (settings: GlobalSettings) => void;
  onUpdateSavedTrainings: (trainings: SavedTraining[]) => void;
  onUpdateEspionagem: (espionagemData: EspionagemEntry[]) => void;
  onUpdateCopaStrongs: (copaData: CopaStrongsParticipant[]) => void;
  onDeleteExtensiveConfederation: (confId: string) => void;
  onResetDB: (fullData: AppData) => void;
  onUpdateData: (data: AppData) => void;
  onNavigateToSimulator?: () => void;
  onAuditAction?: (action: string, details: string, severity?: 'INFO' | 'WARN' | 'HIGH') => void;
}

type AdminTab =
  | 'ANALYTICS'
  | 'USERS'
  | 'CONFS'
  | 'NEWS'
  | 'JOIN_APPS'
  | 'SEASONS'
  | 'TOP100'
  | 'COPA_STRONGS'
  | 'ESPIONAGEM'
  | 'TREINOS'
  | 'CONFIG';

// --- 1. Permissions Editor Modal ---
const PermissionsEditor: React.FC<{
  user: User;
  confs: Confederation[];
  onSave: (userId: string, confIds: string[]) => void;
  onClose: () => void;
}> = ({ user, confs, onSave, onClose }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(user.allowedConfIds || []);

  const toggleConf = (confId: string) => {
    setSelectedIds((prev) =>
      prev.includes(confId) ? prev.filter((id) => id !== confId) : [...prev, confId]
    );
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-strongs-surface w-full max-w-md rounded-2xl border border-white/15 shadow-2xl flex flex-col p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-display text-2xl font-bold text-white">Permissões de Gestor</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Selecione as confederações que <strong className="text-white">{user.name}</strong> pode gerenciar.
            </p>
          </div>
          <Button variant="ghost" onClick={onClose} className="p-1.5">
            <X size={18} />
          </Button>
        </div>

        <div className="bg-strongs-darker p-2.5 rounded-xl border border-white/10 max-h-[300px] overflow-y-auto custom-scrollbar space-y-2">
          {confs.map((conf) => {
            const active = selectedIds.includes(conf.id);
            return (
              <button
                type="button"
                key={conf.id}
                onClick={() => toggleConf(conf.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors border ${
                  active
                    ? 'bg-strongs-gold/15 border-strongs-gold/50 text-white'
                    : 'bg-strongs-surface border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                    active ? 'bg-strongs-gold border-strongs-gold' : 'border-slate-500'
                  }`}
                >
                  {active && <CheckCircle2 size={13} className="text-strongs-darker" />}
                </div>
                <span className="text-sm font-medium">{conf.name}</span>
              </button>
            );
          })}
          {confs.length === 0 && (
            <p className="text-center text-slate-500 text-xs py-6">Nenhuma confederação ativa.</p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onSave(user.id, selectedIds);
              onClose();
            }}
          >
            Salvar Permissões
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// --- 2. Confederation Editor Modal ---
const ConfEditor: React.FC<{
  conf: Confederation | null;
  onSave: (c: Confederation) => void;
  onClose: () => void;
}> = ({ conf, onSave, onClose }) => {
  const [formData, setFormData] = useState<Confederation>(
    conf || {
      id: '',
      name: '',
      tier: ConfTier.GOLD,
      imageUrl: '',
      active: true,
    }
  );
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      setFormError('O nome da confederação é obrigatório.');
      return;
    }
    onSave({ ...formData, name: formData.name.trim() });
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-strongs-surface w-full max-w-md rounded-2xl border border-white/15 shadow-2xl flex flex-col p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold text-white">
            {conf ? 'Editar Confederação' : 'Nova Confederação'}
          </h3>
          <Button variant="ghost" onClick={onClose} className="p-1.5">
            <X size={18} />
          </Button>
        </div>

        {formError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-200 px-3 py-2 rounded-lg text-xs">
            {formError}
          </div>
        )}

        <div>
          <label className="text-xs text-slate-300 font-medium block mb-1.5">Nome</label>
          <input
            className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        <div>
          <label className="text-xs text-slate-300 font-medium block mb-1.5">Divisão (Tier)</label>
          <select
            className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
            value={formData.tier}
            onChange={(e) => setFormData({ ...formData, tier: e.target.value as ConfTier })}
          >
            {Object.values(ConfTier).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-slate-300 font-medium block mb-1.5">
            URL da Imagem (Escudo / Capa)
          </label>
          <input
            className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
            value={formData.imageUrl || ''}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            placeholder="https://..."
          />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, active: !formData.active })}
            className={`w-11 h-6 rounded-full transition-colors relative ${
              formData.active ? 'bg-emerald-600' : 'bg-slate-700'
            }`}
          >
            <div
              className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                formData.active ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
          <span className="text-xs text-slate-300 font-medium">
            {formData.active ? 'Ativa no portal' : 'Inativa'}
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-3">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit}>Salvar</Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// --- 3. Member Score Editor Modal (All 4 Weeks Always Open) ---
const MemberEditor: React.FC<{
  member: Member;
  activeWeekSetting: number;
  onSave: (m: Member) => void;
  onClose: () => void;
}> = ({ member, activeWeekSetting, onSave, onClose }) => {
  const [editedMember, setEditedMember] = useState<Member>(JSON.parse(JSON.stringify(member)));
  const [activeWeek, setActiveWeek] = useState(activeWeekSetting);

  const updateGame = (
    weekIdx: number,
    gameIdx: number,
    field: 'result' | 'attendance',
    value: any
  ) => {
    const newWeeks = [...editedMember.weeks];
    if (!newWeeks[weekIdx]) newWeeks[weekIdx] = { games: [] };
    if (!newWeeks[weekIdx].games[gameIdx]) {
      newWeeks[weekIdx].games[gameIdx] = { result: 'NONE', attendance: 'NONE' };
    }
    newWeeks[weekIdx].games[gameIdx] = {
      ...newWeeks[weekIdx].games[gameIdx],
      [field]: value,
    };
    setEditedMember({ ...editedMember, weeks: newWeeks });
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-strongs-surface w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/15 shadow-2xl flex flex-col">
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-strongs-dark">
          <div>
            <h3 className="font-display text-2xl font-bold text-white leading-none">
              {editedMember.teamName}
            </h3>
            <p className="text-slate-400 text-xs mt-1">{editedMember.name}</p>
          </div>
          <Button variant="ghost" onClick={onClose} className="p-1.5">
            <X size={20} />
          </Button>
        </div>

        {/* All 4 Weeks Always Open */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-strongs-darker">
          {[0, 1, 2, 3].map((weekIdx) => (
            <button
              type="button"
              key={weekIdx}
              onClick={() => setActiveWeek(weekIdx)}
              className={`py-3 text-xs font-semibold transition-colors border-b-2 ${
                activeWeek === weekIdx
                  ? 'border-strongs-gold text-strongs-gold bg-strongs-gold/10'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Semana {weekIdx + 1}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar space-y-4">
          {[0, 1, 2, 3].map((gameIdx) => {
            const game = editedMember.weeks[activeWeek]?.games[gameIdx] || {
              result: 'NONE',
              attendance: 'NONE',
            };

            return (
              <div
                key={gameIdx}
                className="bg-strongs-darker p-4 rounded-xl border border-white/[0.08]"
              >
                <div className="mb-3 text-xs text-strongs-gold font-semibold">
                  Jogo {gameIdx + 1}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Resultado</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'result', 'WIN')}
                        className={`p-2 rounded-lg text-xs font-semibold border transition-colors ${
                          game.result === 'WIN'
                            ? 'bg-emerald-600 text-white border-emerald-400'
                            : 'bg-strongs-surface text-slate-400 border-white/10 hover:text-white'
                        }`}
                      >
                        Vitória
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'result', 'DRAW')}
                        className={`p-2 rounded-lg text-xs font-semibold border transition-colors ${
                          game.result === 'DRAW'
                            ? 'bg-slate-600 text-white border-slate-400'
                            : 'bg-strongs-surface text-slate-400 border-white/10 hover:text-white'
                        }`}
                      >
                        Empate
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'result', 'LOSS')}
                        className={`p-2 rounded-lg text-xs font-semibold border transition-colors ${
                          game.result === 'LOSS'
                            ? 'bg-red-600 text-white border-red-400'
                            : 'bg-strongs-surface text-slate-400 border-white/10 hover:text-white'
                        }`}
                      >
                        Derrota
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Presença</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'attendance', 'PRESENT')}
                        title="Presente"
                        className={`p-2 rounded-lg flex items-center justify-center transition-colors border ${
                          game.attendance === 'PRESENT'
                            ? 'bg-blue-600 text-white border-blue-400'
                            : 'bg-strongs-surface text-slate-500 border-white/10 hover:text-white'
                        }`}
                      >
                        <UserCheck size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'attendance', 'ABSENT')}
                        title="Ausente"
                        className={`p-2 rounded-lg flex items-center justify-center transition-colors border ${
                          game.attendance === 'ABSENT'
                            ? 'bg-amber-600 text-white border-amber-400'
                            : 'bg-strongs-surface text-slate-500 border-white/10 hover:text-white'
                        }`}
                      >
                        <UserMinus size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'attendance', 'NO_TRAIN')}
                        title="Sem Treino (Penalidade)"
                        className={`p-2 rounded-lg flex items-center justify-center transition-colors border ${
                          game.attendance === 'NO_TRAIN'
                            ? 'bg-red-700 text-white border-red-400'
                            : 'bg-strongs-surface text-slate-500 border-white/10 hover:text-white'
                        }`}
                      >
                        <Dumbbell size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateGame(activeWeek, gameIdx, 'attendance', 'NONE')}
                        title="Limpar"
                        className={`p-2 rounded-lg flex items-center justify-center transition-colors border ${
                          game.attendance === 'NONE'
                            ? 'bg-slate-600 text-white border-slate-400'
                            : 'bg-strongs-surface text-slate-500 border-white/10 hover:text-white'
                        }`}
                      >
                        <MinusCircle size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/10 bg-strongs-dark flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={() => {
              onSave(editedMember);
              onClose();
            }}
          >
            <Save size={15} /> Salvar Alterações
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

// --- 4. Settings Management ---
const SettingsManagement: React.FC<{
  data: AppData;
  onUpdateSettings: (s: GlobalSettings) => void;
}> = ({ data, onUpdateSettings }) => (
  <div className="bg-strongs-surface p-6 rounded-xl border border-white/[0.08] max-w-2xl">
    <h3 className="font-display text-2xl font-bold text-white pb-3 border-b border-white/[0.08]">
      Configurações Globais
    </h3>
    <div className="mt-5 space-y-3">
      <label className="block text-xs text-slate-400 font-medium">
        Semana de Referência Padrão
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((weekIdx) => (
          <button
            type="button"
            key={weekIdx}
            onClick={() => onUpdateSettings({ ...data.settings, activeWeek: weekIdx })}
            className={`p-4 rounded-xl border transition-colors ${
              data.settings.activeWeek === weekIdx
                ? 'bg-strongs-gold/15 border-strongs-gold text-white'
                : 'bg-strongs-darker border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <span className="font-display text-xl font-bold block">Semana {weekIdx + 1}</span>
            <span className="text-[11px] text-slate-400">
              {data.settings.activeWeek === weekIdx ? 'Padrão' : 'Disponível'}
            </span>
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Define qual semana abre selecionada por padrão ao editar resultados de membros. Todas as 4 semanas permanecem liberadas para edição.
      </p>
    </div>
  </div>
);

// --- 5. Seasons Management ---
const SeasonsManagement: React.FC<{
  data: AppData;
  onUpdateSeasons: (s: ArchivedSeason[]) => void;
  onSaveMember: (m: Member) => void;
  onAuditAction?: (action: string, details: string, severity?: 'INFO' | 'WARN' | 'HIGH') => void;
}> = ({ data, onUpdateSeasons, onSaveMember, onAuditAction }) => {
  const [seasonName, setSeasonName] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleArchiveAndReset = () => {
    if (!seasonName.trim()) {
      setFeedback('Informe o nome da temporada antes de arquivar.');
      return;
    }

    const newArchive: ArchivedSeason = {
      id: Date.now().toString(),
      name: seasonName.trim(),
      date: new Date().toISOString(),
      members: JSON.parse(JSON.stringify(data.members)),
      confederations: JSON.parse(JSON.stringify(data.confederations)),
    };

    onUpdateSeasons([...data.archivedSeasons, newArchive]);

    const createEmptyWeeks = () =>
      Array(4)
        .fill(null)
        .map(() => ({
          games: Array(4)
            .fill(null)
            .map(() => ({
              result: 'NONE' as GameResult,
              attendance: 'NONE' as Attendance,
            })),
        }));

    data.members.forEach((member) => {
      onSaveMember({ ...member, weeks: createEmptyWeeks() });
    });

    onAuditAction?.('ARQUIVAR_TEMPORADA', `Temporada "${seasonName.trim()}" arquivada e pontuações resetadas.`, 'WARN');
    setSeasonName('');
    setIsConfirming(false);
    setFeedback('Temporada arquivada e pontuações resetadas com sucesso.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-strongs-surface p-6 rounded-xl border border-white/[0.08] space-y-5">
        <div className="flex items-center gap-2">
          <Archive size={20} className="text-strongs-gold" />
          <h3 className="font-display text-2xl font-bold text-white">Gerenciador de Temporadas</h3>
        </div>

        {feedback && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 px-4 py-2.5 rounded-lg text-sm">
            {feedback}
          </div>
        )}

        <div className="bg-strongs-darker border border-white/10 p-5 rounded-xl space-y-4">
          <div>
            <h4 className="text-base font-semibold text-white">Finalizar Temporada Atual</h4>
            <p className="text-xs text-slate-400 mt-1">
              Salva os dados atuais (Membros, Confederações e Pontuações) no histórico e{' '}
              <strong className="text-red-400">zera todas as pontuações</strong> para iniciar uma nova temporada.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 items-end">
            <div className="w-full md:flex-1">
              <label className="text-xs text-slate-400 block mb-1.5">Nome da Temporada</label>
              <input
                className="w-full bg-strongs-surface border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
                placeholder="Ex: Temporada 42 - Março"
                value={seasonName}
                onChange={(e) => setSeasonName(e.target.value)}
              />
            </div>

            {!isConfirming ? (
              <Button onClick={() => setIsConfirming(true)} className="whitespace-nowrap py-2.5">
                Arquivar e Resetar
              </Button>
            ) : (
              <div className="flex items-center gap-2 bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/30">
                <span className="text-red-300 text-xs font-medium">Confirmar reset?</span>
                <Button variant="danger" onClick={handleArchiveAndReset} className="text-xs py-1.5 px-3">
                  Confirmar
                </Button>
                <Button variant="ghost" onClick={() => setIsConfirming(false)} className="text-xs py-1.5 px-3">
                  Cancelar
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-slate-400 pb-2 border-b border-white/[0.08]">
            Histórico Arquivado ({data.archivedSeasons.length})
          </h4>
          {[...data.archivedSeasons].reverse().map((season) => (
            <div
              key={season.id}
              className="bg-strongs-darker p-4 rounded-xl border border-white/[0.06] flex justify-between items-center"
            >
              <div>
                <h5 className="text-white font-semibold text-sm">{season.name}</h5>
                <p className="text-xs text-slate-500">
                  Arquivado em {new Date(season.date).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="text-right text-xs text-slate-400 font-mono tabular-nums">
                <div>{season.members.length} membros</div>
                <div className="text-slate-500">{season.confederations.length} confs</div>
              </div>
            </div>
          ))}
          {data.archivedSeasons.length === 0 && (
            <p className="text-center text-slate-500 text-sm py-6">Nenhuma temporada arquivada ainda.</p>
          )}
        </div>
      </div>
    </div>
  );
};

// --- 6. User Management ---
const UserManagement: React.FC<{
  data: AppData;
  currentUser: User;
  onUpdateUsers: (users: User[]) => void;
  onDeleteUser: (userId: string) => void;
  onAuditAction?: (action: string, details: string, severity?: 'INFO' | 'WARN' | 'HIGH') => void;
}> = ({ data, currentUser, onUpdateUsers, onDeleteUser, onAuditAction }) => {
  const [permissionUser, setPermissionUser] = useState<User | null>(null);
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canManageUsers = ['ADMIN', 'OWNER', 'MOD'].includes(currentUser.role);
  const canDeleteUsers = ['ADMIN', 'OWNER'].includes(currentUser.role);

  const availableRoles: UserRole[] =
    currentUser.role === 'OWNER'
      ? Object.values(UserRole)
      : currentUser.role === 'ADMIN'
      ? Object.values(UserRole).filter((r) => r !== UserRole.OWNER)
      : currentUser.role === 'MOD'
      ? [UserRole.USER, UserRole.MEMBER, UserRole.MANAGER]
      : [];

  const handleRoleChange = (user: User, newRole: UserRole) => {
    const updated = data.users.map((u) => (u.id === user.id ? { ...u, role: newRole } : u));
    onUpdateUsers(updated);
    onAuditAction?.(
      'ALTERACAO_CARGO',
      `Cargo de ${user.name} (${user.email || user.username}) alterado de ${user.role} para ${newRole}.`,
      'WARN'
    );
  };

  const handlePermissionsSave = (userId: string, confIds: string[]) => {
    const updated = data.users.map((u) =>
      u.id === userId ? { ...u, allowedConfIds: confIds } : u
    );
    onUpdateUsers(updated);
    onAuditAction?.('PERMISSAO_GESTOR', `Permissões de confederação atualizadas (${confIds.length} confs).`, 'INFO');
  };

  const filteredUsers = data.users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {permissionUser && (
        <PermissionsEditor
          user={permissionUser}
          confs={data.confederations.filter((c) => c.active !== false)}
          onSave={handlePermissionsSave}
          onClose={() => setPermissionUser(null)}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-bold text-white">Gerenciar Usuários</h3>
          <p className="text-xs text-slate-400">
            {data.users.length} contas registradas · Controle de cargos, verificação de e-mail e gestores.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar usuário ou e-mail..."
            className="w-full bg-strongs-surface border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-strongs-surface rounded-xl border border-white/[0.08] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs text-slate-400 bg-strongs-darker border-b border-white/[0.08]">
              <tr>
                <th className="p-3.5 font-medium">Conta</th>
                <th className="p-3.5 font-medium">E-mail / Acesso</th>
                <th className="p-3.5 font-medium">Cargo</th>
                <th className="p-3.5 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-3.5">
                    <div className="font-semibold text-white">{user.name}</div>
                    <div className="text-xs text-slate-500">@{user.username}</div>
                  </td>
                  <td className="p-3.5">
                    {user.email ? (
                      <div className="space-y-0.5">
                        <div className="text-xs text-slate-200">{user.email}</div>
                        <div className="flex items-center gap-2 text-[11px]">
                          {user.emailVerified ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <MailCheck size={12} /> Verificado
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-400">
                              <MailWarning size={12} /> Pendente
                            </span>
                          )}
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-400">
                            {user.authProvider === 'google'
                              ? 'Google'
                              : user.authProvider === 'password'
                              ? 'E-mail'
                              : 'Legado'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">Conta legada (sem e-mail)</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user, e.target.value as UserRole)}
                        className="bg-strongs-darker border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-strongs-gold focus:outline-none disabled:opacity-50"
                        disabled={
                          !canManageUsers ||
                          (user.role === 'OWNER' && currentUser.role !== 'OWNER') ||
                          (user.role === 'ADMIN' && currentUser.role === 'MOD') ||
                          user.id === currentUser.id
                        }
                      >
                        {availableRoles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                        {!availableRoles.includes(user.role) && (
                          <option key={user.role} value={user.role} disabled>
                            {user.role}
                          </option>
                        )}
                      </select>

                      {user.role === 'MANAGER' && canManageUsers && (
                        <button
                          type="button"
                          onClick={() => setPermissionUser(user)}
                          className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/20 transition-colors"
                          title="Gerenciar Confederações Permitidas"
                        >
                          <ShieldCheck size={14} />
                        </button>
                      )}
                    </div>
                    {user.role === 'MANAGER' &&
                      user.allowedConfIds &&
                      user.allowedConfIds.length > 0 && (
                        <div className="text-[11px] text-slate-500 mt-1">
                          {user.allowedConfIds.length} conf(s) permitida(s)
                        </div>
                      )}
                  </td>
                  <td className="p-3.5 text-right">
                    {canDeleteUsers &&
                      (user.role !== 'OWNER' || currentUser.role === 'OWNER') &&
                      user.id !== currentUser.id && (
                        <>
                          {confirmDeleteId === user.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteUser(user.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1 rounded-md bg-red-600 text-white text-xs font-semibold"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs text-slate-400 hover:text-white"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(user.id)}
                              className="text-red-400 hover:text-white hover:bg-red-600/80 p-2 rounded-lg transition-colors"
                              title="Excluir Usuário"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- 7. ConfManagement (4 Weeks Open + Win-Rate & Presence Calculator) ---
const ConfManagement: React.FC<{
  data: AppData;
  currentUser: User;
  onSaveMember: (m: Member) => void;
  onDeleteMember: (id: string) => void;
  onUpdateConfs: (c: Confederation[]) => void;
  onDeleteConfederation: (confId: string) => void;
  onAuditAction?: (action: string, details: string, severity?: 'INFO' | 'WARN' | 'HIGH') => void;
}> = ({
  data,
  currentUser,
  onSaveMember,
  onDeleteMember,
  onUpdateConfs,
  onDeleteConfederation,
  onAuditAction,
}) => {
  const [selectedConfId, setSelectedConfId] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editingConf, setEditingConf] = useState<Confederation | null>(null);
  const [confirmDeleteConfId, setConfirmDeleteConfId] = useState<string | null>(null);

  const [newMemberName, setNewMemberName] = useState('');
  const [newTeamName, setNewTeamName] = useState('');

  const handleSaveConf = (conf: Confederation) => {
    const newConfs = [...data.confederations];
    if (conf.id) {
      const idx = newConfs.findIndex((c) => c.id === conf.id);
      if (idx >= 0) newConfs[idx] = conf;
    } else {
      newConfs.push({ ...conf, id: Date.now().toString() });
    }
    onUpdateConfs(newConfs);
    setEditingConf(null);
  };

  const handleConfirmDeleteConf = (conf: Confederation) => {
    onDeleteConfederation(conf.id);
    onAuditAction?.('EXCLUIR_CONFEDERACAO', `Confederação "${conf.name}" excluída.`, 'HIGH');
    if (selectedConfId === conf.id) setSelectedConfId(null);
    setConfirmDeleteConfId(null);
  };

  const handleAddMember = () => {
    if (!selectedConfId || !newMemberName.trim() || !newTeamName.trim()) return;
    const newMember: Member = {
      id: Date.now().toString(),
      name: newMemberName.trim(),
      teamName: newTeamName.trim(),
      confId: selectedConfId,
      isManager: false,
      weeks: Array(4)
        .fill(null)
        .map(() => ({
          games: Array(4)
            .fill(null)
            .map(() => ({
              result: 'NONE' as GameResult,
              attendance: 'NONE' as Attendance,
            })),
        })),
    };
    onSaveMember(newMember);
    setNewMemberName('');
    setNewTeamName('');
  };

  const selectedConfName = data.confederations.find((c) => c.id === selectedConfId)?.name;
  const isOwnerOrAdmin = ['OWNER', 'ADMIN', 'MOD'].includes(currentUser.role);

  const sortedConfs = [...data.confederations].sort((a, b) => {
    if (a.active === b.active) return 0;
    return a.active ? -1 : 1;
  });

  const visibleConfs = sortedConfs.filter((conf) => {
    if (isOwnerOrAdmin) return true;
    if (currentUser.role === 'MANAGER') {
      return currentUser.allowedConfIds?.includes(conf.id);
    }
    return false;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 relative">
      {editingMember && (
        <MemberEditor
          member={editingMember}
          activeWeekSetting={data.settings?.activeWeek || 0}
          onSave={onSaveMember}
          onClose={() => setEditingMember(null)}
        />
      )}

      {editingConf && (
        <ConfEditor
          conf={editingConf.id ? editingConf : null}
          onSave={handleSaveConf}
          onClose={() => setEditingConf(null)}
        />
      )}

      {/* Confederation List Column */}
      <div
        className={`bg-strongs-surface p-4 rounded-xl md:col-span-1 border border-white/[0.08] ${
          selectedConfId ? 'hidden md:block' : 'block'
        }`}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display text-xl font-bold text-white">Confederações</h3>
          {isOwnerOrAdmin && (
            <Button
              variant="secondary"
              className="px-2.5 py-1.5 text-xs"
              onClick={() =>
                setEditingConf({
                  id: '',
                  name: '',
                  tier: ConfTier.GOLD,
                  imageUrl: '',
                  active: true,
                })
              }
            >
              <Plus size={14} /> Nova
            </Button>
          )}
        </div>

        <div className="space-y-2">
          {visibleConfs.map((conf) => (
            <div
              key={conf.id}
              className={`p-3 rounded-xl border transition-colors relative ${
                selectedConfId === conf.id
                  ? 'border-strongs-gold bg-strongs-gold/10'
                  : 'border-white/[0.08] bg-strongs-darker hover:border-white/20'
              } ${!conf.active ? 'opacity-50' : ''}`}
            >
              <div
                onClick={() => setSelectedConfId(conf.id)}
                className="cursor-pointer pr-14"
              >
                <span className="font-semibold text-sm text-white block truncate">{conf.name}</span>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                  <span>{conf.tier}</span>
                  {!conf.active && (
                    <>
                      <span>·</span>
                      <span className="text-red-400 font-medium">Inativa</span>
                    </>
                  )}
                </div>
              </div>

              {isOwnerOrAdmin && (
                <div className="absolute top-3 right-2.5 flex gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingConf(conf);
                    }}
                    className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5"
                    title="Editar Confederação"
                  >
                    <Edit3 size={14} />
                  </button>
                  {['OWNER', 'ADMIN'].includes(currentUser.role) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteConfId(conf.id);
                      }}
                      className="text-slate-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5"
                      title="Excluir Confederação"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              )}

              {confirmDeleteConfId === conf.id && (
                <div className="mt-3 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs space-y-2">
                  <p className="text-red-200">
                    Excluir <strong>{conf.name}</strong> e todos os seus membros e histórico?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirmDeleteConf(conf)}
                      className="px-2.5 py-1 bg-red-600 text-white rounded font-semibold"
                    >
                      Excluir tudo
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteConfId(null)}
                      className="px-2 py-1 text-slate-300"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Member List Column */}
      <div
        className={`bg-strongs-surface p-4 rounded-xl md:col-span-2 border border-white/[0.08] ${
          selectedConfId ? 'block' : 'hidden md:block'
        }`}
      >
        <div className="md:hidden mb-4 pb-3 border-b border-white/10">
          <button
            type="button"
            onClick={() => setSelectedConfId(null)}
            className="flex items-center gap-1.5 text-strongs-gold font-semibold text-xs"
          >
            <ArrowLeft size={15} /> Voltar às Confederações
          </button>
        </div>

        <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users size={18} className="text-strongs-gold" />
          {selectedConfId ? selectedConfName : 'Selecione uma Confederação'}
        </h3>

        {selectedConfId ? (
          <>
            <div className="flex flex-col sm:flex-row gap-2 mb-5 bg-strongs-darker p-3.5 rounded-xl border border-white/[0.08]">
              <input
                placeholder="Nome do Manager"
                className="flex-1 bg-strongs-surface border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
              />
              <input
                placeholder="Nome do Time"
                className="flex-1 bg-strongs-surface border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
              />
              <Button onClick={handleAddMember} className="text-xs whitespace-nowrap">
                Adicionar
              </Button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
              {data.members
                .filter((m) => m.confId === selectedConfId)
                .map((member) => {
                  let played = 0;
                  let wins = 0;
                  let presentCount = 0;

                  member.weeks.forEach((week) => {
                    if (week && week.games) {
                      week.games.forEach((game) => {
                        if (game.result !== 'NONE') {
                          played++;
                          if (game.result === 'WIN') wins++;
                        }
                        if (game.attendance === 'PRESENT') {
                          presentCount++;
                        }
                      });
                    }
                  });

                  const winRate = played > 0 ? Math.round((wins / played) * 100) : 0;

                  return (
                    <div
                      key={member.id}
                      className="flex justify-between items-center bg-strongs-darker p-3.5 rounded-xl border border-white/[0.06]"
                    >
                      <div className="flex-grow min-w-0 pr-4">
                        <div className="font-semibold text-white text-sm truncate">
                          {member.teamName}
                        </div>
                        <div className="text-xs text-slate-400 truncate">{member.name}</div>
                        {/* Win Rate & Presence Calculator */}
                        <div className="text-[11px] mt-1.5 flex flex-wrap items-center gap-3 font-mono tabular-nums">
                          <span className="text-amber-400 font-semibold" title="Aproveitamento de Vitórias">
                            🏆 {winRate}% Vitórias
                          </span>
                          <span className="text-sky-400 font-semibold" title="Presenças Registradas">
                            ✓ {presentCount} Presenças
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        <Button
                          variant="secondary"
                          className="p-2 h-9 w-9"
                          onClick={() => setEditingMember(member)}
                          title="Editar Resultados e Presença (4 semanas abertas)"
                        >
                          <Edit3 size={15} />
                        </Button>
                        <Button
                          variant="danger"
                          className="p-2 h-9 w-9"
                          onClick={() => onDeleteMember(member.id)}
                          title="Excluir Membro"
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              {data.members.filter((m) => m.confId === selectedConfId).length === 0 && (
                <p className="text-center text-slate-500 text-sm py-10">
                  Nenhum membro nesta confederação.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 min-h-[220px] space-y-2">
            <Users size={36} className="opacity-25" />
            <p className="text-sm">Selecione uma confederação ao lado para gerenciar os membros.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- 8. News Management ---
const NewsManagement: React.FC<{
  data: AppData;
  onUpdateNews: (n: NewsPost[]) => void;
}> = ({ data, onUpdateNews }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [slug, setSlug] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const modules = {
    toolbar: [
      [{ header: [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ list: 'ordered' }, { list: 'bullet' }, { indent: '-1' }, { indent: '+1' }],
      ['link', 'image'],
      ['clean'],
    ],
  };

  const handleSaveNews = () => {
    if (!title.trim() || !content.trim()) {
      setFormError('Título e conteúdo são obrigatórios.');
      return;
    }
    setFormError(null);

    let finalSlug = slug.trim();
    if (finalSlug) {
      finalSlug = finalSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    }

    const safeCover = sanitizeUrl(coverImage) || DEFAULT_NEWS_COVER;

    if (editingId) {
      const updated = data.news.map((n) =>
        n.id === editingId
          ? {
              ...n,
              title: title.trim(),
              content,
              coverImage: safeCover,
              slug: finalSlug,
              isPrivate,
            }
          : n
      );
      onUpdateNews(updated);
      setEditingId(null);
    } else {
      const newPost: NewsPost = {
        id: Date.now().toString(),
        title: title.trim(),
        subject: 'Notícias',
        coverImage: safeCover,
        slug: finalSlug,
        content,
        date: new Date().toISOString(),
        isPrivate,
      };
      onUpdateNews([newPost, ...data.news]);
    }

    setTitle('');
    setContent('');
    setCoverImage('');
    setSlug('');
    setIsPrivate(false);
  };

  const handleEditClick = (post: NewsPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setCoverImage(post.coverImage);
    setSlug(post.slug || '');
    setIsPrivate(Boolean(post.isPrivate));
    document.getElementById('news-editor-top')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setCoverImage('');
    setSlug('');
    setIsPrivate(false);
    setFormError(null);
  };

  const handleDeleteNews = (id: string) => {
    const updatedList = data.news.filter((x) => String(x.id) !== String(id));
    onUpdateNews(updatedList);
    if (editingId === id) handleCancelEdit();
    setConfirmDeleteId(null);
  };

  return (
    <div className="bg-strongs-surface p-6 rounded-xl border border-white/[0.08] space-y-6">
      <div id="news-editor-top" className="flex justify-between items-center">
        <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <ClipboardList size={20} className="text-strongs-gold" />
          {editingId ? 'Editar Notícia' : 'Editor de Notícias'}
        </h3>
        {editingId && (
          <Button variant="ghost" onClick={handleCancelEdit} className="text-xs">
            Cancelar Edição
          </Button>
        )}
      </div>

      {formError && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-200 px-3.5 py-2.5 rounded-lg text-xs">
          {formError}
        </div>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1.5">Título</label>
            <input
              className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
              placeholder="Título da notícia"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1.5">Visibilidade</label>
            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`w-full p-2.5 rounded-lg border flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                isPrivate
                  ? 'bg-red-500/15 border-red-500/40 text-red-200'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
              }`}
            >
              {isPrivate ? <Lock size={14} /> : <Globe size={14} />}
              <span>{isPrivate ? 'Privada (Apenas Membros)' : 'Pública (Todos)'}</span>
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-300 font-medium block mb-1.5">
            Imagem de Capa (URL)
          </label>
          <input
            className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
            placeholder="https://... (opcional, usa capa padrão se vazio)"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-slate-300 font-medium block mb-1.5">
            Link Personalizado (Opcional)
          </label>
          <div className="flex items-center">
            <span className="text-slate-500 bg-strongs-dark border border-white/10 border-r-0 rounded-l-lg px-3 py-2.5 text-xs shrink-0">
              /noticia?id=
            </span>
            <input
              className="w-full bg-strongs-darker border border-white/10 rounded-r-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
              placeholder="como-upar-jogadores"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-slate-300 font-medium block mb-1.5">Conteúdo</label>
          <div className="bg-strongs-darker rounded-lg overflow-hidden border border-white/10">
            <ReactQuill
              theme="snow"
              value={content}
              onChange={setContent}
              modules={modules}
              className="text-white"
            />
          </div>
        </div>

        <div className="flex gap-2">
          {editingId && (
            <Button variant="ghost" onClick={handleCancelEdit} className="flex-1">
              Cancelar
            </Button>
          )}
          <Button onClick={handleSaveNews} fullWidth className="flex-1 py-2.5">
            {editingId ? 'Salvar Alterações' : 'Publicar Notícia'}
          </Button>
        </div>
      </div>

      <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
        <h4 className="text-xs font-semibold text-slate-400">
          Publicações Recentes ({data.news.length})
        </h4>
        {data.news.map((n) => (
          <div
            key={n.id}
            className={`bg-strongs-darker p-3 rounded-xl flex justify-between items-center gap-3 border ${
              editingId === n.id ? 'border-strongs-gold/50' : 'border-white/[0.06]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={sanitizeUrl(n.coverImage) || DEFAULT_NEWS_COVER}
                className="w-11 h-11 object-cover rounded-lg bg-strongs-surface shrink-0"
                alt=""
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <div className="text-white text-sm font-semibold truncate">{n.title}</div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  {n.isPrivate ? (
                    <Lock size={11} className="text-amber-400" />
                  ) : (
                    <Globe size={11} className="text-emerald-400" />
                  )}
                  <span>{n.isPrivate ? 'Privada' : 'Pública'}</span>
                  <span>·</span>
                  <span>{new Date(n.date).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                onClick={() => handleEditClick(n)}
                className="px-3 py-1.5 text-xs"
              >
                <Edit3 size={13} />
                <span className="hidden sm:inline">Editar</span>
              </Button>
              {confirmDeleteId === n.id ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleDeleteNews(n.id)}
                    className="px-2.5 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="px-2 py-1 text-xs text-slate-400"
                  >
                    Não
                  </button>
                </div>
              ) : (
                <Button
                  variant="danger"
                  onClick={() => setConfirmDeleteId(n.id)}
                  className="px-3 py-1.5 text-xs"
                >
                  <Trash2 size={13} />
                  <span className="hidden sm:inline">Excluir</span>
                </Button>
              )}
            </div>
          </div>
        ))}
        {data.news.length === 0 && (
          <p className="text-slate-500 text-sm py-4">Nenhuma notícia publicada.</p>
        )}
      </div>
    </div>
  );
};

// --- 9. Join Requests Management ---
const JoinRequestsManagement: React.FC<{
  data: AppData;
  onUpdateJoinApps: (a: JoinApplication[]) => void;
}> = ({ data, onUpdateJoinApps }) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const toggleStatus = (app: JoinApplication) => {
    const newStatus: 'PENDING' | 'ANSWERED' = app.status === 'ANSWERED' ? 'PENDING' : 'ANSWERED';
    const updated = data.joinApplications.map((a) =>
      a.id === app.id ? { ...a, status: newStatus } : a
    );
    onUpdateJoinApps(updated);
  };

  const deleteRequest = (id: string) => {
    onUpdateJoinApps(data.joinApplications.filter((a) => a.id !== id));
    setConfirmDeleteId(null);
  };

  const sortedApps = [...data.joinApplications].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'PENDING' ? -1 : 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  return (
    <div className="space-y-3.5">
      {sortedApps.map((app) => (
        <div
          key={app.id}
          className={`bg-strongs-surface p-5 rounded-xl border transition-colors ${
            app.status === 'ANSWERED'
              ? 'border-white/[0.06] opacity-65'
              : 'border-strongs-gold/40'
          }`}
        >
          <div className="flex justify-between items-start mb-3">
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                <span>{app.name}</span>
                <span className="text-slate-600">·</span>
                <span
                  className={`text-xs font-medium ${
                    app.status === 'PENDING' ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {app.status === 'PENDING' ? 'Pendente' : 'Respondida'}
                </span>
              </div>
              <div className="text-xs text-slate-500">
                {new Date(app.date).toLocaleDateString('pt-BR')} · {app.whatsapp}
              </div>
            </div>

            {confirmDeleteId === app.id ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => deleteRequest(app.id)}
                  className="px-2.5 py-1 bg-red-600 text-white text-xs font-semibold rounded-md"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="text-xs text-slate-400"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeleteId(app.id)}
                className="text-slate-500 hover:text-red-400 p-1.5"
                title="Excluir solicitação"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4 bg-strongs-darker p-3 rounded-lg border border-white/[0.06]">
            <div className="text-center">
              <div className="text-[11px] text-slate-500">Greens</div>
              <div className="font-mono font-bold text-emerald-400 tabular-nums">{app.greens}</div>
            </div>
            <div className="text-center">
              <div className="text-[11px] text-slate-500">Tokens</div>
              <div className="font-mono font-bold text-amber-400 tabular-nums">{app.tokens}</div>
            </div>
            <div className="text-center">
              <div className="text-[11px] text-slate-500">Time %</div>
              <div className="font-mono font-bold text-sky-400 tabular-nums">
                {app.teamPercentage}%
              </div>
            </div>
          </div>

          {app.hasAttributedPlayers && (
            <div className="mb-4 text-xs bg-amber-500/10 text-amber-200 px-3 py-2 rounded-lg border border-amber-500/20 flex items-center gap-2">
              <AlertTriangle size={13} className="text-amber-400" />
              Possui <strong className="font-mono">{app.attributedPlayersCount}</strong> jogadores atributados.
            </div>
          )}

          <div className="flex gap-2.5">
            <a
              href={`https://wa.me/${app.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-xs font-semibold transition-colors"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => toggleStatus(app)}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-colors border ${
                app.status === 'ANSWERED'
                  ? 'bg-transparent border-white/15 text-slate-300 hover:bg-white/5'
                  : 'bg-blue-600 border-blue-500 text-white hover:bg-blue-500'
              }`}
            >
              {app.status === 'ANSWERED' ? (
                <>
                  <History size={15} /> Reabrir
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} /> Marcar Respondida
                </>
              )}
            </button>
          </div>
        </div>
      ))}
      {data.joinApplications.length === 0 && (
        <div className="bg-strongs-surface border border-white/[0.08] rounded-xl text-slate-500 text-center py-10 text-sm">
          Nenhuma solicitação encontrada.
        </div>
      )}
    </div>
  );
};

// --- 10. Top 100 Management ---
const Top100Management: React.FC<{
  data: AppData;
  onUpdateTop100: (history: Top100Entry[]) => void;
}> = ({ data, onUpdateTop100 }) => {
  const [season, setSeason] = useState('');
  const [confId, setConfId] = useState('');
  const [rank, setRank] = useState(1);
  const [points, setPoints] = useState(calculateTop100Points(1).points);
  const [bonus, setBonus] = useState(calculateTop100Points(1).bonus);
  const [formError, setFormError] = useState<string | null>(null);

  const handleRankChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRank = Number(e.target.value);
    setRank(newRank);
    const calc = calculateTop100Points(newRank);
    setPoints(calc.points);
    setBonus(calc.bonus);
  };

  const handleAdd = () => {
    if (!season.trim() || !confId) {
      setFormError('Preencha a temporada e selecione a confederação.');
      return;
    }
    setFormError(null);

    const newEntry: Top100Entry = {
      id: Date.now().toString(),
      season: season.trim(),
      confId,
      rank: Number(rank),
      points: Number(points),
      bonus: Number(bonus),
      dateAdded: new Date().toISOString(),
    };

    onUpdateTop100([...data.top100History, newEntry]);
    setConfId('');
    setRank(1);
    const initial = calculateTop100Points(1);
    setPoints(initial.points);
    setBonus(initial.bonus);
  };

  const sortedHistory = [...data.top100History].sort(
    (a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
  );

  return (
    <div className="bg-strongs-surface p-6 rounded-xl border border-white/[0.08] space-y-6">
      <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
        <Trophy size={20} className="text-strongs-gold" /> Gerenciar Histórico Top 100
      </h3>

      <div className="bg-strongs-darker p-4 rounded-xl border border-white/[0.08] space-y-4">
        <h4 className="text-white font-semibold text-xs">Adicionar Registro</h4>
        {formError && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-200 px-3 py-2 rounded-lg text-xs">
            {formError}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Temporada</label>
            <input
              className="w-full bg-strongs-surface border border-white/10 rounded-lg p-2 text-white text-sm focus:border-strongs-gold focus:outline-none"
              placeholder="Ex: 245"
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Confederação</label>
            <select
              className="w-full bg-strongs-surface border border-white/10 rounded-lg p-2 text-white text-sm focus:border-strongs-gold focus:outline-none"
              value={confId}
              onChange={(e) => setConfId(e.target.value)}
            >
              <option value="">Selecione...</option>
              {data.confederations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Posição (Rank)</label>
            <input
              type="number"
              min={1}
              max={100}
              className="w-full bg-strongs-surface border border-white/10 rounded-lg p-2 text-white text-sm font-mono focus:border-strongs-gold focus:outline-none"
              value={rank}
              onChange={handleRankChange}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Pontos (Auto)</label>
            <div className="flex gap-1.5">
              <input
                type="number"
                className="w-full bg-strongs-surface border border-white/10 rounded-lg p-2 text-slate-300 text-sm font-mono"
                value={points}
                readOnly
              />
              <div className="bg-strongs-gold/15 border border-strongs-gold/30 rounded-lg px-2.5 text-strongs-gold text-xs font-mono font-bold flex items-center">
                +{bonus}
              </div>
            </div>
          </div>
          <Button onClick={handleAdd} fullWidth>
            Adicionar
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {sortedHistory.map((entry) => {
          const confName =
            data.confederations.find((c) => c.id === entry.confId)?.name || 'Confederação Removida';
          return (
            <div
              key={entry.id}
              className="bg-strongs-darker p-3 rounded-xl border border-white/[0.06] flex justify-between items-center"
            >
              <div className="flex items-center gap-3.5">
                <div className="bg-strongs-gold text-strongs-darker font-mono font-bold w-9 h-9 rounded-lg flex items-center justify-center text-xs">
                  #{entry.rank}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{confName}</div>
                  <div className="text-xs text-slate-400 font-mono">
                    Temp {entry.season} · {entry.points + (entry.bonus || 0)} pts
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateTop100(data.top100History.filter((h) => h.id !== entry.id))}
                className="text-slate-500 hover:text-red-400 p-2"
                title="Remover registro"
              >
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
        {sortedHistory.length === 0 && (
          <p className="text-center text-slate-500 text-sm py-8">Nenhum registro no histórico.</p>
        )}
      </div>
    </div>
  );
};

// --- 11. Copa Strongs Management ---
const CopaStrongsManagement: React.FC<{
  data: AppData;
  onUpdateCopaStrongs: (data: CopaStrongsParticipant[]) => void;
  onUpdateSettings: (settings: GlobalSettings) => void;
}> = ({ data, onUpdateCopaStrongs, onUpdateSettings }) => {
  const list = data.copaStrongs || [];

  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [confederationId, setConfederationId] = useState('');
  const [editingParticipantId, setEditingParticipantId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [selectedParticipantId, setSelectedParticipantId] = useState<string | null>(null);
  const [season, setSeason] = useState<number>(1);
  const [position, setPosition] = useState<'Campeão' | 'Vice-Campeão' | 'Terceiro Lugar'>('Campeão');

  const handleSaveParticipant = () => {
    if (!name.trim()) {
      setFormError('Nome do manager é obrigatório.');
      return;
    }
    setFormError(null);

    if (editingParticipantId) {
      onUpdateCopaStrongs(
        list.map((p) =>
          p.id === editingParticipantId
            ? {
                ...p,
                name: name.trim(),
                avatarUrl: avatarUrl.trim(),
                confederationId: confederationId || undefined,
              }
            : p
        )
      );
      setEditingParticipantId(null);
    } else {
      const newPart: CopaStrongsParticipant = {
        id: generateSafeId('copa'),
        name: name.trim(),
        avatarUrl: avatarUrl.trim(),
        confederationId: confederationId || undefined,
        results: [],
      };
      onUpdateCopaStrongs([...list, newPart]);
    }
    setName('');
    setAvatarUrl('');
    setConfederationId('');
  };

  const handleEditParticipant = (p: CopaStrongsParticipant) => {
    setEditingParticipantId(p.id);
    setName(p.name);
    setAvatarUrl(p.avatarUrl || '');
    setConfederationId(p.confederationId || '');
  };

  const handleCancelEdit = () => {
    setEditingParticipantId(null);
    setName('');
    setAvatarUrl('');
    setConfederationId('');
  };

  const handleDeleteParticipant = (id: string) => {
    onUpdateCopaStrongs(list.filter((p) => p.id !== id));
    if (data.settings.copaStrongsCurrentChampionId === id) {
      onUpdateSettings({ ...data.settings, copaStrongsCurrentChampionId: undefined });
    }
  };

  const handleSetCurrentChampion = (id: string) => {
    onUpdateSettings({
      ...data.settings,
      copaStrongsCurrentChampionId:
        id === data.settings.copaStrongsCurrentChampionId ? undefined : id,
    });
  };

  const handleAddResult = () => {
    if (!selectedParticipantId || !season) return;
    const newResult = { season: Number(season), position };
    const updatedList = list.map((p) =>
      p.id === selectedParticipantId ? { ...p, results: [...(p.results || []), newResult] } : p
    );
    onUpdateCopaStrongs(updatedList);
    setSeason(Number(season) + 1);
  };

  const handleDeleteResult = (participantId: string, resultIdx: number) => {
    const updatedList = list.map((p) => {
      if (p.id === participantId) {
        const newRes = [...(p.results || [])];
        newRes.splice(resultIdx, 1);
        return { ...p, results: newRes };
      }
      return p;
    });
    onUpdateCopaStrongs(updatedList);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="font-display text-2xl font-bold text-white">Gerenciar Copa Strongs</h3>
        <p className="text-xs text-slate-400">
          Clique no troféu ao lado do participante para defini-lo como Atual Campeão.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-strongs-surface p-5 rounded-xl border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-semibold text-white pb-2 border-b border-white/[0.08]">
            {editingParticipantId ? 'Editar Participante' : 'Novo Participante'}
          </h4>
          {formError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-200 px-3 py-2 rounded-lg text-xs">
              {formError}
            </div>
          )}
          <div>
            <label className="text-xs text-slate-400 block mb-1">Nome do Manager</label>
            <input
              className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">URL do Avatar</label>
            <input
              className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Confederação (Opcional)</label>
            <select
              className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
              value={confederationId}
              onChange={(e) => setConfederationId(e.target.value)}
            >
              <option value="">Nenhuma / Sem Confederação</option>
              {data.confederations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSaveParticipant} fullWidth>
              {editingParticipantId ? 'Salvar Alterações' : 'Adicionar Participante'}
            </Button>
            {editingParticipantId && (
              <Button onClick={handleCancelEdit} variant="secondary">
                Cancelar
              </Button>
            )}
          </div>
        </div>

        <div className="bg-strongs-surface p-5 rounded-xl border border-white/[0.08] space-y-4">
          <h4 className="text-sm font-semibold text-white pb-2 border-b border-white/[0.08]">
            Lançar Resultado
          </h4>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Participante</label>
            <select
              className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
              value={selectedParticipantId || ''}
              onChange={(e) => setSelectedParticipantId(e.target.value)}
            >
              <option value="">Selecione...</option>
              {list.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Temporada</label>
              <input
                type="number"
                min="1"
                max="1000"
                className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white font-mono focus:border-strongs-gold focus:outline-none"
                value={season}
                onChange={(e) => setSeason(parseInt(e.target.value, 10) || 1)}
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Posição</label>
              <select
                className="w-full bg-strongs-darker border border-white/10 rounded-lg p-2.5 text-sm text-white focus:border-strongs-gold focus:outline-none"
                value={position}
                onChange={(e) => setPosition(e.target.value as any)}
              >
                <option value="Campeão">Campeão (+20)</option>
                <option value="Vice-Campeão">Vice-Campeão (+10)</option>
                <option value="Terceiro Lugar">Terceiro Lugar (+5)</option>
              </select>
            </div>
          </div>
          <Button onClick={handleAddResult} fullWidth disabled={!selectedParticipantId}>
            Adicionar Resultado
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((p) => {
          const isChampion = data.settings.copaStrongsCurrentChampionId === p.id;
          const confName = p.confederationId
            ? data.confederations.find((c) => c.id === p.confederationId)?.name
            : null;
          return (
            <div
              key={p.id}
              className={`bg-strongs-surface border rounded-xl p-4 space-y-3 ${
                isChampion ? 'border-strongs-gold/50' : 'border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  {sanitizeUrl(p.avatarUrl) ? (
                    <img
                      src={sanitizeUrl(p.avatarUrl)}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-strongs-darker border border-white/10 flex items-center justify-center text-slate-500 shrink-0">
                      <UserPlus size={15} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-white font-semibold text-sm truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {confName || 'Sem confederação'}
                      {isChampion && ' · Atual Campeão'}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSetCurrentChampion(p.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      isChampion
                        ? 'text-strongs-gold bg-strongs-gold/15'
                        : 'text-slate-500 hover:text-strongs-gold'
                    }`}
                    title="Destacar como Atual Campeão"
                  >
                    <Trophy size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEditParticipant(p)}
                    className="p-1.5 text-slate-400 hover:text-white"
                    title="Editar"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteParticipant(p.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400"
                    title="Excluir"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {(p.results || []).map((res, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center bg-strongs-darker px-3 py-1.5 rounded-lg text-xs"
                  >
                    <span className="text-slate-400">
                      Temp <strong className="text-white font-mono">{res.season}</strong> ·{' '}
                      <span
                        className={
                          res.position === 'Campeão'
                            ? 'text-strongs-gold font-semibold'
                            : res.position === 'Vice-Campeão'
                            ? 'text-slate-200 font-semibold'
                            : 'text-orange-400 font-semibold'
                        }
                      >
                        {res.position}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteResult(p.id, i)}
                      className="text-slate-500 hover:text-red-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                {(!p.results || p.results.length === 0) && (
                  <p className="text-xs text-slate-600">Sem resultados registrados.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- MAIN ADMIN PANEL ---
export const AdminPanel: React.FC<AdminPanelProps> = (props) => {
  const isOwner = props.currentUser.role === 'OWNER';
  const canViewAnalytics = isPrimaryOwner(props.currentUser);
  const isOwnerOrAdmin = props.currentUser.role === 'OWNER' || props.currentUser.role === 'ADMIN';
  const isAdminOrMod = isOwnerOrAdmin || props.currentUser.role === 'MOD';
  const isManagerOrAbove = isAdminOrMod || props.currentUser.role === 'MANAGER';

  const defaultTab: AdminTab = canViewAnalytics
    ? 'ANALYTICS'
    : isManagerOrAbove
    ? 'CONFS'
    : 'TREINOS';

  const [activeTab, setActiveTab] = useState<AdminTab>(defaultTab);

  const allTabs: {
    id: AdminTab;
    icon: React.FC<any>;
    label: string;
    visible: boolean;
  }[] = [
    { id: 'ANALYTICS', icon: BarChart3, label: 'Métricas & Segurança', visible: canViewAnalytics },
    { id: 'USERS', icon: Users, label: 'Usuários', visible: isAdminOrMod },
    { id: 'CONFS', icon: ShieldCheck, label: 'Confederações', visible: isManagerOrAbove },
    { id: 'NEWS', icon: ClipboardList, label: 'Notícias', visible: isOwnerOrAdmin },
    { id: 'JOIN_APPS', icon: UserPlus, label: 'Solicitações', visible: isAdminOrMod },
    { id: 'SEASONS', icon: History, label: 'Arquivo', visible: isOwnerOrAdmin },
    { id: 'TOP100', icon: Trophy, label: 'Top 100', visible: isOwnerOrAdmin },
    { id: 'COPA_STRONGS', icon: Trophy, label: 'Copa Strongs', visible: isOwnerOrAdmin },
    { id: 'ESPIONAGEM', icon: Search, label: 'Espionagem', visible: isOwner },
    { id: 'TREINOS', icon: Dumbbell, label: 'Treinos Salvos', visible: true },
    { id: 'CONFIG', icon: Settings, label: 'Config', visible: isOwner },
  ];

  const tabs = allTabs.filter((t) => t.visible);

  return (
    <div className="animate-fadeIn max-w-6xl mx-auto space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-white/[0.08]">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
              {isManagerOrAbove ? 'Painel Administrativo' : 'Meu Painel'}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Conectado como <strong className="text-slate-200">{props.currentUser.name}</strong> ·{' '}
              {props.currentUser.role}
            </p>
          </div>
        </div>

        <div className="flex flex-nowrap overflow-x-auto gap-1.5 bg-strongs-surface p-1.5 rounded-xl border border-white/[0.08] custom-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-strongs-gold text-strongs-darker'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[500px]">
        {activeTab === 'ANALYTICS' && canViewAnalytics && (
          <AnalyticsDashboard data={props.data} currentUser={props.currentUser} />
        )}
        {activeTab === 'USERS' && isAdminOrMod && (
          <UserManagement
            data={props.data}
            currentUser={props.currentUser}
            onUpdateUsers={props.onUpdateUsers}
            onDeleteUser={props.onDeleteUser}
            onAuditAction={props.onAuditAction}
          />
        )}
        {activeTab === 'CONFS' && isManagerOrAbove && (
          <ConfManagement
            data={props.data}
            currentUser={props.currentUser}
            onSaveMember={props.onSaveMember}
            onDeleteMember={props.onDeleteMember}
            onUpdateConfs={props.onUpdateConfs}
            onDeleteConfederation={props.onDeleteExtensiveConfederation}
            onAuditAction={props.onAuditAction}
          />
        )}
        {activeTab === 'NEWS' && isOwnerOrAdmin && (
          <NewsManagement data={props.data} onUpdateNews={props.onUpdateNews} />
        )}
        {activeTab === 'JOIN_APPS' && isAdminOrMod && (
          <JoinRequestsManagement data={props.data} onUpdateJoinApps={props.onUpdateJoinApps} />
        )}
        {activeTab === 'SEASONS' && isOwnerOrAdmin && (
          <SeasonsManagement
            data={props.data}
            onUpdateSeasons={props.onUpdateSeasons}
            onSaveMember={props.onSaveMember}
            onAuditAction={props.onAuditAction}
          />
        )}
        {activeTab === 'TOP100' && isOwnerOrAdmin && (
          <Top100Management data={props.data} onUpdateTop100={props.onUpdateTop100} />
        )}
        {activeTab === 'COPA_STRONGS' && isOwnerOrAdmin && (
          <CopaStrongsManagement
            data={props.data}
            onUpdateCopaStrongs={props.onUpdateCopaStrongs}
            onUpdateSettings={props.onUpdateSettings}
          />
        )}
        {activeTab === 'ESPIONAGEM' && isOwner && (
          <EspionagemManagement
            data={props.data.espionagem || []}
            onUpdate={props.onUpdateEspionagem}
          />
        )}
        {activeTab === 'TREINOS' && (
          <SavedTrainingsManagement
            data={props.data}
            currentUser={props.currentUser}
            onUpdateData={props.onUpdateData}
            onUpdateSavedTrainings={props.onUpdateSavedTrainings}
            onNavigateToSimulator={props.onNavigateToSimulator}
          />
        )}
        {activeTab === 'CONFIG' && isOwner && (
          <SettingsManagement data={props.data} onUpdateSettings={props.onUpdateSettings} />
        )}
      </div>
    </div>
  );
};
