import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  Save,
  Lock,
  List,
  Bookmark,
  ChevronDown,
  Check,
  Plus,
  CheckCircle2,
  AlertCircle,
  Search,
  User as UserIcon,
  RotateCcw,
} from 'lucide-react';
import { User, SavedTraining, Position, PlayerTier, TIER_ICONS, TIER_LABELS } from '../types';
import { saveData } from '../services/storage';

const POSITIONS: Position[] = ['NONE', 'GK', 'DL/DR', 'DC', 'DMC', 'ML/MR', 'MC', 'AML/AMR', 'AMC', 'ST'];

const TIER_DEDUCTIONS: Record<PlayerTier, number> = {
  NONE: 0,
  RARO: 10,
  ELITE: 30,
  CRAQUE: 50,
  MESTRE: 80,
  EPICO: 120,
  LENDARIO: 160,
};

const ATTRIBUTES = {
  defense: ['Corte', 'Marcação', 'Posicionamento', 'Cabeçada', 'Coragem'],
  attack: ['Passe', 'Drible', 'Cruzamento', 'Chute', 'Finalização'],
  physical: ['Condicionamento', 'Força', 'Agressividade', 'Velocidade', 'Criatividade'],
  gk: [
    'Reflexos',
    'Agilidade',
    'Antecipação',
    'Sair na Bola',
    'Comunicação',
    'Arremesso',
    'Chutar',
    'Espalmar',
    'Jogo Aéreo',
    'Concentração',
  ],
};

const WHITE_ATTRIBUTES: Record<Position, string[]> = {
  NONE: [],
  ST: ['Chute', 'Finalização', 'Força', 'Velocidade', 'Cabeçada', 'Posicionamento', 'Passe', 'Drible', 'Criatividade'],
  AMC: ['Passe', 'Drible', 'Chute', 'Finalização', 'Velocidade', 'Criatividade', 'Cabeçada', 'Condicionamento'],
  'AML/AMR': ['Passe', 'Drible', 'Cruzamento', 'Chute', 'Finalização', 'Velocidade', 'Criatividade', 'Condicionamento'],
  MC: ['Condicionamento', 'Criatividade', 'Passe', 'Drible', 'Posicionamento', 'Marcação', 'Corte', 'Coragem', 'Chute', 'Velocidade'],
  'ML/MR': ['Condicionamento', 'Velocidade', 'Criatividade', 'Cruzamento', 'Passe', 'Drible', 'Posicionamento'],
  DMC: ['Condicionamento', 'Força', 'Agressividade', 'Corte', 'Marcação', 'Posicionamento', 'Cabeçada', 'Coragem', 'Passe', 'Criatividade'],
  DC: ['Força', 'Agressividade', 'Corte', 'Marcação', 'Posicionamento', 'Cabeçada', 'Coragem', 'Condicionamento'],
  'DL/DR': ['Condicionamento', 'Velocidade', 'Agressividade', 'Corte', 'Marcação', 'Posicionamento', 'Cruzamento', 'Coragem'],
  GK: [
    'Reflexos',
    'Agilidade',
    'Antecipação',
    'Sair na Bola',
    'Comunicação',
    'Arremesso',
    'Chutar',
    'Espalmar',
    'Jogo Aéreo',
    'Concentração',
    'Condicionamento',
  ],
};

const DRILLS = {
  attack: [
    { name: 'Marcar Homem a Homem', difficulty: 'Fácil', attrs: ['Antecipação', 'Sair na Bola', 'Corte', 'Drible', 'Finalização'] },
    { name: 'Passe, vá e dispare', difficulty: 'Fácil', attrs: ['Antecipação', 'Velocidade', 'Passe', 'Chute'] },
    { name: 'Jogada ensaiada', difficulty: 'Médio', attrs: ['Sair na Bola', 'Marcação', 'Cabeçada', 'Cruzamento', 'Chute'] },
    { name: 'Técnica de chute', difficulty: 'Médio', attrs: ['Reflexos', 'Agilidade', 'Força', 'Chute', 'Finalização'] },
    { name: 'Drible de slalom', difficulty: 'Difícil', attrs: ['Condicionamento', 'Velocidade', 'Passe', 'Drible'] },
    { name: 'Jogo na ponta', difficulty: 'Difícil', attrs: ['Espalmar', 'Cabeçada', 'Cruzamento', 'Chute', 'Finalização'] },
    { name: 'Contra-ataque rápido', difficulty: 'Muito Difícil', attrs: ['Comunicação', 'Criatividade', 'Passe', 'Cruzamento', 'Finalização'] },
  ],
  defense: [
    { name: 'Análise de vídeo', difficulty: 'Muito Fácil', attrs: ['Comunicação', 'Criatividade', 'Posicionamento', 'Coragem'] },
    { name: 'Cabeceada', difficulty: 'Fácil', attrs: ['Criatividade', 'Posicionamento', 'Cabeçada', 'Passe'] },
    { name: 'Uma linha de defesa', difficulty: 'Médio', attrs: ['Comunicação', 'Concentração', 'Marcação', 'Posicionamento'] },
    { name: 'Parar o atacante', difficulty: 'Médio', attrs: ['Força', 'Corte', 'Marcação', 'Coragem', 'Drible'] },
    { name: 'Cruzamento defesa', difficulty: 'Médio', attrs: ['Jogo Aéreo', 'Marcação', 'Cabeçada', 'Coragem', 'Cruzamento'] },
    { name: 'Pressione o play', difficulty: 'Difícil', attrs: ['Agressividade', 'Corte', 'Marcação', 'Posicionamento', 'Coragem'] },
    { name: 'Treino de goleiro', difficulty: 'Difícil', attrs: ['Reflexos', 'Agilidade', 'Arremesso', 'Chutar', 'Jogo Aéreo'] },
  ],
  possession: [
    { name: 'Controle de bola', difficulty: 'Muito Fácil', attrs: ['Concentração', 'Criatividade', 'Cabeçada', 'Drible'] },
    { name: 'Jogo de bobinho', difficulty: 'Fácil', attrs: ['Condicionamento', 'Agressividade', 'Corte', 'Posicionamento', 'Passe'] },
    { name: 'Matada de bola', difficulty: 'Fácil', attrs: ['Arremesso', 'Condicionamento', 'Passe', 'Drible'] },
    { name: 'Virada de jogo', difficulty: 'Médio', attrs: ['Comunicação', 'Velocidade', 'Criatividade', 'Posicionamento', 'Passe', 'Cruzamento'] },
    { name: 'Posicionamento', difficulty: 'Médio', attrs: ['Jogo Aéreo', 'Condicionamento', 'Velocidade', 'Posicionamento'] },
    { name: 'Entradas', difficulty: 'Médio', attrs: ['Força', 'Agressividade', 'Marcação', 'Coragem', 'Drible'] },
    { name: 'Passes para o chute', difficulty: 'Difícil', attrs: ['Antecipação', 'Criatividade', 'Posicionamento', 'Passe', 'Finalização'] },
  ],
  physical: [
    { name: 'Aquecimento', difficulty: 'Muito Fácil', attrs: ['Reflexos', 'Condicionamento', 'Agressividade', 'Cabeçada'] },
    { name: 'Alongamento', difficulty: 'Fácil', attrs: ['Agilidade', 'Condicionamento', 'Força', 'Velocidade'] },
    { name: 'Carioca com escadas', difficulty: 'Fácil', attrs: ['Agilidade', 'Concentração', 'Agressividade', 'Velocidade'] },
    { name: 'Corrida longa', difficulty: 'Médio', attrs: ['Concentração', 'Condicionamento', 'Velocidade'] },
    { name: 'Corrida ir e vir', difficulty: 'Difícil', attrs: ['Agilidade', 'Força', 'Velocidade', 'Coragem'] },
    { name: 'Corrida de obstáculos', difficulty: 'Difícil', attrs: ['Chutar', 'Agressividade', 'Velocidade', 'Coragem'] },
    { name: 'Academia', difficulty: 'Muito Difícil', attrs: ['Arremesso', 'Chutar', 'Condicionamento', 'Força'] },
    { name: 'Arrancada', difficulty: 'Muito Difícil', attrs: ['Sair na Bola', 'Condicionamento', 'Velocidade', 'Drible'] },
  ],
};

