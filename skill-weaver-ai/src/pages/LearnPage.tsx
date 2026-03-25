import { useState } from 'react';
import { AnimatedCard } from '@/components/AnimatedCard';
import { skillTree, quizQuestions } from '@/lib/mockData';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, CheckCircle2, Circle, ChevronRight, BookOpen, Clock, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LearnPage() {
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [practiceMode, setPracticeMode] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [results, setResults] = useState<{ correct: boolean; time: number }[]>([]);
  const [startTime, setStartTime] = useState(Date.now());

  const rootSkills = skillTree.filter(s => s.parent === null);
  const selected = skillTree.find(s => s.id === selectedSkill);
  const children = skillTree.filter(s => s.parent === selectedSkill);
  const topicQuestions = quizQuestions.filter(q =>
    selected ? q.topic.toLowerCase().includes(selected.name.toLowerCase().split(' ')[0]) : false
  );

  const statusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle2 className="w-4 h-4 text-primary" />;
    if (status === 'locked') return <Lock className="w-4 h-4 text-muted-foreground/40" />;
    if (status === 'in-progress') return <Circle className="w-4 h-4 text-severity-medium" />;
    return <Circle className="w-4 h-4 text-muted-foreground" />;
  };

  const masteryColor = (m: number) =>
    m >= 75 ? 'bg-primary' : m >= 50 ? 'bg-severity-medium' : m >= 25 ? 'bg-severity-medium/60' : 'bg-destructive';

  const handleAnswer = (idx: number) => {
    setSelectedAnswer(idx);
    const time = Math.round((Date.now() - startTime) / 1000);
    const correct = idx === topicQuestions[currentQ].correct;
    setTimeout(() => {
      setResults(prev => [...prev, { correct, time }]);
      setSelectedAnswer(null);
      if (currentQ < topicQuestions.length - 1) {
        setCurrentQ(prev => prev + 1);
        setStartTime(Date.now());
      } else {
        setPracticeMode(false);
      }
    }, 800);
  };

  const startPractice = () => {
    setPracticeMode(true);
    setCurrentQ(0);
    setResults([]);
    setStartTime(Date.now());
    setSelectedAnswer(null);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <AnimatedCard>
        <h1 className="text-2xl font-bold text-foreground tracking-tight mb-1">Skill Graph</h1>
        <p className="text-sm text-muted-foreground mb-6">Master topics broken into micro-skills</p>
      </AnimatedCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skill Tree */}
        <AnimatedCard delay={0.05} className="lg:col-span-1">
          <div className="bg-card rounded-xl border border-border p-4 space-y-2">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Topics</h3>
            {rootSkills.map(skill => {
              const subs = skillTree.filter(s => s.parent === skill.id);
              const isOpen = selectedSkill === skill.id || subs.some(s => s.id === selectedSkill);
              return (
                <div key={skill.id}>
                  <button
                    onClick={() => setSelectedSkill(skill.id === selectedSkill ? null : skill.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                      selectedSkill === skill.id ? 'bg-primary/5 border border-primary/20' : 'hover:bg-muted/50'
                    } ${skill.status === 'locked' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={skill.status === 'locked'}
                  >
                    {statusIcon(skill.status)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{skill.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${masteryColor(skill.mastery)}`} style={{ width: `${skill.mastery}%` }} />
                        </div>
                        <span className="text-[10px] tabular-nums text-muted-foreground">{skill.mastery}%</span>
                      </div>
                    </div>
                    {subs.length > 0 && <ChevronRight className={`w-3 h-3 text-muted-foreground transition-transform ${isOpen ? 'rotate-90' : ''}`} />}
                  </button>
                  <AnimatePresence>
                    {isOpen && subs.length > 0 && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden ml-6 border-l border-border pl-3 space-y-1 mt-1"
                      >
                        {subs.map(sub => (
                          <button
                            key={sub.id}
                            onClick={() => setSelectedSkill(sub.id)}
                            className={`w-full flex items-center gap-2 p-2 rounded-md text-left text-sm transition-colors ${
                              selectedSkill === sub.id ? 'bg-primary/5' : 'hover:bg-muted/50'
                            } ${sub.status === 'locked' ? 'opacity-40' : ''}`}
                            disabled={sub.status === 'locked'}
                          >
                            {statusIcon(sub.status)}
                            <span className="text-foreground text-xs">{sub.name}</span>
                            <span className="ml-auto text-[10px] tabular-nums text-muted-foreground">{sub.mastery}%</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </AnimatedCard>

        {/* Detail / Practice */}
        <AnimatedCard delay={0.1} className="lg:col-span-2">
          {selected && !practiceMode ? (
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{selected.name}</h2>
                  <p className="text-sm text-muted-foreground mt-1 capitalize">{selected.status.replace('-', ' ')}</p>
                </div>
                {topicQuestions.length > 0 && selected.status !== 'locked' && (
                  <Button onClick={startPractice} size="sm">
                    <BookOpen className="w-4 h-4 mr-1.5" /> Practice
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Target className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground tabular-nums">{selected.accuracy}%</p>
                  <p className="text-[11px] text-muted-foreground">Accuracy</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Clock className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground tabular-nums">{selected.avgTime}s</p>
                  <p className="text-[11px] text-muted-foreground">Avg Time</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <BookOpen className="w-5 h-5 text-primary mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground tabular-nums">{selected.attempts}</p>
                  <p className="text-[11px] text-muted-foreground">Attempts</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2">Mastery Progress</h4>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${masteryColor(selected.mastery)}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${selected.mastery}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{selected.mastery}% mastered</p>
              </div>

              {children.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Sub-skills</h4>
                  <div className="space-y-2">
                    {children.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedSkill(c.id)}
                        className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors text-left"
                      >
                        {statusIcon(c.status)}
                        <span className="text-sm text-foreground flex-1">{c.name}</span>
                        <span className="text-xs tabular-nums text-muted-foreground">{c.mastery}%</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : practiceMode && topicQuestions.length > 0 ? (
            <div className="bg-card rounded-xl border border-border p-6">
              {currentQ < topicQuestions.length && results.length <= currentQ ? (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-md">
                      {currentQ + 1}/{topicQuestions.length}
                    </span>
                    <span className="text-xs text-muted-foreground">⏱ Timed</span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-5">{topicQuestions[currentQ].question}</h3>
                  <div className="space-y-3">
                    {topicQuestions[currentQ].options.map((opt, idx) => (
                      <motion.button
                        key={idx}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleAnswer(idx)}
                        disabled={selectedAnswer !== null}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                          selectedAnswer === idx
                            ? idx === topicQuestions[currentQ].correct
                              ? 'border-primary bg-primary/5'
                              : 'border-destructive bg-destructive/5'
                            : 'border-border hover:border-primary/40'
                        }`}
                      >
                        <span className="text-sm">{opt}</span>
                      </motion.button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <h3 className="text-xl font-bold text-foreground mb-2">Practice Complete!</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {results.filter(r => r.correct).length}/{results.length} correct •
                    Avg {Math.round(results.reduce((a, r) => a + r.time, 0) / results.length)}s per question
                  </p>
                  <Button onClick={() => setPracticeMode(false)} variant="outline">Back to Skill</Button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-1">Select a topic</h3>
              <p className="text-sm text-muted-foreground">Choose a skill from the tree to see details and practice</p>
            </div>
          )}
        </AnimatedCard>
      </div>
    </div>
  );
}
