import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Timer, Check, X, Zap, Trophy, RotateCcw, ArrowRight } from 'lucide-react';
import quizData from '../data/quizQuestions.json';

interface QuizQuestion {
    id: number;
    question: string;
    options: string[];
    correct: number;
    explanation: string;
}

export default function GisQuiz() {
    const navigate = useNavigate();
    const [gameState, setGameState] = useState<'start' | 'playing' | 'result'>('start');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(quizData.settings.timePerQuestion);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [answers, setAnswers] = useState<boolean[]>([]);
    const [shuffledQuestions, setShuffledQuestions] = useState<QuizQuestion[]>([]);

    const startGame = useCallback(() => {
        const shuffled = [...quizData.questions].sort(() => Math.random() - 0.5).slice(0, 5);
        setShuffledQuestions(shuffled);
        setGameState('playing');
        setCurrentQuestion(0);
        setScore(0);
        setAnswers([]);
        setTimeLeft(quizData.settings.timePerQuestion);
        setSelectedAnswer(null);
        setShowExplanation(false);
    }, []);

    useEffect(() => {
        if (gameState !== 'playing' || showExplanation) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    handleAnswer(-1); // Time's up
                    return quizData.settings.timePerQuestion;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState, showExplanation, currentQuestion]);

    const handleAnswer = (answerIndex: number) => {
        if (selectedAnswer !== null) return;

        const question = shuffledQuestions[currentQuestion];
        const isCorrect = answerIndex === question.correct;

        setSelectedAnswer(answerIndex);
        setShowExplanation(true);
        setAnswers([...answers, isCorrect]);

        if (isCorrect) {
            setScore(score + quizData.settings.xpPerCorrect);
        }
    };

    const nextQuestion = () => {
        if (currentQuestion < shuffledQuestions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
            setSelectedAnswer(null);
            setShowExplanation(false);
            setTimeLeft(quizData.settings.timePerQuestion);
        } else {
            finishGame();
        }
    };

    const finishGame = () => {
        setGameState('result');

        // Save quiz completion
        localStorage.setItem('metastack_quiz_complete', 'true');

        // Check for perfect score
        const correctCount = answers.filter(a => a).length + (selectedAnswer === shuffledQuestions[currentQuestion]?.correct ? 1 : 0);
        if (correctCount === shuffledQuestions.length) {
            localStorage.setItem('metastack_quiz_perfect', 'true');
        }

        // Add XP
        const finalScore = score + (selectedAnswer === shuffledQuestions[currentQuestion]?.correct ? quizData.settings.xpPerCorrect : 0);
        const bonusXp = correctCount === shuffledQuestions.length ? quizData.settings.bonusXpPerfect : 0;
        const totalXp = finalScore + bonusXp;

        const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
        localStorage.setItem('metastack_xp', String(currentXp + totalXp));
    };

    const question = shuffledQuestions[currentQuestion];

    // Start Screen
    if (gameState === 'start') {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="glass-card p-8 text-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center mx-auto mb-6 floating">
                        <span className="text-5xl">🎮</span>
                    </div>

                    <h1 className="text-3xl font-bold gradient-text mb-4">
                        GIS Quiz Challenge
                    </h1>

                    <p className="text-slate-400 mb-6">
                        Проверь свои знания геоинформационных систем!<br />
                        5 случайных вопросов • {quizData.settings.timePerQuestion} секунд на каждый
                    </p>

                    <div className="flex flex-wrap justify-center gap-4 mb-8">
                        <div className="glass-card px-4 py-2">
                            <div className="flex items-center gap-2">
                                <Timer className="w-5 h-5 text-cyan-400" />
                                <span className="text-white">{quizData.settings.timePerQuestion}с на вопрос</span>
                            </div>
                        </div>
                        <div className="glass-card px-4 py-2">
                            <div className="flex items-center gap-2">
                                <Zap className="w-5 h-5 text-purple-400" />
                                <span className="text-white">+{quizData.settings.xpPerCorrect} XP за ответ</span>
                            </div>
                        </div>
                        <div className="glass-card px-4 py-2">
                            <div className="flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-yellow-400" />
                                <span className="text-white">+{quizData.settings.bonusXpPerfect} XP за 100%</span>
                            </div>
                        </div>
                    </div>

                    <button onClick={startGame} className="btn-primary text-lg px-8 py-3">
                        Начать игру 🚀
                    </button>
                </div>
            </div>
        );
    }

    // Result Screen
    if (gameState === 'result') {
        const correctCount = answers.filter(a => a).length;
        const isPerfect = correctCount === shuffledQuestions.length;
        const totalXp = score + (isPerfect ? quizData.settings.bonusXpPerfect : 0);

        return (
            <div className="max-w-2xl mx-auto">
                <div className="glass-card p-8 text-center">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${isPerfect ? 'bg-gradient-to-br from-yellow-400 to-orange-500 floating' : 'bg-gradient-to-br from-cyan-500 to-purple-600'
                        }`}>
                        <span className="text-5xl">
                            {isPerfect ? '🏆' : correctCount >= 3 ? '🎉' : '📚'}
                        </span>
                    </div>

                    <h1 className="text-3xl font-bold mb-2">
                        {isPerfect ? (
                            <span className="text-yellow-400">Идеальный результат!</span>
                        ) : correctCount >= 3 ? (
                            <span className="gradient-text">Отличная работа!</span>
                        ) : (
                            <span className="text-slate-300">Есть куда расти</span>
                        )}
                    </h1>

                    <p className="text-4xl font-bold text-white mb-4">
                        {correctCount} / {shuffledQuestions.length}
                    </p>

                    <div className="flex justify-center gap-2 mb-6">
                        {answers.map((correct, i) => (
                            <div
                                key={i}
                                className={`w-10 h-10 rounded-lg flex items-center justify-center ${correct ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                    }`}
                            >
                                {correct ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                            </div>
                        ))}
                    </div>

                    <div className="glass-card p-4 mb-6">
                        <div className="flex items-center justify-center gap-2">
                            <Zap className="w-6 h-6 text-purple-400" />
                            <span className="text-2xl font-bold text-purple-400">+{totalXp} XP</span>
                            {isPerfect && <span className="text-yellow-400 text-sm">(включая бонус!)</span>}
                        </div>
                    </div>

                    <div className="flex gap-4 justify-center">
                        <button onClick={startGame} className="btn-secondary flex items-center gap-2">
                            <RotateCcw className="w-4 h-4" />
                            Играть снова
                        </button>
                        <button onClick={() => navigate('/achievements')} className="btn-primary flex items-center gap-2">
                            Достижения
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Playing Screen
    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <span className="text-slate-400">
                        Вопрос {currentQuestion + 1} / {shuffledQuestions.length}
                    </span>
                    <div className="glass-card px-3 py-1">
                        <span className="text-purple-400 font-medium">+{score} XP</span>
                    </div>
                </div>

                {/* Timer */}
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${timeLeft <= 10 ? 'bg-red-500/20 text-red-400' : 'bg-cyan-500/20 text-cyan-400'
                    }`}>
                    <Timer className="w-5 h-5" />
                    <span className="font-bold text-xl">{timeLeft}s</span>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="progress-bar h-2 mb-6">
                <div
                    className="progress-fill transition-all"
                    style={{ width: `${((currentQuestion + 1) / shuffledQuestions.length) * 100}%` }}
                />
            </div>

            {/* Question Card */}
            <div className="glass-card p-6 mb-6 fade-in" key={question?.id}>
                <h2 className="text-xl lg:text-2xl font-semibold text-white mb-6 leading-relaxed">
                    {question?.question}
                </h2>

                <div className="grid gap-3">
                    {question?.options.map((option, index) => {
                        const isSelected = selectedAnswer === index;
                        const isCorrect = index === question.correct;
                        const showResult = showExplanation;

                        let buttonClass = 'w-full text-left p-4 rounded-xl border transition-all duration-300';

                        if (showResult) {
                            if (isCorrect) {
                                buttonClass += ' bg-green-500/20 border-green-500 text-white';
                            } else if (isSelected && !isCorrect) {
                                buttonClass += ' bg-red-500/20 border-red-500 text-white';
                            } else {
                                buttonClass += ' bg-white/5 border-white/10 text-slate-400';
                            }
                        } else {
                            buttonClass += ' bg-white/5 border-white/10 text-slate-300 hover:border-cyan-500/50 hover:bg-cyan-500/10 cursor-pointer';
                        }

                        return (
                            <button
                                key={index}
                                onClick={() => !showExplanation && handleAnswer(index)}
                                disabled={showExplanation}
                                className={buttonClass}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${showResult && isCorrect
                                            ? 'bg-green-500 text-white'
                                            : showResult && isSelected && !isCorrect
                                                ? 'bg-red-500 text-white'
                                                : 'bg-white/10 text-slate-400'
                                        }`}>
                                        {String.fromCharCode(65 + index)}
                                    </div>
                                    <span className="flex-1">{option}</span>
                                    {showResult && isCorrect && <Check className="w-5 h-5 text-green-400" />}
                                    {showResult && isSelected && !isCorrect && <X className="w-5 h-5 text-red-400" />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Explanation */}
            {showExplanation && (
                <div className="glass-card p-4 mb-6 border-l-4 border-cyan-500 fade-in">
                    <p className="text-sm text-slate-400 mb-1">💡 Объяснение:</p>
                    <p className="text-white">{question?.explanation}</p>
                </div>
            )}

            {/* Next Button */}
            {showExplanation && (
                <div className="flex justify-end">
                    <button onClick={nextQuestion} className="btn-primary flex items-center gap-2">
                        {currentQuestion < shuffledQuestions.length - 1 ? 'Следующий вопрос' : 'Завершить'}
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
