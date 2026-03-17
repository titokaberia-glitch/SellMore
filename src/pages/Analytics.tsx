import React from 'react';
import { Card, cn } from '../components/UI';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { BarChart3, TrendingUp, PieChart as PieChartIcon, Activity } from 'lucide-react';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export const Analytics = () => {
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch('/api/analytics/charts')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-center text-[var(--color-text-muted)]">Loading analytics...</div>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Business Intelligence</h1>
        <p className="text-[var(--color-text-muted)]">Advanced insights and performance metrics.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-emerald-600 w-5 h-5" />
            <h3 className="font-bold text-[var(--color-text-main)]">Sales Trend (Last 30 Days)</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.salesTrend}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-main)" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'var(--color-text-muted)'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'var(--color-text-muted)'}} />
                <Tooltip 
                  contentStyle={{
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    backgroundColor: 'var(--color-bg-card)',
                    color: 'var(--color-text-main)'
                  }}
                />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="text-blue-600 w-5 h-5" />
            <h3 className="font-bold text-[var(--color-text-main)]">Top Selling Products</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border-main)" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: 'var(--color-text-muted)'}} width={100} />
                <Tooltip 
                  cursor={{fill: 'transparent'}}
                  contentStyle={{
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    backgroundColor: 'var(--color-bg-card)',
                    color: 'var(--color-text-main)'
                  }}
                />
                <Bar dataKey="sold" fill="#3b82f6" radius={[0, 8, 8, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <PieChartIcon className="text-orange-500 w-5 h-5" />
            <h3 className="font-bold text-[var(--color-text-main)]">Sales by Category</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.categoryPerformance}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.categoryPerformance.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    backgroundColor: 'var(--color-bg-card)',
                    color: 'var(--color-text-main)'
                  }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="text-purple-600 w-5 h-5" />
            <h3 className="font-bold text-[var(--color-text-main)]">Efficiency Metrics</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <MetricBox label="Avg Transaction" value="KES 1,240" trend="+4%" />
            <MetricBox label="Stock Turnover" value="12.4x" trend="+2%" />
            <MetricBox label="Customer Retention" value="68%" trend="+12%" />
            <MetricBox label="Profit Margin" value="24.5%" trend="-1%" />
          </div>
        </Card>
      </div>
    </div>
  );
};

const MetricBox = ({ label, value, trend }: any) => (
  <div className="p-4 rounded-2xl bg-[var(--color-bg-main)] border border-[var(--color-border-main)]">
    <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">{label}</p>
    <p className="text-xl font-bold text-[var(--color-text-main)]">{value}</p>
    <p className={cn(
      "text-xs font-bold mt-1",
      trend.startsWith('+') ? "text-emerald-600" : "text-red-500"
    )}>
      {trend} vs last month
    </p>
  </div>
);
