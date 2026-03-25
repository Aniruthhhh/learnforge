import { AnimatedCard } from '@/components/AnimatedCard';
import { useApp } from '@/context/AppContext';
import { bottlenecks, performanceHistory, recommendations, skillTree } from '@/lib/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, Clock, AlertTriangle, Sparkles, ArrowRight, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useApp();
  const nav = useNavigate();
  const completedSkills = skillTree.filter(s => s.status === 'completed').length;
  const totalSkills = skillTree.length;
  const criticalBottlenecks = bottlenecks.filter(b => b.severity === 'critical').length;
  const avgAccuracy = Math.round(skillTree.filter(s => s.attempts > 0).reduce((a, s) => a + s.accuracy, 0) / skillTree.filter(s => s.attempts > 0).length);

  const stats = [
    { label: 'Accuracy', value: `${avgAccuracy}%`, icon: Target, change: '+8% this week' },
    { label: 'Skills Completed', value: `${completedSkills}/${totalSkills}`, icon: TrendingUp, change: `${Math.round((completedSkills/totalSkills)*100)}% progress` },
    { label: 'Avg Response Time', value: '52s', icon: Clock, change: '-12s from last week' },
    { label: 'Critical Issues', value: `${criticalBottlenecks}`, icon: AlertTriangle, change: criticalBottlenecks > 0 ? 'Needs attention' : 'All clear' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <AnimatedCard>
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="text-sm text-muted-foreground mt-1">Your {user.level} profile • Week {user.joinedWeeksAgo} of learning</p>
        </div>
      </AnimatedCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <AnimatedCard key={s.label} delay={0.05 * (i + 1)}>
            <div className="bg-card rounded-xl p-5 border border-border card-hover">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{s.value}</p>
                  <p className="text-xs text-primary mt-1">{s.change}</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <s.icon className="w-4 h-4 text-primary" />
                </div>
              </div>
            </div>
          </AnimatedCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <AnimatedCard delay={0.15} className="lg:col-span-2">
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="text-sm font-semibold text-foreground mb-4">Performance Trend</h3>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="accuracy" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="efficiency" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.2}>
          <div className="bg-card rounded-xl p-6 border border-border space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">AI Insights</h3>
            </div>
            {recommendations.slice(0, 3).map(r => (
              <button
                key={r.id}
                onClick={() => nav('/simulation')}
                className="w-full text-left p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group"
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg">{r.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{r.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{r.description}</p>
                  </div>
                  <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors mt-0.5 flex-shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </AnimatedCard>
      </div>

      {criticalBottlenecks > 0 && (
        <AnimatedCard delay={0.25}>
          <button
            onClick={() => nav('/bottlenecks')}
            className="w-full bg-destructive/5 border border-destructive/20 rounded-xl p-5 flex items-center justify-between hover:bg-destructive/10 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-destructive" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-foreground">{criticalBottlenecks} Critical Bottleneck Detected</p>
                <p className="text-xs text-muted-foreground">{bottlenecks.find(b => b.severity === 'critical')?.message}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-destructive transition-colors" />
          </button>
        </AnimatedCard>
      )}
    </div>
  );
}
