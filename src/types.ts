export type Role = 'admin' | 'salesperson' | 'stock_manager' | 'cashier' | 'viewer';

export interface User {
  id: number;
  username: string;
  role: Role;
  name: string;
}

export interface Supplier {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  supplier_id?: number;
  supplier_name?: string;
  quantity: number;
  cost_price: number;
  selling_price: number;
  min_stock_alert: number;
}

export interface Sale {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  total_price: number;
  profit: number;
  payment_method: string;
  staff_id: number;
  staff_name: string;
  timestamp: string;
}

export interface Expense {
  id: number;
  title: string;
  category: string;
  amount: number;
  description?: string;
  timestamp: string;
}

export interface CashTransaction {
  id: number;
  type: 'in' | 'out';
  amount: number;
  reason: string;
  staff_id: number;
  staff_name: string;
  timestamp: string;
}

export interface DashboardSummary {
  salesToday: number;
  salesMonth: number;
  expensesMonth: number;
  netProfitMonth: number;
  cashAvailable: number;
  cashInHand: number;
  mpesaBalance: number;
  lowStockCount: number;
}