const DRILL_CATEGORIES = [
  { key: 'attack', label: 'ATAQUE', color: 'bg-red-900/40 text-red-400 border-red-900/50', drills: DRILLS.attack },
  { key: 'defense', label: 'DEFESA', color: 'bg-green-900/40 text-green-400 border-green-900/50', drills: DRILLS.defense },
  { key: 'possession', label: 'POSSE', color: 'bg-yellow-900/40 text-yellow-400 border-yellow-900/50', drills: DRILLS.possession },
  { key: 'physical', label: 'FÍSICO E MENTAL', color: 'bg-blue-900/40 text-blue-400 border-blue-900/50', drills: DRILLS.physical },
];

const normalizeNumberMap = (map: Record<string, number>): Record<string, number> => {
  const result: Record<string, number> = {};
  Object.entries(map || {}).forEach(([k, v]) => {
    const num = Number(v);
    if (Number.isFinite(num) && num > 0) {
      result[k] = num;
    }
  });
  return result;
};

const areNumberMapsEqual = (a: Record<string, number>, b: Record<string, number>): boolean => {
  const normA = normalizeNumberMap(a);
  const normB = normalizeNumberMap(b);
  const keysA = Object.keys(normA);
  const keysB = Object.keys(normB);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => normA[k] === normB[k]);
};

const formatPositionsLabel = (positions?: string[]): string => {
  const clean = (positions || []).filter((p) => p && p !== 'NONE');
  return clean.length > 0 ? clean.join(' / ') : 'Sem posição';
};

