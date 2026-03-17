import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, cn } from '../components/UI';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package, 
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Smartphone
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { DashboardSummary } from '../types';

const mockChartData = [
  { value: 400 }, { value: 300 }, { value: 600 }, { value: 800 }, { value: 500 }, { value: 900 }, { value: 1100 }
];

export const Dashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = React.useState<DashboardSummary | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [range, setRange] = React.useState<'today' | 'week' | 'month'>('today');

  React.useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/summary?range=${range}`)
      .then(res => res.json())
      .then(data => {
        setSummary(data);
        setLoading(false);
      });
  }, [range]);

  if (loading && !summary) return <div className="animate-pulse space-y-8">
    <div className="h-32 bg-slate-200 rounded-2xl w-full"></div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-40 bg-slate-200 rounded-2xl"></div>
      <div className="h-40 bg-slate-200 rounded-2xl"></div>
      <div className="h-40 bg-slate-200 rounded-2xl"></div>
    </div>
  </div>;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Dashboard</h1>
          <p className="text-[var(--color-text-muted)]">Welcome back! Here's what's happening {range}.</p>
        </div>
        <div className="flex items-center gap-3 bg-[var(--color-bg-card)] p-1.5 rounded-2xl border border-[var(--color-border-main)] shadow-sm">
          <button 
            onClick={() => setRange('today')}
            className={cn(
              "px-4 py-2 rounded-xl font-medium text-sm transition-all",
              range === 'today' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-main)]"
            )}
          >
            Today
          </button>
          <button 
            onClick={() => setRange('week')}
            className={cn(
              "px-4 py-2 rounded-xl font-medium text-sm transition-all",
              range === 'week' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-main)]"
            )}
          >
            Week
          </button>
          <button 
            onClick={() => setRange('month')}
            className={cn(
              "px-4 py-2 rounded-xl font-medium text-sm transition-all",
              range === 'month' ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-main)]"
            )}
          >
            Month
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title={`Total Sales (${range})`} 
          value={`KES ${(summary?.salesToday ?? 0).toLocaleString()}`} 
          trend="+12.5%" 
          isPositive={true}
          gradient="emerald"
          icon={DollarSign}
          onClick={() => navigate('/sales')}
        />
        <StatCard 
          title="Net Profit (Month)" 
          value={`KES ${(summary?.netProfitMonth ?? 0).toLocaleString()}`} 
          trend="+8.2%" 
          isPositive={true}
          gradient="blue"
          icon={TrendingUp}
          onClick={() => navigate('/profit-details')}
        />
        <StatCard 
          title="Cash Available" 
          value={`KES ${(summary?.cashAvailable ?? 0).toLocaleString()}`} 
          trend="-2.4%" 
          isPositive={false}
          gradient="orange"
          icon={Wallet}
          onClick={() => navigate('/cash')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 flex items-center justify-between group cursor-pointer hover:border-emerald-500 transition-all" onClick={() => navigate('/cash')}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] font-medium">Cash in Hand</p>
              <p className="text-xl font-bold text-[var(--color-text-main)]">KES {(summary?.cashInHand ?? 0).toLocaleString()}</p>
            </div>
          </div>
          <ArrowUpRight className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
        </Card>
        <Card className="p-6 flex items-center justify-between group cursor-pointer hover:border-blue-500 transition-all" onClick={() => navigate('/cash')}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-600">
              <Smartphone size={24} />
            </div>
            <div>
              <p className="text-sm text-[var(--color-text-muted)] font-medium">M-Pesa Balance</p>
              <p className="text-xl font-bold text-[var(--color-text-main)]">KES {(summary?.mpesaBalance ?? 0).toLocaleString()}</p>
            </div>
          </div>
          <ArrowUpRight className="text-slate-300 group-hover:text-blue-500 transition-colors" />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-0 overflow-hidden">
          <div className="p-6 border-b border-[var(--color-border-main)] flex items-center justify-between">
            <h3 className="font-bold text-[var(--color-text-main)]">Sales Overview</h3>
            <button onClick={() => navigate('/analytics')} className="text-emerald-600 dark:text-emerald-400 text-sm font-semibold hover:underline">View Analytics</button>
          </div>
          <div className="h-64 w-full p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6 cursor-pointer hover:border-red-500 transition-all" onClick={() => navigate('/stock?filter=low')}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--color-text-main)]">Low Stock Alerts</h3>
              <span className="bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-full">
                {summary?.lowStockCount} Items
              </span>
            </div>
            <div className="space-y-4">
              {summary?.lowStockCount === 0 ? (
                <p className="text-[var(--color-text-muted)] text-sm text-center py-4">All stock levels are healthy.</p>
              ) : (
                <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-500/10 rounded-xl border border-red-100 dark:border-red-500/20 animate-pulse">
                  <AlertCircle className="text-red-500 w-5 h-5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-900 dark:text-red-400">Critical Stock Level</p>
                    <p className="text-xs text-red-700 dark:text-red-300">Check inventory immediately</p>
                  </div>
                  <ArrowUpRight className="text-red-400 w-4 h-4" />
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 bg-slate-900 text-white border-none">
            <h3 className="font-bold mb-4">Quick Insights</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Best Selling Day</p>
                  <p className="text-sm font-semibold">Friday (KES 45k avg)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <Package className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Stock Turnover</p>
                  <p className="text-sm font-semibold">12.4x (High)</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, trend, isPositive, gradient, icon: Icon }: any) => (
  <Card gradient={gradient} className="relative overflow-hidden group">
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className={cn(
          "p-2 rounded-xl backdrop-blur-sm",
          gradient !== 'none' ? "bg-white/20" : "bg-[var(--color-bg-main)] border border-[var(--color-border-main)]"
        )}>
          <Icon className={cn("w-6 h-6", gradient === 'none' && "text-[var(--color-text-muted)]")} />
        </div>
        <div className={cn(
          "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold backdrop-blur-sm",
          gradient !== 'none' 
            ? (isPositive ? "bg-emerald-400/20 text-emerald-100" : "bg-red-400/20 text-red-100")
            : (isPositive ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400")
        )}>
          {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </div>
      </div>
      <p className={cn(
        "text-sm font-medium mb-1",
        gradient !== 'none' ? "text-white/70" : "text-[var(--color-text-muted)]"
      )}>{title}</p>
      <h2 className={cn(
        "text-3xl font-bold tracking-tight",
        gradient !== 'none' ? "text-white" : "text-[var(--color-text-main)]"
      )}>{value}</h2>
    </div>
    <div className={cn(
      "absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500",
      gradient !== 'none' ? "text-white" : "text-[var(--color-text-muted)]"
    )}>
      <Icon size={120} />
    </div>
  </Card>
);

const Wallet = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
  </svg>
);
