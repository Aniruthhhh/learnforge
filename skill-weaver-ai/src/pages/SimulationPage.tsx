import { useState } from 'react';
import { AnimatedCard, SectionReveal } from '@/components/AnimatedCard';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend } from 'recharts';
import { Cpu, Play, RotateCcw, Zap, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

interface SimulationConfig {
  practiceIncrease: number;
  difficultyReduction: number;
  visualLearning: number;
}

const baseMetrics = {
  recursionAccuracy: 32,
  recursionTime: 120,
  patternAccuracy: 48,
  patternTime: 90,
  sortingAccuracy: 68,
  sortingTime: 70,
  overallEfficiency: 64,
};

function simulate(config: SimulationConfig) {
  const { practiceIncrease, difficultyReduction, visualLearning } = config;
  const practiceFactor = 1 + (practiceIncrease / 100) * 0.8;
  const difficultyFactor = 1 + (difficultyReduction / 100) * 0.4;
  const visualFactor = 1 + (visualLearning / 100) * 0.3;

  const cap = (v: number, max = 98) => Math.min(Math.round(v), max);
  const timeReduce = (t: number, factor: number) => Math.max(20, Math.round(t / factor));

  return {
    recursionAccuracy: cap(baseMetrics.recursionAccuracy * practiceFactor * difficultyFactor),
    recursionTime: timeReduce(baseMetrics.recursionTime, practiceFactor),
    patternAccuracy: cap(baseMetrics.patternAccuracy * visualFactor * practiceFactor),
    patternTime: timeReduce(baseMetrics.patternTime, visualFactor),
    sortingAccuracy: cap(baseMetrics.sortingAccuracy * practiceFactor),
    sortingTime: timeReduce(baseMetrics.sortingTime, practiceFactor),
    overallEfficiency: cap(baseMetrics.overallEfficiency * (practiceFactor * 0.5 + difficultyFactor * 0.3 + visualFactor * 0.2)),
  };
}

export default function SimulationPage() {
  const [config, setConfig] = useState<SimulationConfig>({
    practiceIncrease: 50,
    difficultyReduction: 30,
    visualLearning: 40,
  });
  const [simulated, setSimulated] = useState<ReturnType<typeof simulate> | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const runSimulation = () => {
    setIsRunning(true);
    setSimulated(null);
    setTimeout(() => {
      setSimulated(simulate(config));
      setIsRunning(false);
    }, 1500);
  };

  const reset = () => {
    setSimulated(null);
    setConfig({ practiceIncrease: 50, difficultyReduction: 30, visualLearning: 40 });
  };

  const comparisonData = simulated ? [
    { topic: 'Recursion', before: baseMetrics.recursionAccuracy, after: simulated.recursionAccuracy },
    { topic: 'Patterns', before: baseMetrics.patternAccuracy, after: simulated.patternAccuracy },
    { topic: 'Sorting', before: baseMetrics.sortingAccuracy, after: simulated.sortingAccuracy },
  ] : [];

  const radarData = simulated ? [
    { subject: 'Recursion', Current: baseMetrics.recursionAccuracy, Simulated: simulated.recursionAccuracy },
    { subject: 'Patterns', Current: baseMetrics.patternAccuracy, Simulated: simulated.patternAccuracy },
    { subject: 'Sorting', Current: baseMetrics.sortingAccuracy, Simulated: simulated.sortingAccuracy },
    { subject: 'Speed', Current: 40, Simulated: Math.min(85, 40 * (1 + config.practiceIncrease / 100 * 0.6)) },
    { subject: 'Efficiency', Current: baseMetrics.overallEfficiency, Simulated: simulated.overallEfficiency },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <AnimatedCard>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Digital Twin Simulation</h1>
            <p className="text-sm text-muted-foreground">Model your learning twin and test "what-if" scenarios</p>
          </div>
        </div>
      </AnimatedCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls */}
        <AnimatedCard delay={0.05}>
          <div className="bg-card rounded-xl border border-border p-6 space-y-6">
            <h3 className="text-sm font-semibold text-foreground">Simulation Parameters</h3>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground">Increase Practice</span>
                <span className="font-medium text-foreground tabular-nums">+{config.practiceIncrease}%</span>
              </div>
              <Slider
                value={[config.practiceIncrease]}
                onValueChange={([v]) => setConfig(p => ({ ...p, practiceIncrease: v }))}
                max={100} step={5}
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground">Reduce Difficulty</span>
                <span className="font-medium text-foreground tabular-nums">-{config.difficultyReduction}%</span>
              </div>
              <Slider
                value={[config.difficultyReduction]}
                onValueChange={([v]) => setConfig(p => ({ ...p, difficultyReduction: v }))}
                max={100} step={5}
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-muted-foreground">Visual Learning</span>
                <span className="font-medium text-foreground tabular-nums">{config.visualLearning}%</span>
              </div>
              <Slider
                value={[config.visualLearning]}
                onValueChange={([v]) => setConfig(p => ({ ...p, visualLearning: v }))}
                max={100} step={5}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={runSimulation} disabled={isRunning} className="flex-1">
                {isRunning ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                    <Cpu className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <><Play className="w-4 h-4 mr-1.5" /> Run Simulation</>
                )}
              </Button>
              <Button onClick={reset} variant="outline" size="icon">
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </AnimatedCard>

        {/* Results */}
        <AnimatedCard delay={0.1} className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-card rounded-xl border border-border p-12 text-center"
              >
                <motion.div
                  animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="inline-block"
                >
                  <Cpu className="w-12 h-12 text-primary mx-auto mb-4" />
                </motion.div>
                <p className="text-sm font-medium text-foreground">Running Digital Twin Simulation...</p>
                <p className="text-xs text-muted-foreground mt-1">Modeling learner behavior patterns</p>
              </motion.div>
            ) : simulated ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Before/After Comparison */}
                <div className="bg-card rounded-xl border border-border p-6 glow-primary">
                  <div className="flex items-center gap-2 mb-4">
                    <Zap className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Before vs After — Accuracy</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={comparisonData} barGap={8}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="topic" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} domain={[0, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="before" name="Current" fill="hsl(var(--muted-foreground))" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="after" name="After Simulation" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Radar chart */}
                  <div className="bg-card rounded-xl border border-border p-6">
                    <h3 className="text-sm font-semibold text-foreground mb-3">Skill Radar</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="hsl(var(--border))" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                        <Radar name="Current" dataKey="Current" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted-foreground))" fillOpacity={0.15} />
                        <Radar name="Simulated" dataKey="Simulated" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Key metrics */}
                  <div className="bg-card rounded-xl border border-border p-6 space-y-4">
                    <h3 className="text-sm font-semibold text-foreground">Projected Improvements</h3>
                    {[
                      { label: 'Recursion Accuracy', before: baseMetrics.recursionAccuracy, after: simulated.recursionAccuracy },
                      { label: 'Recursion Time', before: baseMetrics.recursionTime, after: simulated.recursionTime, suffix: 's', lower: true },
                      { label: 'Overall Efficiency', before: baseMetrics.overallEfficiency, after: simulated.overallEfficiency },
                    ].map(m => {
                      const diff = m.lower ? m.before - m.after : m.after - m.before;
                      return (
                        <div key={m.label} className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">{m.label}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-sm text-muted-foreground tabular-nums">{m.before}{m.suffix || '%'}</span>
                              <ArrowRight className="w-3 h-3 text-muted-foreground" />
                              <span className="text-sm font-bold text-primary tabular-nums">{m.after}{m.suffix || '%'}</span>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-md">
                            <TrendingUp className="w-3 h-3 inline mr-1" />
                            +{diff}{m.suffix || '%'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-card rounded-xl border border-border p-12 text-center"
              >
                <Cpu className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-1">Configure & Run</h3>
                <p className="text-sm text-muted-foreground">Adjust the parameters and run a simulation to see projected improvements</p>
              </motion.div>
            )}
          </AnimatePresence>
        </AnimatedCard>
      </div>
    </div>
  );
}
