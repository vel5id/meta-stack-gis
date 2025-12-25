import { useState } from 'react';
import {
    BookOpen,
    Target,
    Users2,
    Brain,
    Sparkles,
    ChevronDown,
    ChevronUp,
    GraduationCap,
    Lightbulb
} from 'lucide-react';

// Анализ соответствия модулей и мета-навыков
const metaSkillsData = [
    {
        id: 'self-management',
        name: 'Самоменеджмент',
        icon: '⏰',
        color: '#06b6d4',
        description: 'Управление временем, задачами и приоритетами',
        tools: [
            {
                module: 'Pomodoro Timer',
                mechanism: 'Техника интервальной работы (25 мин фокус + 5 мин перерыв) формирует навык планирования времени и структурирования рабочего дня.',
                xpReward: 30
            },
            {
                module: 'Квесты',
                mechanism: '3 квеста Self-Management: "Помидорная сессия", "Планировщик дня", "Эстимация времени" — практические упражнения на планирование.',
                xpReward: 190
            },
            {
                module: 'Duo Challenges',
                mechanism: '"Ежедневный Standup" — Scrum-практика ежедневных отчётов развивает ответственность и самодисциплину.',
                xpReward: 50
            }
        ]
    },
    {
        id: 'focus',
        name: 'Фокусировка',
        icon: '🎯',
        color: '#a855f7',
        description: 'Способность концентрироваться и противостоять отвлечениям',
        tools: [
            {
                module: 'Pomodoro Timer',
                mechanism: 'Режим глубокой концентрации без отвлечений. Визуальный прогресс и статистика сессий мотивируют на длительный фокус.',
                xpReward: 30
            },
            {
                module: 'Квесты',
                mechanism: '3 квеста Focus: "Цифровой детокс", "Ритуал входа", "Визуальная инспекция" — тренировка устойчивого внимания.',
                xpReward: 260
            },
            {
                module: 'Duo Challenges',
                mechanism: '"Синхронный Pomodoro" — социальное обязательство перед партнёром усиливает мотивацию к концентрации.',
                xpReward: 120
            }
        ]
    },
    {
        id: 'communication',
        name: 'Коммуникация',
        icon: '💬',
        color: '#3b82f6',
        description: 'Умение объяснять, слушать и работать в команде',
        tools: [
            {
                module: 'Co-op Mode',
                mechanism: 'Peer-to-Peer matching на основе комплементарности навыков. Система подбирает партнёров для взаимного обучения.',
                xpReward: 15
            },
            {
                module: 'Duo Challenges',
                mechanism: '"Teach-Back Session", "Мини-презентация" — практика объяснения концепций партнёру и публичных выступлений.',
                xpReward: 450
            },
            {
                module: 'Курс дисциплины',
                mechanism: 'Урок "Визуализация и картографирование" учит адаптировать стиль под аудиторию. Внутриурочный форум развивает письменную коммуникацию.',
                xpReward: 35
            }
        ]
    },
    {
        id: 'critical-thinking',
        name: 'Критическое мышление',
        icon: '🧠',
        color: '#10b981',
        description: 'Анализ информации, валидация данных, логические выводы',
        tools: [
            {
                module: 'GIS Quiz',
                mechanism: 'Викторина с объяснениями правильных ответов формирует привычку анализировать свои ошибки.',
                xpReward: 100
            },
            {
                module: 'Квесты',
                mechanism: '3 квеста Critical-Thinking: "Фактчекинг данных", "Аудит атрибутов", "5 почему" — практика верификации и анализа.',
                xpReward: 260
            },
            {
                module: 'Duo Challenges',
                mechanism: '"Взаимный Code Review", "Парный дебаггинг" — анализ чужого кода развивает критический взгляд.',
                xpReward: 330
            }
        ]
    },
    {
        id: 'reflection',
        name: 'Рефлексия',
        icon: '🪞',
        color: '#f59e0b',
        description: 'Самоанализ, ведение журнала, извлечение уроков',
        tools: [
            {
                module: 'Рефлексивный журнал',
                mechanism: 'Ежедневные записи с промптами для самоанализа. Система streak (дней подряд) формирует привычку рефлексии.',
                xpReward: 25
            },
            {
                module: 'Квесты',
                mechanism: '3 квеста Reflection: "Дневник ошибок", "Ретроспектива дня", "Еженедельный обзор" — структурированная рефлексия.',
                xpReward: 215
            },
            {
                module: 'Duo Challenges',
                mechanism: '"Мини-ретроспектива" — командная рефлексия по Agile-методологии.',
                xpReward: 100
            }
        ]
    },
    {
        id: 'adaptability',
        name: 'Адаптивность',
        icon: '🔄',
        color: '#ec4899',
        description: 'Гибкость, обучаемость, готовность к изменениям',
        tools: [
            {
                module: 'Курс дисциплины',
                mechanism: 'Урок "Веб-ГИС и API" учит переносить навыки между технологиями и следить за трендами.',
                xpReward: 40
            },
            {
                module: 'Квесты',
                mechanism: '3 квеста Adaptability: "Смена контекста", "Код вместо кнопок", "20 минут нового" — практика освоения нового.',
                xpReward: 300
            },
            {
                module: 'Duo Challenges',
                mechanism: '"Брейнсторм проекта" — генерация идей в условиях ограничения времени развивает креативность.',
                xpReward: 130
            }
        ]
    }
];

