import React from 'react';
import { Card, Button, Input, Modal, Select, cn } from '../components/UI';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Search, Calendar, Smartphone, DollarSign } from 'lucide-react';
import { CashTransaction, DashboardSummary } from '../types';

export const Cash = ({ user }: { user: any }) => {
  const [transactions, setTransactions] = React.useState<CashTransaction[]>([]);
  const [summary, setSummary] = React.useState<DashboardSummary | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  const [newTx, setNewTx] = React.useState({
    type: 'in',
    amount: 0,
    reason: '',
    payment_method: 'Cash'
  });

  const fetchData = async () => {
    const [txRes, sumRes] = await Promise.all([
      fetch('/api/cash'),
      fetch('/api/analytics/summary')
    ]);
    setTransactions(await txRes.json());
    setSummary(await sumRes.json());
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleSaveTransaction = async () => {
    try {
      const res = await fetch('/api/cash', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newTx,
          staff_id: user.id
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewTx({ type: 'in', amount: 0, reason: '', payment_method: 'Cash' });
        fetchData();
      }
    } catch (err) {
      alert('Failed to save transaction');
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Cash Management</h1>
          <p className="text-[var(--color-text-muted)]">Track physical and digital money movement.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="w-4 h-4" />
            History
          </Button>
          <Button onClick={() => setIsModalOpen(true)} className="gradient-emerald h-12 px-6">
            Record Transaction
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card gradient="emerald" className="p-8">
          <p className="text-white/70 text-sm font-medium mb-1">Total Available</p>
          <h2 className="text-4xl font-bold tracking-tight">KES {(summary?.cashAvailable ?? 0).toLocaleString()}</h2>
          <div className="mt-4 flex items-center gap-2 text-emerald-100 text-sm">
            <ArrowUpCircle className="w-4 h-4" />
            <span>Combined Balance</span>
          </div>
        </Card>
        <Card className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <DollarSign size={18} />
            </div>
            <p className="text-[var(--color-text-muted)] text-sm font-medium">Cash in Hand</p>
          </div>
          <h2 className="text-3xl font-bold text-[var(--color-text-main)]">
            KES {(summary?.cashInHand ?? 0).toLocaleString()}
          </h2>
        </Card>
        <Card className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-600">
              <Smartphone size={18} />
            </div>
            <p className="text-[var(--color-text-muted)] text-sm font-medium">M-Pesa Balance</p>
          </div>
          <h2 className="text-3xl font-bold text-[var(--color-text-main)]">
            KES {(summary?.mpesaBalance ?? 0).toLocaleString()}
          </h2>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border-main)] bg-[var(--color-bg-main)]/50 flex items-center justify-between">
          <h3 className="font-bold text-[var(--color-text-main)]">Recent Transactions</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] w-4 h-4" />
            <Input placeholder="Search transactions..." className="pl-10 py-1.5" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-border-main)]">
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Reason</th>
                <th className="px-6 py-4">Staff</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-main)]">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[var(--color-bg-main)]/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className={cn(
                      "flex items-center gap-2 text-sm font-bold",
                      tx.type === 'in' ? "text-emerald-600" : "text-red-500"
                    )}>
                      {tx.type === 'in' ? <ArrowUpCircle className="w-4 h-4" /> : <ArrowDownCircle className="w-4 h-4" />}
                      {tx.type === 'in' ? 'Cash In' : 'Cash Out'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-lg text-xs font-bold",
                      tx.payment_method === 'M-Pesa' ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600" : "bg-slate-50 dark:bg-slate-800 text-[var(--color-text-muted)]"
                    )}>
                      {tx.payment_method}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">{tx.reason}</td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">{tx.staff_name}</td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                    {new Date(tx.timestamp).toLocaleString()}
                  </td>
                  <td className={cn(
                    "px-6 py-4 text-sm font-bold text-right",
                    tx.type === 'in' ? "text-emerald-600" : "text-red-500"
                  )}>
                    {tx.type === 'in' ? '+' : '-'} KES {tx.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Cash Transaction">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Transaction Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setNewTx({...newTx, type: 'in'})}
                className={cn(
                  "p-3 rounded-xl border font-bold transition-all",
                  newTx.type === 'in' ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600" : "border-[var(--color-border-main)] text-[var(--color-text-muted)]"
                )}
              >
                Cash In
              </button>
              <button
                onClick={() => setNewTx({...newTx, type: 'out'})}
                className={cn(
                  "p-3 rounded-xl border font-bold transition-all",
                  newTx.type === 'out' ? "border-red-500 bg-red-50 dark:bg-red-500/10 text-red-500" : "border-[var(--color-border-main)] text-[var(--color-text-muted)]"
                )}
              >
                Cash Out
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Payment Method</label>
            <Select 
              value={newTx.payment_method}
              onChange={e => setNewTx({...newTx, payment_method: e.target.value})}
            >
              <option value="Cash">Cash</option>
              <option value="M-Pesa">M-Pesa</option>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Amount (KES)</label>
            <Input 
              type="number"
              value={newTx.amount}
              onChange={e => setNewTx({...newTx, amount: parseFloat(e.target.value)})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Reason / Description</label>
            <Input 
              value={newTx.reason}
              onChange={e => setNewTx({...newTx, reason: e.target.value})}
              placeholder="e.g. Daily opening balance, Petty cash, etc."
            />
          </div>
          <Button 
            className="w-full py-3 gradient-emerald mt-4"
            onClick={handleSaveTransaction}
          >
            Save Transaction
          </Button>
        </div>
      </Modal>
    </div>
  );
};
