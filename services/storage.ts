import { AppData, UserRole, ConfTier } from '../types';

import defaultNewsCoverImg from '../src/assets/images/news_default_cover_1797375940891.jpg';

const STORAGE_KEY = 'strongs_brazil_db_v2';

export const DEFAULT_NEWS_COVER = defaultNewsCoverImg;

const DEFAULT_DATA: AppData = {
  currentUser: null,
  users: [
    {
      id: 'owner_default',
      username: 'DiSouza',
      email: 'warlock6918@gmail.com',
      emailVerified: true,
      authProvider: 'google',
      name: 'DiSouza',
      role: UserRole.OWNER,
    },
  ],
  confederations: [
    {
      id: 'c1',
      name: 'Strongs Alpha',
      tier: ConfTier.SUPREME,
      imageUrl: 'https://i.imgur.com/w4Yb9ZC.png',
      active: true,
    },
    {
      id: 'c2',
      name: 'Strongs Beta',
      tier: ConfTier.DIAMOND,
      imageUrl: '',
      active: true,
    },
  ],
  members: [],
  news: [
    {
      id: 'n1',
      title: 'Bem-vindo à Strongs Brazil',
      subject: 'Inauguração',
      coverImage: DEFAULT_NEWS_COVER,
      content: '<p>Sejam bem-vindos à maior comunidade de Top Eleven do Brasil. Junte-se a uma de nossas confederações!</p>',
      date: new Date().toISOString(),
    },
  ],
  top100History: [],
  joinApplications: [],
  archivedSeasons: [],
  savedTrainings: [],
  espionagem: [],
  copaStrongs: [],
  settings: { activeWeek: 0 },
};

export const loadData = (): AppData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsedData = JSON.parse(stored);
      if (!parsedData.members) parsedData.members = [];
      if (!parsedData.confederations) parsedData.confederations = [];
      if (!parsedData.settings) parsedData.settings = { activeWeek: 0 };
      return parsedData;
    } catch {
      console.error('Error loading local cache, using default structure.');
    }
  }
  return DEFAULT_DATA;
};

export const saveData = (data: AppData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};
