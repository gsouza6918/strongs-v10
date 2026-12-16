import React, { useMemo, useState } from 'react';
import { Shield, Users, ChevronRight } from 'lucide-react';
import { AppData, ConfTier } from '../types';
import { sanitizeUrl } from '../utils/security';

interface ConfederationsPageProps {
  data: AppData;
  onNavigate: (page: string) => void;
}

const TIER_TEXT_COLOR: Record<ConfTier, string> = {
  [ConfTier.SUPREME]: 'text-purple-300',
  [ConfTier.DIAMOND]: 'text-cyan-300',
  [ConfTier.PLATINUM]: 'text-slate-300',
  [ConfTier.GOLD]: 'text-strongs-gold',
};

export const ConfederationsPage: React.FC<ConfederationsPageProps> = ({ data, onNavigate }) => {
  const [tierFilter, setTierFilter] = useState<'ALL' | ConfTier>('ALL');

  const activeConfs = useMemo(() => {
    const active = data.confederations.filter((c) => c.active !== false);
    if (tierFilter === 'ALL') return active;
    return active.filter((c) => c.tier === tierFilter);
  }, [data.confederations, tierFilter]);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/[0.08]">
        <div>
          <h2 className="font-display text-4xl font-bold text-white tracking-tight leading-none">
            Nossas <span className="text-strongs-gold">Confederações</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1.5">
            Conheça os elencos ativos da família Strongs Brazil.
          </p>
        </div>

        {/* Tier Segmented Filter */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-strongs-surface border border-white/10 rounded-xl">
          {(['ALL', ConfTier.SUPREME, ConfTier.DIAMOND, ConfTier.PLATINUM, ConfTier.GOLD] as const).map(
            (tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  tierFilter === tier
                    ? 'bg-strongs-gold text-strongs-darker'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tier === 'ALL' ? 'Todas' : tier}
              </button>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {activeConfs.map((conf) => {
          const members = data.members.filter((m) => m.confId === conf.id);
          const safeImg = sanitizeUrl(conf.imageUrl);

          return (
            <div
              key={conf.id}
              className="bg-strongs-surface border border-white/[0.08] hover:border-white/20 rounded-2xl overflow-hidden flex flex-col transition-colors"
            >
              {/* Conf Header */}
              <div className="p-5 sm:p-6 border-b border-white/[0.08] flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  {safeImg ? (
                    <img
                      src={safeImg}
                      alt={conf.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-full object-contain bg-strongs-darker border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-strongs-darker border border-white/10 flex items-center justify-center shrink-0 text-slate-500">
                      <Shield size={24} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl font-bold text-white truncate leading-tight">
                      {conf.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs mt-0.5">
                      <span className={`font-semibold ${TIER_TEXT_COLOR[conf.tier]}`}>
                        {conf.tier}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-400 font-mono tabular-nums">
                        {members.length} {members.length === 1 ? 'manager' : 'managers'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Roster Grid */}
              <div className="p-5 flex-1">
                <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5 mb-3">
                  <Users size={13} /> Elenco Atual
                </div>

                {members.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between gap-3 bg-strongs-darker/80 border border-white/[0.06] px-3 py-2.5 rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-md bg-strongs-surface-alt flex items-center justify-center font-bold text-xs text-slate-400 shrink-0">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-100 truncate">
                              {member.teamName}
                            </p>
                            <p className="text-xs text-slate-400 truncate">{member.name}</p>
                          </div>
                        </div>
                        {member.isManager && (
                          <span className="text-[11px] font-semibold text-cyan-300 shrink-0">
                            Gestor
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">Nenhum membro registrado.</p>
                )}
              </div>

              {/* Footer CTA */}
              <div className="px-5 py-3.5 border-t border-white/[0.06] bg-strongs-darker/50">
                <button
                  type="button"
                  onClick={() => onNavigate('rankings')}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-strongs-gold transition-colors py-1"
                >
                  <span>Ver desempenho no Ranking Global</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeConfs.length === 0 && (
        <div className="bg-strongs-surface border border-white/10 rounded-xl p-10 text-center text-sm text-slate-400">
          Nenhuma confederação ativa encontrada para este filtro.
        </div>
      )}
    </div>
  );
};
