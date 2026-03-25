import { AnimatedCard, SectionReveal } from '@/components/AnimatedCard';
import { bottlenecks } from '@/lib/mockData';
import { AlertTriangle, Clock, Target, TrendingDown, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BottlenecksPage() {
  const severityConfig = {
    critical: { label: 'Critical', bgClass: 'bg-destructive/10 border-destructive/20', textClass: 'text-destructive', dotClass: 'bg-destructive', glowClass: 'glow-danger' },
    medium: { label: 'Medium', bgClass: 'bg-severity-medium/10 border-severity-medium/20', textClass: 'text-severity-medium', dotClass: 'bg-severity-medium', glowClass: 'glow-warning' },
    low: { label: 'Low', bgClass: 'bg-primary/10 border-primary/20', textClass: 'text-primary', dotClass: 'bg-primary', glowClass: 'glow-primary' },
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <AnimatedCard>
        <h1 className="text-2xl font-bold text-foreground tracking-tight mb-1">Bottleneck Detection</h1>
        <p className="text-sm text-muted-foreground">AI-powered analysis of your learning obstacles</p>
      </AnimatedCard>

      <div className="grid grid-cols-3 gap-4">
        {(['critical', 'medium', 'low'] as const).map((sev, i) => {
          const count = bottlenecks.filter(b => b.severity === sev).length;
          const config = severityConfig[sev];
          return (
            <AnimatedCard key={sev} delay={0.05 * (i + 1)}>
              <div className={`rounded-xl border p-4 text-center ${config.bgClass}`}>
                <div className={`w-2 h-2 rounded-full ${config.dotClass} mx-auto mb-2 animate-pulse-glow`} />
                <p className={`text-2xl font-bold ${config.textClass} tabular-nums`}>{count}</p>
                <p className="text-xs text-muted-foreground">{config.label}</p>
              </div>
            </AnimatedCard>
          );
        })}
      </div>

      <div className="space-y-4">
        {bottlenecks.map((b, i) => {
          const config = severityConfig[b.severity];
          const timeMultiple = (b.avgTime / b.expectedTime).toFixed(1);
          return (
            <SectionReveal key={b.id} delay={0.05 * i}>
              <div className={`bg-card rounded-xl border p-6 ${config.glowClass}`}>
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg ${config.bgClass} border flex items-center justify-center flex-shrink-0`}>
                    <AlertTriangle className={`w-5 h-5 ${config.textClass}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-foreground">{b.topic}</h3>
                      <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.bgClass} ${config.textClass}`}>
                        {config.label}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80 mb-4">{b.message}</p>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Response Time</p>
                          <p className="text-sm font-semibold text-foreground tabular-nums">
                            {b.avgTime}s <span className="text-destructive text-xs">({timeMultiple}x slower)</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Accuracy</p>
                          <p className="text-sm font-semibold text-foreground tabular-nums">
                            {b.accuracy}% <span className="text-destructive text-xs">(target: {b.expectedAccuracy}%)</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Comparison bars */}
                    <div className="space-y-2 mb-4">
                      <div>
                        <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                          <span>Your time: {b.avgTime}s</span>
                          <span>Expected: {b.expectedTime}s</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden relative">
                          <motion.div className="h-full bg-destructive/60 rounded-full absolute" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1, delay: 0.3 }} />
                          <motion.div className="h-full bg-primary rounded-full absolute" initial={{ width: 0 }} animate={{ width: `${(b.expectedTime / b.avgTime) * 100}%` }} transition={{ duration: 1, delay: 0.5 }} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
                      <Lightbulb className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-foreground">{b.suggestion}</p>
                    </div>
                  </div>
                </div>
              </div>
            </SectionReveal>
          );
        })}
      </div>
    </div>
  );
}
