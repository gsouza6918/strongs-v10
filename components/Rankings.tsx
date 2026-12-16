import React, { useState, useMemo } from 'react';
import { AppData, User } from '../types';
import { calculateTop100Points } from '../utils';
import { Trophy, Medal, Star, Crown } from 'lucide-react';
import { sanitizeUrl } from '../utils/security';

interface RankingsProps {
  data: AppData;
  currentUser?: User | null;
  onTabChange?: (tabLabel: string) => void;
}

type RankingType = 'TOP100' | 'COPA_STRONGS';

const GoldTrophyIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M7 4h10v4a5 5 0 01-10 0V4z"
      fill="#FACC15"
      stroke="#CA8A04"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M7 6H4.5a1.5 1.5 0 000 3H7M17 6h2.5a1.5 1.5 0 010 3H17"
      stroke="#FACC15"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path d="M12 13v4M9 20h6M10 17h4" stroke="#EAB308" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const SilverTrophyIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M7 4h10v4a5 5 0 01-10 0V4z"
      fill="#CBD5E1"
      stroke="#64748B"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M7 6H4.5a1.5 1.5 0 000 3H7M17 6h2.5a1.5 1.5 0 010 3H17"
      stroke="#CBD5E1"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path d="M12 13v4M9 20h6M10 17h4" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const BronzeMedalIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path d="M8 3l2.5 6h3L16 3" stroke="#EA580C" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="12" cy="14.5" r="5.5" fill="#EA580C" stroke="#9A3412" strokeWidth="1.5" />
    <path d="M12 12l.8 1.6 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3L12 12z" fill="#FFEDD5" />
  </svg>
);

