import React from 'react';
import { Card, Button, Input, Modal } from '../components/UI';
import { Users, Plus, Search, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { Supplier } from '../types';

export const Suppliers = () => {
  const [suppliers, setSuppliers] = React.useState<Supplier[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [newSupplier, setNewSupplier] = React.useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });

  const fetchData = async () => {
    const res = await fetch('/api/suppliers');
    setSuppliers(await res.json());
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSupplier)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewSupplier({ name: '', phone: '', email: '', address: '', notes: '' });
        fetchData();
      }
    } catch (err) {
      alert('Failed to add supplier');
    }
  };

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Suppliers</h1>
          <p className="text-slate-500">Manage your vendor relationships.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gradient-emerald h-12 px-6">
          <Plus className="w-5 h-5" />
          Add Supplier
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
        <Input 
          placeholder="Search suppliers..." 
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSuppliers.map((supplier) => (
          <Card key={supplier.id} className="p-6 group hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-[var(--color-bg-main)] border border-[var(--color-border-main)] flex items-center justify-center text-[var(--color-text-muted)] font-bold text-xl">
                {supplier.name[0]}
              </div>
              <Button variant="ghost" className="p-2">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
            
            <h3 className="text-lg font-bold text-[var(--color-text-main)] mb-4">{supplier.name}</h3>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
                <Phone className="w-4 h-4" />
                {supplier.phone || 'No phone'}
              </div>
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
                <Mail className="w-4 h-4" />
                {supplier.email || 'No email'}
              </div>
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
                <MapPin className="w-4 h-4" />
                {supplier.address || 'No address'}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-[var(--color-border-main)] flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider">Status</span>
              <span className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">Active</span>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Supplier">
        <form onSubmit={handleAddSupplier} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Supplier Name</label>
            <Input 
              required 
              value={newSupplier.name}
              onChange={e => setNewSupplier({...newSupplier, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number</label>
              <Input 
                value={newSupplier.phone}
                onChange={e => setNewSupplier({...newSupplier, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input 
                type="email"
                value={newSupplier.email}
                onChange={e => setNewSupplier({...newSupplier, email: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Address</label>
            <Input 
              value={newSupplier.address}
              onChange={e => setNewSupplier({...newSupplier, address: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes</label>
            <textarea 
              className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
              rows={3}
              value={newSupplier.notes}
              onChange={e => setNewSupplier({...newSupplier, notes: e.target.value})}
            />
          </div>
          <Button type="submit" className="w-full py-3 gradient-emerald mt-4">
            Save Supplier
          </Button>
        </form>
      </Modal>
    </div>
  );
};
