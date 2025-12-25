import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer,
    Tooltip
} from 'recharts';
import { ArrowRight, Target, TrendingUp, Award, Sparkles } from 'lucide-react';
import diagnosticData from '../data/diagnosticQuestions.json';

interface SkillScore {
    skill: string;
    skillRu: string;
    score: number;
    fullMark: number;
    icon: string;
    color: string;
}

export default function Dashboard() {
    const navigate = useNavigate();
    const [scores, setScores] = useState<SkillScore[]>([]);
    const [hasResults, setHasResults] = useState(false);
    const [completedQuests, setCompletedQuests] = useState(0);
    const [journalEntries, setJournalEntries] = useState(0);
    const [archetype, setArchetype] = useState<string | null>(null);

    const archetypeInfo: Record<string, { name: string; icon: string; description: string; color: string }> = {
        analyst: { name: 'Аналитик', icon: '🧠', description: 'Глубокий критик с сильной рефлексией', color: '#a855f7' },
        communicator: { name: 'Коммуникатор', icon: '💬', description: 'Отличные навыки общения и адаптации', color: '#06b6d4' },
        executor: { name: 'Исполнитель', icon: '🎯', description: 'Высокая дисциплина и концентрация', color: '#22c55e' },
        innovator: { name: 'Инноватор', icon: '💡', description: 'Гибкий и творческий подход', color: '#f59e0b' },
        balanced: { name: 'Универсал', icon: '⚖️', description: 'Сбалансированный профиль навыков', color: '#3b82f6' }
    };

    useEffect(() => {
        // Load diagnostic results
        const savedResults = localStorage.getItem('metastack_diagnostic_results');
        if (savedResults) {
            const results = JSON.parse(savedResults);
            const formattedScores = Object.entries(results).map(([key, value]) => {
                const category = diagnosticData.categories[key as keyof typeof diagnosticData.categories];
                return {
                    skill: key,
                    skillRu: category?.name || key,
                    score: value as number,
                    fullMark: 10,
                    icon: category?.icon || '📊',
                    color: category?.color || '#06b6d4'
                };
            });
            setScores(formattedScores);
            setHasResults(true);
        }

        // Load archetype
        const savedArchetype = localStorage.getItem('metastack_archetype');
        if (savedArchetype) {
            setArchetype(savedArchetype);
        }

        // Load completed quests count
        const savedQuests = localStorage.getItem('metastack_completed_quests');
        if (savedQuests) {
            setCompletedQuests(JSON.parse(savedQuests).length);
        }

        // Load journal entries count
        const savedJournal = localStorage.getItem('metastack_journal');
        if (savedJournal) {
            setJournalEntries(JSON.parse(savedJournal).length);
        }
    }, []);

    const getScoreStatus = (score: number) => {
        if (score < 4) return { label: 'Требует внимания', class: 'text-red-400' };
        if (score < 7) return { label: 'Развивается', class: 'text-yellow-400' };
        return { label: 'Сильная сторона', class: 'text-green-400' };
    };

    const weakestSkill = scores.length > 0
        ? scores.reduce((prev, curr) => prev.score < curr.score ? prev : curr)
        : null;

    return (
        <div className="space-y-6 stagger-children">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl lg:text-4xl font-bold">
                        <span className="gradient-text">Meta-Stack</span> Dashboard
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Твой профиль мета-навыков ГИС-специалиста
                    </p>
                </div>

                {!hasResults && (
                    <button
                        onClick={() => navigate('/diagnostic')}
                        className="btn-primary flex items-center gap-2 self-start"
                    >
                        <Target className="w-5 h-5" />
                        Пройти диагностику
                        <ArrowRight className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass-card p-4 lg:p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                            <Target className="w-6 h-6 text-cyan-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{scores.length}</p>
                            <p className="text-sm text-slate-400">Навыков</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 lg:p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                            <Award className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{completedQuests}</p>
                            <p className="text-sm text-slate-400">Квестов</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 lg:p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{journalEntries}</p>
                            <p className="text-sm text-slate-400">Записей</p>
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 lg:p-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">
                                {hasResults ? Math.round(scores.reduce((a, b) => a + b.score, 0) / scores.length * 10) : 0}%
                            </p>
                            <p className="text-sm text-slate-400">Общий балл</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Archetype Card */}
            {archetype && archetypeInfo[archetype] && (
                <div
                    className="glass-card p-4 lg:p-6"
                    style={{ borderLeft: `4px solid ${archetypeInfo[archetype].color}` }}
                >
                    <div className="flex items-center gap-4">
                        <div
                            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                            style={{
                                background: `linear-gradient(135deg, ${archetypeInfo[archetype].color}40, ${archetypeInfo[archetype].color}20)`
                            }}
                        >
                            {archetypeInfo[archetype].icon}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-slate-400">Твой архетип</p>
                            <h3
                                className="text-xl font-bold"
                                style={{ color: archetypeInfo[archetype].color }}
                            >
                                {archetypeInfo[archetype].name}
                            </h3>
                            <p className="text-sm text-slate-400 mt-1">
                                {archetypeInfo[archetype].description}
                            </p>
                        </div>
                        <div className="text-right hidden lg:block">
                            <p className="text-xs text-slate-500">Баланс навыков</p>
                            <p className="text-sm text-slate-400">
                                Система учитывает антикорреляции между навыками
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Radar Chart */}
                <div className="glass-card p-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span className="text-2xl">🎯</span>
                        Колесо компетенций
                    </h2>

                    {hasResults ? (
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart data={scores}>
                                    <PolarGrid
                                        stroke="rgba(148, 163, 184, 0.2)"
                                        strokeDasharray="3 3"
                                    />
                                    <PolarAngleAxis
                                        dataKey="skillRu"
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    />
                                    <PolarRadiusAxis
                                        angle={30}
                                        domain={[0, 10]}
                                        tick={{ fill: '#64748b', fontSize: 10 }}
                                    />
                                    <Radar
                                        name="Твой профиль"
                                        dataKey="score"
                                        stroke="#06b6d4"
                                        fill="url(#radarGradient)"
                                        fillOpacity={0.5}
                                        strokeWidth={2}
                                    />
                                    <defs>
                                        <linearGradient id="radarGradient" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.8} />
                                            <stop offset="100%" stopColor="#a855f7" stopOpacity={0.4} />
                                        </linearGradient>
                                    </defs>
                                    <Tooltip
                                        contentStyle={{
                                            background: '#1e293b',
                                            border: '1px solid rgba(6, 182, 212, 0.3)',
                                            borderRadius: '12px'
                                        }}
                                        labelStyle={{ color: '#f1f5f9' }}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-80 flex flex-col items-center justify-center text-center">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mb-4 floating">
                                <Target className="w-12 h-12 text-cyan-400" />
                            </div>
                            <p className="text-slate-400 mb-4">
                                Пройди диагностику, чтобы увидеть свой профиль навыков
                            </p>
                            <button
                                onClick={() => navigate('/diagnostic')}
                                className="btn-secondary"
                            >
                                Начать тестирование
                            </button>
                        </div>
                    )}
                </div>

                {/* Skills Breakdown */}
                <div className="glass-card p-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                        <span className="text-2xl">📊</span>
                        Детализация навыков
                    </h2>

                    {hasResults ? (
                        <div className="space-y-4">
                            {scores.map((skill) => {
                                const status = getScoreStatus(skill.score);
                                return (
                                    <div key={skill.skill} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg">{skill.icon}</span>
                                                <span className="font-medium text-slate-200">{skill.skillRu}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`text-sm ${status.class}`}>{status.label}</span>
                                                <span className="font-bold text-white">{skill.score}/10</span>
                                            </div>
                                        </div>
                                        <div className="skill-meter">
                                            <div
                                                className={`skill-meter-fill ${skill.score < 4 ? 'low' : skill.score < 7 ? 'medium' : 'high'}`}
                                                style={{ width: `${skill.score * 10}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {Object.entries(diagnosticData.categories).map(([key, cat]) => (
                                <div key={key} className="space-y-2 opacity-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-lg">{cat.icon}</span>
                                            <span className="font-medium text-slate-400">{cat.name}</span>
                                        </div>
                                        <span className="text-slate-600">—/10</span>
                                    </div>
                                    <div className="skill-meter">
                                        <div className="skill-meter-fill" style={{ width: '0%' }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Recommendation Banner */}
            {hasResults && weakestSkill && (
                <div className="glass-card p-6 border-l-4 border-cyan-500">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                <span className="text-2xl">💡</span>
                                Рекомендация на сегодня
                            </h3>
                            <p className="text-slate-400 mt-1">
                                Твоя зона развития: <span className="text-cyan-400 font-medium">{weakestSkill.skillRu}</span> ({weakestSkill.score}/10).
                                Выполни квест для прокачки этого навыка!
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/quests')}
                            className="btn-primary flex items-center gap-2 self-start whitespace-nowrap"
                        >
                            Перейти к квестам
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
