import { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Coffee, Zap, Volume2, VolumeX } from 'lucide-react';

type TimerMode = 'focus' | 'break';

const FOCUS_TIME = 25 * 60; // 25 minutes
const BREAK_TIME = 5 * 60; // 5 minutes

export default function PomodoroTimer() {
    const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
    const [isRunning, setIsRunning] = useState(false);
    const [mode, setMode] = useState<TimerMode>('focus');
    const [sessionsCompleted, setSessions] = useState(0);
    const [soundEnabled, setSoundEnabled] = useState(true);

    useEffect(() => {
        const saved = localStorage.getItem('metastack_pomodoro_count');
        if (saved) {
            setSessions(parseInt(saved));
        }
    }, []);

    useEffect(() => {
        if (!isRunning) return;

        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    handleTimerComplete();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isRunning]);

    const handleTimerComplete = useCallback(() => {
        setIsRunning(false);

        if (soundEnabled) {
            // Play notification sound
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1OWEJBMj4lNSQxJC4ZKxAcCA8DBQYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=');
            audio.play().catch(() => { });
        }

        if (mode === 'focus') {
            // Completed a focus session
            const newCount = sessionsCompleted + 1;
            setSessions(newCount);
            localStorage.setItem('metastack_pomodoro_count', String(newCount));

            // Add XP
            const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
            localStorage.setItem('metastack_xp', String(currentXp + 30));

            // Switch to break
            setMode('break');
            setTimeLeft(BREAK_TIME);
        } else {
            // Break finished, back to focus
            setMode('focus');
            setTimeLeft(FOCUS_TIME);
        }
    }, [mode, sessionsCompleted, soundEnabled]);

    const toggleTimer = () => {
        setIsRunning(!isRunning);
    };

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(mode === 'focus' ? FOCUS_TIME : BREAK_TIME);
    };

    const switchMode = (newMode: TimerMode) => {
        setIsRunning(false);
        setMode(newMode);
        setTimeLeft(newMode === 'focus' ? FOCUS_TIME : BREAK_TIME);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = mode === 'focus'
        ? ((FOCUS_TIME - timeLeft) / FOCUS_TIME) * 100
        : ((BREAK_TIME - timeLeft) / BREAK_TIME) * 100;

    return (
        <div className="max-w-xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold">
                    <span className="gradient-text">Pomodoro</span> Timer
                </h1>
                <p className="text-slate-400 mt-2">
                    Фокусируйся на задачах и прокачивай мета-навыки
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-white">{sessionsCompleted}</p>
                    <p className="text-xs text-slate-400">Сессий</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-cyan-400">{sessionsCompleted * 25}</p>
                    <p className="text-xs text-slate-400">Минут фокуса</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-purple-400">+{sessionsCompleted * 30}</p>
                    <p className="text-xs text-slate-400">XP заработано</p>
                </div>
            </div>

            {/* Main Timer Card */}
            <div className="glass-card p-8 text-center mb-6">
                {/* Mode Toggle */}
                <div className="flex justify-center gap-2 mb-8">
                    <button
                        onClick={() => switchMode('focus')}
                        className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === 'focus'
                                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        🎯 Фокус
                    </button>
                    <button
                        onClick={() => switchMode('break')}
                        className={`px-6 py-2 rounded-lg font-medium transition-all ${mode === 'break'
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        <Coffee className="w-4 h-4 inline mr-1" />
                        Перерыв
                    </button>
                </div>

                {/* Timer Circle */}
                <div className="relative w-64 h-64 mx-auto mb-8">
                    {/* Background Circle */}
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="128"
                            cy="128"
                            r="120"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="8"
                            fill="none"
                        />
                        {/* Progress Circle */}
                        <circle
                            cx="128"
                            cy="128"
                            r="120"
                            stroke={mode === 'focus' ? 'url(#focusGradient)' : 'url(#breakGradient)'}
                            strokeWidth="8"
                            fill="none"
                            strokeLinecap="round"
                            strokeDasharray={2 * Math.PI * 120}
                            strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                            className="transition-all duration-1000"
                        />
                        <defs>
                            <linearGradient id="focusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#06b6d4" />
                                <stop offset="100%" stopColor="#3b82f6" />
                            </linearGradient>
                            <linearGradient id="breakGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#22c55e" />
                                <stop offset="100%" stopColor="#10b981" />
                            </linearGradient>
                        </defs>
                    </svg>

                    {/* Timer Display */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-6xl font-bold ${mode === 'focus' ? 'text-cyan-400' : 'text-green-400'
                            }`}>
                            {formatTime(timeLeft)}
                        </span>
                        <span className="text-slate-400 mt-2">
                            {mode === 'focus' ? 'Время фокуса' : 'Перерыв'}
                        </span>
                    </div>
                </div>

                {/* Controls */}
                <div className="flex justify-center gap-4">
                    <button
                        onClick={resetTimer}
                        className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
                    >
                        <RotateCcw className="w-6 h-6 text-slate-400" />
                    </button>

                    <button
                        onClick={toggleTimer}
                        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform hover:scale-105 ${isRunning
                                ? 'bg-gradient-to-r from-red-500 to-pink-500'
                                : mode === 'focus'
                                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500'
                                    : 'bg-gradient-to-r from-green-500 to-emerald-500'
                            }`}
                        style={{ boxShadow: isRunning ? '0 0 30px rgba(239, 68, 68, 0.5)' : mode === 'focus' ? '0 0 30px rgba(6, 182, 212, 0.5)' : '0 0 30px rgba(34, 197, 94, 0.5)' }}
                    >
                        {isRunning ? (
                            <Pause className="w-8 h-8 text-white" />
                        ) : (
                            <Play className="w-8 h-8 text-white ml-1" />
                        )}
                    </button>

                    <button
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className="w-14 h-14 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
                    >
                        {soundEnabled ? (
                            <Volume2 className="w-6 h-6 text-slate-400" />
                        ) : (
                            <VolumeX className="w-6 h-6 text-slate-500" />
                        )}
                    </button>
                </div>
            </div>

            {/* XP Info */}
            <div className="glass-card p-4 text-center">
                <div className="flex items-center justify-center gap-2">
                    <Zap className="w-5 h-5 text-purple-400" />
                    <span className="text-slate-300">
                        Заверши сессию фокуса и получи <span className="text-purple-400 font-bold">+30 XP</span>
                    </span>
                </div>
            </div>

            {/* Tips */}
            <div className="mt-6 glass-card p-4">
                <h3 className="text-sm font-medium text-slate-400 mb-2">💡 Советы Pomodoro:</h3>
                <ul className="text-sm text-slate-500 space-y-1">
                    <li>• 25 минут работы → 5 минут отдыха</li>
                    <li>• Убери все уведомления на время сессии</li>
                    <li>• После 4 сессий сделай длинный перерыв (15-30 мин)</li>
                    <li>• Записывай, что отвлекало, в журнал рефлексии</li>
                </ul>
            </div>
        </div>
    );
}
