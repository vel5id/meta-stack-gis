import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Lock,
    CheckCircle,
    Clock,
    Sparkles,
    ChevronRight,
    AlertCircle,
    Zap
} from 'lucide-react';
import duoChallengesData from '../data/duoChallenges.json';
import diagnosticData from '../data/diagnosticQuestions.json';

interface DuoChallenge {
    id: string;
    title: string;
    description: string;
    icon: string;
    category: string;
    xpReward: number;
    duration: string;
    requiredLevel: number;
    steps: string[];
    tips: string;
}

interface Match {
    peerId: string;
    peerName: string;
    peerAvatar: string;
}

export default function DuoChallenges() {
    const navigate = useNavigate();
    const [matches, setMatches] = useState<Match[]>([]);
    const [selectedPartner, setSelectedPartner] = useState<Match | null>(null);
    const [selectedChallenge, setSelectedChallenge] = useState<DuoChallenge | null>(null);
    const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
    const [level, setLevel] = useState(1);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        // Load matches
        const savedMatches = localStorage.getItem('metastack_matches');
        if (savedMatches) {
            setMatches(JSON.parse(savedMatches));
        }

        // Load level
        const xp = parseInt(localStorage.getItem('metastack_xp') || '0');
        setLevel(Math.floor(xp / 500) + 1);

        // Load completed challenges
        const savedCompleted = localStorage.getItem('metastack_duo_completed');
        if (savedCompleted) {
            setCompletedChallenges(JSON.parse(savedCompleted));
        }
    }, []);

    const handleStartChallenge = (challenge: DuoChallenge) => {
        if (!selectedPartner) return;
        setSelectedChallenge(challenge);
        setShowConfirm(true);
    };

    const handleCompleteChallenge = () => {
        if (!selectedChallenge || !selectedPartner) return;

        // Mark as completed
        const newCompleted = [...completedChallenges, `${selectedChallenge.id}_${selectedPartner.peerId}`];
        setCompletedChallenges(newCompleted);
        localStorage.setItem('metastack_duo_completed', JSON.stringify(newCompleted));

        // Add XP (with multiplier)
        const xpEarned = Math.round(selectedChallenge.xpReward * duoChallengesData.rewards.xpMultiplier);
        const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');

        // First duo bonus
        const isFirstDuo = newCompleted.length === 1;
        const bonusXp = isFirstDuo ? duoChallengesData.rewards.bonusFirstDuo : 0;

        localStorage.setItem('metastack_xp', String(currentXp + xpEarned + bonusXp));

        setShowConfirm(false);
        setSelectedChallenge(null);
    };

    const getCategoryInfo = (category: string) => {
        return diagnosticData.categories[category as keyof typeof diagnosticData.categories] || {
            name: category,
            color: '#6b7280',
            icon: '📌'
        };
    };

    const isUnlocked = (requiredLevel: number) => level >= requiredLevel;

    const isCompleted = (challengeId: string, partnerId: string) =>
        completedChallenges.includes(`${challengeId}_${partnerId}`);

    // No matches state
    if (matches.length === 0) {
        return (
            <div className="max-w-2xl mx-auto text-center">
                <div className="glass-card p-8">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center mx-auto mb-6">
                        <Users className="w-12 h-12 text-white" />
                    </div>

                    <h1 className="text-3xl font-bold gradient-text mb-4">
                        Duo Challenges
                    </h1>

                    <p className="text-slate-400 mb-6">
                        Для совместных миссий нужен партнер!<br />
                        Найди напарника в Co-op Mode
                    </p>

                    <button
                        onClick={() => navigate('/coop')}
                        className="btn-primary"
                    >
                        Найти партнера
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Confirm Modal */}
            {showConfirm && selectedChallenge && selectedPartner && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="glass-card p-6 max-w-md mx-4 fade-in">
                        <div className="text-center mb-6">
                            <div className="text-5xl mb-4">{selectedChallenge.icon}</div>
                            <h2 className="text-xl font-bold text-white mb-2">{selectedChallenge.title}</h2>
                            <p className="text-slate-400 text-sm">с {selectedPartner.peerName}</p>
                        </div>

                        <div className="space-y-4 mb-6">
                            <p className="text-sm font-medium text-slate-300">Шаги выполнения:</p>
                            {selectedChallenge.steps.map((step, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 text-sm text-cyan-400">
                                        {i + 1}
                                    </div>
                                    <p className="text-sm text-slate-300">{step}</p>
                                </div>
                            ))}
                        </div>

                        <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20 mb-6">
                            <p className="text-sm text-yellow-400">💡 {selectedChallenge.tips}</p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="flex-1 py-3 text-slate-400 hover:text-white transition-colors"
                            >
                                Отмена
                            </button>
                            <button
                                onClick={handleCompleteChallenge}
                                className="flex-1 btn-primary flex items-center justify-center gap-2"
                            >
                                <CheckCircle className="w-5 h-5" />
                                Выполнено!
                            </button>
                        </div>

                        <div className="text-center mt-4">
                            <span className="text-purple-400 font-medium">
                                +{Math.round(selectedChallenge.xpReward * duoChallengesData.rewards.xpMultiplier)} XP
                            </span>
                            <span className="text-slate-500 text-sm ml-2">(x1.5 за Duo)</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        <span className="gradient-text">Duo</span> Challenges
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Совместные миссии — XP x1.5!
                    </p>
                </div>

                <div className="glass-card px-4 py-2">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-purple-400" />
                        <span className="text-white font-medium">
                            {completedChallenges.length} выполнено
                        </span>
                    </div>
                </div>
            </div>

            {/* Academic Banner */}
            <div className="glass-card p-4 border-l-4 border-orange-500">
                <div className="flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
                    <div>
                        <p className="text-white font-medium">Почему Duo?</p>
                        <p className="text-slate-400 text-sm mt-1">
                            Совместные миссии развивают <span className="text-cyan-400">коммуникативные навыки</span> и
                            создают социальное обязательство, снижающее прокрастинацию.
                            XP-множитель x1.5 стимулирует коллаборативное обучение.
                        </p>
                    </div>
                </div>
            </div>

            {/* Partner Selection */}
            <div className="glass-card p-4">
                <p className="text-sm font-medium text-slate-400 mb-3">Выбери партнера:</p>
                <div className="flex flex-wrap gap-2">
                    {matches.map((match) => (
                        <button
                            key={match.peerId}
                            onClick={() => setSelectedPartner(match)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${selectedPartner?.peerId === match.peerId
                                    ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 border-2 border-pink-500'
                                    : 'bg-white/5 border border-white/10 hover:border-pink-500/50'
                                }`}
                        >
                            <span className="text-2xl">{match.peerAvatar}</span>
                            <span className="text-white font-medium">{match.peerName}</span>
                        </button>
                    ))}
                </div>
                {!selectedPartner && (
                    <p className="text-xs text-slate-500 mt-2">Выбери партнера для разблокировки миссий</p>
                )}
            </div>

            {/* Challenges Grid */}
            <div className="grid gap-4 md:grid-cols-2">
                {(duoChallengesData.challenges as DuoChallenge[]).map((challenge) => {
                    const categoryInfo = getCategoryInfo(challenge.category);
                    const unlocked = isUnlocked(challenge.requiredLevel);
                    const completed = selectedPartner ? isCompleted(challenge.id, selectedPartner.peerId) : false;

                    return (
                        <div
                            key={challenge.id}
                            className={`glass-card p-5 transition-all ${!unlocked ? 'opacity-50' :
                                    completed ? 'border-2 border-green-500/50' :
                                        'hover:border-orange-500/50'
                                }`}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="text-4xl">{challenge.icon}</div>
                                    <div>
                                        <h3 className="font-bold text-white">{challenge.title}</h3>
                                        <div
                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs mt-1"
                                            style={{
                                                backgroundColor: `${categoryInfo.color}20`,
                                                color: categoryInfo.color
                                            }}
                                        >
                                            {categoryInfo.name}
                                        </div>
                                    </div>
                                </div>

                                {completed && (
                                    <div className="flex items-center gap-1 text-green-400">
                                        <CheckCircle className="w-5 h-5" />
                                    </div>
                                )}

                                {!unlocked && (
                                    <div className="flex items-center gap-1 text-slate-500">
                                        <Lock className="w-4 h-4" />
                                        <span className="text-xs">Lv.{challenge.requiredLevel}</span>
                                    </div>
                                )}
                            </div>

                            {/* Description */}
                            <p className="text-sm text-slate-400 mb-4">{challenge.description}</p>

                            {/* Meta */}
                            <div className="flex items-center gap-4 mb-4 text-sm">
                                <div className="flex items-center gap-1 text-slate-500">
                                    <Clock className="w-4 h-4" />
                                    {challenge.duration}
                                </div>
                                <div className="flex items-center gap-1 text-purple-400">
                                    <Zap className="w-4 h-4" />
                                    +{Math.round(challenge.xpReward * 1.5)} XP
                                </div>
                            </div>

                            {/* Action */}
                            <button
                                onClick={() => handleStartChallenge(challenge)}
                                disabled={!unlocked || !selectedPartner || completed}
                                className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${completed
                                        ? 'bg-green-500/20 text-green-400'
                                        : unlocked && selectedPartner
                                            ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90'
                                            : 'bg-white/5 text-slate-500 cursor-not-allowed'
                                    }`}
                            >
                                {completed ? (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Выполнено
                                    </>
                                ) : !unlocked ? (
                                    <>
                                        <Lock className="w-5 h-5" />
                                        Требуется Level {challenge.requiredLevel}
                                    </>
                                ) : !selectedPartner ? (
                                    'Выбери партнера'
                                ) : (
                                    <>
                                        Начать миссию
                                        <ChevronRight className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Bonus Info */}
            <div className="glass-card p-4 text-center">
                <p className="text-slate-400 text-sm">
                    🎁 Первая Duo-миссия дает бонус <span className="text-purple-400 font-medium">+100 XP</span>
                </p>
            </div>
        </div>
    );
}
