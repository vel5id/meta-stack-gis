import { useState, useEffect } from 'react';
import { Plus, Calendar, ChevronDown, ChevronUp, Trash2, Save, BookOpen } from 'lucide-react';

interface JournalEntry {
    id: string;
    date: string;
    whatWorked: string;
    whatDidnt: string;
    tomorrow: string;
    freeText: string;
}

const prompts = [
    "Что сегодня получилось лучше всего?",
    "Какой момент потребовал максимальной концентрации?",
    "Что бы ты сделал иначе, если бы мог вернуться?",
    "Какую новую стратегию ты попробовал сегодня?",
    "Что тебя отвлекало больше всего?",
    "Какой навык ты хочешь прокачать завтра?"
];

export default function ReflectiveJournal() {
    const [entries, setEntries] = useState<JournalEntry[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
    const [randomPrompt, setRandomPrompt] = useState('');

    const [newEntry, setNewEntry] = useState({
        whatWorked: '',
        whatDidnt: '',
        tomorrow: '',
        freeText: ''
    });

    useEffect(() => {
        // Load entries from localStorage
        const savedEntries = localStorage.getItem('metastack_journal');
        if (savedEntries) {
            setEntries(JSON.parse(savedEntries));
        }

        // Set random prompt
        setRandomPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
    }, []);

    const handleSaveEntry = () => {
        const entry: JournalEntry = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            ...newEntry
        };

        const updatedEntries = [entry, ...entries];
        setEntries(updatedEntries);
        localStorage.setItem('metastack_journal', JSON.stringify(updatedEntries));

        // Add XP for journaling
        const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
        localStorage.setItem('metastack_xp', String(currentXp + 25));

        // Reset form
        setNewEntry({ whatWorked: '', whatDidnt: '', tomorrow: '', freeText: '' });
        setIsCreating(false);
        setRandomPrompt(prompts[Math.floor(Math.random() * prompts.length)]);
    };

    const handleDeleteEntry = (id: string) => {
        const updatedEntries = entries.filter(e => e.id !== id);
        setEntries(updatedEntries);
        localStorage.setItem('metastack_journal', JSON.stringify(updatedEntries));
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTodayEntry = () => {
        const today = new Date().toDateString();
        return entries.find(e => new Date(e.date).toDateString() === today);
    };

    const todayEntry = getTodayEntry();
    const streak = calculateStreak(entries);

    function calculateStreak(entries: JournalEntry[]): number {
        if (entries.length === 0) return 0;

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const sortedEntries = [...entries].sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
        );

        for (let i = 0; i < 30; i++) {
            const checkDate = new Date(today);
            checkDate.setDate(checkDate.getDate() - i);
            const dateStr = checkDate.toDateString();

            const hasEntry = sortedEntries.some(e =>
                new Date(e.date).toDateString() === dateStr
            );

            if (hasEntry) {
                streak++;
            } else if (i > 0) {
                break;
            }
        }

        return streak;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        <span className="gradient-text">Рефлексивный</span> журнал
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Записывай свои мысли, победы и инсайты
                    </p>
                </div>

                {!isCreating && !todayEntry && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="btn-primary flex items-center gap-2 self-start"
                    >
                        <Plus className="w-5 h-5" />
                        Новая запись
                    </button>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{entries.length}</p>
                            <p className="text-xs text-slate-400">Записей</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                            <span className="text-xl">🔥</span>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{streak}</p>
                            <p className="text-xs text-slate-400">Дней подряд</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <span className="text-xl">✨</span>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">+25</p>
                            <p className="text-xs text-slate-400">XP за запись</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">
                                {todayEntry ? '✓' : '—'}
                            </p>
                            <p className="text-xs text-slate-400">Сегодня</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Entry Form */}
            {isCreating && (
                <div className="glass-card p-6 fade-in">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span className="text-2xl">📝</span>
                        Запись на {new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}
                    </h2>

                    {/* Random Prompt */}
                    <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/20">
                        <p className="text-sm text-slate-400 mb-1">💡 Промпт для размышления:</p>
                        <p className="text-lg text-white italic">"{randomPrompt}"</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                ✅ Что получилось сегодня?
                            </label>
                            <textarea
                                value={newEntry.whatWorked}
                                onChange={(e) => setNewEntry({ ...newEntry, whatWorked: e.target.value })}
                                placeholder="Опиши свои победы, даже маленькие..."
                                className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none resize-none"
                                rows={3}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                ❌ Что не получилось или помешало?
                            </label>
                            <textarea
                                value={newEntry.whatDidnt}
                                onChange={(e) => setNewEntry({ ...newEntry, whatDidnt: e.target.value })}
                                placeholder="Будь честен с собой — это для тебя..."
                                className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none resize-none"
                                rows={3}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                🎯 Что сделаю иначе завтра?
                            </label>
                            <textarea
                                value={newEntry.tomorrow}
                                onChange={(e) => setNewEntry({ ...newEntry, tomorrow: e.target.value })}
                                placeholder="Конкретное действие или стратегия..."
                                className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none resize-none"
                                rows={2}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                💭 Свободные мысли (опционально)
                            </label>
                            <textarea
                                value={newEntry.freeText}
                                onChange={(e) => setNewEntry({ ...newEntry, freeText: e.target.value })}
                                placeholder="Любые мысли, идеи, инсайты..."
                                className="w-full p-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:border-cyan-500/50 focus:outline-none resize-none"
                                rows={3}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            onClick={() => setIsCreating(false)}
                            className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                        >
                            Отмена
                        </button>
                        <button
                            onClick={handleSaveEntry}
                            disabled={!newEntry.whatWorked && !newEntry.whatDidnt && !newEntry.tomorrow}
                            className="btn-primary flex items-center gap-2"
                        >
                            <Save className="w-4 h-4" />
                            Сохранить (+25 XP)
                        </button>
                    </div>
                </div>
            )}

            {/* Today's Entry Reminder */}
            {!isCreating && !todayEntry && (
                <div
                    onClick={() => setIsCreating(true)}
                    className="glass-card p-6 border border-dashed border-cyan-500/30 cursor-pointer hover:bg-cyan-500/5 transition-all text-center"
                >
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4">
                        <Plus className="w-8 h-8 text-cyan-400" />
                    </div>
                    <p className="text-slate-300 font-medium">Ты еще не рефлексировал сегодня</p>
                    <p className="text-slate-500 text-sm mt-1">Нажми, чтобы добавить запись и получить +25 XP</p>
                </div>
            )}

            {/* Entries List */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-300">История записей</h2>

                {entries.length === 0 ? (
                    <div className="glass-card p-8 text-center">
                        <p className="text-slate-400">Пока нет записей. Начни свой путь рефлексии!</p>
                    </div>
                ) : (
                    entries.map((entry) => (
                        <div key={entry.id} className="glass-card overflow-hidden">
                            {/* Entry Header */}
                            <button
                                onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                                className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                        <span className="text-lg">📝</span>
                                    </div>
                                    <div className="text-left">
                                        <p className="font-medium text-white capitalize">
                                            {formatDate(entry.date)}
                                        </p>
                                        <p className="text-sm text-slate-500">{formatTime(entry.date)}</p>
                                    </div>
                                </div>
                                {expandedEntry === entry.id
                                    ? <ChevronUp className="w-5 h-5 text-slate-400" />
                                    : <ChevronDown className="w-5 h-5 text-slate-400" />
                                }
                            </button>

                            {/* Entry Content */}
                            {expandedEntry === entry.id && (
                                <div className="px-4 pb-4 border-t border-white/5 pt-4 fade-in">
                                    {entry.whatWorked && (
                                        <div className="mb-4">
                                            <p className="text-sm font-medium text-green-400 mb-1">✅ Что получилось:</p>
                                            <p className="text-slate-300 whitespace-pre-wrap">{entry.whatWorked}</p>
                                        </div>
                                    )}
                                    {entry.whatDidnt && (
                                        <div className="mb-4">
                                            <p className="text-sm font-medium text-red-400 mb-1">❌ Что не получилось:</p>
                                            <p className="text-slate-300 whitespace-pre-wrap">{entry.whatDidnt}</p>
                                        </div>
                                    )}
                                    {entry.tomorrow && (
                                        <div className="mb-4">
                                            <p className="text-sm font-medium text-cyan-400 mb-1">🎯 План на завтра:</p>
                                            <p className="text-slate-300 whitespace-pre-wrap">{entry.tomorrow}</p>
                                        </div>
                                    )}
                                    {entry.freeText && (
                                        <div className="mb-4">
                                            <p className="text-sm font-medium text-purple-400 mb-1">💭 Мысли:</p>
                                            <p className="text-slate-300 whitespace-pre-wrap">{entry.freeText}</p>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => handleDeleteEntry(entry.id)}
                                        className="flex items-center gap-2 text-sm text-red-400/70 hover:text-red-400 transition-colors mt-4"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Удалить запись
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
