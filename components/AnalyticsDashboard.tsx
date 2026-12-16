import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  Activity,
  Users,
  Eye,
  MousePointerClick,
  Search,
  ShieldCheck,
  Smartphone,
  Monitor,
  Tablet,
  Clock,
  Check,
  Copy,
  AlertTriangle,
  UserCheck,
  Globe,
  FileText,
} from 'lucide-react';
import {
  AppData,
  AnalyticsEvent,
  AnalyticsEventType,
  DailyMetric,
  User,
  UserActivitySummary,
} from '../types';
import { getDateKey } from '../services/analytics';
import { isPrimaryOwner } from '../utils/security';

interface AnalyticsDashboardProps {
  data: AppData;
  currentUser: User | null;
}

const PAGE_LABELS: Record<string, string> = {
  home: 'Início',
  rankings: 'Rankings',
  confederations: 'Confederações',
  simulador: 'Simulador',
  recrutamento: 'Recrutamento',
  'news-detail': 'Notícias',
  admin: 'Painel Admin',
  login: 'Login / Cadastro',
};

const EVENT_TYPE_LABELS: Record<AnalyticsEventType, string> = {
  PAGE_VIEW: 'Visita de página',
  NEWS_READ: 'Leitura de notícia',
  RANKING_TAB: 'Aba de ranking',
  SIMULATOR_ACTION: 'Uso do simulador',
  RECRUITMENT_SUBMIT: 'Recrutamento',
  AUTH_EVENT: 'Autenticação',
  MALETAS_VIEW: 'Consiga Maletas',
  ADMIN_ACTION: 'Ação no Painel',
  EXTERNAL_LINK: 'Link externo',
};

const HARDENED_RTDB_RULES = `{
  "rules": {
    "strongs_db": {
      ".read": true,
      "users": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "confederations": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "membersConf": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "news": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "top100History": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "copaStrongs": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "espionagem": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "archivedSeasons": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "settings": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "savedTrainings": {
        ".write": "auth != null && auth.token.email_verified == true"
      },
      "joinApplications": {
        ".write": true
      },
      "analytics": {
        ".write": true
      },
      "securityLogs": {
        ".write": true
      }
    }
  }
}`;

const formatRelativeTime = (ts: number): string => {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `há ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `há ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `há ${days}d`;
};

