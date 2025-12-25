import { X, Lock, Unlock, Sparkles, ChevronRight } from 'lucide-react';
import levelData from '../data/levelSystem.json';

interface LevelModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentXp: number;
    currentLevel: number;
}

export default function LevelModal({ isOpen, onClose, currentXp, currentLevel }: LevelModalProps) {
    if (!isOpen) return null;

    const levels = levelData.levels;
    const currentLevelData = levels.find(l => l.level === currentLevel) || levels[0];
    const nextLevelData = levels.find(l => l.level === currentLevel + 1);
    const xpToNext = nextLevelData ? nextLevelData.xpRequired - currentXp : 0;
    const progressInLevel = nextLevelData
        ? ((currentXp - currentLevelData.xpRequired) / (nextLevelData.xpRequired - currentLevelData.xpRequired)) * 100
        : 100;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm fade-in">
            <div className="glass-card w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold gradient-text">Система уровней</h2>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                        >
                            <X className="w-6 h-6 text-slate-400" />
                        </button>
                    </div>
                </div>

                {/* Current Level Card */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center gap-4 mb-4">
                        <div
                            className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl"
                            style={{
                                background: `linear-gradient(135deg, ${currentLevelData.color}40, ${currentLevelData.color}20)`,
                                boxShadow: `0 0 20px ${currentLevelData.color}30`
                            }}
                        >
                            {currentLevelData.icon}
                        </div>
                        <div>
                            <p className="text-sm text-slate-400">Текущий уровень</p>
                            <h3 className="text-2xl font-bold" style={{ color: currentLevelData.color }}>
                                {currentLevelData.title}
                            </h3>
                            <p className="text-sm text-slate-500">Level {currentLevel}</p>
                        </div>
                    </div>

                    {/* Progress to next */}
                    {nextLevelData && (
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-400">До {nextLevelData.title}</span>
                                <span className="text-cyan-400">{xpToNext} XP</span>
                            </div>
                            <div className="progress-bar h-3">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${progressInLevel}%` }}
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-2 text-center">
                                {currentXp} / {nextLevelData.xpRequired} XP
                            </p>
                        </div>
                    )}

                    {!nextLevelData && (
                        <div className="text-center p-4 bg-gradient-to-r from-pink-500/10 to-purple-500/10 rounded-xl">
                            <Sparkles className="w-8 h-8 text-pink-400 mx-auto mb-2" />
                            <p className="text-pink-400 font-medium">Максимальный уровень!</p>
                        </div>
                    )}
                </div>

                {/* All Levels */}
                <div className="flex-1 overflow-y-auto p-6">
                    <h4 className="text-sm font-medium text-slate-400 mb-4">Все уровни и награды:</h4>
                    <div className="space-y-3">
                        {levels.map((level) => {
                            const isUnlocked = currentLevel >= level.level;
                            const isCurrent = currentLevel === level.level;

                            return (
                                <div
                                    key={level.level}
                                    className={`p-4 rounded-xl transition-all ${isCurrent
                                            ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-2'
                                            : isUnlocked
                                                ? 'bg-white/5 border border-white/10'
                                                : 'bg-white/[0.02] border border-white/5 opacity-60'
                                        }`}
                                    style={{ borderColor: isCurrent ? currentLevelData.color : undefined }}
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Icon */}
                                        <div
                                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${isUnlocked ? '' : 'grayscale'
                                                }`}
                                            style={{
                                                backgroundColor: `${level.color}20`
                                            }}
                                        >
                                            {isUnlocked ? level.icon : <Lock className="w-5 h-5 text-slate-500" />}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="font-bold"
                                                    style={{ color: isUnlocked ? level.color : '#64748b' }}
                                                >
                                                    {level.title}
                                                </span>
                                                <span className="text-xs text-slate-500">Lv.{level.level}</span>
                                                {isCurrent && (
                                                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-xs">
                                                        Ты здесь
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-500 mt-1">{level.xpRequired} XP</p>
                                        </div>

                                        {/* Status */}
                                        {isUnlocked ? (
                                            <Unlock className="w-5 h-5 text-green-400" />
                                        ) : (
                                            <Lock className="w-5 h-5 text-slate-600" />
                                        )}
                                    </div>

                                    {/* Unlocks */}
                                    <div className="mt-3 pt-3 border-t border-white/5">
                                        <p className="text-xs text-slate-500 mb-2">Открывает:</p>
                                        <div className="flex flex-wrap gap-1">
                                            {level.unlocks.map((unlock, i) => (
                                                <span
                                                    key={i}
                                                    className={`px-2 py-1 rounded-lg text-xs ${isUnlocked
                                                            ? 'bg-green-500/20 text-green-400'
                                                            : 'bg-white/5 text-slate-500'
                                                        }`}
                                                >
                                                    {unlock}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/10 text-center">
                    <p className="text-xs text-slate-500">
                        Зарабатывай XP, чтобы открывать новые функции
                    </p>
                </div>
            </div>
        </div>
    );
}
