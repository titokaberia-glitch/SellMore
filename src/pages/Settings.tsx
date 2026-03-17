import React from 'react';
import { Card, Button, Input, Select, Modal, cn } from '../components/UI';
import { User, Shield, Store, Bell, Moon, Sun, Cloud, HelpCircle, ChevronRight, Trash2, AlertTriangle } from 'lucide-react';

export const Settings = ({ user, theme, onToggleTheme }: { user: any; theme: 'light' | 'dark'; onToggleTheme: () => void }) => {
  const [users, setUsers] = React.useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isClearing, setIsClearing] = React.useState(false);
  const [newUser, setNewUser] = React.useState({
    username: '',
    password: '',
    name: '',
    role: 'salesperson',
    phone: ''
  });

  const fetchUsers = async () => {
    const res = await fetch('/api/users');
    setUsers(await res.json());
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewUser({ username: '', password: '', name: '', role: 'salesperson', phone: '' });
        fetchUsers();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add user');
      }
    } catch (err) {
      alert('Failed to add user');
    }
  };

  const [showConfirmClear, setShowConfirmClear] = React.useState(false);

  const handleClearSales = async () => {
    setIsClearing(true);
    try {
      const res = await fetch('/api/sales', { method: 'DELETE' });
      if (res.ok) {
        alert('All sales data has been cleared successfully.');
        setShowConfirmClear(false);
      } else {
        alert('Failed to clear sales data.');
      }
    } catch (err) {
      alert('An error occurred while clearing sales data.');
    } finally {
      setIsClearing(false);
    }
  };

  const [isPasswordModalOpen, setIsPasswordModalOpen] = React.useState(false);
  const [passwordForm, setPasswordForm] = React.useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    try {
      const res = await fetch('/api/users/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      if (res.ok) {
        alert("Password changed successfully");
        setIsPasswordModalOpen(false);
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        const err = await res.json();
        alert(err.error || "Failed to change password");
      }
    } catch (err) {
      alert("An error occurred");
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Settings</h1>
        <p className="text-[var(--color-text-muted)]">Manage your account and business preferences.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-0 overflow-hidden">
            <div className="p-6 border-b border-[var(--color-border-main)] bg-[var(--color-bg-main)]">
              <h3 className="font-bold text-[var(--color-text-main)]">Business Profile</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Shop Name</label>
                  <Input defaultValue="SellMore Retailers" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Currency</label>
                  <Select>
                    <option>KES - Kenyan Shilling</option>
                    <option>USD - US Dollar</option>
                    <option>UGX - Ugandan Shilling</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Tax Rate (%)</label>
                <Input type="number" defaultValue="16" />
              </div>
              <Button className="gradient-emerald">Update Profile</Button>
            </div>
          </Card>

          <Card className="p-0 overflow-hidden">
            <div className="p-6 border-b border-[var(--color-border-main)] bg-[var(--color-bg-main)]">
              <h3 className="font-bold text-[var(--color-text-main)]">User Management</h3>
            </div>
            <div className="divide-y divide-[var(--color-border-main)]">
              {users.map(u => (
                <UserRow key={u.id} name={u.name} role={u.role} />
              ))}
              <div className="p-4">
                <Button onClick={() => setIsModalOpen(true)} variant="outline" className="w-full">Add New User</Button>
              </div>
            </div>
          </Card>

          {user.role === 'admin' && (
            <Card className="p-0 overflow-hidden border-red-200 dark:border-red-900/30">
              <div className="p-6 border-b border-red-100 dark:border-red-900/20 bg-red-50/50 dark:bg-red-900/10 flex items-center gap-3">
                <AlertTriangle className="text-red-500 w-5 h-5" />
                <h3 className="font-bold text-red-600 dark:text-red-400">Danger Zone</h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-bold text-[var(--color-text-main)]">Clear Sales Data</p>
                    <p className="text-sm text-[var(--color-text-muted)]">Permanently delete all transaction history and reset sales-related cash balances.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {showConfirmClear ? (
                      <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setShowConfirmClear(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={handleClearSales}
                          disabled={isClearing}
                        >
                          {isClearing ? 'Clearing...' : 'Confirm Delete'}
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        variant="danger" 
                        onClick={() => setShowConfirmClear(true)}
                        className="shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                        Clear All Sales
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-[var(--color-text-main)] mb-4">Preferences</h3>
            <div className="space-y-4">
              <ToggleSetting icon={Bell} label="Push Notifications" active />
              <ToggleSetting 
                icon={theme === 'light' ? Moon : Sun} 
                label={theme === 'light' ? "Dark Mode" : "Light Mode"} 
                active={theme === 'dark'} 
                onClick={onToggleTheme}
              />
              <ToggleSetting icon={Cloud} label="Cloud Backup" active />
            </div>
          </Card>

          <Card className="p-6 bg-emerald-600 text-white border-none">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6" />
              <h3 className="font-bold">Security Status</h3>
            </div>
            <p className="text-emerald-100 text-sm mb-4">Your data is being backed up every 24 hours to our secure cloud servers.</p>
            <div className="flex flex-col gap-2">
              <Button 
                onClick={() => setIsPasswordModalOpen(true)}
                className="bg-white/20 hover:bg-white/30 text-white border-none w-full"
              >
                Change Password
              </Button>
            </div>
          </Card>

          <div className="space-y-2">
            <button className="w-full flex items-center justify-between p-4 bg-[var(--color-bg-card)] rounded-2xl border border-[var(--color-border-main)] hover:bg-[var(--color-bg-main)] transition-all group">
              <div className="flex items-center gap-3">
                <HelpCircle className="text-slate-400 group-hover:text-emerald-500" />
                <span className="font-medium text-[var(--color-text-main)]">Help & Support</span>
              </div>
              <ChevronRight className="text-slate-300" />
            </button>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New User">
        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Full Name</label>
            <Input 
              required 
              value={newUser.name}
              onChange={e => setNewUser({...newUser, name: e.target.value})}
              placeholder="e.g. John Doe"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Username</label>
              <Input 
                required 
                value={newUser.username}
                onChange={e => setNewUser({...newUser, username: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input 
                type="password"
                required 
                value={newUser.password}
                onChange={e => setNewUser({...newUser, password: e.target.value})}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number</label>
              <Input 
                value={newUser.phone}
                onChange={e => setNewUser({...newUser, phone: e.target.value})}
                placeholder="e.g. +254..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select 
                value={newUser.role}
                onChange={e => setNewUser({...newUser, role: e.target.value})}
              >
                <option value="admin">Admin</option>
                <option value="salesperson">Staff / Salesperson</option>
                <option value="stock_manager">Stock Manager</option>
                <option value="cashier">Cashier</option>
              </Select>
            </div>
          </div>
          <Button type="submit" className="w-full py-3 gradient-emerald mt-4">
            Create User
          </Button>
        </form>
      </Modal>

      <Modal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} title="Change Password">
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Current Password</label>
            <Input 
              type="password"
              required 
              value={passwordForm.currentPassword}
              onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">New Password</label>
            <Input 
              type="password"
              required 
              value={passwordForm.newPassword}
              onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Confirm New Password</label>
            <Input 
              type="password"
              required 
              value={passwordForm.confirmPassword}
              onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
            />
          </div>
          <Button type="submit" className="w-full py-3 gradient-emerald mt-4">
            Update Password
          </Button>
        </form>
      </Modal>
    </div>
  );
};

const UserRow = ({ name, role }: any) => (
  <div className="p-4 flex items-center justify-between hover:bg-[var(--color-bg-main)] transition-colors">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-[var(--color-bg-main)] border border-[var(--color-border-main)] flex items-center justify-center text-[var(--color-text-muted)] font-bold">
        {name[0]}
      </div>
      <div>
        <p className="text-sm font-bold text-[var(--color-text-main)]">{name}</p>
        <p className="text-xs text-[var(--color-text-muted)] capitalize">{role.replace('_', ' ')}</p>
      </div>
    </div>
    <Button variant="ghost" className="text-xs">Edit</Button>
  </div>
);

const ToggleSetting = ({ icon: Icon, label, active, onClick }: any) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <Icon className="w-5 h-5 text-slate-400" />
      <span className="text-sm font-medium text-[var(--color-text-main)]">{label}</span>
    </div>
    <button 
      onClick={onClick}
      className={cn(
        "w-10 h-6 rounded-full transition-all relative",
        active ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
      )}
    >
      <div className={cn(
        "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
        active ? "right-1" : "left-1"
      )} />
    </button>
  </div>
);
