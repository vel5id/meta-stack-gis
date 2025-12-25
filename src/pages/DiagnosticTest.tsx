import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, CheckCircle, Circle, Sparkles } from 'lucide-react';
import diagnosticData from '../data/diagnosticQuestions.json';

interface Answer {
    questionId: string;
    value: number;
    category: string;
}

export default function DiagnosticTest() {
    const navigate = useNavigate();
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isComplete, setIsComplete] = useState(false);
    const [results, setResults] = useState<Record<string, number>>({});

    const questions = diagnosticData.questions;
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    useEffect(() => {
        // Check if already answered
        const existingAnswer = answers.find(a => a.questionId === question?.id);
        if (existingAnswer) {
            setSelectedOption(existingAnswer.value);
        } else {
            setSelectedOption(null);
        }
    }, [currentQuestion, answers, question]);

    const handleSelectOption = (value: number) => {
        setSelectedOption(value);
    };

    const handleNext = () => {
        if (selectedOption === null) return;

        // Save answer
        const newAnswer: Answer = {
            questionId: question.id,
            value: selectedOption,
            category: question.category
        };

        setAnswers(prev => {
            const filtered = prev.filter(a => a.questionId !== question.id);
            return [...filtered, newAnswer];
        });

        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(prev => prev + 1);
        } else {
            // Calculate results
            calculateResults([...answers.filter(a => a.questionId !== question.id), newAnswer]);
        }
    };

    const handlePrevious = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(prev => prev - 1);
        }
    };

    const calculateResults = (allAnswers: Answer[]) => {
        const categoryScores: Record<string, { total: number; count: number }> = {};

        allAnswers.forEach(answer => {
            if (!categoryScores[answer.category]) {
                categoryScores[answer.category] = { total: 0, count: 0 };
            }
            categoryScores[answer.category].total += answer.value;
            categoryScores[answer.category].count += 1;
        });

        // Calculate raw scores
        const rawResults: Record<string, number> = {};
        Object.entries(categoryScores).forEach(([category, data]) => {
            rawResults[category] = Math.round(data.total / data.count);
        });

        // Apply skill balancing (anti-correlations)
        const balancedResults = applySkillBalance(rawResults);

        // Determine archetype
        const archetype = determineArchetype(balancedResults);
        localStorage.setItem('metastack_archetype', archetype);

        // Save to localStorage
        localStorage.setItem('metastack_diagnostic_results', JSON.stringify(balancedResults));

        // Calculate total XP earned
        const totalScore = Object.values(balancedResults).reduce((a, b) => a + b, 0);
        const xpEarned = totalScore * 10;

        const currentXp = parseInt(localStorage.getItem('metastack_xp') || '0');
        localStorage.setItem('metastack_xp', String(currentXp + xpEarned));

        setResults(balancedResults);
        setIsComplete(true);
    };

    // Apply anti-correlations and balance constraints
    const applySkillBalance = (scores: Record<string, number>): Record<string, number> => {
        const balanced = { ...scores };

        // Anti-correlations: if one skill is high, reduce correlated skill slightly
        const antiCorrelations = [
            { skill1: 'Reflection', skill2: 'Focus', factor: 0.3 },
            { skill1: 'Communication', skill2: 'Critical-Thinking', factor: 0.25 },
            { skill1: 'Adaptability', skill2: 'Self-Management', factor: 0.2 }
        ];

        antiCorrelations.forEach(({ skill1, skill2, factor }) => {
            const score1 = balanced[skill1] || 5;
            const score2 = balanced[skill2] || 5;

            // If score1 > 7 and score2 > 7, reduce the lower one
            if (score1 >= 8 && score2 >= 7) {
                balanced[skill2] = Math.max(2, Math.round(score2 - (score1 - 7) * factor));
            }
            if (score2 >= 8 && score1 >= 7) {
                balanced[skill1] = Math.max(2, Math.round(score1 - (score2 - 7) * factor));
            }
        });

        // Apply max total constraint (48 = avg 8 per skill)
        const maxTotal = 48;
        const currentTotal = Object.values(balanced).reduce((a, b) => a + b, 0);

        if (currentTotal > maxTotal) {
            const ratio = maxTotal / currentTotal;
            Object.keys(balanced).forEach(key => {
                balanced[key] = Math.max(2, Math.min(9, Math.round(balanced[key] * ratio)));
            });
        }

        // Apply max single skill constraint (9)
        Object.keys(balanced).forEach(key => {
            balanced[key] = Math.min(9, Math.max(2, balanced[key]));
        });

        return balanced;
    };

    // Determine student archetype based on skills
    const determineArchetype = (scores: Record<string, number>): string => {
        const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const top2 = sorted.slice(0, 2).map(s => s[0]);

        if (top2.includes('Critical-Thinking') && top2.includes('Reflection')) {
            return 'analyst';
        }
        if (top2.includes('Communication') && top2.includes('Adaptability')) {
            return 'communicator';
        }
        if (top2.includes('Self-Management') && top2.includes('Focus')) {
            return 'executor';
        }
        if (top2.includes('Adaptability') && top2.includes('Reflection')) {
            return 'innovator';
        }
        return 'balanced';
    };

    if (isComplete) {
        return (
            <div className="max-w-2xl mx-auto fade-in">
                <div className="glass-card p-8 text-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center mx-auto mb-6 floating">
                        <Sparkles className="w-12 h-12 text-white" />
                    </div>

                    <h1 className="text-3xl font-bold gradient-text mb-4">
                        Диагностика завершена!
                    </h1>

                    <p className="text-slate-400 mb-8">
                        Твой профиль мета-навыков готов. Ты заработал XP за прохождение теста!
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        {Object.entries(results).map(([category, score]) => {
                            const cat = diagnosticData.categories[category as keyof typeof diagnosticData.categories];
                            return (
                                <div key={category} className="glass-card p-4 text-left">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xl">{cat?.icon}</span>
                                        <span className="font-medium text-sm">{cat?.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 skill-meter">
                                            <div
                                                className={`skill-meter-fill ${score < 4 ? 'low' : score < 7 ? 'medium' : 'high'}`}
                                                style={{ width: `${score * 10}%` }}
                                            />
                                        </div>
                                        <span className="font-bold text-lg">{score}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="btn-primary"
                        >
                            Смотреть Dashboard
                        </button>
                        <button
                            onClick={() => navigate('/quests')}
                            className="btn-secondary"
                        >
                            Получить квесты
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-bold">
                        <span className="gradient-text">Диагностика</span> мета-навыков
                    </h1>
                    <span className="text-slate-400">
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>

                {/* Progress Bar */}
                <div className="progress-bar h-2">
                    <div
                        className="progress-fill transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Question Card */}
            <div className="glass-card p-6 lg:p-8 fade-in" key={question.id}>
                {/* Category Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm mb-6">
                    <span>{diagnosticData.categories[question.category as keyof typeof diagnosticData.categories]?.icon}</span>
                    <span className="text-slate-300">
                        {diagnosticData.categories[question.category as keyof typeof diagnosticData.categories]?.name}
                    </span>
                </div>

                {/* Question Text */}
                <h2 className="text-xl lg:text-2xl font-semibold text-white mb-8 leading-relaxed">
                    {question.text}
                </h2>

                {/* Options */}
                <div className="space-y-3">
                    {question.options.map((option, index) => (
                        <button
                            key={index}
                            onClick={() => handleSelectOption(option.value)}
                            className={`w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-center gap-4 ${selectedOption === option.value
                                ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-500/50'
                                : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10'
                                }`}
                        >
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${selectedOption === option.value
                                ? 'text-cyan-400'
                                : 'text-slate-500'
                                }`}>
                                {selectedOption === option.value
                                    ? <CheckCircle className="w-6 h-6" />
                                    : <Circle className="w-6 h-6" />
                                }
                            </div>
                            <span className={`flex-1 ${selectedOption === option.value ? 'text-white' : 'text-slate-300'
                                }`}>
                                {option.label}
                            </span>
                            <span className={`text-sm font-medium ${selectedOption === option.value ? 'text-cyan-400' : 'text-slate-600'
                                }`}>
                                {option.value}/10
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-6">
                <button
                    onClick={handlePrevious}
                    disabled={currentQuestion === 0}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${currentQuestion === 0
                        ? 'text-slate-600 cursor-not-allowed'
                        : 'text-slate-400 hover:text-white hover:bg-white/10'
                        }`}
                >
                    <ChevronLeft className="w-5 h-5" />
                    Назад
                </button>

                <button
                    onClick={handleNext}
                    disabled={selectedOption === null}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl font-medium transition-all ${selectedOption === null
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'btn-primary'
                        }`}
                >
                    {currentQuestion === questions.length - 1 ? 'Завершить' : 'Далее'}
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>

            {/* Question Dots */}
            <div className="flex justify-center gap-2 mt-8 flex-wrap">
                {questions.map((_, index) => {
                    const isAnswered = answers.some(a => a.questionId === questions[index].id);
                    return (
                        <button
                            key={index}
                            onClick={() => setCurrentQuestion(index)}
                            className={`w-3 h-3 rounded-full transition-all ${index === currentQuestion
                                ? 'bg-cyan-500 scale-125'
                                : isAnswered
                                    ? 'bg-purple-500/50'
                                    : 'bg-slate-700 hover:bg-slate-600'
                                }`}
                        />
                    );
                })}
            </div>
        </div>
    );
}
