// Local-first persistence combining localStorage (preferences, favorites, quick state)
// and IndexedDB (saved projects, brand kit assets, content planner, history).

export interface SavedProject {
  id: string;
  toolSlug: string;
  title: string;
  platform: string;
  niche: string;
  language: 'id' | 'en';
  mode: 'ai' | 'local';
  payload: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface PlannerItem {
  id: string;
  title: string;
  platform: string;
  date: string;
  time: string;
  status: 'idea' | 'draft' | 'production' | 'scheduled' | 'published';
  niche: string;
  notes: string;
  createdAt: string;
}

export interface BrandKitData {
  brandName: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontHeading: string;
  voiceTone: string;
  logoDataUrl: string;
  defaultCta: string;
  defaultHashtags: string;
  updatedAt: string;
}

export interface UsageHistoryItem {
  id: string;
  toolSlug: string;
  topic: string;
  platform: string;
  mode: 'ai' | 'local';
  timestamp: string;
}

export interface ExportBackup {
  version: 1;
  exportedAt: string;
  favorites: string[];
  projects: SavedProject[];
  planner: PlannerItem[];
  brandKit: BrandKitData | null;
  history: UsageHistoryItem[];
}

const DB_NAME = 'creator_studio_ai_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_PLANNER = 'planner';
const STORE_KV = 'kv';

const LS_FAVORITES = 'csai_favorites';
const LS_HISTORY = 'csai_history';
const LS_THEME = 'csai_theme';
const LS_LANG = 'csai_lang';
const LS_RECENT_TOOLS = 'csai_recent_tools';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PLANNER)) {
        db.createObjectStore(STORE_PLANNER, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Preferences via localStorage
export function getStoredTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(LS_THEME);
    if (val === 'light' || val === 'dark') return val;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function setStoredTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(LS_THEME, theme);
  } catch {
    // ignore
  }
}

export function getStoredLang(): 'id' | 'en' {
  try {
    const val = localStorage.getItem(LS_LANG);
    if (val === 'en' || val === 'id') return val;
  } catch {
    // ignore
  }
  return 'id';
}

export function setStoredLang(lang: 'id' | 'en'): void {
  try {
    localStorage.setItem(LS_LANG, lang);
  } catch {
    // ignore
  }
}