export const TrainingSimulator: React.FC<{
  currentUser: User | null;
  data: any;
  onDataChange: (d: any) => void;
  onUpdateSavedTrainings?: (trainings: SavedTraining[]) => Promise<void>;
}> = ({ currentUser, data, onDataChange, onUpdateSavedTrainings }) => {
  const [playerName, setPlayerName] = useState('');
  const [pos1, setPos1] = useState<Position>('NONE');
  const [pos2, setPos2] = useState<Position>('NONE');
  const [pos3, setPos3] = useState<Position>('NONE');
  const [playerTier, setPlayerTier] = useState<PlayerTier>('NONE');

  const [attributes, setAttributes] = useState<Record<string, number>>({});
  const [drills, setDrills] = useState<Record<string, number>>({});
  const [drillSteps, setDrillSteps] = useState<{ drillName: string; count: number }[]>([]);

  const [selectedTrainingId, setSelectedTrainingId] = useState<string | null>(null);
  const [baseline, setBaseline] = useState<{
    attributes: Record<string, number>;
    drills: Record<string, number>;
  }>({ attributes: {}, drills: {} });

  const [isSaving, setIsSaving] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearch, setDropdownSearch] = useState('');
  const [nameHighlightError, setNameHighlightError] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const userSavedTrainings = useMemo<SavedTraining[]>(() => {
    if (!currentUser) return [];
    return [...(data?.savedTrainings || [])]
      .filter((t: SavedTraining) => t && t.userId === currentUser.id)
      .sort((a: SavedTraining, b: SavedTraining) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [data?.savedTrainings, currentUser]);

  const filteredSavedTrainings = useMemo(() => {
    const q = dropdownSearch.trim().toLowerCase();
    if (!q) return userSavedTrainings;
    return userSavedTrainings.filter(
      (t) =>
        (t.name || '').toLowerCase().includes(q) ||
        formatPositionsLabel(t.positions).toLowerCase().includes(q)
    );
  }, [userSavedTrainings, dropdownSearch]);

  const activeSavedTraining = useMemo(
    () => userSavedTrainings.find((t) => t.id === selectedTrainingId) || null,
    [userSavedTrainings, selectedTrainingId]
  );

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isDropdownOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDropdownOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen]);

  // Auto-dismiss transient feedback banner
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const applySavedTraining = useCallback((training: SavedTraining) => {
    const loadedPositions = training.positions || [];
    setPos1((loadedPositions[0] as Position) || 'NONE');
    setPos2((loadedPositions[1] as Position) || 'NONE');
    setPos3((loadedPositions[2] as Position) || 'NONE');
    setPlayerTier(training.tier || 'NONE');

    const loadedAttrs = { ...(training.baseAttributes || {}) };
    const steps = Array.isArray(training.drillSteps) ? [...training.drillSteps] : [];
    const loadedDrills: Record<string, number> = {};
    steps.forEach((step) => {
      if (step?.drillName && step.count > 0) {
        loadedDrills[step.drillName] = (loadedDrills[step.drillName] || 0) + step.count;
      }
    });

    setAttributes(loadedAttrs);
    setDrillSteps(steps);
    setDrills(loadedDrills);
    setPlayerName(training.name || '');
    setSelectedTrainingId(training.id);
    setBaseline({
      attributes: normalizeNumberMap(loadedAttrs),
      drills: normalizeNumberMap(loadedDrills),
    });
    setNameHighlightError(false);
    setIsDropdownOpen(false);
    setDropdownSearch('');
  }, []);

  const handleResetToNewPlayer = useCallback(() => {
    setPlayerName('');
    setPos1('NONE');
    setPos2('NONE');
    setPos3('NONE');
    setPlayerTier('NONE');
    setAttributes({});
    setDrills({});
    setDrillSteps([]);
    setSelectedTrainingId(null);
    setBaseline({ attributes: {}, drills: {} });
    setNameHighlightError(false);
    setIsDropdownOpen(false);
    setDropdownSearch('');
  }, []);

  // Load training triggered from AdminPanel / "Meus Treinos Salvos"
  useEffect(() => {
    const savedData = localStorage.getItem('loadTraining');
    if (savedData) {
      try {
        const training: SavedTraining = JSON.parse(savedData);
        applySavedTraining(training);
        localStorage.removeItem('loadTraining');
      } catch (e) {
        console.error('Failed to load training', e);
      }
    }
  }, [applySavedTraining]);

  // Unlock save button strictly when drills or attribute values change relative to baseline
  const hasAttrOrDrillChanges = useMemo(() => {
    const attrsChanged = !areNumberMapsEqual(attributes, baseline.attributes);
    const drillsChanged = !areNumberMapsEqual(drills, baseline.drills);
    return attrsChanged || drillsChanged;
  }, [attributes, drills, baseline]);

  const canSave = Boolean(currentUser) && hasAttrOrDrillChanges && !isSaving;

  const isGK = pos1 === 'GK' || pos2 === 'GK' || pos3 === 'GK';

  const activeAttributes = useMemo(() => {
    if (isGK) {
      return [...ATTRIBUTES.gk, ...ATTRIBUTES.physical];
    }
    return [...ATTRIBUTES.defense, ...ATTRIBUTES.attack, ...ATTRIBUTES.physical];
  }, [isGK]);

  const whiteAttributes = useMemo(() => {
    const whites = new Set<string>();
    [pos1, pos2, pos3].forEach((pos) => {
      if (pos !== 'NONE' && WHITE_ATTRIBUTES[pos]) {
        WHITE_ATTRIBUTES[pos].forEach((attr) => whites.add(attr));
      }
    });
    return whites;
  }, [pos1, pos2, pos3]);

  const handleAttrChange = (attr: string, value: string) => {
    const num = Math.max(0, parseInt(value, 10) || 0);
    setAttributes((prev) => ({ ...prev, [attr]: num }));
  };

  const handleDrillChange = (drillName: string, newValue: number) => {
    const current = drills[drillName] || 0;
    const next = Math.max(0, newValue);
    const delta = next - current;

    if (delta !== 0) {
      setDrills((prev) => ({ ...prev, [drillName]: next }));

      setDrillSteps((steps) => {
        const newSteps = [...steps];
        if (delta > 0) {
          if (newSteps.length > 0 && newSteps[newSteps.length - 1].drillName === drillName) {
            newSteps[newSteps.length - 1] = {
              ...newSteps[newSteps.length - 1],
              count: newSteps[newSteps.length - 1].count + delta,
            };
          } else {
            newSteps.push({ drillName, count: delta });
          }
        } else {
          let remainingToRemove = -delta;
          for (let i = newSteps.length - 1; i >= 0 && remainingToRemove > 0; i--) {
            if (newSteps[i].drillName === drillName) {
              if (newSteps[i].count <= remainingToRemove) {
                remainingToRemove -= newSteps[i].count;
                newSteps.splice(i, 1);
              } else {
                newSteps[i] = {
                  ...newSteps[i],
                  count: newSteps[i].count - remainingToRemove,
                };
                remainingToRemove = 0;
              }
            }
          }
        }
        return newSteps;
      });
    }
  };

  const increments = useMemo(() => {
    const incs: Record<string, number> = {};
    Object.values(DRILLS)
      .flat()
      .forEach((drill) => {
        const count = drills[drill.name] || 0;
        if (count > 0) {
          drill.attrs.forEach((attr) => {
            if (activeAttributes.includes(attr)) {
              const isWhite = whiteAttributes.has(attr);
              const gain = isWhite ? 1 : 0.5;
              incs[attr] = (incs[attr] || 0) + count * gain;
            }
          });
        }
      });
    return incs;
  }, [drills, activeAttributes, whiteAttributes]);

  const stats = useMemo(() => {
    let currentTotal = 0;
    let realTotal = 0;
    let simulatedTotal = 0;

    const tierDeduction = TIER_DEDUCTIONS[playerTier] || 0;

    activeAttributes.forEach((attr) => {
      const current = attributes[attr] || 0;
      const inc = increments[attr] || 0;
      const simulated = current + inc;

      if (whiteAttributes.has(attr)) {
        const currentWithDeduction = current - tierDeduction;
        currentTotal += current;
        realTotal += currentWithDeduction;
        simulatedTotal += simulated;
      } else {
        currentTotal += current;
        realTotal += current;
        simulatedTotal += simulated;
      }
    });

    const currentAvg = activeAttributes.length > 0 ? currentTotal / 15 : 0;
    const realAvg = activeAttributes.length > 0 ? realTotal / 15 : 0;
    const simulatedAvg = activeAttributes.length > 0 ? simulatedTotal / 15 : 0;

    return {
      currentAvg,
      realAvg,
      simulatedAvg,
    };
  }, [activeAttributes, attributes, increments, whiteAttributes, playerTier]);

  const totalDrillApplications = useMemo(
    () => drillSteps.reduce((acc, s) => acc + (s.count || 0), 0),
    [drillSteps]
  );

  const handleSaveTraining = async () => {
    if (!currentUser || !hasAttrOrDrillChanges || isSaving) return;

    const trimmedName = playerName.trim();
    if (!trimmedName) {
      setNameHighlightError(true);
      setFeedback({
        type: 'warning',
        text: 'Preencha o campo "Nome do jogador" antes de salvar.',
      });
      nameInputRef.current?.focus();
      return;
    }

    setIsSaving(true);
    setNameHighlightError(false);

    try {
      const existingList: SavedTraining[] = Array.isArray(data?.savedTrainings)
        ? data.savedTrainings
        : [];
      const isUpdating = Boolean(
        selectedTrainingId &&
          existingList.some((t) => t.id === selectedTrainingId && t.userId === currentUser.id)
      );

      const savedId = isUpdating && selectedTrainingId ? selectedTrainingId : Date.now().toString();
      const savedPayload: SavedTraining = {
        id: savedId,
        userId: currentUser.id,
        name: trimmedName,
        positions: [pos1, pos2, pos3].filter((p) => p !== 'NONE'),
        tier: playerTier,
        baseAttributes: normalizeNumberMap(attributes),
        drillSteps: [...drillSteps],
        createdAt: Date.now(),
      };

      const newSavedTrainings = isUpdating
        ? existingList.map((t) => (t.id === savedId ? savedPayload : t))
        : [...existingList, savedPayload];

      const updatedData = {
        ...data,
        savedTrainings: newSavedTrainings,
      };

      await saveData(updatedData);
      onDataChange(updatedData);
      if (onUpdateSavedTrainings) {
        await onUpdateSavedTrainings(newSavedTrainings);
      }

      setSelectedTrainingId(savedId);
      setBaseline({
        attributes: normalizeNumberMap(attributes),
        drills: normalizeNumberMap(drills),
      });
      setFeedback({
        type: 'success',
        text: isUpdating
          ? `Alterações de "${trimmedName}" salvas com sucesso.`
          : `Jogador "${trimmedName}" salvo na sua lista de treinos.`,
      });
    } catch (error) {
      console.error('Error saving training:', error);
      setFeedback({
        type: 'error',
        text: 'Não foi possível salvar agora. Tente novamente.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderAttributeCategory = (catName: string, attrs: string[], catColor: string) => {
    if (
      attrs.length === 0 ||
      (!isGK && catName === 'GOLEIRO') ||
      (isGK && (catName === 'DEFESA' || catName === 'ATAQUE'))
    ) {
      return null;
    }

    return (
      <>
        {attrs.map((attr, idx) => {
          const isWhite = whiteAttributes.has(attr);
          const current = attributes[attr] || 0;
          const real = current - (isWhite ? TIER_DEDUCTIONS[playerTier] || 0 : 0);
          const inc = increments[attr] || 0;
          const simulated = current + inc;

          let rowBgClasses = '';
          if (catName === 'ATAQUE')
            rowBgClasses = isWhite ? 'bg-red-900/50 text-white' : 'bg-red-500/10 text-gray-400';
          else if (catName === 'DEFESA' || catName === 'GOLEIRO')
            rowBgClasses = isWhite ? 'bg-green-900/50 text-white' : 'bg-green-500/10 text-gray-400';
          else if (catName === 'FÍSICO E MENTAL')
            rowBgClasses = isWhite ? 'bg-blue-900/50 text-white' : 'bg-blue-500/10 text-gray-400';

          return (
            <tr key={attr} className={`group ${rowBgClasses} hover:bg-white/5 transition-colors relative`}>
              {idx === 0 && (
                <td rowSpan={attrs.length} className={`border border-gray-600 ${catColor} w-8`}>
                  <div className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-xs font-bold mx-auto">
                    {catName}
                  </div>
                </td>
              )}
              <td className="border border-gray-600 text-left px-2 font-bold text-xs whitespace-nowrap relative">
                {isWhite && <div className="absolute left-0 top-0 bottom-0 w-1 bg-strongs-gold md:hidden z-20" />}
                <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-gray-500/20 -translate-y-1/2 pointer-events-none" />
                <span className={`relative z-10 px-1 ${isWhite ? 'ml-1 md:ml-0 text-strongs-gold md:text-white' : ''}`}>
                  {attr}
                </span>
              </td>
              <td className="border border-gray-600 p-0 w-[42px] min-w-[42px] max-w-[42px] relative">
                <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-gray-500/20 -translate-y-1/2 pointer-events-none" />
                <input
                  type="number"
                  value={attributes[attr] || ''}
                  onChange={(e) => handleAttrChange(attr, e.target.value)}
                  className={`w-full h-full min-w-0 p-0 m-0 bg-transparent text-center text-[10px] outline-none font-bold font-mono tabular-nums relative z-10 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                    isWhite ? 'text-white' : ''
                  }`}
                />
              </td>
              <td className="border border-gray-600 w-[42px] min-w-[42px] max-w-[42px] text-xs relative text-center font-mono tabular-nums">
                <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-gray-500/20 -translate-y-1/2 pointer-events-none" />
                <span className="relative z-10">{real}%</span>
              </td>
              <td
                className={`border border-gray-600 font-bold w-[42px] min-w-[42px] max-w-[42px] text-xs relative text-center font-mono tabular-nums ${
                  inc > 0 ? 'text-strongs-gold' : ''
                }`}
              >
                <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-gray-500/20 -translate-y-1/2 pointer-events-none" />
                <span className="relative z-10">{simulated}%</span>
              </td>

              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => {
                  const trainsAttr = drill.attrs.includes(attr);
                  return (
                    <td
                      key={drill.name}
                      className="border border-gray-600 text-center w-[32px] min-w-[32px] max-w-[32px] relative hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="absolute top-1/2 left-0 w-full border-t border-dashed border-gray-500/20 -translate-y-1/2 pointer-events-none" />
                      <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/20 -translate-x-1/2 pointer-events-none" />
                      {trainsAttr ? (
                        <span
                          className={`${
                            isWhite ? 'text-strongs-gold' : 'text-gray-400'
                          } text-xl leading-none relative z-10 drop-shadow-md px-1`}
                        >
                          •
                        </span>
                      ) : null}
                    </td>
                  );
                })
              )}
            </tr>
          );
        })}
      </>
    );
  };

  const getDrillEfficiencyData = (drill: any) => {
    const validAttrs = drill.attrs.filter((a: string) => activeAttributes.includes(a));
    let whites = 0;
    let greys = 0;
    validAttrs.forEach((a: string) => {
      if (whiteAttributes.has(a)) whites++;
      else greys++;
    });

    let bgColor = 'bg-gray-800 text-white';
    if (greys === 0) {
      bgColor = 'bg-green-700 text-white';
    } else if (greys === 1) {
      bgColor = 'bg-green-500 text-black';
    } else if (greys >= 2) {
      if (whites === greys) bgColor = 'bg-yellow-500 text-black';
      else if (greys > whites) bgColor = 'bg-red-600 text-white';
      else bgColor = 'bg-green-500 text-black';
    }

    return { text: `${whites}/${greys}`, bgColor };
  };

  const getDrillAverage = (drill: any) => {
    const validAttrs = drill.attrs.filter((a: string) => activeAttributes.includes(a));
    if (validAttrs.length === 0) return '0%';
    let sum = 0;
    const tierDeduction = TIER_DEDUCTIONS[playerTier] || 0;
    validAttrs.forEach((attr: string) => {
      const current = attributes[attr] || 0;
      const real = current - (whiteAttributes.has(attr) ? tierDeduction : 0);
      const inc = increments[attr] || 0;
      sum += real + inc;
    });
    return (sum / validAttrs.length).toFixed(0) + '%';
  };

  const renderLog = () => {
    const currentAttrs = { ...attributes };

    return drillSteps.map((step, index) => {
      const drillDef = Object.values(DRILLS)
        .flat()
        .find((d) => d.name === step.drillName);
      if (!drillDef) return null;

      const validAttrs = drillDef.attrs.filter((a) => activeAttributes.includes(a));
      if (validAttrs.length === 0) return null;

      const targetAttr = validAttrs.find((a) => whiteAttributes.has(a)) || validAttrs[0];

      drillDef.attrs.forEach((attr) => {
        if (activeAttributes.includes(attr)) {
          const attrIsWhite = whiteAttributes.has(attr);
          const attrGain = attrIsWhite ? 1 : 0.5;
          currentAttrs[attr] = (currentAttrs[attr] || 0) + step.count * attrGain;
        }
      });

      const afterValue = currentAttrs[targetAttr];

      return (
        <div
          key={index}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm text-slate-300 py-2.5 px-3 border-b border-white/[0.06] last:border-b-0"
        >
          <div>
            <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
              {String(index + 1).padStart(2, '0')}.
            </span>
            Treinar <span className="font-semibold text-white">{step.drillName}</span> até{' '}
            <span className="text-strongs-gold font-semibold font-mono tabular-nums">
              {targetAttr} {afterValue.toFixed(1)}%
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
            {step.count}x aplicado{step.count > 1 ? 's' : ''}
          </span>
        </div>
      );
    });
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header Row: Title on Left + Saved Players Selector on Right */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-white uppercase tracking-widest leading-none">
            Simulador de <span className="text-strongs-gold">Treinos</span>
          </h2>
          {activeSavedTraining && (
            <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-2">
              <span>Carregado:</span>
              <span className="text-white font-semibold">{activeSavedTraining.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-strongs-gold">{formatPositionsLabel(activeSavedTraining.positions)}</span>
              {hasAttrOrDrillChanges && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-400 font-medium">Alterações não salvas</span>
                </>
              )}
            </p>
          )}
        </div>

        {/* Saved Trainings Dropdown Selector */}
        <div className="flex items-center gap-2.5 w-full lg:w-auto">
          <div ref={dropdownRef} className="relative flex-1 lg:flex-initial lg:w-[360px]">
            <button
              type="button"
              disabled={!currentUser}
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                !currentUser
                  ? 'bg-strongs-surface/50 border-white/[0.08] text-slate-500 cursor-not-allowed'
                  : isDropdownOpen
                  ? 'bg-strongs-surface border-strongs-gold text-white shadow-lg shadow-black/40'
                  : 'bg-strongs-surface border-white/15 hover:border-white/30 text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Bookmark
                  size={16}
                  className={
                    activeSavedTraining
                      ? 'text-strongs-gold shrink-0'
                      : currentUser
                      ? 'text-slate-400 shrink-0'
                      : 'text-slate-600 shrink-0'
                  }
                />
                <div className="min-w-0">
                  {!currentUser ? (
                    <span className="block text-xs text-slate-500 truncate">
                      Faça login para carregar jogadores salvos
                    </span>
                  ) : activeSavedTraining ? (
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-white truncate">
                        {activeSavedTraining.name}
                      </span>
                      <span className="text-xs text-strongs-gold font-medium whitespace-nowrap shrink-0">
                        · {formatPositionsLabel(activeSavedTraining.positions)}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm text-slate-300 truncate">
                        Selecionar treino salvo
                      </span>
                      {userSavedTrainings.length > 0 && (
                        <span className="text-xs text-slate-500 font-mono tabular-nums shrink-0">
                          ({userSavedTrainings.length})
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <ChevronDown
                size={16}
                className={`text-slate-400 shrink-0 transition-transform duration-150 ${
                  isDropdownOpen ? 'rotate-180 text-strongs-gold' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && currentUser && (
              <div
                role="listbox"
                className="absolute right-0 mt-2 w-full bg-[#0e1420] border border-white/15 rounded-xl shadow-2xl z-40 overflow-hidden animate-fadeIn"
              >
                {userSavedTrainings.length >= 5 && (
                  <div className="p-2.5 border-b border-white/[0.08]">
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        type="text"
                        value={dropdownSearch}
                        onChange={(e) => setDropdownSearch(e.target.value)}
                        placeholder="Filtrar por nome ou posição..."
                        className="w-full bg-[#080c14] border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="max-h-72 overflow-y-auto custom-scrollbar divide-y divide-white/[0.05]">
                  <button
                    type="button"
                    onClick={handleResetToNewPlayer}
                    className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-xs font-semibold text-strongs-gold hover:bg-white/[0.05] transition-colors"
                  >
                    <Plus size={14} className="shrink-0" />
                    <span>Novo jogador em branco</span>
                  </button>

                  {filteredSavedTrainings.length === 0 ? (
                    <div className="px-4 py-6 text-center space-y-1">
                      <p className="text-xs font-medium text-slate-300">
                        {userSavedTrainings.length === 0
                          ? 'Nenhum jogador salvo ainda'
                          : 'Nenhum resultado encontrado'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {userSavedTrainings.length === 0
                          ? 'Preencha o nome, atributos ou treinos e clique em Salvar.'
                          : 'Tente buscar por outro nome ou posição.'}
                      </p>
                    </div>
                  ) : (
                    filteredSavedTrainings.map((training) => {
                      const isSelected = training.id === selectedTrainingId;
                      const positionsText = formatPositionsLabel(training.positions);
                      const tier = training.tier && training.tier !== 'NONE' ? training.tier : null;

                      return (
                        <button
                          key={training.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => applySavedTraining(training)}
                          className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors ${
                            isSelected
                              ? 'bg-strongs-gold/10'
                              : 'hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-white truncate">
                              {training.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5 truncate">
                              <span className="text-strongs-gold font-medium">{positionsText}</span>
                              {tier && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 text-slate-300">
                                    <img
                                      src={TIER_ICONS[tier]}
                                      alt={TIER_LABELS[tier]}
                                      referrerPolicy="no-referrer"
                                      className="w-3.5 h-3.5 object-contain"
                                    />
                                    {TIER_LABELS[tier]}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {isSelected && (
                            <Check size={16} className="text-strongs-gold shrink-0" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {currentUser && (selectedTrainingId || hasAttrOrDrillChanges || playerName) && (
            <button
              type="button"
              onClick={handleResetToNewPlayer}
              title="Limpar simulador para novo jogador"
              className="px-3 py-2.5 rounded-xl bg-strongs-surface border border-white/15 hover:border-white/30 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">Novo</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Save / Validation Feedback */}
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-xs sm:text-sm animate-fadeIn ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : feedback.type === 'warning'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
              : 'bg-red-500/10 border-red-500/30 text-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle
                size={16}
                className={feedback.type === 'warning' ? 'text-amber-400 shrink-0' : 'text-red-400 shrink-0'}
              />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs opacity-75 hover:opacity-100 underline shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Simulator Spreadsheet */}
      <div className="overflow-x-auto bg-gray-900 rounded-xl border border-gray-700 custom-scrollbar shadow-2xl">
        <table className="w-full text-sm border-collapse text-center min-w-max">
          <thead>
            <tr>
              <th
                colSpan={2}
                rowSpan={2}
                className="border border-gray-600 bg-[#111827] p-3 min-w-[250px] align-middle text-left"
              >
                <div className="flex flex-col gap-2.5">
                  {/* 1. Campo Nome do Jogador (antes das posições) */}
                  <div>
                    <label
                      htmlFor="sim-player-name"
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 mb-1"
                    >
                      <UserIcon size={12} className="text-strongs-gold" />
                      Nome do jogador
                    </label>
                    <input
                      ref={nameInputRef}
                      id="sim-player-name"
                      type="text"
                      maxLength={48}
                      value={playerName}
                      onChange={(e) => {
                        setPlayerName(e.target.value);
                        if (nameHighlightError && e.target.value.trim()) {
                          setNameHighlightError(false);
                        }
                      }}
                      placeholder="Ex: Mutante ST"
                      className={`w-full bg-[#090d16] text-white text-xs font-medium px-2.5 py-1.5 rounded-lg border outline-none transition-colors placeholder-slate-500 ${
                        nameHighlightError
                          ? 'border-amber-400 ring-1 ring-amber-400/50'
                          : 'border-white/15 focus:border-strongs-gold'
                      }`}
                    />
                  </div>

                  {/* 2. Posições 1, 2, 3 e Tier */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                        Pos 1
                      </label>
                      <select
                        className="w-full bg-[#090d16] text-white px-2 py-1.5 rounded-lg border border-white/15 focus:border-strongs-gold outline-none text-xs font-medium"
                        value={pos1}
                        onChange={(e) => setPos1(e.target.value as Position)}
                      >
                        {POSITIONS.map((p) => (
                          <option key={p} value={p}>
                            {p === 'NONE' ? '-' : p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                        Pos 2
                      </label>
                      <select
                        className="w-full bg-[#090d16] text-white px-2 py-1.5 rounded-lg border border-white/15 focus:border-strongs-gold outline-none text-xs font-medium"
                        value={pos2}
                        onChange={(e) => setPos2(e.target.value as Position)}
                      >
                        {POSITIONS.map((p) => (
                          <option key={p} value={p}>
                            {p === 'NONE' ? '-' : p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 font-semibold mb-1">
                        Pos 3
                      </label>
                      <select
                        className="w-full bg-[#090d16] text-white px-2 py-1.5 rounded-lg border border-white/15 focus:border-strongs-gold outline-none text-xs font-medium"
                        value={pos3}
                        onChange={(e) => setPos3(e.target.value as Position)}
                      >
                        {POSITIONS.map((p) => (
                          <option key={p} value={p}>
                            {p === 'NONE' ? '-' : p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold mb-1">
                        <span>Tier</span>
                        {playerTier !== 'NONE' && TIER_ICONS[playerTier] && (
                          <img
                            src={TIER_ICONS[playerTier]}
                            alt={TIER_LABELS[playerTier]}
                            referrerPolicy="no-referrer"
                            className="w-3.5 h-3.5 object-contain"
                          />
                        )}
                      </label>
                      <select
                        className="w-full bg-[#090d16] text-white px-2 py-1.5 rounded-lg border border-white/15 focus:border-strongs-gold outline-none text-xs font-medium"
                        value={playerTier}
                        onChange={(e) => setPlayerTier(e.target.value as PlayerTier)}
                      >
                        {(Object.keys(TIER_LABELS) as PlayerTier[]).map((tier) => (
                          <option key={tier} value={tier}>
                            {TIER_LABELS[tier]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 3. Botão Salvar (bloqueado até alterar treinos ou atributos) */}
                  <button
                    type="button"
                    onClick={handleSaveTraining}
                    disabled={!canSave}
                    title={
                      !currentUser
                        ? 'Faça login para salvar seus jogadores'
                        : !hasAttrOrDrillChanges
                        ? 'Altere algum atributo ou treino para liberar o salvamento'
                        : selectedTrainingId
                        ? 'Salvar alterações neste jogador'
                        : 'Salvar este jogador na sua lista'
                    }
                    className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
                      canSave
                        ? 'bg-strongs-gold hover:bg-[#ffd633] text-strongs-darker shadow-md shadow-strongs-gold/15 cursor-pointer'
                        : 'bg-slate-800/80 text-slate-500 border border-white/[0.08] cursor-not-allowed'
                    }`}
                  >
                    {canSave ? <Save size={14} /> : <Lock size={13} />}
                    <span>
                      {!currentUser
                        ? 'Entre para salvar'
                        : isSaving
                        ? 'Salvando...'
                        : selectedTrainingId
                        ? 'Salvar alterações'
                        : 'Salvar jogador'}
                    </span>
                  </button>
                </div>
              </th>

              <th rowSpan={2} className="border border-gray-600 bg-gray-800 p-0 w-[42px] min-w-[42px] max-w-[42px] overflow-hidden">
                <div className="[writing-mode:vertical-rl] rotate-180 text-white font-bold text-[10px] mx-auto whitespace-nowrap h-40 flex items-center justify-center">
                  Habilidade Iniciais
                </div>
              </th>
              <th rowSpan={2} className="border border-gray-600 bg-gray-800 p-0 w-[42px] min-w-[42px] max-w-[42px] overflow-hidden">
                <div className="[writing-mode:vertical-rl] rotate-180 text-white font-bold text-[10px] mx-auto whitespace-nowrap h-40 flex items-center justify-center">
                  Habilidade Real
                </div>
              </th>
              <th rowSpan={2} className="border border-gray-600 bg-gray-800 p-0 w-[42px] min-w-[42px] max-w-[42px] overflow-hidden">
                <div className="[writing-mode:vertical-rl] rotate-180 text-white font-bold text-[10px] mx-auto whitespace-nowrap h-40 flex items-center justify-center">
                  Simulação
                </div>
              </th>

              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => (
                  <th
                    key={drill.name}
                    className="border border-gray-600 bg-gray-200 text-black text-[10px] p-1 h-20 align-bottom w-[32px] min-w-[32px] max-w-[32px] relative"
                  >
                    <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/30 -translate-x-1/2 pointer-events-none" />
                    <div className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap mx-auto relative z-10">
                      {drill.difficulty}
                    </div>
                  </th>
                ))
              )}
            </tr>
            <tr>
              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => (
                  <th
                    key={drill.name}
                    className={`border border-gray-600 ${cat.color} p-2 h-40 w-[32px] min-w-[32px] max-w-[32px] relative`}
                  >
                    <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/30 -translate-x-1/2 pointer-events-none" />
                    <div className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-xs font-bold mx-auto relative z-10">
                      {drill.name}
                    </div>
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {isGK ? (
              <>
                {renderAttributeCategory('GOLEIRO', ATTRIBUTES.gk, 'bg-green-700')}
                {renderAttributeCategory('FÍSICO E MENTAL', ATTRIBUTES.physical, 'bg-blue-800')}
              </>
            ) : (
              <>
                {renderAttributeCategory('DEFESA', ATTRIBUTES.defense, 'bg-green-700')}
                {renderAttributeCategory('ATAQUE', ATTRIBUTES.attack, 'bg-red-800')}
                {renderAttributeCategory('FÍSICO E MENTAL', ATTRIBUTES.physical, 'bg-blue-800')}
              </>
            )}

            {/* MÉDIAS GERAIS Section */}
            <tr className="border-y-4 border-strongs-gold bg-gray-900 shadow-[0_0_15px_rgba(255,215,0,0.1)]">
              <td colSpan={2} className="border border-gray-600 p-4 text-strongs-gold font-display font-bold text-right text-sm uppercase tracking-widest">
                MÉDIA GERAL:
              </td>
              <td className="border border-gray-600 p-4 text-white font-bold font-mono tabular-nums text-lg">
                {stats.currentAvg.toFixed(1)}%
              </td>
              <td className="border border-gray-600 p-4 text-white font-bold font-mono tabular-nums text-lg">
                {stats.realAvg.toFixed(1)}%
              </td>
              <td className="border border-gray-600 p-4 text-strongs-gold font-bold font-mono tabular-nums text-xl bg-strongs-gold/10">
                {stats.simulatedAvg.toFixed(1)}%
              </td>
              <td
                colSpan={DRILL_CATEGORIES.reduce((acc, cat) => acc + cat.drills.length, 0)}
                className="border border-gray-600"
              />
            </tr>

            {/* DADOS Section */}
            <tr>
              <td rowSpan={4} className="border border-gray-600 bg-gray-800 text-white w-8">
                <div className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap text-xs font-bold mx-auto">
                  DADOS
                </div>
              </td>
              <td className="border border-gray-600 bg-gray-800 text-gray-400 font-bold text-right pr-2 text-xs">
                EFICIÊNCIA DO TREINO:
              </td>
              <td colSpan={3} className="border border-gray-600 bg-gray-800" />
              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => {
                  const eff = getDrillEfficiencyData(drill);
                  return (
                    <td
                      key={drill.name}
                      className={`border border-gray-600 ${eff.bgColor} font-bold font-mono tabular-nums text-xs relative w-[32px] min-w-[32px] max-w-[32px]`}
                    >
                      <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/30 -translate-x-1/2 pointer-events-none" />
                      <span className="relative z-10">{eff.text}</span>
                    </td>
                  );
                })
              )}
            </tr>
            <tr>
              <td className="border border-gray-600 bg-gray-800 text-gray-400 font-bold text-right pr-2 text-xs">
                MÉDIA DO TREINO:
              </td>
              <td colSpan={3} className="border border-gray-600 bg-gray-800 text-white font-bold font-mono tabular-nums">
                {stats.simulatedAvg.toFixed(0)}%
              </td>
              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => (
                  <td
                    key={drill.name}
                    className="border border-gray-600 bg-gray-800 text-white font-bold font-mono tabular-nums text-xs w-[32px] min-w-[32px] max-w-[32px] relative"
                  >
                    <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/20 -translate-x-1/2 pointer-events-none" />
                    <span className="relative z-10">{getDrillAverage(drill)}</span>
                  </td>
                ))
              )}
            </tr>
            <tr>
              <td className="border border-gray-600 bg-gray-800 text-gray-400 font-bold text-right pr-2 text-xs">
                BARRA DE ROLAMENTO:
              </td>
              <td colSpan={3} className="border border-gray-600 bg-gray-800 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDrills({});
                    setDrillSteps([]);
                  }}
                  className="w-full py-1 bg-red-900/40 hover:bg-red-800 text-red-400 hover:text-white text-xs font-bold rounded transition-colors border border-red-900/50"
                  title="Zerar todos os treinos"
                >
                  ZERAR
                </button>
              </td>
              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => (
                  <td
                    key={drill.name}
                    className="border border-gray-600 bg-black p-0 w-[32px] min-w-[32px] max-w-[32px] relative"
                  >
                    <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/20 -translate-x-1/2 pointer-events-none" />
                    <input
                      type="number"
                      min="0"
                      value={drills[drill.name] || ''}
                      onChange={(e) => handleDrillChange(drill.name, parseInt(e.target.value, 10) || 0)}
                      className="w-full h-full min-w-0 p-0 m-0 text-center text-white bg-transparent font-bold font-mono tabular-nums text-[10px] outline-none focus:bg-strongs-gold/20 relative z-10"
                    />
                  </td>
                ))
              )}
            </tr>
            <tr>
              <td className="border border-gray-600 bg-gray-800 text-gray-400 font-bold text-right pr-2 text-xs">
                INCREMENTO:
              </td>
              <td colSpan={3} className="border border-gray-600 bg-gray-800" />
              {DRILL_CATEGORIES.map((cat) =>
                cat.drills.map((drill) => {
                  const count = drills[drill.name] || 0;
                  return (
                    <td
                      key={drill.name}
                      className="border border-gray-600 bg-gray-900 text-strongs-gold font-bold font-mono tabular-nums text-xs w-[32px] min-w-[32px] max-w-[32px] relative"
                    >
                      <div className="absolute top-0 left-1/2 h-full border-l border-dashed border-gray-500/20 -translate-x-1/2 pointer-events-none" />
                      <span className="relative z-10">{count > 0 ? count : 0}</span>
                    </td>
                  );
                })
              )}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Log de Treinos */}
      <div className="bg-strongs-surface border border-white/[0.08] p-5 rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2 tracking-wide">
            <List size={18} className="text-strongs-gold" /> Log de Treinos
          </h3>
          <div className="text-xs text-slate-400 font-mono tabular-nums">
            {drillSteps.length} etapa{drillSteps.length === 1 ? '' : 's'} · {totalDrillApplications} treino
            {totalDrillApplications === 1 ? '' : 's'} aplicado{totalDrillApplications === 1 ? '' : 's'}
          </div>
        </div>
        <div className="bg-strongs-darker border border-white/[0.06] rounded-lg max-h-[220px] overflow-y-auto custom-scrollbar">
          {drillSteps.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-10">
              Nenhum treino aplicado ainda. Preencha a barra de rolamento para acompanhar o passo a passo.
            </p>
          ) : (
            renderLog()
          )}
        </div>
      </div>
    </div>
  );
};
