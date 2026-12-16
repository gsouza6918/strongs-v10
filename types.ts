export enum UserRole {
  USER = 'USER',
  MEMBER = 'MEMBER',
  MANAGER = 'MANAGER',
  MOD = 'MOD',
  ADMIN = 'ADMIN',
  OWNER = 'OWNER',
}

export enum ConfTier {
  SUPREME = 'SUPREMA', // x1.5
  DIAMOND = 'DIAMANTE', // x1.2
  PLATINUM = 'PLATINA', // x1
  GOLD = 'OURO', // x1
}

export type Position =
  | 'NONE'
  | 'GK'
  | 'DL/DR'
  | 'DC'
  | 'DMC'
  | 'ML/MR'
  | 'MC'
  | 'AML/AMR'
  | 'AMC'
  | 'ST';

export type AuthProviderType = 'google' | 'password' | 'legacy';

export interface User {
  id: string;
  firebaseUid?: string;
  username: string;
  email?: string;
  emailVerified?: boolean;
  authProvider?: AuthProviderType;
  photoURL?: string;
  password?: string; // Legacy only — stripped upon migration, never set for new accounts
  name: string;
  role: UserRole;
  linkedMemberId?: string;
  allowedConfIds?: string[];
  createdAt?: string;
  lastLoginAt?: string;
}

export interface GlobalSettings {
  activeWeek: number; // 0, 1, 2, or 3
  copaStrongsCurrentChampionId?: string;
}

export type GameResult = 'WIN' | 'DRAW' | 'LOSS' | 'NONE';
export type Attendance = 'PRESENT' | 'ABSENT' | 'NO_TRAIN' | 'NONE';

export interface GameScore {
  result: GameResult;
  attendance: Attendance;
}

export interface MemberWeeklyData {
  games: GameScore[]; // Index 0-3 for 4 games
}

export interface Member {
  id: string;
  name: string;
  teamName: string;
  confId: string;
  isManager: boolean;
  linkedUserId?: string;
  weeks: MemberWeeklyData[]; // Index 0-3 for 4 weeks
}

export interface Confederation {
  id: string;
  name: string;
  tier: ConfTier;
  imageUrl?: string;
  active: boolean;
}

export interface NewsPost {
  id: string;
  slug?: string;
  title: string;
  subject: string;
  coverImage: string;
  content: string; // Sanitized with DOMPurify before render
  date: string;
  isPrivate?: boolean;
}

export interface Top100Entry {
  id: string;
  confId: string;
  season: string;
  rank: number;
  points: number;
  bonus: number;
  dateAdded: string;
}

export interface JoinApplication {
  id: string;
  name: string;
  greens: number;
  tokens: number;
  teamPercentage: number;
  whatsapp: string;
  hasAttributedPlayers: boolean;
  attributedPlayersCount?: number;
  status: 'PENDING' | 'ANSWERED';
  date: string;
}

export type PlayerTier =
  | 'NONE'
  | 'RARO'
  | 'ELITE'
  | 'CRAQUE'
  | 'MESTRE'
  | 'EPICO'
  | 'LENDARIO';

export const TIER_ICONS: Record<PlayerTier, string> = {
  NONE: '',
  RARO: 'https://i.imgur.com/1y9J04P.png',
  ELITE: 'https://i.imgur.com/daHSRFA.png',
  CRAQUE: 'https://i.imgur.com/1XpwC4v.png',
  MESTRE: 'https://i.imgur.com/Jfk4J6O.png',
  EPICO: 'https://i.imgur.com/ejZXR29.png',
  LENDARIO: 'https://i.imgur.com/ZmZS0V5.png',
};

export const TIER_LABELS: Record<PlayerTier, string> = {
  NONE: 'Comum',
  RARO: 'Raro',
  ELITE: 'Elite',
  CRAQUE: 'Craque',
  MESTRE: 'Mestre',
  EPICO: 'Épico',
  LENDARIO: 'Lendário',
};