export function getFavorites(): string[] {
  try {
    const raw = localStorage.getItem(LS_FAVORITES);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setFavorites(favs: string[]): void {
  try {
    localStorage.setItem(LS_FAVORITES, JSON.stringify(favs));
  } catch {
    // ignore
  }
}

export function getHistory(): UsageHistoryItem[] {
  try {
    const raw = localStorage.getItem(LS_HISTORY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushHistory(entry: Omit<UsageHistoryItem, 'id' | 'timestamp'>): UsageHistoryItem[] {
  const current = getHistory();
  const item: UsageHistoryItem = {
    ...entry,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };
  const next = [item, ...current].slice(0, 60);
  try {
    localStorage.setItem(LS_HISTORY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function getRecentTools(): string[] {
  try {
    const raw = localStorage.getItem(LS_RECENT_TOOLS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushRecentTool(slug: string): string[] {
  const current = getRecentTools().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, 6);
  try {
    localStorage.setItem(LS_RECENT_TOOLS, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

// IndexedDB helpers with safe localStorage fallback
export async function listProjects(): Promise<SavedProject[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const req = tx.objectStore(STORE_PROJECTS).getAll();
      req.onsuccess = () => {
        const list = (req.result as SavedProject[]) || [];
        list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem('csai_projects_fallback');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

export async function saveProject(project: Omit<SavedProject, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<SavedProject> {
  const now = new Date().toISOString();
  const record: SavedProject = {
    id: project.id || crypto.randomUUID(),
    toolSlug: project.toolSlug,
    title: project.title,
    platform: project.platform,
    niche: project.niche,
    language: project.language,
    mode: project.mode,
    payload: project.payload,
    createdAt: now,
    updatedAt: now,
  };
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await listProjects();
    const next = [record, ...all.filter((p) => p.id !== record.id)];
    localStorage.setItem('csai_projects_fallback', JSON.stringify(next));
  }
  return record;
}

export async function deleteProject(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await listProjects();
    localStorage.setItem('csai_projects_fallback', JSON.stringify(all.filter((p) => p.id !== id)));
  }
}

export async function listPlannerItems(): Promise<PlannerItem[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PLANNER, 'readonly');
      const req = tx.objectStore(STORE_PLANNER).getAll();
      req.onsuccess = () => {
        const list = (req.result as PlannerItem[]) || [];
        list.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem('csai_planner_fallback');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}

export async function savePlannerItem(item: PlannerItem): Promise<PlannerItem> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PLANNER, 'readwrite');
      tx.objectStore(STORE_PLANNER).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await listPlannerItems();
    const next = [...all.filter((p) => p.id !== item.id), item];
    localStorage.setItem('csai_planner_fallback', JSON.stringify(next));
  }
  return item;
}

export async function deletePlannerItem(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PLANNER, 'readwrite');
      tx.objectStore(STORE_PLANNER).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await listPlannerItems();
    localStorage.setItem('csai_planner_fallback', JSON.stringify(all.filter((p) => p.id !== id)));
  }
}

export const DEFAULT_BRAND_KIT: BrandKitData = {
  brandName: '',
  tagline: '',
  primaryColor: '#4F46E5',
  secondaryColor: '#2563EB',
  accentColor: '#0891B2',
  fontHeading: 'Plus Jakarta Sans',
  voiceTone: 'Informatif, ramah, dan langsung ke inti',
  logoDataUrl: '',
  defaultCta: 'Simpan postingan ini dan bagikan ke teman yang membutuhkan.',
  defaultHashtags: '#ContentCreator #TipsKonten #CreatorIndonesia',
  updatedAt: new Date().toISOString(),
};

export async function loadBrandKit(): Promise<BrandKitData> {
  try {
    const db = await openDB();
    const val = await new Promise<BrandKitData | null>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get('brand_kit');
      req.onsuccess = () => resolve((req.result?.value as BrandKitData) || null);
      req.onerror = () => reject(req.error);
    });
    return val ? { ...DEFAULT_BRAND_KIT, ...val } : DEFAULT_BRAND_KIT;
  } catch {
    try {
      const raw = localStorage.getItem('csai_brandkit_fallback');
      return raw ? { ...DEFAULT_BRAND_KIT, ...JSON.parse(raw) } : DEFAULT_BRAND_KIT;
    } catch {
      return DEFAULT_BRAND_KIT;
    }
  }
}

export async function saveBrandKit(kit: BrandKitData): Promise<BrandKitData> {
  const updated = { ...kit, updatedAt: new Date().toISOString() };
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put({ key: 'brand_kit', value: updated });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem('csai_brandkit_fallback', JSON.stringify(updated));
  }
  return updated;
}

export async function createFullBackup(): Promise<ExportBackup> {
  const [projects, planner, brandKit] = await Promise.all([
    listProjects(),
    listPlannerItems(),
    loadBrandKit(),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    favorites: getFavorites(),
    projects,
    planner,
    brandKit,
    history: getHistory(),
  };
}

export async function restoreFullBackup(backup: ExportBackup): Promise<void> {
  if (!backup || typeof backup !== 'object') {
    throw new Error('Format file backup tidak valid.');
  }
  if (Array.isArray(backup.favorites)) {
    setFavorites(backup.favorites.filter((x) => typeof x === 'string'));
  }
  if (Array.isArray(backup.projects)) {
    for (const p of backup.projects) {
      if (p && typeof p.id === 'string' && typeof p.toolSlug === 'string') {
        await saveProject(p);
      }
    }
  }
  if (Array.isArray(backup.planner)) {
    for (const item of backup.planner) {
      if (item && typeof item.id === 'string' && typeof item.title === 'string') {
        await savePlannerItem(item);
      }
    }
  }
  if (backup.brandKit && typeof backup.brandKit === 'object') {
    await saveBrandKit(backup.brandKit);
  }
  if (Array.isArray(backup.history)) {
    try {
      localStorage.setItem(LS_HISTORY, JSON.stringify(backup.history.slice(0, 60)));
    } catch {
      // ignore
    }
  }
}
