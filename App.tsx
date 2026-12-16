import React, { useState, useEffect, useRef, Suspense, lazy, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { ref, onValue, set, remove } from 'firebase/database';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { Layout } from './components/Layout';
import { HomePage } from './components/HomePage';
import { NewsDetailPage } from './components/NewsDetailPage';
import { ConfederationsPage } from './components/ConfederationsPage';
import { JoinUsPage } from './components/JoinUsPage';
import { AuthPage } from './components/AuthPage';
import { AuthActionPage } from './components/AuthActionPage';
import { LegalPage } from './components/LegalPage';
import { GuidesPage } from './components/GuidesPage';
import { Button } from './components/Button';
import {
  AppData,
  UserRole,
  JoinApplication,
  Member,
  GameResult,
  Attendance,
  Confederation,
  User,
  NewsPost,
  Top100Entry,
  ArchivedSeason,
  GlobalSettings,
  SavedTraining,
  EspionagemEntry,
  CopaStrongsParticipant,
  AnalyticsStore,
  SecurityAuditEvent,
} from './types';
import { loadData } from './services/storage';
import { auth, db, isConfigured } from './services/firebase';
import { buildSyncedUserRecord, signOutFirebase } from './services/auth';
import { trackEvent, logSecurityEvent } from './services/analytics';

// Lazy-load heavier route modules for fast initial load
const Rankings = lazy(() =>
  import('./components/Rankings').then((m) => ({ default: m.Rankings }))
);
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const SimulatorPage = lazy(() =>
  import('./components/SimulatorPage').then((m) => ({ default: m.SimulatorPage }))
);

const ROUTES: Record<string, string> = {
  home: '/',
  confederations: '/confederacoes',
  rankings: '/rankings',
  recrutamento: '/recrutamento',
  simulador: '/simulador',
  guides: '/guias',
  'guide-detail': '/guias',
  admin: '/painel',
  login: '/login',
  'auth-action': '/auth/action',
  privacy: '/privacidade',
  terms: '/termos',
  'news-detail': '/noticia',
};

const PAGE_LABELS: Record<string, string> = {
  home: 'Início',
  confederations: 'Confederações',
  rankings: 'Rankings',
  recrutamento: 'Recrutamento',
  simulador: 'Simulador',
  guides: 'Guias Top Eleven',
  'guide-detail': 'Leitura de Guia Top Eleven',
  admin: 'Painel',
  login: 'Login / Cadastro',
  'auth-action': 'Verificação de Conta',
  privacy: 'Política de Privacidade',
  terms: 'Termos de Uso',
  'news-detail': 'Leitura de Notícia',
};

const PENDING_LEGACY_LINK_KEY = 'strongs_pending_legacy_link_uid';
const PENDING_LEGACY_NAME_KEY = 'strongs_pending_legacy_link_name';

const ensureArray = <T,>(input: any): T[] => {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.filter((item) => item !== null && item !== undefined);
  }
  return Object.values(input).filter((item) => item !== null && item !== undefined) as T[];
};

const sanitizeMembers = (input: any): Member[] => {
  const list = ensureArray<any>(input);
  return list.map((m: any) => {
    const id = m.id || Math.random().toString(36).slice(2, 11);
    const rawWeeks = m.weeks || {};

    const sanitizedWeeks = [0, 1, 2, 3].map((weekIdx) => {
      const w = rawWeeks[weekIdx] || {};
      const rawGames = w.games || {};
      const sanitizedGames = [0, 1, 2, 3].map((gameIdx) => {
        const g = rawGames[gameIdx] || {};
        return {
          result: (g.result || 'NONE') as GameResult,
          attendance: (g.attendance || 'NONE') as Attendance,
        };
      });
      return { games: sanitizedGames };
    });

    return {
      ...m,
      id,
      weeks: sanitizedWeeks,
    };
  });
};