export const Rankings: React.FC<RankingsProps> = ({ data, onTabChange }) => {
  const [activeTab, setActiveTab] = useState<RankingType>('TOP100');

  const handleTabSwitch = (tab: RankingType) => {
    setActiveTab(tab);
    onTabChange?.(tab === 'TOP100' ? 'Ranking Global' : 'Copa Strongs');
  };

  // --- TOP 100 HISTORY CALC ---
  const top100Ranking = useMemo(() => {
    const confPoints: Record<
      string,
      { points: number; entries: any[]; confName: string; confImage?: string }
    > = {};

    data.confederations.forEach((c) => {
      confPoints[c.id] = {
        points: 0,
        entries: [],
        confName: c.name,
        confImage: c.imageUrl,
      };
    });

    data.top100History.forEach((entry) => {
      const { points, bonus } = calculateTop100Points(entry.rank);
      const totalEntryPoints = points + bonus;

      if (confPoints[entry.confId]) {
        confPoints[entry.confId].points += totalEntryPoints;
        confPoints[entry.confId].entries.push({
          ...entry,
          earnedPoints: totalEntryPoints,
        });
      }
    });

    return Object.values(confPoints).sort((a, b) => b.points - a.points);
  }, [data.confederations, data.top100History]);

  // --- COPA STRONGS RANKING CALC ---
  const copaStrongsRanking = useMemo(() => {
    if (!data.copaStrongs) return [];

    return data.copaStrongs
      .map((participant) => {
        let points = 0;
        let campeao = 0;
        let vice = 0;
        let terceiro = 0;

        (participant.results || []).forEach((result) => {
          if (result.position === 'Campeão') {
            points += 20;
            campeao++;
          } else if (result.position === 'Vice-Campeão') {
            points += 10;
            vice++;
          } else if (result.position === 'Terceiro Lugar') {
            points += 5;
            terceiro++;
          }
        });

        return { ...participant, points, campeao, vice, terceiro };
      })
      .sort((a, b) => b.points - a.points);
  }, [data.copaStrongs]);

  const getRankStyle = (index: number) => {
    if (index === 0) {
      return {
        wrapper:
          'bg-gradient-to-r from-amber-500/15 via-strongs-surface to-strongs-surface border border-strongs-gold/60',
        badge: 'bg-strongs-gold text-strongs-darker',
        icon: <Crown className="w-4 h-4 md:w-5 md:h-5 text-strongs-darker" />,
        text: 'text-strongs-gold',
      };
    }
    if (index === 1) {
      return {
        wrapper:
          'bg-gradient-to-r from-slate-400/10 via-strongs-surface to-strongs-surface border border-slate-400/40',
        badge: 'bg-slate-300 text-strongs-darker',
        icon: <Medal className="w-4 h-4 md:w-5 md:h-5 text-strongs-darker" />,
        text: 'text-slate-200',
      };
    }
    if (index === 2) {
      return {
        wrapper:
          'bg-gradient-to-r from-orange-600/15 via-strongs-surface to-strongs-surface border border-orange-500/40',
        badge: 'bg-orange-600 text-white',
        icon: <Medal className="w-4 h-4 md:w-5 md:h-5 text-white" />,
        text: 'text-orange-400',
      };
    }
    return {
      wrapper: 'bg-strongs-surface border border-white/[0.08] hover:border-white/20',
      badge: 'bg-strongs-surface-alt text-slate-400 border border-white/10',
      icon: null,
      text: 'text-slate-300',
    };
  };

  const getEntryEffect = (rank: number) => {
    if (rank === 1) return 'rank-effect-1 text-yellow-200 animate-pulse-gold';
    if (rank === 2) return 'rank-effect-2 text-slate-200';
    if (rank === 3) return 'rank-effect-3 text-orange-200';
    if (rank <= 10) return 'rank-effect-10 text-blue-100';
    return 'border-b border-white/[0.05] text-slate-400';
  };

  const RenderTop100Ranking = () => (
    <div className="space-y-4">
      {top100Ranking.map((item, index) => {
        const style = getRankStyle(index);
        const safeLogo = sanitizeUrl(item.confImage);

        return (
          <div
            key={`${item.confName}-${index}`}
            className={`rounded-xl p-4 sm:p-5 transition-colors ${style.wrapper}`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
              <div className="flex items-center gap-3.5 min-w-0 w-full sm:w-auto">
                <div
                  className={`w-10 h-10 shrink-0 flex items-center justify-center font-mono font-bold text-sm rounded-full ${style.badge}`}
                >
                  {style.icon || index + 1}
                </div>
                {safeLogo && (
                  <img
                    src={safeLogo}
                    alt={item.confName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-full object-contain bg-strongs-darker border border-white/15 shrink-0"
                  />
                )}
                <h3 className="text-xl sm:text-2xl font-display font-bold text-white truncate">
                  {item.confName}
                </h3>
              </div>

              <div className="self-end sm:self-auto text-right shrink-0">
                <span
                  className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums leading-none ${style.text}`}
                >
                  {item.points}
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">Pontos históricos</span>
              </div>
            </div>

            <div className="bg-strongs-darker/80 rounded-lg p-3 border border-white/[0.06]">
              <h4 className="text-slate-400 text-[11px] font-semibold mb-2">
                Histórico de Conquistas
              </h4>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-1.5 custom-scrollbar">
                {[...item.entries]
                  .sort((a, b) => {
                    if (a.rank !== b.rank) return a.rank - b.rank;
                    return parseInt(b.season, 10) - parseInt(a.season, 10);
                  })
                  .map((entry: any, i: number) => (
                    <div
                      key={i}
                      className={`flex justify-between items-center text-xs px-2 py-1.5 rounded ${getEntryEffect(
                        entry.rank
                      )}`}
                    >
                      <span className="flex items-center gap-2">
                        {entry.rank === 1 && <Trophy size={12} className="text-yellow-400" />}
                        {entry.rank === 2 && <Medal size={12} className="text-slate-300" />}
                        {entry.rank === 3 && <Medal size={12} className="text-orange-400" />}
                        {entry.rank > 3 && entry.rank <= 10 && (
                          <Star size={12} className="text-blue-400" />
                        )}
                        <span>
                          Temp {entry.season} ·{' '}
                          <strong className={entry.rank <= 3 ? 'text-white' : ''}>
                            Top {entry.rank}
                          </strong>
                        </span>
                      </span>
                      <span
                        className={`font-mono tabular-nums ${
                          entry.rank === 1 ? 'text-white font-bold' : 'text-strongs-gold'
                        }`}
                      >
                        +{entry.earnedPoints} pts
                      </span>
                    </div>
                  ))}
                {item.entries.length === 0 && (
                  <p className="text-xs text-slate-600 py-1">Sem registros no Top 100.</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {top100Ranking.length === 0 && (
        <p className="text-center text-slate-500 py-10 text-sm">
          Nenhuma confederação cadastrada no ranking global.
        </p>
      )}
    </div>
  );

  const RenderCopaStrongsRanking = () => {
    const currentChampionId = data.settings?.copaStrongsCurrentChampionId;
    const currentChampion = copaStrongsRanking.find((p) => p.id === currentChampionId);
    const champConfName = currentChampion?.confederationId
      ? data.confederations.find((c) => c.id === currentChampion.confederationId)?.name
      : null;

    return (
      <div className="space-y-8">
        {/* ATUAL CAMPEÃO Highlight Area */}
        {currentChampion && (
          <section className="space-y-4">
            <div className="flex items-center justify-center gap-2.5">
              <Crown className="text-strongs-gold" size={22} />
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-strongs-gold uppercase tracking-wider">
                ATUAL CAMPEÃO
              </h3>
              <Crown className="text-strongs-gold" size={22} />
            </div>

            <div className="bg-gradient-to-br from-amber-500/15 via-strongs-surface to-strongs-darker border border-strongs-gold/40 p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 relative overflow-hidden">
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative">
                  {sanitizeUrl(currentChampion.avatarUrl) ? (
                    <img
                      src={sanitizeUrl(currentChampion.avatarUrl)}
                      alt={currentChampion.name}
                      referrerPolicy="no-referrer"
                      className="w-32 h-32 md:w-44 md:h-44 rounded-full object-cover border-4 border-strongs-gold"
                    />
                  ) : (
                    <div className="w-32 h-32 md:w-44 md:h-44 rounded-full bg-strongs-darker border-4 border-strongs-gold flex items-center justify-center text-strongs-gold">
                      <Star size={54} />
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 md:w-14 md:h-14 flex items-center justify-center bg-strongs-gold rounded-full border-4 border-strongs-darker text-strongs-darker">
                    <Trophy size={24} />
                  </div>
                </div>
              </div>

              <div className="relative z-10 text-center md:text-left flex flex-col items-center md:items-start">
                <h4 className="text-3xl sm:text-5xl font-display font-bold text-white leading-tight">
                  {currentChampion.name}
                </h4>
                {champConfName && (
                  <p className="text-slate-300 text-sm sm:text-base font-semibold uppercase tracking-wider mt-1">
                    {champConfName}
                  </p>
                )}

                <div className="flex items-center gap-6 bg-strongs-darker/80 px-5 py-3.5 rounded-xl border border-white/10 mt-5">
                  <div className="flex flex-col items-center min-w-[3.5rem]">
                    <GoldTrophyIcon className="w-7 h-7 mb-1" />
                    <span className="font-mono text-xl font-bold text-white tabular-nums">
                      {currentChampion.campeao}
                    </span>
                    <span className="text-[11px] text-amber-400 font-medium">Ouros</span>
                  </div>
                  <div className="flex flex-col items-center min-w-[3.5rem]">
                    <SilverTrophyIcon className="w-7 h-7 mb-1" />
                    <span className="font-mono text-xl font-bold text-white tabular-nums">
                      {currentChampion.vice}
                    </span>
                    <span className="text-[11px] text-slate-300 font-medium">Pratas</span>
                  </div>
                  <div className="flex flex-col items-center min-w-[3.5rem]">
                    <BronzeMedalIcon className="w-7 h-7 mb-1" />
                    <span className="font-mono text-xl font-bold text-white tabular-nums">
                      {currentChampion.terceiro}
                    </span>
                    <span className="text-[11px] text-orange-400 font-medium">Bronzes</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* MAIORES CAMPEÕES Heading & Leaderboard */}
        <section className="space-y-4">
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <Trophy className="text-strongs-gold" size={20} />
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white uppercase tracking-wider">
              MAIORES CAMPEÕES
            </h3>
            <Trophy className="text-strongs-gold" size={20} />
          </div>

          <div className="space-y-3.5">
            {copaStrongsRanking.map((participant, index) => {
              const style = getRankStyle(index);
              const confName = participant.confederationId
                ? data.confederations.find((c) => c.id === participant.confederationId)?.name
                : null;
              const safeAvatar = sanitizeUrl(participant.avatarUrl);

              return (
                <div
                  key={participant.id}
                  className={`p-4 md:p-5 rounded-xl flex flex-col md:flex-row items-center justify-between transition-colors gap-4 md:gap-6 ${style.wrapper}`}
                >
                  <div className="flex flex-col md:flex-row items-center gap-3 md:gap-5 w-full md:w-auto flex-1 min-w-0">
                    <div className="relative shrink-0">
                      {safeAvatar ? (
                        <img
                          src={safeAvatar}
                          alt={participant.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-24 h-24 md:w-28 md:h-28 object-cover rounded-full bg-strongs-darker border-2 border-white/20"
                        />
                      ) : (
                        <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-strongs-darker flex items-center justify-center text-slate-500 border-2 border-white/15">
                          <Star size={32} />
                        </div>
                      )}
                      <div
                        className={`absolute -bottom-1 -right-1 w-9 h-9 md:w-10 md:h-10 flex items-center justify-center font-mono text-sm md:text-base font-bold rounded-full border-2 border-strongs-darker ${style.badge}`}
                      >
                        {style.icon || `#${index + 1}`}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 text-center md:text-left">
                      <h4 className="font-display font-bold text-white truncate leading-tight text-2xl md:text-3xl">
                        {participant.name}
                      </h4>
                      {confName && (
                        <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mt-1 truncate">
                          {confName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between w-full md:w-auto gap-4 md:gap-7 bg-strongs-darker/70 md:bg-transparent p-3 md:p-0 rounded-xl">
                    <div className="flex gap-5 bg-strongs-darker/80 px-4 py-2.5 rounded-xl border border-white/[0.06]">
                      <div className="flex flex-col items-center min-w-[2.75rem]" title="Campeão (+20)">
                        <GoldTrophyIcon className="w-6 h-6 mb-0.5" />
                        <span className="font-mono text-sm font-bold text-white tabular-nums">
                          {participant.campeao}
                        </span>
                      </div>
                      <div className="flex flex-col items-center min-w-[2.75rem]" title="Vice-Campeão (+10)">
                        <SilverTrophyIcon className="w-6 h-6 mb-0.5" />
                        <span className="font-mono text-sm font-bold text-white tabular-nums">
                          {participant.vice}
                        </span>
                      </div>
                      <div className="flex flex-col items-center min-w-[2.75rem]" title="Terceiro Lugar (+5)">
                        <BronzeMedalIcon className="w-6 h-6 mb-0.5" />
                        <span className="font-mono text-sm font-bold text-white tabular-nums">
                          {participant.terceiro}
                        </span>
                      </div>
                    </div>

                    <div className="text-center sm:text-right shrink-0 min-w-[5rem]">
                      <span
                        className={`block font-mono font-bold tabular-nums leading-none ${style.text} ${
                          index === 0 ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl'
                        }`}
                      >
                        {participant.points}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">Pontos</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {copaStrongsRanking.length === 0 && (
              <p className="text-center text-slate-500 py-10 text-sm">
                Nenhum participante encontrado na Copa Strongs.
              </p>
            )}
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-none">
            Rankings <span className="text-strongs-gold">Strongs</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Histórico competitivo no Top 100 Global e classificação oficial da Copa Strongs.
          </p>
        </div>

        <div className="inline-flex bg-strongs-surface border border-white/10 rounded-xl p-1 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleTabSwitch('TOP100')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'TOP100'
                ? 'bg-strongs-gold text-strongs-darker'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ranking Global
          </button>
          <button
            type="button"
            onClick={() => handleTabSwitch('COPA_STRONGS')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'COPA_STRONGS'
                ? 'bg-strongs-gold text-strongs-darker'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Copa Strongs
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'TOP100' && <RenderTop100Ranking />}
        {activeTab === 'COPA_STRONGS' && <RenderCopaStrongsRanking />}
      </div>
    </div>
  );
};