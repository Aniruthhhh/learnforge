import { Suspense, lazy, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { quizQuestions } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Brain, Mail, Lock, ArrowRight, Sparkles, CheckCircle2, User } from 'lucide-react';

const ImmersiveLanding = lazy(() => import('@/components/ImmersiveLanding'));

const fadeSlide = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
  exit: { opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.3 } },
};

export default function LoginPage() {
  const { login } = useApp();
  const [step, setStep] = useState<'landing' | 'login' | 'quiz' | 'result'>('landing');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const { completeOnboarding } = useApp();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(name || 'Alex Chen', email || 'alex@example.com');
    setStep('quiz');
  };

  const handleDemoLogin = () => {
    login('Alex Chen', 'alex@example.com');
    setStep('quiz');
  };

  const handleAnswer = (idx: number) => {
    setSelectedAnswer(idx);
    setTimeout(() => {
      const newAnswers = [...answers, idx];
      setAnswers(newAnswers);
      setSelectedAnswer(null);
      if (currentQ < quizQuestions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        const correct = newAnswers.filter((a, i) => a === quizQuestions[i].correct).length;
        const pct = (correct / quizQuestions.length) * 100;
        const level = pct >= 75 ? 'Advanced' : pct >= 45 ? 'Intermediate' : 'Beginner';
        completeOnboarding(level, Math.round(pct));
        setStep('result');
      }
    }, 600);
  };

  const score = answers.filter((a, i) => a === quizQuestions[i]?.correct).length;
  const pct = Math.round((score / quizQuestions.length) * 100);
  const level = pct >= 75 ? 'Advanced' : pct >= 45 ? 'Intermediate' : 'Beginner';

  return (
    <div className={step === 'landing' ? 'min-h-screen' : 'min-h-screen gradient-mesh flex items-center justify-center p-4'}>
      <AnimatePresence mode="wait">
        {step === 'landing' && (
          <motion.div key="landing" {...fadeSlide} className="w-full">
            <Suspense fallback={<div className="min-h-screen bg-slate-950" />}>
              <ImmersiveLanding onEnterApp={() => setStep('login')} />
            </Suspense>
          </motion.div>
        )}

        {step === 'login' && (
          <motion.div key="login" {...fadeSlide} className="w-full max-w-md">
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4"
              >
                <Brain className="w-8 h-8 text-primary" />
              </motion.div>
              <h1 className="text-3xl font-bold text-foreground tracking-tight">SMART BUILD 2.0</h1>
              <p className="text-muted-foreground mt-2">AI-Powered Skill Building Platform</p>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg shadow-black/5 border border-border">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Your name" value={name} onChange={e => setName(e.target.value)} className="pl-10" />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} className="pl-10" />
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="password" placeholder="Password" className="pl-10" />
                </div>
                <Button type="submit" className="w-full h-11 font-semibold">
                  Sign In <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t" /></div>
                <div className="relative flex justify-center text-xs"><span className="bg-card px-2 text-muted-foreground">or</span></div>
              </div>

              <Button variant="outline" className="w-full h-11" onClick={handleDemoLogin}>
                <Sparkles className="mr-2 w-4 h-4 text-primary" /> Quick Demo (Pre-loaded Data)
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'quiz' && (
          <motion.div key="quiz" {...fadeSlide} className="w-full max-w-lg">
            <div className="text-center mb-6">
              <p className="text-sm font-medium text-primary mb-1">Diagnostic Assessment</p>
              <h2 className="text-2xl font-bold text-foreground">Question {currentQ + 1} of {quizQuestions.length}</h2>
              <div className="w-full bg-muted rounded-full h-2 mt-4">
                <motion.div
                  className="bg-primary h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQ + 1) / quizQuestions.length) * 100}%` }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
              </div>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg shadow-black/5 border border-border">
              <span className="inline-block px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded-md mb-3">
                {quizQuestions[currentQ].topic} • {quizQuestions[currentQ].difficulty}
              </span>
              <h3 className="text-lg font-semibold text-foreground mb-6">{quizQuestions[currentQ].question}</h3>
              <div className="space-y-3">
                {quizQuestions[currentQ].options.map((opt, idx) => (
                  <motion.button
                    key={idx}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleAnswer(idx)}
                    disabled={selectedAnswer !== null}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                      selectedAnswer === idx
                        ? idx === quizQuestions[currentQ].correct
                          ? 'border-primary bg-primary/5'
                          : 'border-destructive bg-destructive/5'
                        : 'border-border hover:border-primary/40 hover:bg-muted/50'
                    }`}
                  >
                    <span className="text-sm font-medium">{opt}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {step === 'result' && (
          <motion.div key="result" {...fadeSlide} className="w-full max-w-md text-center">
            <div className="bg-card rounded-2xl p-8 shadow-lg shadow-black/5 border border-border">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              >
                <CheckCircle2 className="w-16 h-16 text-primary mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Assessment Complete!</h2>
              <p className="text-muted-foreground mb-6">Your skill profile has been generated</p>

              <div className="bg-muted/50 rounded-xl p-6 mb-6">
                <p className="text-sm text-muted-foreground mb-1">Your Level</p>
                <p className="text-3xl font-bold text-primary">{level}</p>
                <p className="text-sm text-muted-foreground mt-2">{score}/{quizQuestions.length} correct • {pct}% accuracy</p>
              </div>

              <p className="text-sm text-muted-foreground mb-4">
                {level === 'Advanced' ? 'Impressive! Focus on advanced topics and optimization.' :
                 level === 'Intermediate' ? 'Great foundation! Let\'s target your weak areas.' :
                 'Perfect starting point! We\'ll build your skills step by step.'}
              </p>

              {/* Already onboarded via completeOnboarding, this is just informational */}
              <p className="text-xs text-muted-foreground mt-4 animate-pulse-glow">Entering dashboard...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