const formatDateShort = (dateKey: string): string => {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data, currentUser }) => {
  const [subView, setSubView] = useState<'OVERVIEW' | 'USERS' | 'FEED' | 'SECURITY'>('OVERVIEW');
  const [rangeDays, setRangeDays] = useState<1 | 7 | 30 | 90>(7);
  const [userSearch, setUserSearch] = useState('');
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);
  const [feedTypeFilter, setFeedTypeFilter] = useState<string>('ALL');
  const [copiedRules, setCopiedRules] = useState(false);

  const authorized = isPrimaryOwner(currentUser);

  const todayKey = getDateKey();

  const dailyList = useMemo<DailyMetric[]>(() => {
    const rawDaily = data.analytics?.daily || {};
    const days: DailyMetric[] = [];
    const now = new Date();
    const count = rangeDays;

    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = getDateKey(d);
      const existing = rawDaily[key];
      days.push({
        dateKey: key,
        pageViews: existing?.pageViews || 0,
        uniqueVisitors: existing?.uniqueVisitors || 0,
        actions: existing?.actions || 0,
        byPage: existing?.byPage || {},
        byDevice: existing?.byDevice || {},
        byHour: existing?.byHour || {},
      });
    }
    return days;
  }, [data.analytics?.daily, rangeDays]);

  const eventsList = useMemo<AnalyticsEvent[]>(() => {
    const raw = data.analytics?.events;
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw).filter(Boolean);
    return list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [data.analytics?.events]);

  const profilesList = useMemo<UserActivitySummary[]>(() => {
    const raw = data.analytics?.profiles || {};
    return Object.values(raw)
      .filter(Boolean)
      .sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  }, [data.analytics?.profiles]);

  const securityLogs = useMemo(() => {
    return (data.securityLogs || []).slice().sort((a, b) => b.timestamp - a.timestamp);
  }, [data.securityLogs]);

  // Period KPI totals
  const kpis = useMemo(() => {
    const todayMetric = data.analytics?.daily?.[todayKey];
    let periodViews = 0;
    let periodUnique = 0;
    let periodActions = 0;
    const pageTotals: Record<string, number> = {};
    const deviceTotals: Record<string, number> = { Desktop: 0, Mobile: 0, Tablet: 0 };

    dailyList.forEach((d) => {
      periodViews += d.pageViews;
      periodUnique += d.uniqueVisitors;
      periodActions += d.actions;

      Object.entries(d.byPage || {}).forEach(([p, c]) => {
        pageTotals[p] = (pageTotals[p] || 0) + (Number(c) || 0);
      });
      Object.entries(d.byDevice || {}).forEach(([dev, c]) => {
        deviceTotals[dev] = (deviceTotals[dev] || 0) + (Number(c) || 0);
      });
    });

    const pageChartData = Object.entries(pageTotals)
      .map(([key, count]) => ({
        page: PAGE_LABELS[key] || key,
        views: count,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 7);

    const totalDevices =
      (deviceTotals.Desktop || 0) + (deviceTotals.Mobile || 0) + (deviceTotals.Tablet || 0);

    const verifiedUsersCount = data.users.filter((u) => u.emailVerified || u.authProvider === 'google').length;

    return {
      todayViews: todayMetric?.pageViews || 0,
      todayUnique: todayMetric?.uniqueVisitors || 0,
      periodViews,
      periodUnique,
      periodActions,
      pageChartData,
      deviceTotals,
      totalDevices,
      verifiedUsersCount,
      totalUsers: data.users.length,
    };
  }, [dailyList, data.analytics?.daily, todayKey, data.users]);

  const chartData = useMemo(
    () =>
      dailyList.map((d) => ({
        date: formatDateShort(d.dateKey),
        Acessos: d.pageViews,
        Unicos: d.uniqueVisitors,
        Acoes: d.actions,
      })),
    [dailyList]
  );

  const filteredProfiles = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return profilesList;
    return profilesList.filter(
      (p) =>
        p.actorName.toLowerCase().includes(q) ||
        (p.actorEmail || '').toLowerCase().includes(q) ||
        p.lastPage.toLowerCase().includes(q)
    );
  }, [profilesList, userSearch]);

  const selectedProfile = useMemo(() => {
    if (!selectedActorId) return filteredProfiles[0] || null;
    return profilesList.find((p) => p.actorId === selectedActorId) || filteredProfiles[0] || null;
  }, [profilesList, filteredProfiles, selectedActorId]);

  const filteredFeed = useMemo(() => {
    if (feedTypeFilter === 'ALL') return eventsList;
    return eventsList.filter((e) => e.type === feedTypeFilter);
  }, [eventsList, feedTypeFilter]);

  const handleCopyRules = () => {
    navigator.clipboard?.writeText(HARDENED_RTDB_RULES);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 2500);
  };

  if (!authorized) {
    return (
      <div className="bg-strongs-surface border border-white/10 rounded-xl p-8 text-center space-y-2">
        <ShieldCheck size={32} className="text-slate-500 mx-auto" />
        <h3 className="font-display text-2xl font-bold text-white">Acesso Restrito</h3>
        <p className="text-sm text-slate-400">
          O painel de métricas, comportamento e segurança é exclusivo do proprietário do portal.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Sub-navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h3 className="font-display text-3xl font-bold text-white tracking-wide">
            Métricas, Comportamento e Segurança
          </h3>
          <p className="text-sm text-slate-400">
            Acompanhe acessos diários, jornada individual de cada usuário e logs de segurança.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-strongs-darker border border-white/10 rounded-xl">
          {[
            { id: 'OVERVIEW', label: 'Visão Geral', icon: Activity },
            { id: 'USERS', label: 'Jornada por Usuário', icon: Users },
            { id: 'FEED', label: 'Eventos Recentes', icon: FileText },
            { id: 'SECURITY', label: 'Segurança', icon: ShieldCheck },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubView(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                subView === tab.id
                  ? 'bg-strongs-gold text-strongs-darker'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <tab.icon size={14} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {subView === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Range Selector */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="text-xs text-slate-400">
              Hoje ({formatDateShort(todayKey)}):{' '}
              <span className="text-white font-mono tabular-nums font-semibold">
                {kpis.todayViews}
              </span>{' '}
              acessos ·{' '}
              <span className="text-white font-mono tabular-nums font-semibold">
                {kpis.todayUnique}
              </span>{' '}
              visitantes únicos
            </div>

            <div className="flex items-center gap-1 bg-strongs-darker p-1 rounded-lg border border-white/10">
              {[
                { val: 1, label: 'Hoje' },
                { val: 7, label: '7 dias' },
                { val: 30, label: '30 dias' },
                { val: 90, label: '90 dias' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  onClick={() => setRangeDays(opt.val as any)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    rangeDays === opt.val
                      ? 'bg-strongs-surface-alt text-white border border-white/10'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-strongs-surface border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Acessos no período</span>
                <Eye size={15} className="text-strongs-gold" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                {kpis.periodViews}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {kpis.todayViews} registrados hoje
              </p>
            </div>

            <div className="bg-strongs-surface border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Visitantes únicos</span>
                <Globe size={15} className="text-cyan-400" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                {kpis.periodUnique}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {profilesList.length} perfis rastreados no total
              </p>
            </div>

            <div className="bg-strongs-surface border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Ações / Interações</span>
                <MousePointerClick size={15} className="text-emerald-400" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                {kpis.periodActions}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Cliques, leituras, simulador e abas
              </p>
            </div>

            <div className="bg-strongs-surface border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Contas Verificadas</span>
                <UserCheck size={15} className="text-strongs-gold" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
                {kpis.verifiedUsersCount}
                <span className="text-sm text-slate-500 font-normal">/{kpis.totalUsers}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                E-mail confirmado ou login Google
              </p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Daily Trend Area Chart */}
            <div className="lg:col-span-2 bg-strongs-surface border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-white text-sm">Evolução Diária de Acessos</h4>
                  <p className="text-xs text-slate-500">Visualizações de página vs. interações por dia</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-strongs-gold inline-block" /> Acessos
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" /> Ações
                  </span>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F5C518" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#F5C518" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="cyanFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
                    <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B111A',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="Acessos"
                      stroke="#F5C518"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#goldFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="Acoes"
                      name="Ações"
                      stroke="#22D3EE"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#cyanFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Device Breakdown & Top Pages */}
            <div className="bg-strongs-surface border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-6">
              <div>
                <h4 className="font-semibold text-white text-sm mb-1">Dispositivos</h4>
                <p className="text-xs text-slate-500 mb-4">Distribuição de visitantes únicos</p>
                <div className="space-y-3">
                  {[
                    { key: 'Mobile', label: 'Celular', icon: Smartphone, color: 'bg-strongs-gold' },
                    { key: 'Desktop', label: 'Computador', icon: Monitor, color: 'bg-cyan-400' },
                    { key: 'Tablet', label: 'Tablet', icon: Tablet, color: 'bg-emerald-400' },
                  ].map((item) => {
                    const count = kpis.deviceTotals[item.key] || 0;
                    const pct = kpis.totalDevices > 0 ? Math.round((count / kpis.totalDevices) * 100) : 0;
                    return (
                      <div key={item.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 text-slate-300">
                            <item.icon size={14} className="text-slate-400" />
                            {item.label}
                          </span>
                          <span className="font-mono tabular-nums text-slate-300">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div className={`h-full ${item.color} rounded-full`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <h4 className="font-semibold text-white text-sm mb-3">Páginas Mais Acessadas</h4>
                {kpis.pageChartData.length > 0 ? (
                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={kpis.pageChartData}
                        layout="vertical"
                        margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
                      >
                        <XAxis type="number" hide />
                        <YAxis
                          type="category"
                          dataKey="page"
                          width={90}
                          stroke="#94A3B8"
                          fontSize={11}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B111A',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="views" name="Acessos" fill="#F5C518" radius={[0, 4, 4, 0]} barSize={14} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Ainda sem visualizações registradas neste período.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PER-USER JOURNEY EXPLORER */}
      {subView === 'USERS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Searchable Users/Visitors List */}
          <div className="lg:col-span-5 bg-strongs-surface border border-white/10 rounded-xl p-4 flex flex-col max-h-[620px]">
            <div className="relative mb-3">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Buscar por nome, e-mail ou página..."
                className="w-full bg-strongs-darker border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-strongs-gold focus:outline-none"
              />
            </div>

            <div className="text-xs text-slate-500 mb-2">
              {filteredProfiles.length} pessoa(s) com atividade registrada
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
              {filteredProfiles.map((profile) => {
                const isSelected = selectedProfile?.actorId === profile.actorId;
                return (
                  <button
                    key={profile.actorId}
                    onClick={() => setSelectedActorId(profile.actorId)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-strongs-gold/10 border-strongs-gold/50'
                        : 'bg-strongs-darker/70 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-white truncate">
                        {profile.actorName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {formatRelativeTime(profile.lastSeen)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                      <span>{profile.isGuest ? 'Visitante' : profile.actorEmail || 'Cadastrado'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{profile.device}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums text-slate-500 mt-1.5">
                      <span>{profile.totalPageViews} visitas</span>
                      <span>{profile.totalActions} ações</span>
                      <span>{profile.totalSessions} sessões</span>
                    </div>
                  </button>
                );
              })}

              {filteredProfiles.length === 0 && (
                <div className="text-center py-10 text-sm text-slate-500">
                  Nenhuma jornada registrada ainda. Navegue pelo site para começar a coletar métricas.
                </div>
              )}
            </div>
          </div>

          {/* Right: Selected User Detailed Timeline */}
          <div className="lg:col-span-7 bg-strongs-surface border border-white/10 rounded-xl p-5 max-h-[620px] flex flex-col">
            {selectedProfile ? (
              <>
                <div className="pb-4 border-b border-white/10 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h4 className="font-display text-2xl font-bold text-white">
                      {selectedProfile.actorName}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span>{selectedProfile.isGuest ? 'Visitante Anônimo' : selectedProfile.actorEmail || 'Usuário Registrado'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedProfile.device}</span>
                      <span aria-hidden="true">·</span>
                      <span>Primeiro acesso: {new Date(selectedProfile.firstSeen).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                  <div className="flex gap-5 font-mono tabular-nums text-right">
                    <div>
                      <div className="text-lg font-bold text-strongs-gold">{selectedProfile.totalPageViews}</div>
                      <div className="text-[11px] text-slate-500">Visitas</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-cyan-400">{selectedProfile.totalActions}</div>
                      <div className="text-[11px] text-slate-500">Ações</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{selectedProfile.totalSessions}</div>
                      <div className="text-[11px] text-slate-500">Sessões</div>
                    </div>
                  </div>
                </div>

                {/* Favorite pages summary */}
                {selectedProfile.pageCounts && Object.keys(selectedProfile.pageCounts).length > 0 && (
                  <div className="py-3 border-b border-white/10">
                    <div className="text-xs font-semibold text-slate-400 mb-2">
                      Páginas visitadas por esta pessoa
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                      {Object.entries(selectedProfile.pageCounts)
                        .sort((a, b) => Number(b[1]) - Number(a[1]))
                        .map(([p, cnt]) => (
                          <span key={p}>
                            {PAGE_LABELS[p] || p}:{' '}
                            <strong className="font-mono tabular-nums text-white">{cnt}</strong>
                          </span>
                        ))}
                    </div>
                  </div>
                )}

                {/* Chronological Activity Timeline */}
                <div className="mt-4 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                  <div className="text-xs font-semibold text-slate-400 mb-3">
                    Linha do tempo de ações (últimas 40)
                  </div>
                  <div className="space-y-2">
                    {(selectedProfile.recentActions || []).map((act, idx) => (
                      <div
                        key={`${act.timestamp}-${idx}`}
                        className="flex items-start justify-between gap-3 p-2.5 rounded-lg bg-strongs-darker border border-white/5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="text-white font-medium">{act.label}</div>
                          <div className="text-slate-500 mt-0.5 flex items-center gap-2">
                            <span>{EVENT_TYPE_LABELS[act.type] || act.type}</span>
                            <span aria-hidden="true">·</span>
                            <span>{PAGE_LABELS[act.page] || act.page}</span>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-[11px] text-slate-500 whitespace-nowrap shrink-0 flex items-center gap-1">
                          <Clock size={11} />
                          {new Date(act.timestamp).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
                Selecione um usuário à esquerda para inspecionar sua jornada completa.
              </div>
            )}
          </div>
        </div>
      )}

      {/* LIVE ACTIVITY FEED */}
      {subView === 'FEED' && (
        <div className="bg-strongs-surface border border-white/10 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-semibold text-white text-sm">
              Feed de Atividades ({filteredFeed.length})
            </h4>
            <select
              value={feedTypeFilter}
              onChange={(e) => setFeedTypeFilter(e.target.value)}
              className="bg-strongs-darker border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:border-strongs-gold focus:outline-none"
            >
              <option value="ALL">Todos os tipos de evento</option>
              {Object.entries(EVENT_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 pr-4 font-semibold">Horário</th>
                  <th className="py-2.5 pr-4 font-semibold">Usuário</th>
                  <th className="py-2.5 pr-4 font-semibold">Ação</th>
                  <th className="py-2.5 pr-4 font-semibold">Página</th>
                  <th className="py-2.5 font-semibold text-right">Dispositivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredFeed.slice(0, 80).map((ev) => (
                  <tr key={ev.id} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                      {new Date(ev.timestamp).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 pr-4 text-white font-medium">
                      {ev.actorName}
                      {ev.isGuest && <span className="text-slate-500 font-normal"> · visitante</span>}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-300">{ev.label}</td>
                    <td className="py-2.5 pr-4 text-slate-400">{PAGE_LABELS[ev.page] || ev.page}</td>
                    <td className="py-2.5 text-right text-slate-400">{ev.device}</td>
                  </tr>
                ))}
                {filteredFeed.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      Nenhum evento registrado ainda.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECURITY AUDIT & HARDENING CENTER */}
      {subView === 'SECURITY' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-strongs-surface border border-white/10 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-400">Proteções Ativas no Site</div>
              <div className="text-sm font-semibold text-emerald-400">
                DOMPurify XSS · Rate Limit · Cabeçalhos HTTP
              </div>
              <p className="text-xs text-slate-500">
                HTML de notícias sanitizado, senhas removidas do banco e rotas protegidas contra força bruta.
              </p>
            </div>
            <div className="bg-strongs-surface border border-white/10 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-400">Autenticação Moderna</div>
              <div className="text-sm font-semibold text-strongs-gold">
                Firebase Auth · E-mail Verificado · Google
              </div>
              <p className="text-xs text-slate-500">
                Bloqueio automático de contas sem verificação de e-mail e suporte nativo ao Gmail.
              </p>
            </div>
            <div className="bg-strongs-surface border border-white/10 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-400">Eventos de Auditoria</div>
              <div className="font-mono text-2xl font-bold text-white tabular-nums">
                {securityLogs.length}
              </div>
              <p className="text-xs text-slate-500">
                Logins, falhas, verificações e alterações de cargo.
              </p>
            </div>
          </div>

          {/* Audit Log Table */}
          <div className="bg-strongs-surface border border-white/10 rounded-xl p-5">
            <h4 className="font-semibold text-white text-sm mb-3">
              Registro de Auditoria de Segurança
            </h4>
            <div className="max-h-72 overflow-y-auto custom-scrollbar">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-2 pr-3">Data</th>
                    <th className="py-2 pr-3">Evento</th>
                    <th className="py-2 pr-3">Usuário</th>
                    <th className="py-2">Detalhes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {securityLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02]">
                      <td className="py-2 pr-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2 pr-3 font-mono whitespace-nowrap">
                        <span
                          className={
                            log.severity === 'HIGH'
                              ? 'text-red-400 font-semibold'
                              : log.severity === 'WARN'
                              ? 'text-amber-400 font-semibold'
                              : 'text-emerald-400'
                          }
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-slate-300">
                        {log.actorEmail || log.actorName || 'Sistema'}
                      </td>
                      <td className="py-2 text-slate-400">{log.details}</td>
                    </tr>
                  ))}
                  {securityLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-500">
                        Nenhum evento de segurança registrado ainda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommended Firebase RTDB Security Rules */}
          <div className="bg-strongs-surface border border-white/10 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-strongs-gold" />
                <h4 className="font-semibold text-white text-sm">
                  Regras Recomendadas para o Firebase Realtime Database
                </h4>
              </div>
              <button
                onClick={handleCopyRules}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-strongs-darker border border-white/10 text-slate-200 hover:border-strongs-gold transition-colors"
              >
                {copiedRules ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copiedRules ? 'Regras copiadas' : 'Copiar regras JSON'}
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Para blindar também o banco de dados no Console do Firebase (projeto{' '}
              <code className="text-slate-200 font-mono">strongs-v2-51d43</code>): ative{' '}
              <strong>E-mail/Senha</strong> e <strong>Google</strong> em{' '}
              <em>Authentication → Sign-in method</em> e cole as regras abaixo em{' '}
              <em>Realtime Database → Rules</em>.
            </p>
            <pre className="bg-strongs-darker border border-white/10 rounded-lg p-3 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-56 custom-scrollbar">
              {HARDENED_RTDB_RULES}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