const pedagogicalBasis = [
    {
        principle: 'Gamification (Геймификация)',
        description: 'Система XP, уровней и достижений превращает обучение в игру, повышая вовлечённость.',
        modules: 'Все модули'
    },
    {
        principle: 'Peer-to-Peer Learning',
        description: 'Co-op Mode и Duo Challenges реализуют взаимное обучение через комплементарность навыков.',
        modules: 'Co-op, Duo'
    },
    {
        principle: 'Reflective Practice',
        description: 'Журнал и ретроспективы формируют привычку анализировать свой опыт.',
        modules: 'Журнал, Duo'
    },
    {
        principle: 'Spaced Repetition',
        description: 'Система streak и ежедневных практик закрепляет навыки через регулярное повторение.',
        modules: 'Журнал, Pomodoro'
    },
    {
        principle: 'Contextualized Learning',
        description: 'Все задания привязаны к контексту ГИС, что делает обучение релевантным профессии.',
        modules: 'Квесты, Курс'
    }
];

export default function AboutProject() {
    const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

    const toggleSkill = (id: string) => {
        setExpandedSkill(expandedSkill === id ? null : id);
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-4">
                    <GraduationCap className="w-10 h-10 text-cyan-400" />
                </div>
                <h1 className="text-3xl font-bold">
                    <span className="gradient-text">О проекте</span>
                </h1>
                <p className="text-slate-400 mt-2 max-w-2xl mx-auto">
                    Meta-Stack GIS Portal — цифровой инструмент формирования мета-навыков у студентов ГИС-специальностей
                </p>
            </div>

            {/* Thesis Title */}
            <div className="glass-card p-6 border-l-4 border-purple-500">
                <div className="flex items-start gap-4">
                    <BookOpen className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                    <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Тема №19</p>
                        <h2 className="text-xl font-bold text-white">
                            Формирование у обучающихся мета-навыков как педагогическая технология
                        </h2>
                        <p className="text-slate-400 mt-2">
                            Проект переводит абстрактное понятие «мета-навыков» в конкретный цифровой инструмент с измеримыми результатами.
                        </p>
                    </div>
                </div>
            </div>

            {/* What are Meta-Skills */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Brain className="w-6 h-6 text-cyan-400" />
                    <h2 className="text-xl font-bold text-white">Что такое мета-навыки?</h2>
                </div>
                <p className="text-slate-300 leading-relaxed mb-4">
                    <strong className="text-white">Мета-навыки</strong> — это навыки второго порядка, которые помогают эффективнее осваивать предметные (hard) навыки.
                    Они не привязаны к конкретной профессии и переносимы между дисциплинами.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                    {metaSkillsData.map(skill => (
                        <div
                            key={skill.id}
                            className="flex items-center gap-2 p-2 rounded-lg bg-white/5"
                        >
                            <span className="text-xl">{skill.icon}</span>
                            <span className="text-sm text-slate-300">{skill.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* How Platform Forms Skills */}
            <div className="space-y-3">
                <div className="flex items-center gap-3 mb-4">
                    <Target className="w-6 h-6 text-green-400" />
                    <h2 className="text-xl font-bold text-white">Как платформа формирует мета-навыки</h2>
                </div>

                {metaSkillsData.map(skill => (
                    <div
                        key={skill.id}
                        className="glass-card overflow-hidden"
                    >
                        <button
                            onClick={() => toggleSkill(skill.id)}
                            className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                                    style={{ backgroundColor: `${skill.color}20` }}
                                >
                                    {skill.icon}
                                </div>
                                <div className="text-left">
                                    <h3 className="font-bold text-white">{skill.name}</h3>
                                    <p className="text-sm text-slate-400">{skill.description}</p>
                                </div>
                            </div>
                            {expandedSkill === skill.id ? (
                                <ChevronUp className="w-5 h-5 text-slate-400" />
                            ) : (
                                <ChevronDown className="w-5 h-5 text-slate-400" />
                            )}
                        </button>

                        {expandedSkill === skill.id && (
                            <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-4">
                                {skill.tools.map((tool, i) => (
                                    <div key={i} className="p-3 rounded-xl bg-white/5">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-white">{tool.module}</span>
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                                                +{tool.xpReward} XP
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-400">{tool.mechanism}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Pedagogical Basis */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Lightbulb className="w-6 h-6 text-yellow-400" />
                    <h2 className="text-xl font-bold text-white">Педагогическое обоснование</h2>
                </div>
                <div className="space-y-3">
                    {pedagogicalBasis.map((item, i) => (
                        <div key={i} className="p-3 rounded-xl bg-white/5 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold flex-shrink-0">
                                {i + 1}
                            </div>
                            <div>
                                <h3 className="font-medium text-white">{item.principle}</h3>
                                <p className="text-sm text-slate-400 mt-1">{item.description}</p>
                                <p className="text-xs text-cyan-400 mt-1">Модули: {item.modules}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-cyan-400">6</p>
                    <p className="text-xs text-slate-400">Мета-навыков</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-purple-400">10</p>
                    <p className="text-xs text-slate-400">Модулей</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-green-400">18</p>
                    <p className="text-xs text-slate-400">Квестов</p>
                </div>
                <div className="glass-card p-4 text-center">
                    <p className="text-3xl font-bold text-pink-400">8</p>
                    <p className="text-xs text-slate-400">Duo Challenges</p>
                </div>
            </div>

            {/* Module Matrix */}
            <div className="glass-card p-6 overflow-x-auto">
                <div className="flex items-center gap-3 mb-4">
                    <Users2 className="w-6 h-6 text-pink-400" />
                    <h2 className="text-xl font-bold text-white">Матрица модулей ↔ навыков</h2>
                </div>

                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-white/10">
                            <th className="text-left py-2 px-3 text-slate-400">Модуль</th>
                            <th className="py-2 px-1 text-center">⏰</th>
                            <th className="py-2 px-1 text-center">🎯</th>
                            <th className="py-2 px-1 text-center">💬</th>
                            <th className="py-2 px-1 text-center">🧠</th>
                            <th className="py-2 px-1 text-center">🪞</th>
                            <th className="py-2 px-1 text-center">🔄</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            { name: 'Диагностика', skills: [1, 1, 1, 1, 1, 1] },
                            { name: 'Курс', skills: [1, 1, 1, 1, 1, 1] },
                            { name: 'Квесты', skills: [1, 1, 1, 1, 1, 1] },
                            { name: 'Журнал', skills: [0, 0, 0, 0, 1, 0] },
                            { name: 'Co-op', skills: [0, 0, 1, 0, 0, 1] },
                            { name: 'Duo Challenges', skills: [1, 1, 1, 1, 1, 1] },
                            { name: 'Достижения', skills: [1, 1, 0, 0, 1, 0] },
                            { name: 'Quiz', skills: [0, 1, 0, 1, 0, 0] },
                            { name: 'Pomodoro', skills: [1, 1, 0, 0, 0, 0] },
                        ].map((row, i) => (
                            <tr key={i} className="border-b border-white/5">
                                <td className="py-2 px-3 text-white">{row.name}</td>
                                {row.skills.map((v, j) => (
                                    <td key={j} className="py-2 px-1 text-center">
                                        {v === 1 ? (
                                            <span className="inline-block w-4 h-4 rounded bg-green-500/50 text-xs">✓</span>
                                        ) : (
                                            <span className="inline-block w-4 h-4 rounded bg-white/5 text-xs text-slate-600">-</span>
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Team / Authors */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-3 mb-6">
                    <Users2 className="w-6 h-6 text-cyan-400" />
                    <h2 className="text-xl font-bold text-white">Команда проекта</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Scientific Advisor */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl">
                                👨‍🏫
                            </div>
                            <div>
                                <p className="text-xs text-purple-400 uppercase tracking-wider mb-1">Разработчик</p>
                                <h3 className="font-bold text-white text-lg">Киреев Константин Васильевич</h3>
                            </div>
                        </div>
                    </div>

                    {/* Lead Developer */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-2xl">
                                👨‍💻
                            </div>
                            <div>
                                <p className="text-xs text-cyan-400 uppercase tracking-wider mb-1">Разработчик</p>
                                <h3 className="font-bold text-white text-lg">Фоминов Владимир Дмитриевич</h3>
                                <p className="text-xs text-slate-500 mt-0.5">h621</p>
                            </div>
                        </div>
                    </div>

                    {/* Team Member 1 */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-2xl">
                                🧑‍🔬
                            </div>
                            <div>
                                <p className="text-xs text-green-400 uppercase tracking-wider mb-1">Разработчик</p>
                                <h3 className="font-bold text-white text-lg">Туралин Ержан Бауржанович</h3>
                            </div>
                        </div>
                    </div>

                    {/* Team Member 2 */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-2xl">
                                🧑‍💼
                            </div>
                            <div>
                                <p className="text-xs text-amber-400 uppercase tracking-wider mb-1">Разработчик</p>
                                <h3 className="font-bold text-white text-lg">Турмышов Рахат Нурболович</h3>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="text-center text-slate-500 text-sm mt-6">
                    2024–2025 учебный год
                </p>
            </div>

            {/* Footer */}
            <div className="text-center text-slate-500 text-sm pb-8">
                <p>Разработано для дипломной работы</p>
                <p className="mt-1">КРУ им. А. Байтұрсынұлы • ФМЭиИТ • Кафедра ПО</p>
            </div>
        </div>
    );
}
