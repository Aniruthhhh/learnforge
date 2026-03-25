import { AnimatedCard, SectionReveal } from '@/components/AnimatedCard';
import { performanceHistory, topicHeatmap, bottlenecks } from '@/lib/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function AnalyticsPage() {
  const efficiencyScore = 64;

  const heatmapColor = (color: string) => {
    if (color === 'high') return 'bg-primary';
    if (color === 'medium') return 'bg-severity-medium';
    if (color === 'low') return 'bg-severity-medium/60';
    return 'bg-destructive';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <AnimatedCard>
        <h1 className="text-2xl font-bold text-foreground tracking-tight mb-1">Analytics Dashboard</h1>
        <p className="text-sm text-muted-foreground">Real-time performance tracking and insights</p>
      </AnimatedCard>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <SectionReveal className="lg:col-span-1">
          <div className="bg-card rounded-xl border border-border p-6 text-center">
            <p className="text-xs text-muted-foreground mb-3">Efficiency Score</p>
            <div className="relative w-28 h-28 mx-auto mb-3">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="42" fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${efficiencyScore * 2.64} 264`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-foreground tabular-nums">{efficiencyScore}</span>
              </div>
            </div>
            <p className="text-xs text-primary">+6 from last week</p>
          </div>
        </SectionReveal>

        <SectionReveal delay={0.05} className="lg:col-span-3">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="text-sm font-semibold text-foreground mb-4">Performance Over Time</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="accuracy" name="Accuracy" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="speed" name="Speed" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="efficiency" name="Efficiency" stroke="hsl(var(--chart-3))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionReveal>
      </div>

      <SectionReveal delay={0.1}>
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">Topic Heatmap</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {topicHeatmap.map(t => (
              <div key={t.topic} className="text-center">
                <div className={`rounded-lg p-4 ${heatmapColor(t.color)} bg-opacity-20 mb-1.5`}>
                  <div className={`w-full aspect-square rounded-md ${heatmapColor(t.color)} flex items-center justify-center`}>
                    <span className="text-lg font-bold text-white tabular-nums">{t.strength}</span>
                  </div>
                </div>
                <p className="text-[11px] font-medium text-foreground truncate">{t.topic}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-destructive" /> Critical</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-severity-medium/60" /> Low</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-severity-medium" /> Medium</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary" /> Strong</span>
          </div>
        </div>
      </SectionReveal>

      <SectionReveal delay={0.15}>
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="text-sm font-semibold text-foreground mb-4">Bottleneck Alert Frequency</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bottlenecks.map(b => ({ topic: b.topic, timeRatio: +(b.avgTime / b.expectedTime).toFixed(1), severity: b.severity }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="topic" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} label={{ value: 'Time Ratio', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: 'hsl(var(--muted-foreground))' } }} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="timeRatio" fill="hsl(var(--destructive))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionReveal>
    </div>
  );
}
