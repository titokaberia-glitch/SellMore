import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Wallet, 
  Receipt, 
  BarChart3, 
  FileText, 
  Settings,
  LogOut,
  Plus,
  Sun,
  Moon,
  MoreHorizontal
} from 'lucide-react';
import { cn } from './UI';
import { motion, AnimatePresence } from 'motion/react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: ShoppingCart, label: 'Sales', path: '/sales' },
  { icon: Package, label: 'Stock', path: '/stock' },
  { icon: Users, label: 'Suppliers', path: '/suppliers' },
  { icon: Wallet, label: 'Cash', path: '/cash' },
  { icon: Receipt, label: 'Expenses', path: '/expenses' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: FileText, label: 'Reports', path: '/reports' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export const Layout = ({ 
  children, 
  user, 
  onLogout,
  theme,
  onToggleTheme
}: { 
  children: React.ReactNode; 
  user: any; 
  onLogout: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}) => {
  const location = useLocation();
  const [isFabOpen, setIsFabOpen] = React.useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] pb-24 md:pb-0 md:pl-64 transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-[var(--color-bg-card)] border-r border-[var(--color-border-main)] z-40">
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 gradient-emerald rounded-xl flex items-center justify-center text-white font-bold text-xl">
                S
              </div>
              <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-main)]">SellMore</h1>
            </div>
            <button 
              onClick={onToggleTheme}
              className="p-2 rounded-xl hover:bg-[var(--color-bg-main)] text-[var(--color-text-muted)] transition-colors"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
                  location.pathname === item.path 
                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" 
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-main)] hover:text-[var(--color-text-main)]"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-[var(--color-border-main)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[var(--color-bg-main)] rounded-full flex items-center justify-center text-[var(--color-text-muted)] font-semibold border border-[var(--color-border-main)]">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-main)] truncate">{user?.name}</p>
              <p className="text-xs text-[var(--color-text-muted)] capitalize">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-4 py-2 text-[var(--color-text-muted)] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all font-medium"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--color-bg-card)] border-t border-[var(--color-border-main)] px-2 py-3 flex justify-around items-center z-40 shadow-lg">
        {navItems.slice(0, 4).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 p-2 rounded-xl transition-all",
              location.pathname === item.path ? "text-emerald-600" : "text-[var(--color-text-muted)]"
            )}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        ))}
        <button 
          onClick={() => setIsMoreMenuOpen(true)}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all",
            isMoreMenuOpen ? "text-emerald-600" : "text-[var(--color-text-muted)]"
          )}
        >
          <MoreHorizontal className="w-6 h-6" />
          <span className="text-[10px] font-medium">More</span>
        </button>
      </nav>

      {/* Mobile More Menu Overlay */}
      <AnimatePresence>
        {isMoreMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMoreMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-[45] md:hidden"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="fixed bottom-0 left-0 right-0 bg-[var(--color-bg-card)] rounded-t-[2rem] z-[50] p-6 pb-12 md:hidden border-t border-[var(--color-border-main)]"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[var(--color-text-main)]">All Modules</h3>
                <button 
                  onClick={onToggleTheme}
                  className="p-2 rounded-xl bg-[var(--color-bg-main)] text-[var(--color-text-muted)]"
                >
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMoreMenuOpen(false)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-2xl transition-all border border-transparent",
                      location.pathname === item.path 
                        ? "bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400" 
                        : "bg-[var(--color-bg-main)] text-[var(--color-text-muted)]"
                    )}
                  >
                    <item.icon className="w-6 h-6" />
                    <span className="text-xs font-medium">{item.label}</span>
                  </Link>
                ))}
                <button 
                  onClick={() => { onLogout(); setIsMoreMenuOpen(false); }}
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl transition-all bg-red-50 dark:bg-red-500/10 text-red-600"
                >
                  <LogOut className="w-6 h-6" />
                  <span className="text-xs font-medium">Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <div className="fixed bottom-24 right-6 md:bottom-8 md:right-8 z-50">
        <AnimatePresence>
          {isFabOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.8 }}
              className="absolute bottom-16 right-0 flex flex-col gap-3 items-end"
            >
              <FabAction onClick={() => { navigate('/sales'); setIsFabOpen(false); }} icon={ShoppingCart} label="New Sale" color="bg-emerald-600" />
              <FabAction onClick={() => { navigate('/stock'); setIsFabOpen(false); }} icon={Package} label="Add Stock" color="bg-blue-600" />
              <FabAction onClick={() => { navigate('/expenses'); setIsFabOpen(false); }} icon={Receipt} label="Add Expense" color="bg-orange-500" />
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsFabOpen(!isFabOpen)}
          className={cn(
            "w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white transition-all",
            isFabOpen ? "bg-slate-800 rotate-45" : "gradient-emerald"
          )}
        >
          <Plus className="w-8 h-8" />
        </motion.button>
      </div>

      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  );
};

const FabAction = ({ icon: Icon, label, color, onClick }: any) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 group"
  >
    <span className="bg-white px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
      {label}
    </span>
    <div className={cn("w-12 h-12 rounded-full shadow-lg flex items-center justify-center text-white", color)}>
      <Icon className="w-6 h-6" />
    </div>
  </button>
);
