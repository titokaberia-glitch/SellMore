import React from 'react';
import { Card, Button, Input, Modal, Select, cn } from '../components/UI';
import { Receipt, Plus, Search, Filter, PieChart as PieChartIcon, Trash2 } from 'lucide-react';
import { Expense } from '../types';

export const Expenses = ({ user }: { user: any }) => {
  const [expenses, setExpenses] = React.useState<Expense[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [newExpense, setNewExpense] = React.useState({
    title: '',
    category: 'Rent',
    amount: 0,
    description: '',
    payment_method: 'Cash'
  });

  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(null);

  const fetchData = async () => {
    const res = await fetch('/api/expenses');
    setExpenses(await res.json());
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newExpense,
          staff_id: user.id
        })
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewExpense({ title: '', category: 'Rent', amount: 0, description: '', payment_method: 'Cash' });
        fetchData();
      }
    } catch (err) {
      alert('Failed to add expense');
    }
  };

  const handleDeleteExpense = async (id: number) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setConfirmDeleteId(null);
        fetchData();
      }
    } catch (err) {
      alert('Failed to delete expense');
    }
  };

  const categories = ['Rent', 'Electricity', 'Water', 'Salaries', 'Transport', 'Marketing', 'Maintenance', 'Other'];

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Expenses</h1>
          <p className="text-[var(--color-text-muted)]">Track your business spending.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gradient-orange h-12 px-6">
          <Plus className="w-5 h-5" />
          Add Expense
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Monthly Total</p>
          <h2 className="text-3xl font-bold text-[var(--color-text-main)]">
            KES {expenses.reduce((s, e) => s + e.amount, 0).toLocaleString()}
          </h2>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Top Category</p>
          <h2 className="text-2xl font-bold text-[var(--color-text-main)]">Rent</h2>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Expense/Sales Ratio</p>
          <h2 className="text-2xl font-bold text-orange-500">14.2%</h2>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border-main)] bg-[var(--color-bg-main)]/50 flex items-center justify-between">
          <h3 className="font-bold text-[var(--color-text-main)]">Expense History</h3>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="py-1.5">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-border-main)]">
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-main)]">
              {expenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-[var(--color-bg-main)]/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-[var(--color-text-main)]">{expense.title}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{expense.description}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-lg bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-bold">
                      {expense.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded-lg text-xs font-bold",
                      expense.payment_method === 'M-Pesa' ? "bg-blue-50 dark:bg-blue-500/10 text-blue-600" : "bg-slate-50 dark:bg-slate-800 text-[var(--color-text-muted)]"
                    )}>
                      {expense.payment_method}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                    {new Date(expense.timestamp).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-red-500 text-right">
                    KES {expense.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {confirmDeleteId === expense.id ? (
                      <div className="flex items-center justify-end gap-2 animate-in fade-in slide-in-from-right-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(null);
                          }}
                          className="text-xs"
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteExpense(expense.id);
                          }}
                          className="text-xs"
                        >
                          Confirm
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(expense.id);
                        }}
                        className="text-slate-400 hover:text-red-500"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Expense">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Expense Title</label>
            <Input 
              required 
              value={newExpense.title}
              onChange={e => setNewExpense({...newExpense, title: e.target.value})}
              placeholder="e.g. Monthly Rent, Electricity Bill"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Select 
                value={newExpense.category}
                onChange={e => setNewExpense({...newExpense, category: e.target.value})}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Method</label>
              <Select 
                value={newExpense.payment_method}
                onChange={e => setNewExpense({...newExpense, payment_method: e.target.value})}
              >
                <option value="Cash">Cash</option>
                <option value="M-Pesa">M-Pesa</option>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <label className="text-sm font-medium">Amount (KES)</label>
              <Input 
                type="number"
                required
                value={newExpense.amount}
                onChange={e => setNewExpense({...newExpense, amount: parseFloat(e.target.value)})}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description (Optional)</label>
            <textarea 
              className="w-full px-4 py-2 rounded-xl border border-[var(--color-border-main)] focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-[var(--color-bg-card)] text-[var(--color-text-main)]"
              rows={3}
              value={newExpense.description}
              onChange={e => setNewExpense({...newExpense, description: e.target.value})}
            />
          </div>
          <Button type="submit" className="w-full py-3 gradient-orange mt-4">
            Save Expense
          </Button>
        </form>
      </Modal>
    </div>
  );
};
