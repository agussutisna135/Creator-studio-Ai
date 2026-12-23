import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Globe,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Megaphone,
  Menu,
  Moon,
  Shield,
  Sparkles,
  Sun,
  X,
  FolderArchive,
} from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { trackPageView } from '../lib/api';
import { CATEGORY_LABELS, getToolBySlug, TOOLS, type ToolCategory } from '../lib/tools';
import { AdSlot } from './AdSlot';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { ToastContainer } from './ToastContainer';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme, lang, setLang, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const toolMatch = location.pathname.match(/^\/tools\/([a-z0-9-]+)$/);
  const activeTool = toolMatch ? getToolBySlug(toolMatch[1]) : undefined;

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
    trackPageView(activeTool?.slug);
  }, [location.pathname, activeTool?.slug]);

  const categories: ToolCategory[] = ['create', 'seo', 'media', 'plan', 'assistant'];

  const pageTitle = activeTool
    ? t(activeTool.nameId, activeTool.nameEn)
    : location.pathname === '/'
    ? t('Dashboard', 'Dashboard')
    : location.pathname === '/advertise'
    ? t('Pasang Iklan', 'Advertise With Us')
    : location.pathname === '/admin'
    ? 'Admin Dashboard'
    : location.pathname === '/about'
    ? t('Tentang', 'About')
    : location.pathname === '/contact'
    ? t('Kontak', 'Contact')
    : location.pathname === '/privacy'
    ? t('Kebijakan Privasi', 'Privacy Policy')
    : location.pathname === '/terms'
    ? t('Ketentuan Layanan', 'Terms of Service')
    : 'Creator Studio AI';

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col">
      {/* Brand mark */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor" aria-hidden="true">
              <path d="M7 5.5v13l11-6.5-11-6.5z" />
            </svg>
          </div>
          <span className="font-display font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
            Creator Studio AI
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        <div>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>{t('Beranda & Pencarian', 'Home & Search')}</span>
          </NavLink>
        </div>

        {categories.map((cat) => {
          const items = TOOLS.filter((tool) => tool.category === cat);
          return (
            <div key={cat}>
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500">
                {t(CATEGORY_LABELS[cat].id, CATEGORY_LABELS[cat].en)}
              </p>
              <div className="space-y-0.5">
                {items.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <NavLink
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 font-medium'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                        }`
                      }
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{t(tool.nameId, tool.nameEn)}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-0.5">
          <NavLink
            to="/advertise"
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 font-medium'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <Megaphone className="w-3.5 h-3.5 shrink-0" />
            <span>{t('Pasang Iklan', 'Advertise With Us')}</span>
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 font-medium'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
              }`
            }
          >
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span>Admin</span>
          </NavLink>
        </div>

        <AdSlot placement="sidebar" className="!my-2" />
      </nav>

      {/* Bottom install control */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        <PWAInstallButton />
        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
          {t('100% gratis · Tanpa langganan', '100% free · No paywall')}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        {renderSidebarNav()}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full z-10">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 h-14 flex items-center justify-between gap-4 px-4 sm:px-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label={t('Buka menu', 'Open menu')}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/"
                className="hidden sm:inline text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 whitespace-nowrap shrink-0"
              >
                Creator Studio AI
              </Link>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'id' ? 'en' : 'id')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={t('Ubah bahasa', 'Switch language')}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang.toUpperCase()}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={t('Ubah tema', 'Toggle theme')}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-10 min-w-0">
          <AdSlot placement="header" className="!mt-0 mb-5" />
          {children}
          <AdSlot placement="footer" className="mt-8" />
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 py-5 mb-14 lg:mb-0">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Creator Studio AI · {t('Gratis tanpa langganan', 'Free with no subscriptions')}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <Link to="/about" className="hover:text-indigo-600 dark:hover:text-cyan-400 whitespace-nowrap">{t('Tentang', 'About')}</Link>
              <Link to="/advertise" className="hover:text-indigo-600 dark:hover:text-cyan-400 whitespace-nowrap">{t('Pasang Iklan', 'Advertise')}</Link>
              <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-cyan-400 whitespace-nowrap">{t('Kontak', 'Contact')}</Link>
              <Link to="/privacy" className="hover:text-indigo-600 dark:hover:text-cyan-400 whitespace-nowrap">{t('Privasi', 'Privacy')}</Link>
              <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-cyan-400 whitespace-nowrap">{t('Ketentuan', 'Terms')}</Link>
              <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-indigo-600 dark:hover:text-cyan-400 whitespace-nowrap">Sitemap</a>
            </div>
          </div>
        </footer>
      </div>

      {/* Compact mobile bottom navigation (<= 15% viewport height) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 items-center"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] h-full ${
              isActive ? 'text-indigo-600 dark:text-cyan-400 font-medium' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <Home className="w-4 h-4" />
          <span>{t('Beranda', 'Home')}</span>
        </NavLink>
        <NavLink
          to="/tools/content-generator"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] h-full ${
              isActive ? 'text-indigo-600 dark:text-cyan-400 font-medium' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <Sparkles className="w-4 h-4" />
          <span>AI</span>
        </NavLink>
        <NavLink
          to="/tools/thumbnail-studio"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] h-full ${
              isActive ? 'text-indigo-600 dark:text-cyan-400 font-medium' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <ImageIcon className="w-4 h-4" />
          <span>Thumb</span>
        </NavLink>
        <NavLink
          to="/tools/library"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 text-[11px] h-full ${
              isActive ? 'text-indigo-600 dark:text-cyan-400 font-medium' : 'text-slate-500 dark:text-slate-400'
            }`
          }
        >
          <FolderArchive className="w-4 h-4" />
          <span>{t('Arsip', 'Library')}</span>
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] h-full text-slate-500 dark:text-slate-400 cursor-pointer"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{t('Semua', 'Tools')}</span>
        </button>
      </nav>

      <OfflineIndicator />
      <ToastContainer />
    </div>
  );
};
