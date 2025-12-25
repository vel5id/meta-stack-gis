import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, RefreshCw, Sparkles, Filter, Zap } from 'lucide-react';
import questsData from '../data/quests.json';
import diagnosticData from '../data/diagnosticQuestions.json';

interface Quest {
    id: string;
    targetSkill: string;
    title: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    xp: number;
    tips: string[];
}

export default function QuestLog() {
    const navigate = useNavigate();
    const [quests, setQuests] = useState<Quest[]>([]);
    const [completedQuests, setCompletedQuests] = useState<string[]>([]);
    const [filter, setFilter] = useState<string>('all');
    const [hasResults, setHasResults] = useState(false);
    const [weakSkills, setWeakSkills] = useState<string[]>([]);

    useEffect(() => {
        // Load diagnostic results
        const savedResults = localStorage.getItem('metastack_diagnostic_results');
        if (savedResults) {
            const results = JSON.parse(savedResults);
            setHasResults(true);

            // Find weak skills (score < 6)
            const weak = Object.entries(results)
                .filter(([_, score]) => (score as number) < 6)
                .map(([skill]) => skill);
            setWeakSkills(weak);

            // Generate recommended quests based on weak skills
            const recommendedQuests = questsData.quests.filter(q =>
                weak.includes(q.targetSkill)
            );

            // Add some random quests if not enough
            if (recommendedQuests.length < 3) {
                const otherQuests = questsData.quests.filter(q =>
                    !weak.includes(q.targetSkill) &&
                    !recommendedQuests.find(r => r.id === q.id)
                );
                const randomQuests = otherQuests.sort(() => Math.random() - 0.5).slice(0, 3 - recommendedQuests.length);
                setQuests([...recommendedQuests, ...randomQuests] as Quest[]);
            } else {
                setQuests(recommendedQuests as Quest[]);
            }
        } else {
            // Show all quests if no diagnostic
            setQuests(questsData.quests.slice(0, 6) as Quest[]);
        }

        // Load completed quests
        const savedCompleted = localStorage.getItem('metastack_completed_quests');
        if (savedCompleted) {
            setCompletedQuests(JSON.parse(savedCompleted));
        }
    }, []);

    const handleCompleteQuest = (questId: string, xp: number) => {
        const newCompleted = [...completedQuests, questId];
        setCompletedQuests(newCompleted);
        localStorage.setItem('metastack_completed_quests', JSON.stringify(newCompleted));

        // Add XP
        const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
        localStorage.setItem('metastack_xp', String(currentXp + xp));
    };

    const handleRefreshQuests = () => {
        const shuffled = [...questsData.quests].sort(() => Math.random() - 0.5);
        const filtered = filter === 'all'
            ? shuffled
            : shuffled.filter(q => q.targetSkill === filter);
        setQuests(filtered.slice(0, 6) as Quest[]);
    };

    const getDifficultyStyles = (difficulty: string) => {
        const diffData = questsData.difficulties[difficulty as keyof typeof questsData.difficulties];
        return {
            color: diffData?.color || '#94a3b8',
            label: diffData?.label || difficulty
        };
    };

    const getSkillInfo = (skill: string) => {
        return diagnosticData.categories[skill as keyof typeof diagnosticData.categories];
    };

    const filteredQuests = filter === 'all'
        ? quests
        : quests.filter(q => q.targetSkill === filter);

    const allSkills = Object.keys(diagnosticData.categories);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        <span className="gradient-text">Квесты</span> развития
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Микро-задания для прокачки мета-навыков
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleRefreshQuests}
                        className="btn-secondary flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Обновить
                    </button>
                </div>
            </div>

            {/* No Diagnostic Warning */}
            {!hasResults && (
                <div className="glass-card p-4 border-l-4 border-yellow-500 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">⚠️</span>
                        <p className="text-slate-300">
                            Пройди диагностику, чтобы получить персональные рекомендации!
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/diagnostic')}
                        className="btn-primary text-sm py-2"
                    >
                        Пройти тест
                    </button>
                </div>
            )}

            {/* Weak Skills Banner */}
            {hasResults && weakSkills.length > 0 && (
                <div className="glass-card p-4 border-l-4 border-cyan-500">
                    <div className="flex items-center gap-3">
                        <Zap className="w-6 h-6 text-cyan-400" />
                        <div>
                            <p className="text-white font-medium">Зоны развития:</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {weakSkills.map(skill => {
                                    const info = getSkillInfo(skill);
                                    return (
                                        <span
                                            key={skill}
                                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                                            style={{
                                                backgroundColor: `${info?.color}20`,
                                                color: info?.color,
                                                border: `1px solid ${info?.color}40`
                                            }}
                                        >
                                            {info?.icon} {info?.name}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filter */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <Filter className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${filter === 'all'
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                >
                    Все
                </button>
                {allSkills.map(skill => {
                    const info = getSkillInfo(skill);
                    return (
                        <button
                            key={skill}
                            onClick={() => setFilter(skill)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex items-center gap-2 ${filter === skill
                                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <span>{info?.icon}</span>
                            {info?.name}
                        </button>
                    );
                })}
            </div>

            {/* Quest Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
                {filteredQuests.map((quest) => {
                    const isCompleted = completedQuests.includes(quest.id);
                    const skillInfo = getSkillInfo(quest.targetSkill);
                    const diffStyles = getDifficultyStyles(quest.difficulty);

                    return (
                        <div
                            key={quest.id}
                            className={`quest-card ${isCompleted ? 'completed' : ''}`}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                                <span
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium"
                                    style={{
                                        backgroundColor: `${skillInfo?.color}20`,
                                        color: skillInfo?.color
                                    }}
                                >
                                    {skillInfo?.icon} {skillInfo?.name}
                                </span>
                                <span
                                    className="text-xs font-medium px-2 py-1 rounded"
                                    style={{ color: diffStyles.color }}
                                >
                                    {diffStyles.label}
                                </span>
                            </div>

                            {/* Title */}
                            <h3 className={`font-semibold text-lg mb-2 ${isCompleted ? 'line-through text-slate-500' : 'text-white'}`}>
                                {quest.title}
                            </h3>

                            {/* Description */}
                            <p className="text-slate-400 text-sm mb-4 leading-relaxed">
                                {quest.description}
                            </p>

                            {/* Tips */}
                            {quest.tips && quest.tips.length > 0 && !isCompleted && (
                                <div className="mb-4 p-3 rounded-lg bg-white/5 border border-white/5">
                                    <p className="text-xs text-slate-500 mb-1">💡 Советы:</p>
                                    <ul className="text-xs text-slate-400 space-y-1">
                                        {quest.tips.map((tip, i) => (
                                            <li key={i}>• {tip}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Footer */}
                            <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-purple-400" />
                                    <span className="text-sm font-medium text-purple-400">+{quest.xp} XP</span>
                                </div>

                                {isCompleted ? (
                                    <div className="flex items-center gap-2 text-green-400">
                                        <Check className="w-5 h-5" />
                                        <span className="text-sm">Выполнено</span>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleCompleteQuest(quest.id, quest.xp)}
                                        className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-cyan-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:to-purple-500/30 text-cyan-400 border border-cyan-500/30 transition-all"
                                    >
                                        Выполнить ✓
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {filteredQuests.length === 0 && (
                <div className="glass-card p-8 text-center">
                    <p className="text-slate-400 mb-4">Нет квестов для выбранной категории</p>
                    <button
                        onClick={() => setFilter('all')}
                        className="btn-secondary"
                    >
                        Показать все
                    </button>
                </div>
            )}

            {/* Stats */}
            <div className="glass-card p-6 flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm">Выполнено квестов</p>
                    <p className="text-3xl font-bold gradient-text">
                        {completedQuests.length} / {questsData.quests.length}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-slate-400 text-sm">Заработано XP (квесты)</p>
                    <p className="text-3xl font-bold text-purple-400">
                        +{questsData.quests
                            .filter(q => completedQuests.includes(q.id))
                            .reduce((sum, q) => sum + q.xp, 0)}
                    </p>
                </div>
            </div>
        </div>
    );
}
