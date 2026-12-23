import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, List, Plus, Trash2 } from 'lucide-react';
import { AdSlot } from '../../components/AdSlot';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';
import {
  deletePlannerItem,
  listPlannerItems,
  savePlannerItem,
  type PlannerItem,
} from '../../lib/storage';
import { PLATFORMS } from '../../lib/tools';

const STATUS_OPTIONS: Array<{ id: PlannerItem['status']; labelId: string; labelEn: string }> = [
  { id: 'idea', labelId: 'Ide', labelEn: 'Idea' },
  { id: 'draft', labelId: 'Draf', labelEn: 'Draft' },
  { id: 'production', labelId: 'Produksi', labelEn: 'Production' },
  { id: 'scheduled', labelId: 'Terjadwal', labelEn: 'Scheduled' },
  { id: 'published', labelId: 'Tayang', labelEn: 'Published' },
];

export const ContentPlannerPage: React.FC = () => {
  const { t, markToolVisited, notify } = useApp();
  const [items, setItems] = useState<PlannerItem[]>([]);
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | PlannerItem['status']>('all');
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<string>('YouTube');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('19:00');
  const [status, setStatus] = useState<PlannerItem['status']>('idea');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    markToolVisited('content-planner');
    listPlannerItems().then(setItems);
  }, [markToolVisited]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: PlannerItem = {
      id: crypto.randomUUID(),
      title: title.trim(),
      platform,
      date,
      time,
      status,
      niche: '',
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    await savePlannerItem(item);
    const refreshed = await listPlannerItems();
    setItems(refreshed);
    setTitle('');
    setNotes('');
    notify(t('Jadwal ditambahkan ke Content Planner.', 'Schedule added to Content Planner.'), 'success');
  };

  const handleStatusChange = async (item: PlannerItem, nextStatus: PlannerItem['status']) => {
    await savePlannerItem({ ...item, status: nextStatus });
    setItems(await listPlannerItems());
  };

  const handleDelete = async (id: string) => {
    await deletePlannerItem(id);
    setItems(await listPlannerItems());
  };

  const filtered = useMemo(
    () => (statusFilter === 'all' ? items : items.filter((i) => i.status === statusFilter)),
    [items, statusFilter]
  );

  // Calendar math
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarCells = useMemo(() => {
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [firstDayOfWeek, daysInMonth]);

  return (
    <div className="space-y-5">
      <SEOHead
        title="Content Planner — Creator Studio AI"
        description={t('Kalender konten dan jadwal produksi lokal untuk kreator.', 'Local content calendar and production planner for creators.')}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Content Planner
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t('Semua jadwal tersimpan aman di browser (IndexedDB).', 'All schedules are stored locally in your browser (IndexedDB).')}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setView('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              view === 'list' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>{t('Daftar', 'List')}</span>
          </button>
          <button
            type="button"
            onClick={() => setView('calendar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              view === 'calendar' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>{t('Kalender', 'Calendar')}</span>
          </button>
        </div>
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('Judul rencana konten...', 'Planned content title...')}
            required
            className="md:col-span-4 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          />
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="md:col-span-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
            {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="md:col-span-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="md:col-span-1 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          <select value={status} onChange={(e) => setStatus(e.target.value as PlannerItem['status'])} className="md:col-span-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
            {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{t(s.labelId, s.labelEn)}</option>)}
          </select>
          <button type="submit" className="md:col-span-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('Catatan singkat (opsional)...', 'Short note (optional)...')}
          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
        />
      </form>

      {view === 'list' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${statusFilter === 'all' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              {t('Semua', 'All')} ({items.length})
            </button>
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${statusFilter === s.id ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {t(s.labelId, s.labelEn)}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              {t('Belum ada rencana konten. Tambahkan jadwal pertama di atas.', 'No planned items yet. Add your first schedule above.')}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3 font-medium">{t('Judul', 'Title')}</th>
                    <th className="py-2 pr-3 font-medium">Platform</th>
                    <th className="py-2 pr-3 font-medium">{t('Tanggal', 'Date')}</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 text-right font-medium">{t('Aksi', 'Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-slate-900 dark:text-slate-100">{item.title}</p>
                        {item.notes && <p className="text-[11px] text-slate-500">{item.notes}</p>}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">{item.platform}</td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {item.date} {item.time}
                      </td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={item.status}
                          onChange={(e) => handleStatusChange(item, e.target.value as PlannerItem['status'])}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[11px]"
                        >
                          {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id}>{t(s.labelId, s.labelEn)}</option>)}
                        </select>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-display text-sm font-semibold">
              {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((day, idx) => {
              if (!day) return <div key={idx} className="min-h-[76px] rounded-lg bg-slate-50/50 dark:bg-slate-950/30" />;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayItems = items.filter((i) => i.date === iso);
              return (
                <div key={idx} className="min-h-[76px] rounded-lg border border-slate-100 dark:border-slate-800 p-1.5 text-[11px]">
                  <div className="font-mono tabular-nums text-slate-500 mb-1">{day}</div>
                  <div className="space-y-0.5">
                    {dayItems.map((it) => (
                      <div key={it.id} className="truncate rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-cyan-300 px-1 py-0.5">
                        {it.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AdSlot placement="toolBottom" />
    </div>
  );
};
