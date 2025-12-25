import { useState, useEffect } from 'react';
import {
    BookOpen,
    Play,
    MessageSquare,
    CheckCircle,
    Lock,
    ChevronRight,
    Sparkles,
    Clock,
    Star,
    Send
} from 'lucide-react';
import courseData from '../data/courseData.json';
import diagnosticData from '../data/diagnosticQuestions.json';

interface Lesson {
    id: string;
    order: number;
    title: string;
    metaSkill: string;
    duration: string;
    requiredLevel: number;
    theory: {
        content: string;
        keyPoints: string[];
    };
    practice: {
        type: string;
        description?: string;
        questions?: Array<{
            question: string;
            options: string[];
            correct: number;
            explanation: string;
        }>;
        prompts?: string[];
        xpReward: number;
    };
    forum: {
        topic: string;
        posts: Array<{
            author: string;
            text: string;
            timestamp: string;
        }>;
    };
}

interface ForumPost {
    author: string;
    text: string;
    timestamp: string;
}

export default function CourseModule() {
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
    const [activeTab, setActiveTab] = useState<'theory' | 'practice' | 'forum'>('theory');
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [level, setLevel] = useState(1);
    const [practiceAnswers, setPracticeAnswers] = useState<Record<number, number>>({});
    const [showResults, setShowResults] = useState(false);
    const [forumInput, setForumInput] = useState('');
    const [localPosts, setLocalPosts] = useState<Record<string, ForumPost[]>>({});

    useEffect(() => {
        // Load level
        const xp = parseInt(localStorage.getItem('metastack_xp') || '0');
        setLevel(Math.floor(xp / 500) + 1);

        // Load completed lessons
        const saved = localStorage.getItem('metastack_course_completed');
        if (saved) {
            setCompletedLessons(JSON.parse(saved));
        }

        // Load local forum posts
        const savedPosts = localStorage.getItem('metastack_course_forum');
        if (savedPosts) {
            setLocalPosts(JSON.parse(savedPosts));
        }
    }, []);

    const lessons = courseData.lessons as Lesson[];

    const isLessonUnlocked = (lesson: Lesson) => level >= lesson.requiredLevel;
    const isLessonCompleted = (lessonId: string) => completedLessons.includes(lessonId);

    const getCategoryInfo = (skill: string) => {
        return diagnosticData.categories[skill as keyof typeof diagnosticData.categories] || {
            name: skill,
            color: '#6b7280',
            icon: '📌'
        };
    };

    const handleCompleteLesson = () => {
        if (!selectedLesson) return;

        if (!completedLessons.includes(selectedLesson.id)) {
            const newCompleted = [...completedLessons, selectedLesson.id];
            setCompletedLessons(newCompleted);
            localStorage.setItem('metastack_course_completed', JSON.stringify(newCompleted));

            // Add XP
            const xpEarned = selectedLesson.practice.xpReward + 20;
            const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
            localStorage.setItem('metastack_xp', String(currentXp + xpEarned));
        }
    };

    const handleSubmitPractice = () => {
        if (!selectedLesson) return;
        setShowResults(true);
        handleCompleteLesson();
    };

    const handleForumSubmit = () => {
        if (!selectedLesson || !forumInput.trim()) return;

        const newPost: ForumPost = {
            author: '👤 Вы',
            text: forumInput.trim(),
            timestamp: new Date().toISOString()
        };

        const lessonPosts = localPosts[selectedLesson.id] || [];
        const updatedPosts = {
            ...localPosts,
            [selectedLesson.id]: [...lessonPosts, newPost]
        };

        setLocalPosts(updatedPosts);
        localStorage.setItem('metastack_course_forum', JSON.stringify(updatedPosts));
        setForumInput('');
    };

    const getAllPosts = (lesson: Lesson): ForumPost[] => {
        const basePosts = lesson.forum.posts || [];
        const userPosts = localPosts[lesson.id] || [];
        return [...basePosts, ...userPosts];
    };

    // Lesson list view
    if (!selectedLesson) {
        return (
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">
                            <span className="gradient-text">Курс</span> дисциплины
                        </h1>
                        <p className="text-slate-400 mt-2">
                            {courseData.course.title}
                        </p>
                    </div>

                    <div className="glass-card px-4 py-2">
                        <div className="flex items-center gap-2">
                            <Star className="w-5 h-5 text-yellow-400" />
                            <span className="text-white font-medium">
                                {completedLessons.length} / {lessons.length} уроков
                            </span>
                        </div>
                    </div>
                </div>

                {/* Course Banner */}
                <div className="glass-card p-6 border-l-4 border-blue-500">
                    <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center text-3xl">
                            📚
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">
                                {courseData.course.description}
                            </h2>
                            <p className="text-slate-400 mt-2">
                                Каждый урок развивает один мета-навык: критическое мышление, фокус, коммуникация и др.
                                Формат: <span className="text-cyan-400">Теория → Практика → Форум</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Lessons Grid */}
                <div className="space-y-4">
                    {lessons.map((lesson) => {
                        const unlocked = isLessonUnlocked(lesson);
                        const completed = isLessonCompleted(lesson.id);
                        const skillInfo = getCategoryInfo(lesson.metaSkill);

                        return (
                            <div
                                key={lesson.id}
                                onClick={() => unlocked && setSelectedLesson(lesson)}
                                className={`glass-card p-5 transition-all cursor-pointer ${!unlocked ? 'opacity-50 cursor-not-allowed' :
                                        completed ? 'border-2 border-green-500/50 hover:border-green-500' :
                                            'hover:border-blue-500/50'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    {/* Order */}
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${completed
                                            ? 'bg-green-500/20 text-green-400'
                                            : unlocked
                                                ? 'bg-blue-500/20 text-blue-400'
                                                : 'bg-white/5 text-slate-500'
                                        }`}>
                                        {completed ? <CheckCircle className="w-6 h-6" /> : lesson.order}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1">
                                        <h3 className="font-bold text-white">{lesson.title}</h3>
                                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                                            <div
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs"
                                                style={{
                                                    backgroundColor: `${skillInfo.color}20`,
                                                    color: skillInfo.color
                                                }}
                                            >
                                                {skillInfo.icon} {skillInfo.name}
                                            </div>
                                            <span className="text-xs text-slate-500 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> {lesson.duration}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Status */}
                                    {!unlocked ? (
                                        <div className="flex items-center gap-1 text-slate-500">
                                            <Lock className="w-5 h-5" />
                                            <span className="text-xs">Lv.{lesson.requiredLevel}</span>
                                        </div>
                                    ) : (
                                        <ChevronRight className="w-5 h-5 text-slate-400" />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    // Lesson detail view
    const skillInfo = getCategoryInfo(selectedLesson.metaSkill);
    const allPosts = getAllPosts(selectedLesson);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => {
                        setSelectedLesson(null);
                        setActiveTab('theory');
                        setPracticeAnswers({});
                        setShowResults(false);
                    }}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <ChevronRight className="w-5 h-5 text-slate-400 rotate-180" />
                </button>
                <div>
                    <p className="text-sm text-slate-400">Урок {selectedLesson.order}</p>
                    <h1 className="text-2xl font-bold text-white">{selectedLesson.title}</h1>
                </div>
            </div>

            {/* Skill Badge */}
            <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl"
                style={{
                    backgroundColor: `${skillInfo.color}20`,
                    color: skillInfo.color
                }}
            >
                <span className="text-xl">{skillInfo.icon}</span>
                <span>Развивает: <strong>{skillInfo.name}</strong></span>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-white/10 pb-4">
                {[
                    { id: 'theory', label: 'Теория', icon: BookOpen },
                    { id: 'practice', label: 'Практика', icon: Play },
                    { id: 'forum', label: 'Форум', icon: MessageSquare }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as 'theory' | 'practice' | 'forum')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${activeTab === tab.id
                                ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-400 border border-blue-500/30'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            {activeTab === 'theory' && (
                <div className="glass-card p-6 space-y-6">
                    {/* Render markdown-like content */}
                    <div className="prose prose-invert max-w-none">
                        {selectedLesson.theory.content.split('\n\n').map((paragraph, i) => {
                            if (paragraph.startsWith('## ')) {
                                return <h2 key={i} className="text-xl font-bold text-white mt-6 mb-3">{paragraph.replace('## ', '')}</h2>;
                            }
                            if (paragraph.startsWith('### ')) {
                                return <h3 key={i} className="text-lg font-semibold text-slate-200 mt-4 mb-2">{paragraph.replace('### ', '')}</h3>;
                            }
                            if (paragraph.startsWith('- ')) {
                                return (
                                    <ul key={i} className="list-disc list-inside space-y-1 text-slate-300">
                                        {paragraph.split('\n').map((item, j) => (
                                            <li key={j}>{item.replace('- ', '')}</li>
                                        ))}
                                    </ul>
                                );
                            }
                            if (paragraph.match(/^\d\./)) {
                                return (
                                    <ol key={i} className="list-decimal list-inside space-y-1 text-slate-300">
                                        {paragraph.split('\n').map((item, j) => (
                                            <li key={j}>{item.replace(/^\d\. /, '')}</li>
                                        ))}
                                    </ol>
                                );
                            }
                            return <p key={i} className="text-slate-300 leading-relaxed">{paragraph}</p>;
                        })}
                    </div>

                    {/* Key Points */}
                    <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                        <h4 className="font-bold text-blue-400 mb-3">📌 Ключевые тезисы</h4>
                        <ul className="space-y-2">
                            {selectedLesson.theory.keyPoints.map((point, i) => (
                                <li key={i} className="flex items-start gap-2 text-slate-300">
                                    <CheckCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <button
                        onClick={() => setActiveTab('practice')}
                        className="btn-primary flex items-center gap-2"
                    >
                        Перейти к практике
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            )}

            {activeTab === 'practice' && (
                <div className="glass-card p-6 space-y-6">
                    {selectedLesson.practice.type === 'quiz' && selectedLesson.practice.questions && (
                        <>
                            {selectedLesson.practice.questions.map((q, i) => (
                                <div key={i} className="space-y-3">
                                    <h3 className="font-bold text-white">{i + 1}. {q.question}</h3>
                                    <div className="space-y-2">
                                        {q.options.map((opt, j) => (
                                            <button
                                                key={j}
                                                onClick={() => !showResults && setPracticeAnswers({ ...practiceAnswers, [i]: j })}
                                                disabled={showResults}
                                                className={`w-full text-left p-3 rounded-xl border transition-all ${showResults
                                                        ? j === q.correct
                                                            ? 'bg-green-500/20 border-green-500 text-green-400'
                                                            : practiceAnswers[i] === j
                                                                ? 'bg-red-500/20 border-red-500 text-red-400'
                                                                : 'bg-white/5 border-white/10 text-slate-400'
                                                        : practiceAnswers[i] === j
                                                            ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                                                            : 'bg-white/5 border-white/10 text-slate-300 hover:border-blue-500/50'
                                                    }`}
                                            >
                                                {opt}
                                            </button>
                                        ))}
                                    </div>
                                    {showResults && (
                                        <p className="text-sm text-slate-400 p-3 rounded-xl bg-white/5">
                                            💡 {q.explanation}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </>
                    )}

                    {selectedLesson.practice.type === 'task' && (
                        <div className="space-y-4">
                            <h3 className="font-bold text-white">Задание</h3>
                            <div className="p-4 rounded-xl bg-white/5 text-slate-300 whitespace-pre-wrap">
                                {selectedLesson.practice.description}
                            </div>
                        </div>
                    )}

                    {selectedLesson.practice.type === 'reflection' && selectedLesson.practice.prompts && (
                        <div className="space-y-4">
                            {selectedLesson.practice.prompts.map((prompt, i) => (
                                <div key={i} className="space-y-2">
                                    <label className="text-white font-medium">{prompt}</label>
                                    <textarea
                                        className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white resize-none focus:border-blue-500 focus:outline-none"
                                        rows={3}
                                        placeholder="Твои мысли..."
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {!showResults && (
                        <button
                            onClick={handleSubmitPractice}
                            className="btn-primary flex items-center gap-2"
                        >
                            <CheckCircle className="w-5 h-5" />
                            Завершить практику
                        </button>
                    )}

                    {showResults && (
                        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-3">
                            <Sparkles className="w-6 h-6 text-green-400" />
                            <div>
                                <p className="font-bold text-green-400">Урок завершен!</p>
                                <p className="text-sm text-slate-400">+{selectedLesson.practice.xpReward + 20} XP</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'forum' && (
                <div className="glass-card p-6 space-y-6">
                    <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                        <h3 className="font-bold text-purple-400">💬 {selectedLesson.forum.topic}</h3>
                    </div>

                    {/* Posts */}
                    <div className="space-y-4">
                        {allPosts.length === 0 ? (
                            <p className="text-slate-500 text-center py-8">Пока нет сообщений. Будь первым!</p>
                        ) : (
                            allPosts.map((post, i) => (
                                <div key={i} className="p-4 rounded-xl bg-white/5">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="font-medium text-white">{post.author}</span>
                                        <span className="text-xs text-slate-500">
                                            {new Date(post.timestamp).toLocaleDateString('ru-RU')}
                                        </span>
                                    </div>
                                    <p className="text-slate-300">{post.text}</p>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Input */}
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={forumInput}
                            onChange={(e) => setForumInput(e.target.value)}
                            placeholder="Напишите комментарий..."
                            className="flex-1 p-3 rounded-xl bg-white/5 border border-white/10 text-white focus:border-purple-500 focus:outline-none"
                            onKeyPress={(e) => e.key === 'Enter' && handleForumSubmit()}
                        />
                        <button
                            onClick={handleForumSubmit}
                            disabled={!forumInput.trim()}
                            className="px-4 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white disabled:opacity-50 transition-all"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
