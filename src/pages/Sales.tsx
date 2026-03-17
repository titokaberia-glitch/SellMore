import React from 'react';
import { Card, Button, Input, Modal, Select, cn } from '../components/UI';
import { ShoppingCart, Search, Plus, Trash2, CreditCard, Banknote, Smartphone } from 'lucide-react';
import { Product, Sale } from '../types';

export const Sales = ({ user }: { user: any }) => {
  const [sales, setSales] = React.useState<Sale[]>([]);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  // New Sale State
  const [cart, setCart] = React.useState<{ product: Product; quantity: number }[]>([]);
  const [paymentMethod, setPaymentMethod] = React.useState('Cash');
  const [selectedQuantities, setSelectedQuantities] = React.useState<Record<number, number>>({});

  const fetchData = async () => {
    const [salesRes, productsRes] = await Promise.all([
      fetch('/api/sales'),
      fetch('/api/products')
    ]);
    const pData = await productsRes.json();
    setSales(await salesRes.json());
    setProducts(pData);
    
    // Initialize quantities
    const initialQs: Record<number, number> = {};
    pData.forEach((p: Product) => {
      initialQs[p.id] = 1;
    });
    setSelectedQuantities(initialQs);
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const addToCart = (product: Product) => {
    const qtyToAdd = selectedQuantities[product.id] || 1;
    if (product.quantity < qtyToAdd) return alert(`Only ${product.quantity} items available in stock.`);
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + qtyToAdd;
        if (newQty > product.quantity) {
          alert(`Cannot add more. Total stock is ${product.quantity}`);
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: newQty } 
            : item
        );
      }
      return [...prev, { product, quantity: qtyToAdd }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;

    try {
      // For simplicity, we process one product at a time in this demo
      // In a real app, you'd send the whole cart
      for (const item of cart) {
        await fetch('/api/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            product_id: item.product.id,
            quantity: item.quantity,
            payment_method: paymentMethod,
            staff_id: user.id
          })
        });
      }
      
      setIsModalOpen(false);
      setCart([]);
      fetchData();
    } catch (err) {
      alert('Failed to record sale');
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.product.selling_price * item.quantity), 0);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Sales</h1>
          <p className="text-slate-500">Manage transactions and view history.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gradient-emerald h-12 px-6">
          <Plus className="w-5 h-5" />
          New Sale
        </Button>
      </header>

      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border-main)] bg-[var(--color-bg-main)]/50 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] w-4 h-4" />
            <Input 
              placeholder="Search sales history..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-border-main)]">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Qty</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Staff</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-main)]">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-[var(--color-bg-main)]/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-mono text-[var(--color-text-muted)]">#{sale.id}</td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-[var(--color-text-main)]">{sale.product_name}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">{sale.quantity}</td>
                  <td className="px-6 py-4 text-sm font-bold text-emerald-600">KES {sale.total_price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-lg bg-[var(--color-bg-main)] text-[var(--color-text-muted)] text-xs font-medium">
                      {sale.payment_method}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">{sale.staff_name}</td>
                  <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">
                    {new Date(sale.timestamp).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Sale" variant="purple-blue">
        <div className="space-y-6">
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">Select Product & Quantity</label>
            <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto p-1">
              {products.map(p => (
                <div key={p.id} className="flex items-center gap-2 p-2 rounded-xl border border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{p.name}</p>
                    <p className="text-xs text-slate-500">KES {p.selling_price.toLocaleString()}</p>
                    <p className="text-[10px] text-emerald-600 font-bold">{p.quantity} in stock</p>
                  </div>
                  <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        min="0.01" 
                        step="any"
                        max={p.quantity}
                        value={selectedQuantities[p.id] || 1}
                        onChange={(e) => setSelectedQuantities({...selectedQuantities, [p.id]: parseFloat(e.target.value) || 0})}
                        className="w-16 px-2 py-1 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
                      />
                    <Button 
                      onClick={() => addToCart(p)}
                      disabled={p.quantity <= 0}
                      className="px-3 py-1.5 text-xs h-auto"
                    >
                      Add
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {cart.length > 0 && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">Cart</label>
              <div className="space-y-2">
                {cart.map(item => (
                  <div key={item.product.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{item.product.name}</p>
                      <p className="text-xs text-slate-500">x{item.quantity} @ KES {item.product.selling_price.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="text-sm font-bold">KES {(item.product.selling_price * item.quantity).toLocaleString()}</p>
                      <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-lg font-bold text-slate-900">Total</span>
                <span className="text-2xl font-bold text-emerald-600">KES {total.toLocaleString()}</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              <PaymentOption 
                active={paymentMethod === 'Cash'} 
                onClick={() => setPaymentMethod('Cash')} 
                icon={Banknote} 
                label="Cash" 
              />
              <PaymentOption 
                active={paymentMethod === 'M-Pesa'} 
                onClick={() => setPaymentMethod('M-Pesa')} 
                icon={Smartphone} 
                label="M-Pesa" 
              />
              <PaymentOption 
                active={paymentMethod === 'Card'} 
                onClick={() => setPaymentMethod('Card')} 
                icon={CreditCard} 
                label="Card" 
              />
            </div>
          </div>

          <Button 
            onClick={handleCompleteSale} 
            className="w-full py-4 text-lg gradient-emerald"
            disabled={cart.length === 0}
          >
            Complete Sale
          </Button>
        </div>
      </Modal>
    </div>
  );
};

const PaymentOption = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={cn(
      "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all",
      active ? "border-emerald-500 bg-emerald-50 text-emerald-600" : "border-slate-100 text-slate-500 hover:bg-slate-50"
    )}
  >
    <Icon className="w-6 h-6" />
    <span className="text-xs font-bold">{label}</span>
  </button>
);
