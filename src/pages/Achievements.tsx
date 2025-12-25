import { useState, useEffect } from 'react';
import { Trophy, Lock, Sparkles, Star } from 'lucide-react';
import achievementsData from '../data/achievements.json';

interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    condition: string;
    xpReward: number;
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

export default function Achievements() {
    const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
    const [newlyUnlocked, setNewlyUnlocked] = useState<string | null>(null);

    useEffect(() => {
        checkAchievements();
    }, []);

    const checkAchievements = () => {
        const unlocked: string[] = [];

        // Check diagnostic complete
        const diagnosticResults = localStorage.getItem('metastack_diagnostic_results');
        if (diagnosticResults) {
            unlocked.push('first_step');

            // Check all skills above 5
            const results = JSON.parse(diagnosticResults);
            const allAbove5 = Object.values(results).every((v) => (v as number) >= 5);
            if (allAbove5) unlocked.push('all_skills_balanced');
        }

        // Check quests
        const completedQuests = JSON.parse(localStorage.getItem('metastack_completed_quests') || '[]');
        if (completedQuests.length >= 3) unlocked.push('quest_beginner');
        if (completedQuests.length >= 10) unlocked.push('quest_master');

        // Check journal
        const journalEntries = JSON.parse(localStorage.getItem('metastack_journal') || '[]');
        if (journalEntries.length >= 5) unlocked.push('reflector');

        // Check night owl
        const hasNightEntry = journalEntries.some((e: { date: string }) => {
            const hour = new Date(e.date).getHours();
            return hour >= 23 || hour < 5;
        });
        if (hasNightEntry) unlocked.push('night_owl');

        // Check streak
        const streak = calculateStreak(journalEntries);
        if (streak >= 3) unlocked.push('streak_3');
        if (streak >= 7) unlocked.push('streak_7');

        // Check quiz
        const quizComplete = localStorage.getItem('metastack_quiz_complete');
        if (quizComplete) unlocked.push('quiz_starter');
        const quizPerfect = localStorage.getItem('metastack_quiz_perfect');
        if (quizPerfect) unlocked.push('quiz_perfect');

        // Check pomodoro
        const pomodoroCount = parseInt(localStorage.getItem('metastack_pomodoro_count') || '0');
        if (pomodoroCount >= 5) unlocked.push('focus_master');

        // Check level
        const xp = parseInt(localStorage.getItem('metastack_xp') || '0');
        const level = Math.floor(xp / 500) + 1;
        if (level >= 5) unlocked.push('level_5');

        // Save unlocked achievements
        const previouslyUnlocked = JSON.parse(localStorage.getItem('metastack_achievements') || '[]');
        const newUnlocked = unlocked.filter(a => !previouslyUnlocked.includes(a));

        if (newUnlocked.length > 0) {
            setNewlyUnlocked(newUnlocked[0]);

            // Award XP for new achievements
            const achievement = achievementsData.achievements.find(a => a.id === newUnlocked[0]);
            if (achievement) {
                const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
                localStorage.setItem('metastack_xp', String(currentXp + achievement.xpReward));
            }

            setTimeout(() => setNewlyUnlocked(null), 3000);
        }

        localStorage.setItem('metastack_achievements', JSON.stringify(unlocked));
        setUnlockedAchievements(unlocked);
    };

    const calculateStreak = (entries: { date: string }[]): number => {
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
    };

    const getRarityStyles = (rarity: string) => {
        const colors = achievementsData.rarityColors[rarity as keyof typeof achievementsData.rarityColors];
        return colors || achievementsData.rarityColors.common;
    };

    const totalXpEarned = achievementsData.achievements
        .filter(a => unlockedAchievements.includes(a.id))
        .reduce((sum, a) => sum + a.xpReward, 0);

    return (
        <div className="space-y-6">
            {/* New Achievement Toast */}
            {newlyUnlocked && (
                <div className="fixed top-20 right-4 z-50 glass-card p-4 border-2 border-yellow-500 animate-bounce">
                    <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 text-yellow-400" />
                        <div>
                            <p className="text-yellow-400 font-bold">Новое достижение!</p>
                            <p className="text-white">
                                {achievementsData.achievements.find(a => a.id === newlyUnlocked)?.title}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        <span className="gradient-text">Достижения</span>
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Собирай бейджи и зарабатывай бонусный XP
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="glass-card px-4 py-2">
                        <div className="flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-yellow-400" />
                            <span className="text-white font-bold">
                                {unlockedAchievements.length} / {achievementsData.achievements.length}
                            </span>
                        </div>
                    </div>
                    <div className="glass-card px-4 py-2">
                        <div className="flex items-center gap-2">
                            <Star className="w-5 h-5 text-purple-400" />
                            <span className="text-purple-400 font-bold">+{totalXpEarned} XP</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress */}
            <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-slate-400">Прогресс коллекции</span>
                    <span className="text-white font-medium">
                        {Math.round((unlockedAchievements.length / achievementsData.achievements.length) * 100)}%
                    </span>
                </div>
                <div className="progress-bar h-3">
                    <div
                        className="progress-fill"
                        style={{ width: `${(unlockedAchievements.length / achievementsData.achievements.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Achievements Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {achievementsData.achievements.map((achievement) => {
                    const isUnlocked = unlockedAchievements.includes(achievement.id);
                    const rarityStyles = getRarityStyles(achievement.rarity);

                    return (
                        <div
                            key={achievement.id}
                            className={`relative glass-card p-4 text-center transition-all duration-300 ${isUnlocked
                                    ? 'border-2 hover:scale-105'
                                    : 'opacity-50 grayscale'
                                }`}
                            style={{
                                borderColor: isUnlocked ? rarityStyles.border : 'transparent'
                            }}
                        >
                            {/* Rarity Badge */}
                            <div
                                className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-xs font-medium"
                                style={{
                                    backgroundColor: rarityStyles.bg,
                                    color: 'white'
                                }}
                            >
                                {achievementsData.rarityColors[achievement.rarity as keyof typeof achievementsData.rarityColors]?.label}
                            </div>

                            {/* Icon */}
                            <div className={`text-5xl mb-3 ${isUnlocked ? '' : 'opacity-30'}`}>
                                {isUnlocked ? achievement.icon : <Lock className="w-12 h-12 mx-auto text-slate-600" />}
                            </div>

                            {/* Title */}
                            <h3 className={`font-bold mb-1 ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
                                {achievement.title}
                            </h3>

                            {/* Description */}
                            <p className="text-xs text-slate-400 mb-3">
                                {achievement.description}
                            </p>

                            {/* XP Reward */}
                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${isUnlocked
                                    ? 'bg-purple-500/20 text-purple-400'
                                    : 'bg-slate-800 text-slate-500'
                                }`}>
                                <Sparkles className="w-3 h-3" />
                                +{achievement.xpReward} XP
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="glass-card p-4">
                <h3 className="text-sm font-medium text-slate-400 mb-3">Редкость достижений:</h3>
                <div className="flex flex-wrap gap-3">
                    {Object.entries(achievementsData.rarityColors).map(([key, value]) => (
                        <div
                            key={key}
                            className="flex items-center gap-2 px-3 py-1 rounded-full text-sm"
                            style={{ backgroundColor: value.bg, color: 'white' }}
                        >
                            {value.label}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
