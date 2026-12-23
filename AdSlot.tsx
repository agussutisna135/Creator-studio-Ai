import React, { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { trackAdClick, trackAdImpression } from '../lib/api';

type Placement = 'header' | 'sidebar' | 'toolBottom' | 'inFeed' | 'footer';

interface AdSlotProps {
  placement: Placement;
  className?: string;
  showHousePrompt?: boolean;
}

export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '', showHousePrompt = false }) => {
  const { publicConfig, t } = useApp();
  const impressedRef = useRef<string>('');
  const adsenseRef = useRef<HTMLModElement | null>(null);

  const directAd = publicConfig?.activeAds.find((ad) => ad.placement === placement);
  const adsense = publicConfig?.adsense;
  const slotId = adsense?.slots?.[placement] || '';
  const hasAdSense = Boolean(adsense?.enabled && adsense.publisherId && slotId);

  useEffect(() => {
    if (directAd && impressedRef.current !== directAd.id) {
      impressedRef.current = directAd.id;
      trackAdImpression(directAd.id);
    }
  }, [directAd]);

  useEffect(() => {
    if (!directAd && hasAdSense && adsense?.publisherId) {
      const scriptId = 'csai-adsense-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsense.publisherId)}`;
        document.head.appendChild(script);
      }
      try {
        const w = window as unknown as { adsbygoogle?: unknown[] };
        w.adsbygoogle = w.adsbygoogle || [];
        w.adsbygoogle.push({});
      } catch {
        // ignore adsbygoogle errors in restricted environments
      }
    }
  }, [directAd, hasAdSense, adsense?.publisherId]);

  // Direct advertising banner takes priority over AdSense
  if (directAd && directAd.targetUrl) {
    return (
      <div className={`my-4 ${className}`}>
        <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
          <span>{t('Iklan · Sponsor Langsung', 'Ad · Direct Sponsor')}</span>
          <Link to="/advertise" className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors">
            {t('Pasang iklan', 'Advertise')}
          </Link>
        </div>
        <a
          href={directAd.targetUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() => trackAdClick(directAd.id)}
          className="group block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-cyan-600 transition-colors"
        >
          {directAd.imageUrl ? (
            <div className="relative">
              <img
                src={directAd.imageUrl}
                alt={directAd.title}
                referrerPolicy="no-referrer"
                className={
                  placement === 'sidebar'
                    ? 'w-full h-36 object-cover'
                    : 'w-full max-h-28 object-cover'
                }
              />
              <div className="flex items-center justify-between px-3 py-2 bg-white dark:bg-slate-900 text-xs">
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{directAd.title}</span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                  {directAd.advertiser}
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{directAd.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{directAd.advertiser}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 shrink-0 group-hover:text-indigo-600 dark:group-hover:text-cyan-400" />
            </div>
          )}
        </a>
      </div>
    );
  }

  // Real Google AdSense slot when enabled by admin
  if (hasAdSense && adsense) {
    return (
      <div className={`my-4 ${className}`}>
        <p className="mb-1 text-[11px] text-slate-400 dark:text-slate-500">{t('Iklan', 'Advertisement')}</p>
        <div className="overflow-hidden rounded-lg border border-slate-200/70 dark:border-slate-800/70 bg-slate-50 dark:bg-slate-900/50 min-h-[60px]">
          <ins
            ref={adsenseRef}
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client={adsense.publisherId}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      </div>
    );
  }

  // Optional subtle sponsor prompt only on designated locations
  if (showHousePrompt) {
    return (
      <div className={`rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-3 ${className}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {t(
              'Ruang iklan tersedia untuk brand & produk UMKM.',
              'Ad space available for brands and creator tools.'
            )}
          </span>
          <Link
            to="/advertise"
            className="font-medium text-indigo-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0"
          >
            {t('Pasang Iklan', 'Advertise With Us')}
          </Link>
        </div>
      </div>
    );
  }

  return null;
};
