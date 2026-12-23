import React, { useCallback, useEffect, useRef, useState } from 'react';
import thumbTech from './thumb_tech_studio_1798040980390.jpg';
import thumbUmkm from './thumb_umkm_product_1798040984812.jpg';
import thumbVlog from './thumb_vlog_lifestyle_1798040984024.jpg';
import thumbFinance from './thumb_finance_minimal_1798040983878.jpg';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Palette,
  Save,
  Square,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { AdSlot } from '../../components/AdSlot';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';

type LayerType = 'text' | 'image' | 'rect';

interface CanvasLayer {
  id: string;
  type: LayerType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
  opacity: number;
  // Text
  text?: string;
  fontSize?: number;
  fontWeight?: '600' | '700' | '800';
  color?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadow?: boolean;
  bgColor?: string;
  // Image
  src?: string;
  // Rect
  fill?: string;
  borderRadius?: number;
}

const CANVAS_PRESETS = [
  { id: 'youtube', label: 'YouTube 16:9', width: 1280, height: 720 },
  { id: 'shorts', label: 'Shorts / TikTok 9:16', width: 720, height: 1280 },
  { id: 'square', label: 'Instagram 1:1', width: 1080, height: 1080 },
  { id: 'blog', label: 'Blog Cover 1.9:1', width: 1200, height: 630 },
];

