import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    ClipboardCheck,
    Swords,
    BookOpen,
    Zap,
    Menu,
    X,
    Trophy,
    Gamepad2,
    Timer,
    Heart,
    Users
} from 'lucide-react';
import { useState, useEffect } from 'react';
import LevelModal from './LevelModal';

// Level icons progression
const levelIcons: Record<number, { icon: string; color: string }> = {
    1: { icon: '🌱', color: '#6b7280' },
    2: { icon: '📚', color: '#22c55e' },
    3: { icon: '⚡', color: '#3b82f6' },
    4: { icon: '🔮', color: '#a855f7' },
    5: { icon: '🏆', color: '#f59e0b' },
    6: { icon: '💎', color: '#06b6d4' },
    7: { icon: '👑', color: '#ec4899' }
};

const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, special: false, slow: true },
    { path: '/diagnostic', label: 'Диагностика', icon: ClipboardCheck, special: false, slow: true },
    { path: '/course', label: 'Курс', icon: BookOpen, special: false, slow: true },
    { path: '/quests', label: 'Квесты', icon: Swords, special: false, slow: true },
    { path: '/journal', label: 'Журнал', icon: BookOpen, special: false, slow: true },
    { path: '/coop', label: 'Co-op', icon: Heart, special: true, slow: false },
    { path: '/duo', label: 'Duo Missions', icon: Users, special: false, slow: true },
    { path: '/achievements', label: 'Достижения', icon: Trophy, special: false, slow: true },
    { path: '/quiz', label: 'GIS Quiz', icon: Gamepad2, special: false, slow: true },
    { path: '/pomodoro', label: 'Pomodoro', icon: Timer, special: false, slow: true },
    { path: '/about', label: 'О проекте', icon: BookOpen, special: false, slow: true },
];

export default function Layout() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showLevelModal, setShowLevelModal] = useState(false);
    const location = useLocation();
    const [xp, setXp] = useState(0);
    const [level, setLevel] = useState(1);

    const currentLevelIcon = levelIcons[Math.min(level, 7)] || levelIcons[1];

    useEffect(() => {
        // Load XP from localStorage
        const savedXp = localStorage.getItem('metastack_xp');
        if (savedXp) {
            const xpValue = parseInt(savedXp);
            setXp(xpValue);
            setLevel(Math.floor(xpValue / 500) + 1);
        }
    }, [location]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location]);

    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            {/* Level Modal */}
            <LevelModal
                isOpen={showLevelModal}
                onClose={() => setShowLevelModal(false)}
                currentXp={xp}
                currentLevel={level}
            />

            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-[#0f172a]/80 backdrop-blur-xl border-r border-white/5">
                {/* Logo */}
                <div className="p-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg gradient-text">Meta-Stack</h1>
                            <p className="text-xs text-slate-500">GIS Skills Portal</p>
                        </div>
                    </div>
                </div>

                {/* XP Badge - Clickable with Level Icon */}
                <div className="p-4">
                    <button
                        onClick={() => setShowLevelModal(true)}
                        className="w-full xp-badge justify-center hover:scale-105 transition-transform cursor-pointer"
                    >
                        <span
                            className="level-icon"
                            style={{ backgroundColor: `${currentLevelIcon.color}30` }}
                        >
                            {currentLevelIcon.icon}
                        </span>
                        <span className="text-purple-400">Level {level}</span>
                        <span className="text-cyan-400">{xp} XP</span>
                    </button>
                    <div className="mt-3 progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${(xp % 500) / 5}%` }}
                        />
                    </div>
                    <p
                        onClick={() => setShowLevelModal(true)}
                        className="text-xs text-slate-500 mt-1 text-center hover:text-cyan-400 cursor-pointer transition-colors"
                    >
                        🎁 Нажми чтобы узнать награды
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 overflow-y-auto">
                    <ul className="space-y-2">
                        {navItems.map((item, index) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${isActive
                                            ? item.special
                                                ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-400 border border-pink-500/30'
                                                : 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 border border-cyan-500/30'
                                            : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        }`
                                    }
                                >
                                    <item.icon className={`w-5 h-5 ${item.special
                                        ? 'heartbeat text-pink-400'
                                        : item.slow
                                            ? `slow-glow nav-item-${index + 1}`
                                            : ''
                                        }`} />
                                    <span className={`font-medium ${item.special
                                        ? 'coop-shimmer'
                                        : item.slow
                                            ? `slow-shimmer nav-item-${index + 1}`
                                            : ''
                                        }`}>
                                        {item.label}
                                    </span>
                                    {item.special && (
                                        <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-400">
                                            ✨
                                        </span>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/5">
                    <p className="text-xs text-slate-600 text-center">
                        КРУ им. А. Байтұрсынұлы
                    </p>
                    <p className="text-xs text-slate-700 text-center mt-1">
                        ФМЭиИТ • Кафедра ПО
                    </p>
                </div>
            </aside>

            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#0f172a]/95 backdrop-blur-xl border-b border-white/5">
                <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
                            <Zap className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-bold gradient-text">Meta-Stack GIS</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowLevelModal(true)}
                            className="xp-badge text-sm py-1 px-3"
                        >
                            <span className="text-cyan-400">Lv.{level}</span>
                            <span className="text-purple-400">{xp}</span>
                        </button>
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2 text-slate-400 hover:text-white"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <nav className="absolute top-full left-0 right-0 bg-[#0f172a]/98 backdrop-blur-xl border-b border-white/5 p-4 fade-in">
                        <ul className="space-y-2">
                            {navItems.map((item) => (
                                <li key={item.path}>
                                    <NavLink
                                        to={item.path}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                                ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400'
                                                : 'text-slate-400'
                                            }`
                                        }
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span>{item.label}</span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1 lg:ml-0 mt-16 lg:mt-0">
                <div className="p-4 lg:p-8 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