export interface SavedTraining {
  id: string;
  userId: string;
  name: string;
  positions: string[];
  tier?: PlayerTier;
  baseAttributes: Record<string, number>;
  drillSteps: { drillName: string; count: number }[];
  createdAt: number;
}

export interface ArchivedSeason {
  id: string;
  name: string;
  date: string;
  members: Member[];
  confederations: Confederation[];
}

export interface EspionagemEntry {
  id: string;
  tag: string;
  confederationName: string;
  wins: number;
  draws: number;
  losses: number;
  team1: string;
  points: number;
  currentWins?: number;
  currentDraws?: number;
  currentLosses?: number;
  team1Placements?: (number | null)[];
  resultadoSemanal?: (number | null)[];
}

export interface CopaStrongsResult {
  season: number;
  position: 'Campeão' | 'Vice-Campeão' | 'Terceiro Lugar';
}

export interface CopaStrongsParticipant {
  id: string;
  name: string;
  avatarUrl: string;
  confederationId?: string;
  results: CopaStrongsResult[];
}

// --- ADVANCED ANALYTICS & SECURITY AUDIT TYPES ---

export type AnalyticsEventType =
  | 'PAGE_VIEW'
  | 'NEWS_READ'
  | 'RANKING_TAB'
  | 'SIMULATOR_ACTION'
  | 'RECRUITMENT_SUBMIT'
  | 'AUTH_EVENT'
  | 'MALETAS_VIEW'
  | 'ADMIN_ACTION'
  | 'EXTERNAL_LINK';

export type DeviceCategory = 'Desktop' | 'Mobile' | 'Tablet';

export interface AnalyticsEvent {
  id: string;
  timestamp: number;
  dateKey: string; // YYYY-MM-DD
  actorId: string;
  userId?: string;
  actorName: string;
  actorEmail?: string;
  isGuest: boolean;
  type: AnalyticsEventType;
  page: string;
  label: string;
  metadata?: Record<string, string | number | boolean>;
  device: DeviceCategory;
  sessionId: string;
}

export interface DailyMetric {
  dateKey: string;
  pageViews: number;
  uniqueVisitors: number;
  actions: number;
  byPage?: Record<string, number>;
  byDevice?: Record<string, number>;
  byHour?: Record<string, number>;
}

export interface UserActivitySummary {
  actorId: string;
  userId?: string;
  actorName: string;
  actorEmail?: string;
  isGuest: boolean;
  device: DeviceCategory;
  firstSeen: number;
  lastSeen: number;
  totalSessions: number;
  totalPageViews: number;
  totalActions: number;
  lastPage: string;
  pageCounts?: Record<string, number>;
  recentActions?: {
    timestamp: number;
    type: AnalyticsEventType;
    page: string;
    label: string;
  }[];
}

export type SecurityEventSeverity = 'INFO' | 'WARN' | 'HIGH';

export interface SecurityAuditEvent {
  id: string;
  timestamp: number;
  action: string;
  severity: SecurityEventSeverity;
  actorEmail?: string;
  actorName?: string;
  actorId?: string;
  details: string;
}

export interface AnalyticsStore {
  daily?: Record<string, DailyMetric>;
  events?: Record<string, AnalyticsEvent> | AnalyticsEvent[];
  profiles?: Record<string, UserActivitySummary>;
}

export interface AppData {
  users: User[];
  confederations: Confederation[];
  members: Member[];
  membersConf?: Record<string, Member>;
  news: NewsPost[];
  top100History: Top100Entry[];
  joinApplications: JoinApplication[];
  archivedSeasons: ArchivedSeason[];
  settings: GlobalSettings;
  savedTrainings?: SavedTraining[];
  espionagem?: EspionagemEntry[];
  copaStrongs?: CopaStrongsParticipant[];
  analytics?: AnalyticsStore;
  securityLogs?: SecurityAuditEvent[];
  currentUser: User | null;
}