const TEMPLATES = [
  {
    id: 'tech',
    name: 'Tech Studio',
    bgImage: thumbTech,
    bgColor: '#0f172a',
    headline: 'SETUP KREATOR',
    subline: 'RINGKAS & JERNIH',
    accent: '#0891b2',
  },
  {
    id: 'umkm',
    name: 'Produk UMKM',
    bgImage: thumbUmkm,
    bgColor: '#111827',
    headline: 'FOTO PRODUK',
    subline: 'ESTETIK PAKAI HP',
    accent: '#4f46e5',
  },
  {
    id: 'vlog',
    name: 'Vlog & Studio',
    bgImage: thumbVlog,
    bgColor: '#1e293b',
    headline: 'RUTINITAS HARIAN',
    subline: 'PRODUKTIF & TENANG',
    accent: '#2563eb',
  },
  {
    id: 'finance',
    name: 'Minimalist Abstract',
    bgImage: thumbFinance,
    bgColor: '#0b1120',
    headline: 'STRATEGI 2027',
    subline: 'PANDUAN PEMULA',
    accent: '#0891b2',
  },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export const ThumbnailStudioPage: React.FC = () => {
  const { t, brandKit, addProject, markToolVisited, notify } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileRef = useRef<HTMLInputElement | null>(null);
  const logoFileRef = useRef<HTMLInputElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const [preset, setPreset] = useState(CANVAS_PRESETS[0]);
  const [bgColor, setBgColor] = useState('#0f172a');
  const [bgImage, setBgImage] = useState<string>(TEMPLATES[0].bgImage);
  const [brightness, setBrightness] = useState(95);
  const [contrast, setContrast] = useState(105);
  const [saturation, setSaturation] = useState(105);
  const [scrim, setScrim] = useState(45);

  const [layers, setLayers] = useState<CanvasLayer[]>([
    {
      id: 'layer-accent',
      type: 'rect',
      name: 'Label Box',
      x: 72,
      y: 190,
      width: 320,
      height: 58,
      visible: true,
      opacity: 1,
      fill: '#0891b2',
      borderRadius: 10,
    },
    {
      id: 'layer-sub',
      type: 'text',
      name: 'Subheadline',
      x: 92,
      y: 232,
      width: 320,
      height: 44,
      visible: true,
      opacity: 1,
      text: 'RINGKAS & JERNIH',
      fontSize: 30,
      fontWeight: '700',
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 0,
      shadow: false,
    },
    {
      id: 'layer-title',
      type: 'text',
      name: 'Headline',
      x: 72,
      y: 356,
      width: 680,
      height: 110,
      visible: true,
      opacity: 1,
      text: 'SETUP KREATOR',
      fontSize: 88,
      fontWeight: '800',
      color: '#ffffff',
      strokeColor: '#0f172a',
      strokeWidth: 6,
      shadow: true,
    },
  ]);

  const [selectedId, setSelectedId] = useState<string>('layer-title');
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [assetTick, setAssetTick] = useState(0);

  useEffect(() => {
    markToolVisited('thumbnail-studio');
  }, [markToolVisited]);

  const loadImage = useCallback((src: string): HTMLImageElement | null => {
    if (!src) return null;
    const cached = imageCacheRef.current.get(src);
    if (cached && cached.complete) return cached;
    if (!cached) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => setAssetTick((n) => n + 1);
      img.src = src;
      imageCacheRef.current.set(src, img);
    }
    return null;
  }, []);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = preset;
    ctx.clearRect(0, 0, width, height);

    // Background color
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Background image with filters
    if (bgImage) {
      const img = loadImage(bgImage);
      if (img) {
        ctx.save();
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
        const imgRatio = img.width / img.height;
        const canvasRatio = width / height;
        let dw = width;
        let dh = height;
        let dx = 0;
        let dy = 0;
        if (imgRatio > canvasRatio) {
          dw = height * imgRatio;
          dx = (width - dw) / 2;
        } else {
          dh = width / imgRatio;
          dy = (height - dh) / 2;
        }
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      }
    }

    // Contrast scrim gradient
    if (scrim > 0) {
      const grad = ctx.createLinearGradient(0, 0, width * 0.85, 0);
      grad.addColorStop(0, `rgba(11, 17, 32, ${(scrim / 100) * 0.92})`);
      grad.addColorStop(0.55, `rgba(11, 17, 32, ${(scrim / 100) * 0.55})`);
      grad.addColorStop(1, 'rgba(11, 17, 32, 0.08)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Layers
    layers.forEach((layer) => {
      if (!layer.visible) return;
      ctx.save();
      ctx.globalAlpha = layer.opacity;

      if (layer.type === 'rect') {
        ctx.fillStyle = layer.fill || '#4f46e5';
        drawRoundedRect(ctx, layer.x, layer.y, layer.width, layer.height, layer.borderRadius || 0);
        ctx.fill();
      } else if (layer.type === 'image' && layer.src) {
        const img = loadImage(layer.src);
        if (img) {
          ctx.drawImage(img, layer.x, layer.y, layer.width, layer.height);
        }
      } else if (layer.type === 'text' && layer.text) {
        const size = layer.fontSize || 64;
        ctx.font = `${layer.fontWeight || '700'} ${size}px "Plus Jakarta Sans", sans-serif`;
        ctx.textBaseline = 'alphabetic';
        if (layer.shadow) {
          ctx.shadowColor = 'rgba(0,0,0,0.65)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 6;
        }
        const lines = layer.text.split('\n');
        lines.forEach((line, idx) => {
          const ly = layer.y + idx * size * 1.12;
          if (layer.bgColor) {
            const tw = ctx.measureText(line).width;
            ctx.fillStyle = layer.bgColor;
            ctx.fillRect(layer.x - 10, ly - size + 6, tw + 20, size + 10);
          }
          if ((layer.strokeWidth || 0) > 0) {
            ctx.lineWidth = layer.strokeWidth || 0;
            ctx.strokeStyle = layer.strokeColor || '#0f172a';
            ctx.lineJoin = 'round';
            ctx.strokeText(line, layer.x, ly);
          }
          ctx.fillStyle = layer.color || '#ffffff';
          ctx.fillText(line, layer.x, ly);
        });
      }

      // Selection indicator (not included on export)
      ctx.restore();
    });

    // Subtle selection outline drawn only in editor view
    if (dragging) {
      const sel = layers.find((l) => l.id === dragging.id);
      if (sel && sel.visible) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        if (sel.type === 'text') {
          ctx.strokeRect(sel.x - 8, sel.y - (sel.fontSize || 64), sel.width, (sel.fontSize || 64) * 1.25);
        } else {
          ctx.strokeRect(sel.x, sel.y, sel.width, sel.height);
        }
        ctx.restore();
      }
    }
  }, [preset, bgColor, bgImage, brightness, contrast, saturation, scrim, layers, dragging, loadImage, assetTick]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvasCoords(e);
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (!l.visible) continue;
      if (l.type === 'text') {
        const h = (l.fontSize || 64) * 1.2;
        if (pt.x >= l.x - 16 && pt.x <= l.x + Math.max(l.width, 280) && pt.y >= l.y - h && pt.y <= l.y + 24) {
          setSelectedId(l.id);
          setDragging({ id: l.id, offsetX: pt.x - l.x, offsetY: pt.y - l.y });
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      } else {
        if (pt.x >= l.x && pt.x <= l.x + l.width && pt.y >= l.y && pt.y <= l.y + l.height) {
          setSelectedId(l.id);
          setDragging({ id: l.id, offsetX: pt.x - l.x, offsetY: pt.y - l.y });
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    const pt = toCanvasCoords(e);
    setLayers((prev) =>
      prev.map((l) =>
        l.id === dragging.id
          ? { ...l, x: Math.round(pt.x - dragging.offsetX), y: Math.round(pt.y - dragging.offsetY) }
          : l
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBgImage(reader.result);
        notify(t('Foto latar berhasil dimuat.', 'Background photo loaded.'), 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const id = crypto.randomUUID();
        setLayers((prev) => [
          ...prev,
          {
            id,
            type: 'image',
            name: file.name.slice(0, 18),
            x: preset.width - 180,
            y: 48,
            width: 120,
            height: 120,
            visible: true,
            opacity: 1,
            src: reader.result as string,
          },
        ]);
        setSelectedId(id);
      }
    };
    reader.readAsDataURL(file);
  };

  const addTextLayer = () => {
    const id = crypto.randomUUID();
    setLayers((prev) => [
      ...prev,
      {
        id,
        type: 'text',
        name: `Text ${prev.length + 1}`,
        x: 80,
        y: Math.round(preset.height * 0.68),
        width: 500,
        height: 80,
        visible: true,
        opacity: 1,
        text: t('TEKS BARU', 'NEW TEXT'),
        fontSize: 64,
        fontWeight: '800',
        color: '#ffffff',
        strokeColor: '#0f172a',
        strokeWidth: 4,
        shadow: true,
      },
    ]);
    setSelectedId(id);
  };

  const addShapeLayer = () => {
    const id = crypto.randomUUID();
    setLayers((prev) => [
      ...prev,
      {
        id,
        type: 'rect',
        name: `Shape ${prev.length + 1}`,
        x: 80,
        y: 80,
        width: 240,
        height: 54,
        visible: true,
        opacity: 1,
        fill: brandKit.primaryColor || '#4f46e5',
        borderRadius: 10,
      },
    ]);
    setSelectedId(id);
  };

  const applyTemplate = (tpl: (typeof TEMPLATES)[number]) => {
    setBgImage(tpl.bgImage);
    setBgColor(tpl.bgColor);
    setLayers([
      {
        id: 'layer-accent',
        type: 'rect',
        name: 'Label Box',
        x: 72,
        y: 190,
        width: 340,
        height: 58,
        visible: true,
        opacity: 1,
        fill: tpl.accent,
        borderRadius: 10,
      },
      {
        id: 'layer-sub',
        type: 'text',
        name: 'Subheadline',
        x: 92,
        y: 230,
        width: 340,
        height: 44,
        visible: true,
        opacity: 1,
        text: tpl.subline,
        fontSize: 28,
        fontWeight: '700',
        color: '#ffffff',
        strokeWidth: 0,
        shadow: false,
      },
      {
        id: 'layer-title',
        type: 'text',
        name: 'Headline',
        x: 72,
        y: 356,
        width: 720,
        height: 110,
        visible: true,
        opacity: 1,
        text: tpl.headline,
        fontSize: 84,
        fontWeight: '800',
        color: '#ffffff',
        strokeColor: '#0f172a',
        strokeWidth: 6,
        shadow: true,
      },
    ]);
    setSelectedId('layer-title');
  };

  const applyBrandKit = () => {
    setLayers((prev) =>
      prev.map((l) => (l.type === 'rect' ? { ...l, fill: brandKit.primaryColor } : l))
    );
    if (brandKit.logoDataUrl) {
      const hasLogo = layers.some((l) => l.name === 'Brand Logo');
      if (!hasLogo) {
        setLayers((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            type: 'image',
            name: 'Brand Logo',
            x: preset.width - 150,
            y: 36,
            width: 100,
            height: 100,
            visible: true,
            opacity: 1,
            src: brandKit.logoDataUrl,
          },
        ]);
      }
    }
    notify(t('Warna & aset Brand Kit diterapkan.', 'Brand Kit colors & assets applied.'), 'success');
  };

  const updateSelected = (patch: Partial<CanvasLayer>) => {
    setLayers((prev) => prev.map((l) => (l.id === selectedId ? { ...l, ...patch } : l)));
  };

  const moveLayer = (id: string, dir: -1 | 1) => {
    setLayers((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const duplicateLayer = (id: string) => {
    const src = layers.find((l) => l.id === id);
    if (!src) return;
    const copy = { ...src, id: crypto.randomUUID(), name: `${src.name} copy`, x: src.x + 24, y: src.y + 24 };
    setLayers((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const exportImage = (format: 'png' | 'jpeg') => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mime = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mime, 0.94);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `thumbnail-${preset.id}.${format === 'jpeg' ? 'jpg' : 'png'}`;
    a.click();
    notify(t(`Thumbnail diekspor sebagai ${format.toUpperCase()}.`, `Exported as ${format.toUpperCase()}.`), 'success');
  };

  const handleSaveProject = async () => {
    await addProject({
      toolSlug: 'thumbnail-studio',
      title: `Thumbnail ${preset.label}`,
      platform: preset.id === 'shorts' ? 'TikTok' : preset.id === 'square' ? 'Instagram' : 'YouTube',
      niche: 'Thumbnail Design',
      language: 'id',
      mode: 'local',
      payload: { preset, bgColor, brightness, contrast, saturation, scrim, layers },
    });
    notify(t('Desain thumbnail disimpan ke Library lokal.', 'Thumbnail saved to local Library.'), 'success');
  };

  const selectedLayer = layers.find((l) => l.id === selectedId) || null;

  return (
    <div className="space-y-5">
      <SEOHead
        title="Thumbnail Studio — Creator Studio AI"
        description={t(
          'Editor thumbnail YouTube dan cover Reels/TikTok drag-and-drop gratis dengan ekspor PNG/JPG.',
          'Free drag-and-drop YouTube thumbnail and Reels/TikTok cover editor with PNG/JPG export.'
        )}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Thumbnail Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t('Seret teks, logo, atau bentuk langsung di atas kanvas.', 'Drag text, logos, or shapes directly on the canvas.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveProject}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{t('Simpan', 'Save')}</span>
          </button>
          <button
            type="button"
            onClick={() => exportImage('png')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>
          <button
            type="button"
            onClick={() => exportImage('jpeg')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JPG</span>
          </button>
        </div>
      </div>

      {/* Presets & Add Layer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CANVAS_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p)}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                preset.id === p.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={addTextLayer} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <Type className="w-3.5 h-3.5" />
            <span>{t('Teks', 'Text')}</span>
          </button>
          <button type="button" onClick={addShapeLayer} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <Square className="w-3.5 h-3.5" />
            <span>{t('Bentuk', 'Shape')}</span>
          </button>
          <button type="button" onClick={() => logoFileRef.current?.click()} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Logo</span>
          </button>
          <button type="button" onClick={() => bgFileRef.current?.click()} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{t('Foto Latar', 'Background')}</span>
          </button>
          <button type="button" onClick={applyBrandKit} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <Palette className="w-3.5 h-3.5" />
            <span>Brand Kit</span>
          </button>
          <input ref={bgFileRef} type="file" accept="image/*" className="hidden" onChange={handleBgUpload} />
          <input ref={logoFileRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Canvas */}
        <div className="xl:col-span-8 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 flex items-center justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={preset.width}
              height={preset.height}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="max-w-full max-h-[540px] w-auto h-auto rounded-lg cursor-grab active:cursor-grabbing touch-none"
            />
          </div>

          {/* Templates */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('Template Cepat', 'Quick Templates')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="group overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-left hover:border-indigo-400 dark:hover:border-cyan-500 transition-colors cursor-pointer"
                >
                  <img
                    src={tpl.bgImage}
                    alt={tpl.name}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <span className="block px-2 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 truncate">
                    {tpl.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Inspector & Layers */}
        <div className="xl:col-span-4 space-y-4">
          {/* Layer stack */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
              Layers ({layers.length})
            </h2>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {[...layers].reverse().map((l) => (
                <div
                  key={l.id}
                  onClick={() => setSelectedId(l.id)}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer ${
                    selectedId === l.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-cyan-200'
                      : 'border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="truncate font-medium">{l.name}</span>
                  <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => moveLayer(l.id, 1)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer" title="Up"><ArrowUp className="w-3 h-3" /></button>
                    <button type="button" onClick={() => moveLayer(l.id, -1)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer" title="Down"><ArrowDown className="w-3 h-3" /></button>
                    <button
                      type="button"
                      onClick={() => setLayers((prev) => prev.map((x) => (x.id === l.id ? { ...x, visible: !x.visible } : x)))}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer"
                      title="Toggle visibility"
                    >
                      {l.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                    <button type="button" onClick={() => duplicateLayer(l.id)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer" title="Duplicate"><Copy className="w-3 h-3" /></button>
                    <button
                      type="button"
                      onClick={() => setLayers((prev) => prev.filter((x) => x.id !== l.id))}
                      className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected layer controls */}
          {selectedLayer && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
              <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                {t('Properti Layer', 'Layer Properties')}: {selectedLayer.name}
              </h2>

              {selectedLayer.type === 'text' && (
                <>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Teks', 'Text')}</label>
                    <textarea
                      rows={2}
                      value={selectedLayer.text || ''}
                      onChange={(e) => updateSelected({ text: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-slate-500 mb-1">{t('Ukuran', 'Size')} ({selectedLayer.fontSize}px)</label>
                      <input type="range" min={18} max={180} value={selectedLayer.fontSize || 64} onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })} className="w-full" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Outline ({selectedLayer.strokeWidth || 0}px)</label>
                      <input type="range" min={0} max={20} value={selectedLayer.strokeWidth || 0} onChange={(e) => updateSelected({ strokeWidth: Number(e.target.value) })} className="w-full" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">{t('Warna Teks', 'Text Color')}</label>
                      <input type="color" value={selectedLayer.color || '#ffffff'} onChange={(e) => updateSelected({ color: e.target.value })} className="w-full h-8 rounded cursor-pointer" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">{t('Warna Outline', 'Stroke Color')}</label>
                      <input type="color" value={selectedLayer.strokeColor || '#000000'} onChange={(e) => updateSelected({ strokeColor: e.target.value })} className="w-full h-8 rounded cursor-pointer" />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={Boolean(selectedLayer.shadow)} onChange={(e) => updateSelected({ shadow: e.target.checked })} />
                    <span>{t('Aktifkan bayangan teks (drop shadow)', 'Enable text shadow')}</span>
                  </label>
                </>
              )}

              {selectedLayer.type === 'rect' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Lebar', 'Width')}</label>
                    <input type="number" value={selectedLayer.width} onChange={(e) => updateSelected({ width: Math.max(20, Number(e.target.value)) })} className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Tinggi', 'Height')}</label>
                    <input type="number" value={selectedLayer.height} onChange={(e) => updateSelected({ height: Math.max(16, Number(e.target.value)) })} className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Warna', 'Color')}</label>
                    <input type="color" value={selectedLayer.fill || '#4f46e5'} onChange={(e) => updateSelected({ fill: e.target.value })} className="w-full h-8 rounded cursor-pointer" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Radius ({selectedLayer.borderRadius || 0})</label>
                    <input type="range" min={0} max={80} value={selectedLayer.borderRadius || 0} onChange={(e) => updateSelected({ borderRadius: Number(e.target.value) })} className="w-full" />
                  </div>
                </div>
              )}

              {selectedLayer.type === 'image' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Lebar', 'Width')}</label>
                    <input type="number" value={selectedLayer.width} onChange={(e) => updateSelected({ width: Math.max(24, Number(e.target.value)) })} className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Tinggi', 'Height')}</label>
                    <input type="number" value={selectedLayer.height} onChange={(e) => updateSelected({ height: Math.max(24, Number(e.target.value)) })} className="w-full px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-500 mb-1">Opacity ({Math.round(selectedLayer.opacity * 100)}%)</label>
                <input type="range" min={0.1} max={1} step={0.05} value={selectedLayer.opacity} onChange={(e) => updateSelected({ opacity: Number(e.target.value) })} className="w-full" />
              </div>
            </div>
          )}

          {/* Background Filter Effects */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 text-xs">
            <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t('Efek & Filter Latar', 'Background Effects')}
            </h2>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">{t('Warna Dasar', 'Base Color')}</span>
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-10 h-6 rounded cursor-pointer" />
            </div>
            <div>
              <label className="flex justify-between text-slate-500"><span>Brightness</span><span className="font-mono tabular-nums">{brightness}%</span></label>
              <input type="range" min={40} max={160} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-slate-500"><span>Contrast</span><span className="font-mono tabular-nums">{contrast}%</span></label>
              <input type="range" min={50} max={160} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-slate-500"><span>Saturation</span><span className="font-mono tabular-nums">{saturation}%</span></label>
              <input type="range" min={0} max={200} value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="flex justify-between text-slate-500"><span>{t('Overlay Gelap', 'Dark Scrim')}</span><span className="font-mono tabular-nums">{scrim}%</span></label>
              <input type="range" min={0} max={90} value={scrim} onChange={(e) => setScrim(Number(e.target.value))} className="w-full" />
            </div>
          </div>
        </div>
      </div>

      <AdSlot placement="toolBottom" />
    </div>
  );
};
