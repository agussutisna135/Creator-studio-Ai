import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchPublicConfig, type PublicConfigResponse } from '../lib/api';
import {
  DEFAULT_BRAND_KIT,
  getFavorites,
  getHistory,
  getRecentTools,
  getStoredLang,
  getStoredTheme,
  listProjects,
  loadBrandKit,
  pushHistory,
  pushRecentTool,
  saveBrandKit,
  saveProject,
  deleteProject,
  setFavorites as persistFavorites,
  setStoredLang,
  setStoredTheme,
  type BrandKitData,
  type SavedProject,
  type UsageHistoryItem,
} from '../lib/storage';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: 'id' | 'en';
  setLang: (lang: 'id' | 'en') => void;
  t: (idText: string, enText: string) => string;
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  history: UsageHistoryItem[];
  recordHistory: (toolSlug: string, topic: string, platform: string, mode: 'ai' | 'local') => void;
  recentTools: string[];
  markToolVisited: (slug: string) => void;
  projects: SavedProject[];
  refreshProjects: () => Promise<void>;
  addProject: (proj: Omit<SavedProject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<SavedProject>;
  removeProject: (id: string) => Promise<void>;
  brandKit: BrandKitData;
  updateBrandKit: (kit: BrandKitData) => Promise<void>;
  publicConfig: PublicConfigResponse | null;
  refreshPublicConfig: () => Promise<void>;
  adminToken: string;
  setAdminToken: (token: string) => void;
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getStoredTheme());
  const [lang, setLangState] = useState<'id' | 'en'>(() => getStoredLang());
  const [favorites, setFavoritesState] = useState<string[]>(() => getFavorites());
  const [history, setHistoryState] = useState<UsageHistoryItem[]>(() => getHistory());
  const [recentTools, setRecentToolsState] = useState<string[]>(() => getRecentTools());
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [brandKit, setBrandKit] = useState<BrandKitData>(DEFAULT_BRAND_KIT);
  const [publicConfig, setPublicConfig] = useState<PublicConfigResponse | null>(null);
  // Admin bearer token held strictly in JS/React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    setStoredLang(lang);
  }, [lang]);

  const refreshProjects = useCallback(async () => {
    const list = await listProjects();
    setProjects(list);
  }, []);

  const refreshPublicConfig = useCallback(async () => {
    const cfg = await fetchPublicConfig();
    if (cfg) setPublicConfig(cfg);
  }, []);

  useEffect(() => {
    refreshProjects();
    loadBrandKit().then(setBrandKit);
    refreshPublicConfig();
  }, [refreshProjects, refreshPublicConfig]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setLang = useCallback((next: 'id' | 'en') => {
    setLangState(next);
  }, []);

  const t = useCallback((idText: string, enText: string) => (lang === 'en' ? enText : idText), [lang]);

  const toggleFavorite = useCallback((slug: string) => {
    setFavoritesState((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev];
      persistFavorites(next);
      return next;
    });
  }, []);

  const recordHistory = useCallback((toolSlug: string, topic: string, platform: string, mode: 'ai' | 'local') => {
    const next = pushHistory({ toolSlug, topic, platform, mode });
    setHistoryState(next);
  }, []);

  const markToolVisited = useCallback((slug: string) => {
    const next = pushRecentTool(slug);
    setRecentToolsState(next);
  }, []);

  const addProject = useCallback(
    async (proj: Omit<SavedProject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      const saved = await saveProject(proj);
      await refreshProjects();
      return saved;
    },
    [refreshProjects]
  );

  const removeProject = useCallback(
    async (id: string) => {
      await deleteProject(id);
      await refreshProjects();
    },
    [refreshProjects]
  );

  const updateBrandKit = useCallback(async (kit: BrandKitData) => {
    const saved = await saveBrandKit(kit);
    setBrandKit(saved);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((m) => m.id !== id));
    }, 3200);
  }, []);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        setLang,
        t,
        favorites,
        toggleFavorite,
        history,
        recordHistory,
        recentTools,
        markToolVisited,
        projects,
        refreshProjects,
        addProject,
        removeProject,
        brandKit,
        updateBrandKit,
        publicConfig,
        refreshPublicConfig,
        adminToken,
        setAdminToken,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
