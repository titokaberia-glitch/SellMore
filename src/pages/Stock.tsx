import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Button, Input, Modal, Select, cn } from '../components/UI';
import { Package, Search, Plus, Filter, AlertTriangle, ArrowUpRight, Trash2 } from 'lucide-react';
import { Product, Supplier } from '../types';

export const Stock = () => {
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');
  
  const [products, setProducts] = React.useState<Product[]>([]);
  const [suppliers, setSuppliers] = React.useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [categoryFilter, setCategoryFilter] = React.useState('All Categories');

  // New Product State
  const [newProduct, setNewProduct] = React.useState({
    name: '',
    category: '',
    supplier_id: '',
    quantity: 0,
    cost_price: 0,
    selling_price: 0,
    min_stock_alert: 5
  });

  const [confirmDeleteId, setConfirmDeleteId] = React.useState<number | null>(null);

  const fetchData = async () => {
    const [prodRes, suppRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/suppliers')
    ]);
    setProducts(await prodRes.json());
    setSuppliers(await suppRes.json());
    setLoading(false);
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewProduct({
          name: '',
          category: '',
          supplier_id: '',
          quantity: 0,
          cost_price: 0,
          selling_price: 0,
          min_stock_alert: 5
        });
        fetchData();
      }
    } catch (err) {
      alert('Failed to add product');
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setConfirmDeleteId(null);
        fetchData();
      } else {
        alert('Failed to delete product');
      }
    } catch (err) {
      alert('An error occurred while deleting product');
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All Categories' || p.category === categoryFilter;
    const matchesLowStock = filterParam === 'low' ? p.quantity <= p.min_stock_alert : true;
    
    return matchesSearch && matchesCategory && matchesLowStock;
  });

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Stock</h1>
          <p className="text-slate-500">Manage your inventory and stock levels.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gradient-emerald h-12 px-6">
          <Plus className="w-5 h-5" />
          Add Product
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Items</p>
            <p className="text-2xl font-bold text-slate-900">{products.length}</p>
          </div>
        </Card>
        <Card className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low Stock</p>
            <p className="text-2xl font-bold text-slate-900">
              {products.filter(p => p.quantity <= p.min_stock_alert).length}
            </p>
          </div>
        </Card>
        <Card className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-600">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Stock Value</p>
            <p className="text-2xl font-bold text-slate-900">
              KES {products.reduce((sum, p) => sum + (p.cost_price * p.quantity), 0).toLocaleString()}
            </p>
          </div>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--color-border-main)] bg-[var(--color-bg-main)]/50 flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] w-4 h-4" />
            <Input 
              placeholder="Search products by name or category..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
            <Select 
              className="w-40"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option>All Categories</option>
              {Array.from(new Set(products.map(p => p.category))).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-border-main)]">
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Cost</th>
                <th className="px-6 py-4">Selling</th>
                <th className="px-6 py-4">Margin</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-main)]">
              {filteredProducts.map((product) => {
                const isLow = product.quantity <= product.min_stock_alert;
                const margin = ((product.selling_price - product.cost_price) / product.selling_price * 100).toFixed(1);
                
                return (
                  <tr key={product.id} className="hover:bg-[var(--color-bg-main)]/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-[var(--color-text-main)]">{product.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-lg bg-[var(--color-bg-main)] text-[var(--color-text-muted)] text-xs font-medium">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">{product.supplier_name || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-sm font-bold",
                          isLow ? "text-red-500" : "text-emerald-600"
                        )}>
                          {product.quantity}
                        </span>
                        {isLow && (
                          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[var(--color-text-muted)]">KES {product.cost_price.toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm font-bold text-[var(--color-text-main)]">KES {product.selling_price.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-lg">
                        {margin}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {confirmDeleteId === product.id ? (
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
                              handleDeleteProduct(product.id);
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
                            setConfirmDeleteId(product.id);
                          }}
                          className="text-slate-400 hover:text-red-500"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Product" variant="purple-blue">
        <form onSubmit={handleAddProduct} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <label className="text-sm font-medium">Product Name</label>
              <Input 
                required 
                value={newProduct.name}
                onChange={e => setNewProduct({...newProduct, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Input 
                required 
                value={newProduct.category}
                onChange={e => setNewProduct({...newProduct, category: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Supplier</label>
              <Select 
                value={newProduct.supplier_id}
                onChange={e => setNewProduct({...newProduct, supplier_id: e.target.value})}
              >
                <option value="">Select Supplier</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Initial Quantity</label>
              <Input 
                type="number" 
                step="any"
                required 
                value={newProduct.quantity}
                onChange={e => setNewProduct({...newProduct, quantity: parseFloat(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Min Stock Alert</label>
              <Input 
                type="number" 
                step="any"
                required 
                value={newProduct.min_stock_alert}
                onChange={e => setNewProduct({...newProduct, min_stock_alert: parseFloat(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Cost Price (KES)</label>
              <Input 
                type="number" 
                required 
                value={newProduct.cost_price}
                onChange={e => setNewProduct({...newProduct, cost_price: parseFloat(e.target.value)})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Selling Price (KES)</label>
              <Input 
                type="number" 
                required 
                value={newProduct.selling_price}
                onChange={e => setNewProduct({...newProduct, selling_price: parseFloat(e.target.value)})}
              />
            </div>
          </div>
          <Button type="submit" className="w-full py-3 gradient-emerald mt-4">
            Save Product
          </Button>
        </form>
      </Modal>
    </div>
  );
};
