import React from 'react';
import { Card, Button, Input } from '../components/UI';
import { motion } from 'motion/react';
import { 
  ShoppingBag, 
  TrendingUp, 
  PieChart, 
  CreditCard, 
  BarChart3, 
  Wallet,
  ArrowUpRight,
  Package,
  Coins,
  LineChart,
  Store,
  DollarSign,
  Briefcase
} from 'lucide-react';

// LOGIN PAGE VERSION 3.0 - BUSINESS REDESIGN
export const Login = ({ onLogin }: { onLogin: (user: any) => void }) => {
  const [username, setUsername] = React.useState('admin');
  const [password, setPassword] = React.useState('hello');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok) {
        onLogin(data.user);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Multi-layered Dynamic Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_#10b98122,_transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_#4f46e522,_transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#fbbf2405,_transparent_70%)]" />
      
      {/* Decorative Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.05]" 
        style={{ 
          backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`,
          backgroundSize: '40px 40px' 
        }} 
      />

      {/* Floating Business Elements - Desktop Only */}
      <div className="hidden lg:block absolute inset-0 pointer-events-none overflow-hidden">
        {/* Revenue Card */}
        <motion.div 
          initial={{ opacity: 0, x: -100, y: -50 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute top-[15%] left-[10%] xl:left-[15%] w-80"
        >
          <Card className="bg-slate-900/40 backdrop-blur-2xl border-white/10 p-6 -rotate-3 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-emerald-500/20 rounded-2xl text-emerald-400">
                <TrendingUp size={28} />
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full mb-1">
                  Live Stats
                </span>
                <div className="flex items-center text-emerald-400 text-xs font-bold">
                  <ArrowUpRight size={14} /> +24.5%
                </div>
              </div>
            </div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Daily Revenue</p>
            <h3 className="text-3xl font-black text-white tracking-tight">KES 142,800</h3>
            <div className="mt-4 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '75%' }}
                transition={{ duration: 1.5, delay: 0.5 }}
                className="h-full bg-emerald-500"
              />
            </div>
          </Card>
        </motion.div>

        {/* Inventory Card */}
        <motion.div 
          initial={{ opacity: 0, x: 100, y: 50 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="absolute bottom-[15%] right-[10%] xl:right-[15%] w-80"
        >
          <Card className="bg-slate-900/40 backdrop-blur-2xl border-white/10 p-6 rotate-3 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-2xl text-blue-400">
                <Package size={28} />
              </div>
              <div className="p-3 bg-amber-500/20 rounded-2xl text-amber-400">
                <Coins size={28} />
              </div>
            </div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Stock Valuation</p>
            <h3 className="text-3xl font-black text-white tracking-tight">KES 4.2M</h3>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                    {i}
                  </div>
                ))}
              </div>
              <span className="text-slate-500 text-[10px] font-bold">+12 Categories</span>
            </div>
          </Card>
        </motion.div>

        {/* Floating Icons & Graphics */}
        <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute top-[10%] right-[15%] text-amber-500/10 rotate-12"><Coins size={160} /></motion.div>
        <motion.div animate={{ y: [0, 20, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute bottom-[10%] left-[15%] text-emerald-500/10 -rotate-12"><ShoppingBag size={140} /></motion.div>
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 6, repeat: Infinity }} className="absolute top-[50%] left-[5%] text-blue-500/10 rotate-45"><LineChart size={100} /></motion.div>
        <motion.div className="absolute top-[20%] left-[40%] text-white/5"><DollarSign size={80} /></motion.div>
        <motion.div className="absolute bottom-[30%] right-[5%] text-white/5"><Store size={120} /></motion.div>
        <motion.div className="absolute top-[60%] right-[25%] text-white/5"><Briefcase size={60} /></motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-10">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="w-24 h-24 gradient-purple-blue rounded-[2.5rem] flex items-center justify-center text-white font-bold text-5xl mx-auto mb-6 shadow-[0_20px_50px_rgba(79,70,229,0.4)] border-4 border-white/10"
          >
            S
          </motion.div>
          <h1 className="text-5xl font-black text-white tracking-tighter mb-2">SellMore</h1>
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-indigo-500" />
            <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">Enterprise Retail OS</p>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-indigo-500" />
          </div>
        </div>

        <div className="dark">
          <Card className="p-10 shadow-[0_40px_120px_rgba(0,0,0,0.7)] border-white/5 bg-slate-900/80 backdrop-blur-xl">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-black text-white mb-2">Secure Access</h2>
              <p className="text-slate-400 text-sm font-medium">Manage your business intelligence portal.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Account Username</label>
                <div className="relative group">
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. admin_main"
                    className="bg-slate-950/50 border-slate-800 focus:border-indigo-500 h-14 pl-4 transition-all group-hover:border-slate-700"
                    required
                  />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Password</label>
                <div className="relative group">
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-slate-950/50 border-slate-800 focus:border-indigo-500 h-14 pl-4 transition-all group-hover:border-slate-700"
                    required
                  />
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3"
                >
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <p className="text-red-400 text-xs font-bold">{error}</p>
                </motion.div>
              )}

              <Button type="submit" className="w-full py-5 text-lg font-black gradient-purple-blue shadow-[0_15px_30px_rgba(79,70,229,0.3)] hover:shadow-[0_20px_40px_rgba(79,70,229,0.4)] transition-all active:scale-[0.98]" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    Login
                    <ArrowUpRight size={20} />
                  </div>
                )}
              </Button>
            </form>
          </Card>
        </div>

        <div className="mt-16 flex flex-col items-center gap-6">
          <div className="flex items-center gap-8">
            <div className="flex flex-col items-center group cursor-default">
              <div className="p-2 bg-slate-900 rounded-lg mb-2 border border-slate-800 group-hover:border-emerald-500/50 transition-colors">
                <BarChart3 size={16} className="text-emerald-500" />
              </div>
              <span className="text-white font-black text-sm tracking-tight">Real-time</span>
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Analytics</span>
            </div>
            <div className="w-px h-12 bg-slate-800/50" />
            <div className="flex flex-col items-center group cursor-default">
              <div className="p-2 bg-slate-900 rounded-lg mb-2 border border-slate-800 group-hover:border-amber-500/50 transition-colors">
                <CreditCard size={16} className="text-amber-500" />
              </div>
              <span className="text-white font-black text-sm tracking-tight">Encrypted</span>
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Payments</span>
            </div>
            <div className="w-px h-12 bg-slate-800/50" />
            <div className="flex flex-col items-center group cursor-default">
              <div className="p-2 bg-slate-900 rounded-lg mb-2 border border-slate-800 group-hover:border-blue-500/50 transition-colors">
                <PieChart size={16} className="text-blue-500" />
              </div>
              <span className="text-white font-black text-sm tracking-tight">Cloud</span>
              <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">Reports</span>
            </div>
          </div>
          
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-900/50 rounded-full border border-slate-800">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">System Status: Operational</span>
            </div>
            <p className="text-slate-600 text-[9px] font-black uppercase tracking-[0.4em] mt-2">
              &copy; 2026 SellMore Global Systems
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