const sanitizeForFirebase = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const PageFallback = () => (
  <div className="min-h-[45vh] flex flex-col items-center justify-center gap-3 text-slate-400">
    <Loader2 size={28} className="animate-spin text-strongs-gold" />
    <span className="text-xs">Carregando módulo...</span>
  </div>
);

const App: React.FC = () => {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const resolveRouteFromPath = (path: string) => {
    const params = new URLSearchParams(window.location.search);
    if (path === '/auth/action' || (params.get('mode') && params.get('oobCode'))) {
      return { page: 'auth-action', guideSlug: null };
    }
    if (path.startsWith('/guias/') && path.length > '/guias/'.length) {
      const slug = decodeURIComponent(path.slice('/guias/'.length).replace(/\/+$/, ''));
      return { page: 'guide-detail', guideSlug: slug || null };
    }
    if (path === '/guias' || path === '/guias/') {
      return { page: 'guides', guideSlug: null };
    }
    const entry = Object.entries(ROUTES).find(([key, val]) => key !== 'guide-detail' && val === path);
    return { page: entry ? entry[0] : 'home', guideSlug: null };
  };

  const initialRoute = resolveRouteFromPath(window.location.pathname);

  const [currentPage, setCurrentPage] = useState<string>(initialRoute.page);
  const [selectedGuideSlug, setSelectedGuideSlug] = useState<string | null>(initialRoute.guideSlug);
  const [selectedNews, setSelectedNews] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [pendingLegacyAccountName, setPendingLegacyAccountName] = useState<string | null>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem(PENDING_LEGACY_NAME_KEY) : null
  );

  const currentUserRef = useRef<User | null>(null);
  const dataRef = useRef<AppData | null>(null);
  const currentPageRef = useRef<string>(currentPage);
  const lastTrackedPathRef = useRef<string>('');

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  // --- NAVIGATION ---
  const handleNavigate = useCallback((page: string, param?: string) => {
    setCurrentPage(page);
    let url = ROUTES[page] || '/';

    if (page === 'news-detail' && param) {
      url += `?id=${encodeURIComponent(param)}`;
      setSelectedNews(param);
      setSelectedGuideSlug(null);
    } else if (page === 'guide-detail' && param) {
      url = `/guias/${encodeURIComponent(param)}`;
      setSelectedGuideSlug(param);
      setSelectedNews(null);
    } else {
      setSelectedNews(null);
      setSelectedGuideSlug(null);
    }

    try {
      window.history.pushState({ page, param }, '', url);
    } catch {
      // Safe fallback inside sandboxed iframes
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Browser back/forward listener
  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveRouteFromPath(window.location.pathname);
      setCurrentPage(resolved.page);
      setSelectedGuideSlug(resolved.guideSlug);

      if (resolved.page === 'news-detail') {
        const params = new URLSearchParams(window.location.search);
        setSelectedNews(params.get('id'));
      } else {
        setSelectedNews(null);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // --- GRANULAR FIREBASE WRITES ---
  const handleSaveMember = async (member: Member) => {
    if (!db || !isConfigured) return;
    try {
      await set(ref(db, `strongs_db/membersConf/${member.id}`), sanitizeForFirebase(member));
      setSaveError(null);
    } catch (err: any) {
      setSaveError('Erro ao salvar membro: ' + err.message);
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    if (!db || !isConfigured) return;
    try {
      await remove(ref(db, `strongs_db/membersConf/${memberId}`));
      setSaveError(null);
    } catch (err: any) {
      setSaveError('Erro ao excluir membro: ' + err.message);
    }
  };

  const handleUpdateUsers = useCallback(async (users: User[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/users'), sanitizeForFirebase(users));
  }, []);

  const handleUpdateConfs = async (confs: Confederation[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/confederations'), sanitizeForFirebase(confs));
  };

  const handleUpdateNews = async (news: NewsPost[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/news'), sanitizeForFirebase(news));
  };

  const handleUpdateTop100 = async (history: Top100Entry[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/top100History'), sanitizeForFirebase(history));
  };

  const handleUpdateJoinApps = async (apps: JoinApplication[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/joinApplications'), sanitizeForFirebase(apps));
  };

  const handleUpdateSeasons = async (seasons: ArchivedSeason[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/archivedSeasons'), sanitizeForFirebase(seasons));
  };

  const handleUpdateSettings = async (settings: GlobalSettings) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/settings'), sanitizeForFirebase(settings));
  };

  const handleUpdateSavedTrainings = async (trainings: SavedTraining[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/savedTrainings'), sanitizeForFirebase(trainings));
  };

  const handleUpdateEspionagem = async (espionagemData: EspionagemEntry[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/espionagem'), sanitizeForFirebase(espionagemData));
  };

  const handleUpdateCopaStrongs = async (copaData: CopaStrongsParticipant[]) => {
    if (!db) return;
    await set(ref(db, 'strongs_db/copaStrongs'), sanitizeForFirebase(copaData));
  };

  const handleDeleteExtensiveConfederation = async (confId: string) => {
    if (!db || !data) return;

    const confName = data.confederations.find((c) => c.id === confId)?.name;
    const newConfs = data.confederations.filter((c) => c.id !== confId);
    const newTop100 = data.top100History.filter((h) => h.confId !== confId);
    const newEspionagem = confName
      ? (data.espionagem || []).filter((e) => e.confederationName !== confName)
      : data.espionagem || [];

    await handleUpdateConfs(newConfs);
    await handleUpdateTop100(newTop100);
    await handleUpdateEspionagem(newEspionagem);

    const membersToDelete = data.members.filter((m) => m.confId === confId);
    for (const m of membersToDelete) {
      await handleDeleteMember(m.id);
    }
  };

  const handleResetDB = async (fullData: AppData) => {
    if (!db) return;
    await set(ref(db, 'strongs_db'), sanitizeForFirebase(fullData));
  };

  // --- FIREBASE REALTIME DATABASE LISTENER ---
  useEffect(() => {
    let unsubscribe = () => {};

    if (!isConfigured || !db) {
      setErrorMsg('O Firebase não está configurado ou inicializado.');
      setLoading(false);
      return;
    }

    try {
      const dataRefNode = ref(db, 'strongs_db');

      const timeoutId = setTimeout(() => {
        setLoading((currentLoading) => {
          if (currentLoading) {
            setErrorMsg('A conexão com o banco de dados está demorando muito.');
            return false;
          }
          return currentLoading;
        });
      }, 15000);

      unsubscribe = onValue(
        dataRefNode,
        (snapshot) => {
          clearTimeout(timeoutId);
          const val = snapshot.val();
          const sessionUser = currentUserRef.current;

          if (val) {
            const rawMembers = val.membersConf || val.members;
            const membersArray = sanitizeMembers(rawMembers);
            const rawAnalytics = val.analytics || {};

            const analyticsStore: AnalyticsStore = {
              daily: rawAnalytics.daily || {},
              profiles: rawAnalytics.profiles || {},
              events: ensureArray(rawAnalytics.events),
            };

            const safeData: AppData = {
              ...val,
              users: ensureArray<User>(val.users),
              confederations: ensureArray<Confederation>(val.confederations),
              members: membersArray,
              news: ensureArray<NewsPost>(val.news),
              top100History: ensureArray<Top100Entry>(val.top100History),
              joinApplications: ensureArray<JoinApplication>(val.joinApplications),
              archivedSeasons: ensureArray<ArchivedSeason>(val.archivedSeasons),
              savedTrainings: ensureArray<SavedTraining>(val.savedTrainings),
              espionagem: ensureArray<EspionagemEntry>(val.espionagem),
              copaStrongs: ensureArray<CopaStrongsParticipant>(val.copaStrongs),
              settings: val.settings || { activeWeek: 0 },
              analytics: analyticsStore,
              securityLogs: ensureArray<SecurityAuditEvent>(val.securityLogs),
              currentUser: sessionUser,
            };

            // Keep live role/permissions synced with DB for authenticated users
            if (sessionUser) {
              const fresh = safeData.users.find(
                (u) =>
                  u.id === sessionUser.id ||
                  (sessionUser.email &&
                    u.email &&
                    u.email.toLowerCase() === sessionUser.email.toLowerCase())
              );
              if (fresh) {
                safeData.currentUser = fresh;
                if (
                  fresh.role !== sessionUser.role ||
                  JSON.stringify(fresh.allowedConfIds || []) !==
                    JSON.stringify(sessionUser.allowedConfIds || [])
                ) {
                  setCurrentUser(fresh);
                }
              }
            }

            setData(safeData);
          } else {
            const defaultData = loadData();
            defaultData.members = sanitizeMembers(defaultData.members);
            const initialPayload: any = { ...defaultData };
            const membersMap: Record<string, Member> = {};
            defaultData.members.forEach((m) => {
              if (m.id) membersMap[m.id] = m;
            });
            initialPayload.membersConf = membersMap;
            delete initialPayload.members;
            set(dataRefNode, sanitizeForFirebase(initialPayload));
            setData(defaultData);
          }

          setLoading(false);
          setErrorMsg(null);
        },
        (error) => {
          clearTimeout(timeoutId);
          setErrorMsg(`Erro de conexão: ${error.message}`);
          setLoading(false);
        }
      );
    } catch (err: any) {
      setErrorMsg('Erro crítico ao conectar: ' + err.message);
      setLoading(false);
    }

    return () => unsubscribe();
  }, []);

  // --- SYNC VERIFIED FIREBASE AUTH USER WITH RTDB ---
  const syncVerifiedFirebaseUser = useCallback(
    async (fbUser: import('firebase/auth').User) => {
      const existingUsers = dataRef.current?.users || [];
      const pendingLegacyId = sessionStorage.getItem(PENDING_LEGACY_LINK_KEY);
      const { user: synced, updatedList, linkedLegacy } = buildSyncedUserRecord(
        fbUser,
        existingUsers,
        pendingLegacyId
      );

      if (pendingLegacyId) {
        sessionStorage.removeItem(PENDING_LEGACY_LINK_KEY);
        sessionStorage.removeItem(PENDING_LEGACY_NAME_KEY);
        setPendingLegacyAccountName(null);
      }

      setPendingVerificationEmail(null);
      setCurrentUser(synced);
      currentUserRef.current = synced;

      if (dataRef.current) {
        await handleUpdateUsers(updatedList);
      }

      if (linkedLegacy) {
        logSecurityEvent({
          action: 'CONTA_LEGADA_MIGRADA',
          actorName: synced.name,
          actorEmail: synced.email,
          severity: 'INFO',
          details: `Conta antiga @${synced.username} vinculada com sucesso ao e-mail verificado.`,
        });
      }

      if (currentPageRef.current === 'login') {
        handleNavigate('home');
      }
    },
    [handleNavigate, handleUpdateUsers]
  );

  // --- FIREBASE AUTH LISTENER (Mandatory Email Verification Gate) ---
  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setPendingVerificationEmail(null);
        setCurrentUser(null);
        return;
      }

      const isGoogle = fbUser.providerData.some((p) => p.providerId === 'google.com');
      if (!fbUser.emailVerified && !isGoogle) {
        // Block access until email is verified
        setCurrentUser(null);
        setPendingVerificationEmail(fbUser.email || 'seu e-mail');
        if (currentPageRef.current !== 'login') {
          handleNavigate('login');
        }
        return;
      }

      await syncVerifiedFirebaseUser(fbUser);
    });

    return () => unsubscribe();
  }, [handleNavigate, syncVerifiedFirebaseUser]);

  // Ensure newly loaded DB syncs pending Firebase Auth user once data arrives
  useEffect(() => {
    if (!data || !auth?.currentUser) return;
    const fbUser = auth.currentUser;
    const isGoogle = fbUser.providerData.some((p) => p.providerId === 'google.com');
    if ((fbUser.emailVerified || isGoogle) && !currentUser) {
      syncVerifiedFirebaseUser(fbUser);
    }
  }, [data, currentUser, syncVerifiedFirebaseUser]);

  // --- AUTOMATIC PAGE VIEW ANALYTICS ---
  useEffect(() => {
    if (loading || !data) return;

    const trackKey = `${currentPage}:${selectedNews || ''}`;
    if (lastTrackedPathRef.current === trackKey) return;
    lastTrackedPathRef.current = trackKey;

    if (currentPage === 'news-detail' && selectedNews) {
      const post = data.news.find((n) => n.slug === selectedNews || n.id === selectedNews);
      trackEvent({
        type: 'NEWS_READ',
        page: 'Notícia',
        label: post ? `Leu: ${post.title}` : `Leu notícia (${selectedNews})`,
        user: currentUser,
      });
    } else {
      trackEvent({
        type: 'PAGE_VIEW',
        page: PAGE_LABELS[currentPage] || currentPage,
        label: `Visitou ${PAGE_LABELS[currentPage] || currentPage}`,
        user: currentUser,
      });
    }
  }, [currentPage, selectedNews, loading, data, currentUser]);

  // --- AUTH ACTIONS ---
  const handlePrepareLegacyLink = (legacyUser: User) => {
    sessionStorage.setItem(PENDING_LEGACY_LINK_KEY, legacyUser.id);
    sessionStorage.setItem(PENDING_LEGACY_NAME_KEY, legacyUser.name || legacyUser.username);
    setPendingLegacyAccountName(legacyUser.name || legacyUser.username);
  };

  const handleCancelLegacyLink = () => {
    sessionStorage.removeItem(PENDING_LEGACY_LINK_KEY);
    sessionStorage.removeItem(PENDING_LEGACY_NAME_KEY);
    setPendingLegacyAccountName(null);
  };

  const handleLogout = async () => {
    const prevUser = currentUser;
    sessionStorage.removeItem(PENDING_LEGACY_LINK_KEY);
    sessionStorage.removeItem(PENDING_LEGACY_NAME_KEY);
    localStorage.removeItem('strongs_session_uid');
    await signOutFirebase();
    setCurrentUser(null);
    setPendingVerificationEmail(null);
    setPendingLegacyAccountName(null);
    if (prevUser) {
      logSecurityEvent({
        action: 'LOGOUT',
        actorName: prevUser.name,
        actorEmail: prevUser.email,
        severity: 'INFO',
        details: 'Sessão encerrada pelo usuário.',
      });
    }
    handleNavigate('home');
  };

  const handleDeleteUser = (userId: string) => {
    if (!data) return;
    const target = data.users.find((u) => u.id === userId);
    if (!target || target.role === UserRole.OWNER) return;
    handleUpdateUsers(data.users.filter((u) => u.id !== userId));
    logSecurityEvent({
      action: 'EXCLUIR_USUARIO',
      actorName: currentUser?.name || 'Admin',
      actorEmail: currentUser?.email,
      severity: 'HIGH',
      details: `Conta excluída: ${target.name} (${target.email || target.username}).`,
    });
  };

  const handleJoinRequest = (app: JoinApplication) => {
    if (!data) return;
    handleUpdateJoinApps([...data.joinApplications, app]);
    trackEvent({
      type: 'RECRUITMENT_SUBMIT',
      page: 'Recrutamento',
      label: `Enviou candidatura (${app.name})`,
      user: currentUser,
    });
  };

  // --- LOADING / ERROR STATES ---
  if (loading) {
    return (
      <div className="min-h-screen bg-strongs-darker flex flex-col items-center justify-center text-white p-4 gap-4">
        <Loader2 size={40} className="animate-spin text-strongs-gold" />
        <h2 className="text-xl font-display font-bold tracking-wider">STRONGS BRAZIL</h2>
        <p className="text-slate-400 text-xs">Sincronizando dados em tempo real...</p>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen bg-strongs-darker flex flex-col items-center justify-center text-white p-6 text-center">
        <div className="bg-strongs-surface border border-red-500/30 p-8 rounded-2xl max-w-md w-full space-y-4">
          <AlertTriangle size={40} className="text-red-400 mx-auto" />
          <h2 className="text-2xl font-display font-bold text-white">Erro de Conexão</h2>
          <p className="text-slate-300 text-sm">{errorMsg || 'Não foi possível carregar os dados.'}</p>
          <Button onClick={() => window.location.reload()} fullWidth>
            <RefreshCw size={15} /> Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  const activeNewsPost =
    currentPage === 'news-detail'
      ? data.news.find((n) => n.slug === selectedNews || n.id === selectedNews)
      : undefined;

  return (
    <Layout
      currentUser={currentUser}
      onNavigate={handleNavigate}
      currentPage={currentPage}
      onLogout={handleLogout}
      confederations={data.confederations}
      onTrackMaletas={() =>
        trackEvent({
          type: 'MALETAS_VIEW',
          page: PAGE_LABELS[currentPage] || currentPage,
          label: 'Abriu carrossel Consiga Maletas',
          user: currentUser,
        })
      }
      onTrackExternal={(label) =>
        trackEvent({
          type: 'EXTERNAL_LINK',
          page: PAGE_LABELS[currentPage] || currentPage,
          label: `Clicou em ${label}`,
          user: currentUser,
        })
      }
    >
      {saveError && (
        <div className="bg-red-500/15 border border-red-500/40 text-red-100 px-4 py-3 rounded-xl mb-6 flex items-center justify-between text-sm">
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => setSaveError(null)}
            className="text-xs font-semibold underline ml-4"
          >
            Fechar
          </button>
        </div>
      )}

      {currentPage === 'home' && (
        <HomePage data={data} currentUser={currentUser} onNavigate={handleNavigate} />
      )}

      {currentPage === 'news-detail' && (
        <NewsDetailPage post={activeNewsPost} onBack={() => handleNavigate('home')} />
      )}

      {currentPage === 'confederations' && (
        <ConfederationsPage data={data} onNavigate={handleNavigate} />
      )}

      {currentPage === 'recrutamento' && (
        <JoinUsPage
          onSubmitApplication={handleJoinRequest}
          onNavigateHome={() => handleNavigate('home')}
        />
      )}

      {currentPage === 'rankings' && (
        <Suspense fallback={<PageFallback />}>
          <Rankings
            data={data}
            currentUser={currentUser}
            onTabChange={(tabLabel) =>
              trackEvent({
                type: 'RANKING_TAB',
                page: 'Rankings',
                label: `Visualizou ${tabLabel}`,
                user: currentUser,
              })
            }
          />
        </Suspense>
      )}

      {currentPage === 'simulador' && (
        <Suspense fallback={<PageFallback />}>
          <SimulatorPage
            currentUser={currentUser}
            data={data}
            onDataChange={setData}
            onUpdateSavedTrainings={handleUpdateSavedTrainings}
            onTrackSimulator={(tabName) =>
              trackEvent({
                type: 'SIMULATOR_ACTION',
                page: 'Simulador',
                label: `Usou ${tabName}`,
                user: currentUser,
              })
            }
          />
        </Suspense>
      )}

      {currentPage === 'auth-action' && (
        <AuthActionPage
          onEmailVerified={async () => {
            if (auth?.currentUser && auth.currentUser.emailVerified) {
              await syncVerifiedFirebaseUser(auth.currentUser);
            }
          }}
          onNavigate={handleNavigate}
          onLogEvent={(action, severity, details, email) => {
            logSecurityEvent({
              action,
              actorName: email || currentUser?.name || 'Visitante',
              actorEmail: email || currentUser?.email,
              severity,
              details,
            });
          }}
        />
      )}

      {(currentPage === 'guides' || currentPage === 'guide-detail') && (
        <GuidesPage
          selectedSlug={currentPage === 'guide-detail' ? selectedGuideSlug : null}
          onNavigate={handleNavigate}
          onTrackGuideRead={(guideTitle, slug) =>
            trackEvent({
              type: 'NEWS_READ',
              page: 'Guias Top Eleven',
              label: `Leu guia: ${guideTitle}`,
              metadata: { slug },
              user: currentUser,
            })
          }
        />
      )}

      {currentPage === 'privacy' && (
        <LegalPage type="privacy" onNavigate={handleNavigate} />
      )}

      {currentPage === 'terms' && (
        <LegalPage type="terms" onNavigate={handleNavigate} />
      )}

      {currentPage === 'login' && (
        <AuthPage
          pendingVerificationEmail={pendingVerificationEmail}
          pendingLegacyAccountName={pendingLegacyAccountName}
          onVerificationConfirmed={async () => {
            if (auth?.currentUser) {
              await syncVerifiedFirebaseUser(auth.currentUser);
            }
          }}
          onPrepareLegacyLink={handlePrepareLegacyLink}
          onCancelLegacyLink={handleCancelLegacyLink}
          onAuthFeedbackLog={(action, severity, details, email) => {
            logSecurityEvent({
              action,
              actorName: email || 'Visitante',
              actorEmail: email,
              severity,
              details,
            });
            trackEvent({
              type: 'AUTH_EVENT',
              page: 'Login / Cadastro',
              label: details,
              user: currentUser,
            });
          }}
        />
      )}

      {currentPage === 'admin' && currentUser && (
        <Suspense fallback={<PageFallback />}>
          <AdminPanel
            data={data}
            currentUser={currentUser}
            onSaveMember={handleSaveMember}
            onDeleteMember={handleDeleteMember}
            onUpdateUsers={handleUpdateUsers}
            onDeleteUser={handleDeleteUser}
            onUpdateConfs={handleUpdateConfs}
            onUpdateNews={handleUpdateNews}
            onUpdateTop100={handleUpdateTop100}
            onUpdateJoinApps={handleUpdateJoinApps}
            onUpdateSeasons={handleUpdateSeasons}
            onUpdateSettings={handleUpdateSettings}
            onUpdateSavedTrainings={handleUpdateSavedTrainings}
            onUpdateEspionagem={handleUpdateEspionagem}
            onUpdateCopaStrongs={handleUpdateCopaStrongs}
            onDeleteExtensiveConfederation={handleDeleteExtensiveConfederation}
            onResetDB={handleResetDB}
            onUpdateData={setData}
            onNavigateToSimulator={() => handleNavigate('simulador')}
            onAuditAction={(action, details, severity = 'INFO') => {
              logSecurityEvent({
                action,
                actorName: currentUser.name,
                actorEmail: currentUser.email,
                severity,
                details,
              });
              trackEvent({
                type: 'ADMIN_ACTION',
                page: 'Painel',
                label: details,
                user: currentUser,
              });
            }}
          />
        </Suspense>
      )}

      {currentPage === 'admin' && !currentUser && (
        <AuthPage
          pendingVerificationEmail={pendingVerificationEmail}
          pendingLegacyAccountName={pendingLegacyAccountName}
          onVerificationConfirmed={async () => {
            if (auth?.currentUser) {
              await syncVerifiedFirebaseUser(auth.currentUser);
            }
          }}
          onPrepareLegacyLink={handlePrepareLegacyLink}
          onCancelLegacyLink={handleCancelLegacyLink}
          onAuthFeedbackLog={(action, severity, details, email) => {
            logSecurityEvent({
              action,
              actorName: email || 'Visitante',
              actorEmail: email,
              severity,
              details,
            });
          }}
        />
      )}
    </Layout>
  );
};

export default App;
