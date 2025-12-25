import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    ResponsiveContainer
} from 'recharts';
import {
    Heart,
    X,
    MessageCircle,
    Users,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    Send,
    Filter,
    Zap
} from 'lucide-react';
import peerData from '../data/peerProfiles.json';
import diagnosticData from '../data/diagnosticQuestions.json';

interface PeerProfile {
    id: string;
    name: string;
    avatar: string;
    level: number;
    archetype: string;
    faculty: string;
    specialization: string;
    skills: Record<string, number>;
    interests: string[];
    status: string;
    statusText: string;
    bio: string;
}

interface Match {
    peerId: string;
    peerName: string;
    peerAvatar: string;
    peerArchetype?: string;
    matchScore: number;
    matchReason: string;
    timestamp: string;
}

export default function CoopMode() {
    const navigate = useNavigate();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [matches, setMatches] = useState<Match[]>([]);
    const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
    const [showMatchPopup, setShowMatchPopup] = useState(false);
    const [lastMatch, setLastMatch] = useState<Match | null>(null);
    const [mySkills, setMySkills] = useState<Record<string, number>>({});
    const [hasProfile, setHasProfile] = useState(false);
    const [viewMode, setViewMode] = useState<'swipe' | 'matches'>('swipe');
    const [filterStatus, setFilterStatus] = useState<string>('all');

    // Load user's skills and matches
    useEffect(() => {
        const savedResults = localStorage.getItem('metastack_diagnostic_results');
        if (savedResults) {
            setMySkills(JSON.parse(savedResults));
            setHasProfile(true);
        }

        const savedMatches = localStorage.getItem('metastack_matches');
        if (savedMatches) {
            setMatches(JSON.parse(savedMatches));
        }
    }, []);

    // Calculate complementarity score
    const calculateMatchScore = (peer: PeerProfile): { score: number; reason: string } => {
        if (!hasProfile) return { score: 50, reason: 'Пройди диагностику для точного матчинга' };

        let complementScore = 0;
        let myWeakest = { skill: '', value: 10 };
        let peerStrongest = { skill: '', value: 0 };

        // Find complementary skills
        Object.entries(mySkills).forEach(([skill, myValue]) => {
            const peerValue = peer.skills[skill] || 5;

            // If I'm weak and they're strong = good match
            if (myValue < 5 && peerValue >= 7) {
                complementScore += (peerValue - myValue) * 10;
            }
            // If they're weak and I'm strong = I can help
            if (peerValue < 5 && myValue >= 7) {
                complementScore += (myValue - peerValue) * 5;
            }

            if (myValue < myWeakest.value) {
                myWeakest = { skill, value: myValue };
            }
            if (peerValue > peerStrongest.value) {
                peerStrongest = { skill, value: peerValue };
            }
        });

        // Normalize to 0-100
        const normalizedScore = Math.min(100, Math.round(complementScore + 30));

        // Generate reason
        const skillName = diagnosticData.categories[myWeakest.skill as keyof typeof diagnosticData.categories]?.name || myWeakest.skill;
        const peerSkillName = diagnosticData.categories[peerStrongest.skill as keyof typeof diagnosticData.categories]?.name || peerStrongest.skill;

        let reason = '';
        if (normalizedScore >= 80) {
            reason = `🔥 Идеальный тандем! ${peer.name} силён в "${peerSkillName}" — твоя зона роста.`;
        } else if (normalizedScore >= 60) {
            reason = `✨ Хорошее дополнение навыков. Вместе закроете больше задач.`;
        } else {
            reason = `📚 Схожие профили. Можете обмениваться опытом.`;
        }

        return { score: normalizedScore, reason };
    };

    // Get filtered and sorted peers
    const sortedPeers = useMemo(() => {
        let filtered = [...peerData.mockUsers] as PeerProfile[];

        // Filter by status
        if (filterStatus !== 'all') {
            filtered = filtered.filter(p => p.status === filterStatus);
        }

        // Sort by match score
        return filtered.map(peer => ({
            ...peer,
            matchData: calculateMatchScore(peer)
        })).sort((a, b) => b.matchData.score - a.matchData.score);
    }, [mySkills, hasProfile, filterStatus]);

    const currentPeer = sortedPeers[currentIndex];

    const handleSwipe = (direction: 'left' | 'right') => {
        setSwipeDirection(direction);

        if (direction === 'right' && currentPeer) {
            // Create match
            const newMatch: Match = {
                peerId: currentPeer.id,
                peerName: currentPeer.name,
                peerAvatar: currentPeer.avatar,
                matchScore: currentPeer.matchData.score,
                matchReason: currentPeer.matchData.reason,
                timestamp: new Date().toISOString()
            };

            const updatedMatches = [...matches, newMatch];
            setMatches(updatedMatches);
            localStorage.setItem('metastack_matches', JSON.stringify(updatedMatches));

            // Add XP
            const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
            localStorage.setItem('metastack_xp', String(currentXp + 15));

            // Show popup
            setLastMatch(newMatch);
            setShowMatchPopup(true);
            setTimeout(() => setShowMatchPopup(false), 2500);
        }

        // Move to next peer
        setTimeout(() => {
            setSwipeDirection(null);
            if (currentIndex < sortedPeers.length - 1) {
                setCurrentIndex(currentIndex + 1);
            } else {
                setCurrentIndex(0); // Loop back
            }
        }, 300);
    };

    const prepareRadarData = (skills: Record<string, number>) => {
        return Object.entries(skills).map(([key, value]) => ({
            skill: diagnosticData.categories[key as keyof typeof diagnosticData.categories]?.name || key,
            value,
            fullMark: 10
        }));
    };

    // No profile state
    if (!hasProfile) {
        return (
            <div className="max-w-2xl mx-auto text-center">
                <div className="glass-card p-8">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center mx-auto mb-6 floating">
                        <Users className="w-12 h-12 text-white" />
                    </div>

                    <h1 className="text-3xl font-bold gradient-text mb-4">
                        Co-op Mode
                    </h1>

                    <p className="text-slate-400 mb-6">
                        Для поиска партнера нужен твой профиль навыков.<br />
                        Пройди диагностику, чтобы система могла подобрать идеального напарника!
                    </p>

                    <button
                        onClick={() => navigate('/diagnostic')}
                        className="btn-primary"
                    >
                        Пройти диагностику
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Match Popup */}
            {showMatchPopup && lastMatch && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm fade-in">
                    <div className="glass-card p-8 text-center max-w-md mx-4 border-2 border-pink-500">
                        <div className="text-6xl mb-4">🎉</div>
                        <h2 className="text-2xl font-bold text-pink-400 mb-2">Новый матч!</h2>
                        <p className="text-4xl mb-2">{lastMatch.peerAvatar}</p>
                        <p className="text-xl text-white mb-2">{lastMatch.peerName}</p>
                        <p className="text-slate-400 text-sm">{lastMatch.matchReason}</p>
                        <div className="mt-4 flex items-center justify-center gap-2">
                            <Sparkles className="w-5 h-5 text-purple-400" />
                            <span className="text-purple-400 font-medium">+15 XP</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        <span className="gradient-text">Co-op</span> Mode
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Найди напарника для взаимного обучения
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode('swipe')}
                        className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${viewMode === 'swipe'
                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                            : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        <Users className="w-4 h-4" />
                        Поиск
                    </button>
                    <button
                        onClick={() => setViewMode('matches')}
                        className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${viewMode === 'matches'
                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                            : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        <Heart className="w-4 h-4" />
                        Матчи ({matches.length})
                    </button>
                </div>
            </div>

            {/* Academic Banner */}
            <div className="glass-card p-4 border-l-4 border-purple-500">
                <div className="flex items-start gap-3">
                    <Zap className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                    <div>
                        <p className="text-white font-medium">Система комплементарного нетворкинга</p>
                        <p className="text-slate-400 text-sm mt-1">
                            Алгоритм подбирает партнеров на основе <span className="text-cyan-400">взаимодополняемости навыков</span> —
                            ты получаешь помощь в зонах роста, партнер — в своих. Это реализация Peer-to-Peer Learning.
                        </p>
                    </div>
                </div>
            </div>

            {viewMode === 'swipe' ? (
                <>
                    {/* Filter */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        <Filter className="w-4 h-4 text-slate-500 flex-shrink-0" />
                        <button
                            onClick={() => setFilterStatus('all')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${filterStatus === 'all'
                                ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                                : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            Все
                        </button>
                        {Object.entries(peerData.statuses).map(([key, value]) => (
                            <button
                                key={key}
                                onClick={() => setFilterStatus(key)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${filterStatus === key
                                    ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                                    : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {value.label}
                            </button>
                        ))}
                    </div>

                    {/* Swipe Card */}
                    {currentPeer && (
                        <div className="max-w-md mx-auto">
                            <div
                                className={`glass-card overflow-hidden transition-all duration-300 ${swipeDirection === 'left' ? 'transform -translate-x-full opacity-0 rotate-[-10deg]' :
                                    swipeDirection === 'right' ? 'transform translate-x-full opacity-0 rotate-[10deg]' : ''
                                    }`}
                            >
                                {/* Header */}
                                <div className="p-6 bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-b border-white/5">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="text-5xl">{currentPeer.avatar}</div>
                                            <div>
                                                <h2 className="text-xl font-bold text-white">{currentPeer.name}</h2>
                                                <p className="text-sm text-slate-400">{currentPeer.specialization}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-xs text-purple-400">Level {currentPeer.level}</span>
                                                    <span className="text-slate-600">•</span>
                                                    <span className="text-xs text-slate-500">{currentPeer.faculty}</span>
                                                </div>
                                                {/* Archetype Badge */}
                                                {currentPeer.archetype && peerData.archetypes[currentPeer.archetype as keyof typeof peerData.archetypes] && (
                                                    <div
                                                        className="archetype-badge mt-2"
                                                        style={{
                                                            backgroundColor: `${peerData.archetypes[currentPeer.archetype as keyof typeof peerData.archetypes].color}20`,
                                                            color: peerData.archetypes[currentPeer.archetype as keyof typeof peerData.archetypes].color
                                                        }}
                                                    >
                                                        <span>{peerData.archetypes[currentPeer.archetype as keyof typeof peerData.archetypes].icon}</span>
                                                        <span>{peerData.archetypes[currentPeer.archetype as keyof typeof peerData.archetypes].name}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Match Score */}
                                        <div className="text-center">
                                            <div
                                                className={`text-3xl font-bold ${currentPeer.matchData.score >= 80 ? 'text-pink-400' :
                                                    currentPeer.matchData.score >= 60 ? 'text-purple-400' : 'text-slate-400'
                                                    }`}
                                            >
                                                {currentPeer.matchData.score}%
                                            </div>
                                            <p className="text-xs text-slate-500">совместимость</p>
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div
                                        className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm"
                                        style={{
                                            backgroundColor: `${peerData.statuses[currentPeer.status as keyof typeof peerData.statuses]?.color}20`,
                                            color: peerData.statuses[currentPeer.status as keyof typeof peerData.statuses]?.color
                                        }}
                                    >
                                        {currentPeer.statusText}
                                    </div>
                                </div>

                                {/* Radar Chart */}
                                <div className="p-4">
                                    <p className="text-sm text-slate-400 mb-2 text-center">Профиль навыков</p>
                                    <div className="h-48">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RadarChart data={prepareRadarData(currentPeer.skills)}>
                                                <PolarGrid stroke="rgba(148, 163, 184, 0.2)" />
                                                <PolarAngleAxis
                                                    dataKey="skill"
                                                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                                                />
                                                <Radar
                                                    name="Навыки"
                                                    dataKey="value"
                                                    stroke="#ec4899"
                                                    fill="url(#peerGradient)"
                                                    fillOpacity={0.5}
                                                />
                                                <defs>
                                                    <linearGradient id="peerGradient" x1="0" y1="0" x2="1" y2="1">
                                                        <stop offset="0%" stopColor="#ec4899" stopOpacity={0.8} />
                                                        <stop offset="100%" stopColor="#a855f7" stopOpacity={0.4} />
                                                    </linearGradient>
                                                </defs>
                                            </RadarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Interests */}
                                <div className="px-6 pb-4">
                                    <p className="text-sm text-slate-400 mb-2">Интересы</p>
                                    <div className="flex flex-wrap gap-2">
                                        {currentPeer.interests.map((interest, i) => (
                                            <span
                                                key={i}
                                                className="px-3 py-1 rounded-full text-sm bg-white/5 text-slate-300 border border-white/10"
                                            >
                                                {interest}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Bio */}
                                <div className="px-6 pb-4">
                                    <p className="text-sm text-slate-400 mb-2">О себе</p>
                                    <p className="text-white text-sm leading-relaxed">{currentPeer.bio}</p>
                                </div>

                                {/* Match Reason */}
                                <div className="px-6 pb-4">
                                    <div className="p-3 rounded-xl bg-gradient-to-r from-pink-500/10 to-purple-500/10 border border-pink-500/20">
                                        <p className="text-sm text-pink-300">{currentPeer.matchData.reason}</p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="p-6 border-t border-white/5 flex justify-center gap-6">
                                    <button
                                        onClick={() => handleSwipe('left')}
                                        className="w-16 h-16 rounded-full bg-white/5 hover:bg-red-500/20 flex items-center justify-center transition-all border-2 border-transparent hover:border-red-500"
                                    >
                                        <X className="w-8 h-8 text-red-400" />
                                    </button>

                                    <button
                                        onClick={() => handleSwipe('right')}
                                        className="w-20 h-20 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center transition-all transform hover:scale-110"
                                        style={{ boxShadow: '0 0 30px rgba(236, 72, 153, 0.5)' }}
                                    >
                                        <Heart className="w-10 h-10 text-white" />
                                    </button>

                                    <button
                                        onClick={() => handleSwipe('left')}
                                        className="w-16 h-16 rounded-full bg-white/5 hover:bg-cyan-500/20 flex items-center justify-center transition-all border-2 border-transparent hover:border-cyan-500"
                                    >
                                        <ChevronRight className="w-8 h-8 text-cyan-400" />
                                    </button>
                                </div>
                            </div>

                            {/* Progress */}
                            <div className="text-center mt-4 text-slate-500 text-sm">
                                {currentIndex + 1} / {sortedPeers.length}
                            </div>
                        </div>
                    )}
                </>
            ) : (
                /* Matches View */
                <div className="space-y-4">
                    {matches.length === 0 ? (
                        <div className="glass-card p-8 text-center">
                            <Heart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                            <p className="text-slate-400">Пока нет матчей</p>
                            <p className="text-slate-500 text-sm mt-2">Свайпай вправо, чтобы добавить партнеров!</p>
                        </div>
                    ) : (
                        matches.map((match) => (
                            <div key={match.peerId} className="glass-card p-4 flex items-center gap-4">
                                <div className="text-4xl">{match.peerAvatar}</div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-white">{match.peerName}</h3>
                                        <span className="text-pink-400 text-sm">{match.matchScore}%</span>
                                    </div>
                                    <p className="text-sm text-slate-400 mt-1">{match.matchReason}</p>
                                </div>
                                <button className="p-3 rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:to-purple-500/30 text-cyan-400 transition-all">
                                    <MessageCircle className="w-5 h-5" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="glass-card p-4 text-center">
                    <p className="text-2xl font-bold text-pink-400">{matches.length}</p>
                    <p className="text-xs text-slate-400">Матчей</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-2xl font-bold text-purple-400">+{matches.length * 15}</p>
                    <p className="text-xs text-slate-400">XP заработано</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-2xl font-bold text-cyan-400">{sortedPeers.length}</p>
                    <p className="text-xs text-slate-400">Доступно</p>
                </div>
            </div>
        </div>
    );
}
