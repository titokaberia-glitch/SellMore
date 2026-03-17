import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("sellmore.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('admin', 'salesperson', 'stock_manager', 'cashier', 'viewer')),
    name TEXT,
    phone TEXT
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT,
    supplier_id INTEGER,
    quantity REAL DEFAULT 0,
    cost_price REAL,
    selling_price REAL,
    min_stock_alert REAL DEFAULT 5,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  );

  CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    quantity REAL,
    total_price REAL,
    profit REAL,
    payment_method TEXT,
    staff_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (staff_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    amount REAL,
    description TEXT,
    payment_method TEXT DEFAULT 'Cash',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cash_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT CHECK(type IN ('in', 'out')),
    amount REAL,
    reason TEXT,
    payment_method TEXT DEFAULT 'Cash',
    staff_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staff_id) REFERENCES users(id)
  );
`);

// Migration: Add columns if they don't exist (for existing databases)
try { db.exec("ALTER TABLE users ADD COLUMN phone TEXT;"); } catch (e) {}
try { db.exec("ALTER TABLE expenses ADD COLUMN payment_method TEXT DEFAULT 'Cash';"); } catch (e) {}
try { db.exec("ALTER TABLE cash_transactions ADD COLUMN payment_method TEXT DEFAULT 'Cash';"); } catch (e) {}

  // Seed admin user if not exists
  const adminExists = db.prepare("SELECT * FROM users WHERE username = ?").get("admin");
  if (!adminExists) {
    db.prepare("INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)").run(
      "admin",
      "hello",
      "admin",
      "Administrator"
    );

    // Seed Suppliers
    db.prepare("INSERT INTO suppliers (name, phone, email, address) VALUES (?, ?, ?, ?)").run(
      "Global Electronics", "+254 711 222 333", "sales@globalelec.com", "Nairobi, Kenya"
    );
    db.prepare("INSERT INTO suppliers (name, phone, email, address) VALUES (?, ?, ?, ?)").run(
      "Fresh Foods Ltd", "+254 700 111 222", "orders@freshfoods.co.ke", "Mombasa Road"
    );

    // Seed Products
    db.prepare(`
      INSERT INTO products (name, category, supplier_id, quantity, cost_price, selling_price, min_stock_alert)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run("Samsung Galaxy S23", "Electronics", 1, 15, 85000, 110000, 5);
    
    db.prepare(`
      INSERT INTO products (name, category, supplier_id, quantity, cost_price, selling_price, min_stock_alert)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run("Organic Honey 500g", "Groceries", 2, 50, 450, 750, 10);

    db.prepare(`
      INSERT INTO products (name, category, supplier_id, quantity, cost_price, selling_price, min_stock_alert)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run("Wireless Mouse", "Electronics", 1, 3, 1200, 2500, 5);

    // Seed Sales
    db.prepare(`
      INSERT INTO sales (product_id, quantity, total_price, profit, payment_method, staff_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(1, 1, 110000, 25000, "M-Pesa", 1);

    // Seed Expenses
    db.prepare(`
      INSERT INTO expenses (title, category, amount, description)
      VALUES (?, ?, ?, ?)
    `).run("Monthly Rent", "Rent", 45000, "Shop rent for Feb 2026");

    // Seed Cash
    db.prepare(`
      INSERT INTO cash_transactions (type, amount, reason, staff_id)
      VALUES ('in', ?, ?, ?)
    `).run(110000, "Sale of Samsung Galaxy S23", 1);
  } else {
    // Ensure existing admin has the correct default password for this task
    db.prepare("UPDATE users SET password = ? WHERE username = ?").run("hello", "admin");
  }

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  
  // Auth (Simplified for demo)
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Products
  app.get("/api/products", (req, res) => {
    const products = db.prepare(`
      SELECT p.*, s.name as supplier_name 
      FROM products p 
      LEFT JOIN suppliers s ON p.supplier_id = s.id
    `).all();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { name, category, supplier_id, quantity, cost_price, selling_price, min_stock_alert } = req.body;
    const info = db.prepare(`
      INSERT INTO products (name, category, supplier_id, quantity, cost_price, selling_price, min_stock_alert)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(name, category, supplier_id, quantity, cost_price, selling_price, min_stock_alert);
    res.json({ id: info.lastInsertRowid });
  });

  app.patch("/api/products/:id", (req, res) => {
    const { id } = req.params;
    const { quantity } = req.body;
    db.prepare("UPDATE products SET quantity = ? WHERE id = ?").run(quantity, id);
    res.json({ success: true });
  });

  // Sales
  app.get("/api/sales", (req, res) => {
    const sales = db.prepare(`
      SELECT s.*, p.name as product_name, u.name as staff_name
      FROM sales s
      JOIN products p ON s.product_id = p.id
      JOIN users u ON s.staff_id = u.id
      ORDER BY timestamp DESC
    `).all();
    res.json(sales);
  });

  app.post("/api/sales", (req, res) => {
    const { product_id, quantity, payment_method, staff_id } = req.body;
    
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id) as any;
    if (!product || product.quantity < quantity) {
      return res.status(400).json({ error: "Insufficient stock" });
    }

    const total_price = product.selling_price * quantity;
    const profit = (product.selling_price - product.cost_price) * quantity;

    const transaction = db.transaction(() => {
      // Record sale
      db.prepare(`
        INSERT INTO sales (product_id, quantity, total_price, profit, payment_method, staff_id)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(product_id, quantity, total_price, profit, payment_method, staff_id);

      // Deduct stock
      db.prepare("UPDATE products SET quantity = quantity - ? WHERE id = ?").run(quantity, product_id);

      // Record cash in
      db.prepare(`
        INSERT INTO cash_transactions (type, amount, reason, payment_method, staff_id)
        VALUES ('in', ?, ?, ?, ?)
      `).run(total_price, `Sale of ${product.name} (x${quantity})`, payment_method, staff_id);
    });

    transaction();
    res.json({ success: true });
  });

  // Suppliers
  app.get("/api/suppliers", (req, res) => {
    const suppliers = db.prepare("SELECT * FROM suppliers").all();
    res.json(suppliers);
  });

  app.post("/api/suppliers", (req, res) => {
    const { name, phone, email, address, notes } = req.body;
    const info = db.prepare(`
      INSERT INTO suppliers (name, phone, email, address, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(name, phone, email, address, notes);
    res.json({ id: info.lastInsertRowid });
  });

  // Expenses
  app.get("/api/expenses", (req, res) => {
    const expenses = db.prepare("SELECT * FROM expenses ORDER BY timestamp DESC").all();
    res.json(expenses);
  });

  app.post("/api/expenses", (req, res) => {
    const { title, category, amount, description, payment_method, staff_id } = req.body;
    
    const transaction = db.transaction(() => {
      db.prepare(`
        INSERT INTO expenses (title, category, amount, description, payment_method)
        VALUES (?, ?, ?, ?, ?)
      `).run(title, category, amount, description, payment_method);

      // Record cash out
      db.prepare(`
        INSERT INTO cash_transactions (type, amount, reason, payment_method, staff_id)
        VALUES ('out', ?, ?, ?, ?)
      `).run(amount, `Expense: ${title}`, payment_method, staff_id);
    });

    transaction();
    res.json({ success: true });
  });

  app.delete("/api/expenses/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM expenses WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/products/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM products WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Cash Transactions
  app.get("/api/cash", (req, res) => {
    const transactions = db.prepare(`
      SELECT c.*, u.name as staff_name
      FROM cash_transactions c
      LEFT JOIN users u ON c.staff_id = u.id
      ORDER BY timestamp DESC
    `).all();
    res.json(transactions);
  });

  app.post("/api/cash", (req, res) => {
    const { type, amount, reason, payment_method, staff_id } = req.body;
    db.prepare(`
      INSERT INTO cash_transactions (type, amount, reason, payment_method, staff_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(type, amount, reason, payment_method, staff_id);
    res.json({ success: true });
  });

  // Analytics
  app.get("/api/analytics/summary", (req, res) => {
    const range = req.query.range || 'today';
    const today = new Date().toISOString().split('T')[0];
    const month = today.substring(0, 7);
    
    let dateFilter = "date(timestamp) = ?";
    let dateParam = today;

    if (range === 'month') {
      dateFilter = "strftime('%Y-%m', timestamp) = ?";
      dateParam = month;
    } else if (range === 'week') {
      // Simple week filter: last 7 days
      dateFilter = "timestamp >= date('now', '-7 days')";
      dateParam = ""; // Not used for this filter
    }

    const salesQuery = range === 'week' 
      ? "SELECT SUM(total_price) as total FROM sales WHERE " + dateFilter
      : "SELECT SUM(total_price) as total FROM sales WHERE " + dateFilter;
    
    const salesVal = (range === 'week'
      ? db.prepare(salesQuery).get()
      : db.prepare(salesQuery).get(dateParam)) as any;

    const salesMonth = db.prepare("SELECT SUM(total_price) as total FROM sales WHERE strftime('%Y-%m', timestamp) = ?").get(month) as any;
    const expensesMonth = db.prepare("SELECT SUM(amount) as total FROM expenses WHERE strftime('%Y-%m', timestamp) = ?").get(month) as any;
    const profitMonth = db.prepare("SELECT SUM(profit) as total FROM sales WHERE strftime('%Y-%m', timestamp) = ?").get(month) as any;
    
    const cashIn = db.prepare("SELECT SUM(amount) as total FROM cash_transactions WHERE type = 'in'").get() as any;
    const cashOut = db.prepare("SELECT SUM(amount) as total FROM cash_transactions WHERE type = 'out'").get() as any;

    const cashInHand = db.prepare("SELECT SUM(amount) as total FROM cash_transactions WHERE type = 'in' AND payment_method = 'Cash'").get() as any;
    const cashOutHand = db.prepare("SELECT SUM(amount) as total FROM cash_transactions WHERE type = 'out' AND payment_method = 'Cash'").get() as any;
    
    const mpesaIn = db.prepare("SELECT SUM(amount) as total FROM cash_transactions WHERE type = 'in' AND payment_method = 'M-Pesa'").get() as any;
    const mpesaOut = db.prepare("SELECT SUM(amount) as total FROM cash_transactions WHERE type = 'out' AND payment_method = 'M-Pesa'").get() as any;

    const lowStock = db.prepare("SELECT COUNT(*) as count FROM products WHERE quantity <= min_stock_alert").get() as any;

    res.json({
      salesToday: salesVal?.total || 0,
      salesMonth: salesMonth?.total || 0,
      expensesMonth: expensesMonth?.total || 0,
      netProfitMonth: (profitMonth?.total || 0) - (expensesMonth?.total || 0),
      cashAvailable: (cashIn?.total || 0) - (cashOut?.total || 0),
      cashInHand: (cashInHand?.total || 0) - (cashOutHand?.total || 0),
      mpesaBalance: (mpesaIn?.total || 0) - (mpesaOut?.total || 0),
      lowStockCount: lowStock?.count || 0
    });
  });

  app.get("/api/analytics/charts", (req, res) => {
    const salesTrend = db.prepare(`
      SELECT date(timestamp) as date, SUM(total_price) as amount
      FROM sales
      GROUP BY date(timestamp)
      ORDER BY date ASC
      LIMIT 30
    `).all();

    const topProducts = db.prepare(`
      SELECT p.name, SUM(s.quantity) as sold
      FROM sales s
      JOIN products p ON s.product_id = p.id
      GROUP BY p.id
      ORDER BY sold DESC
      LIMIT 5
    `).all();

    const categoryPerformance = db.prepare(`
      SELECT p.category, SUM(s.total_price) as value
      FROM sales s
      JOIN products p ON s.product_id = p.id
      GROUP BY p.category
    `).all();

    res.json({ salesTrend, topProducts, categoryPerformance });
  });

  // Reports
  app.get("/api/reports/sales-summary", (req, res) => {
    const summary = db.prepare(`
      SELECT 
        p.name as product_name,
        SUM(s.quantity) as total_quantity,
        SUM(s.total_price) as total_sales,
        SUM(s.profit) as total_profit
      FROM sales s
      JOIN products p ON s.product_id = p.id
      GROUP BY p.id
      ORDER BY total_sales DESC
    `).all();
    res.json(summary);
  });

  app.get("/api/reports/payment-methods", (req, res) => {
    const methods = db.prepare(`
      SELECT payment_method, SUM(total_price) as total
      FROM sales
      GROUP BY payment_method
    `).all();
    res.json(methods);
  });

  app.get("/api/reports/profit-loss", (req, res) => {
    const month = new Date().toISOString().slice(0, 7);
    const sales = db.prepare("SELECT SUM(total_price) as total, SUM(profit) as profit FROM sales WHERE strftime('%Y-%m', timestamp) = ?").get(month) as any;
    const expenses = db.prepare("SELECT SUM(amount) as total FROM expenses WHERE strftime('%Y-%m', timestamp) = ?").get(month) as any;
    
    res.json([
      { label: 'Total Sales', value: sales?.total || 0, type: 'income' },
      { label: 'Gross Profit', value: sales?.profit || 0, type: 'income' },
      { label: 'Total Expenses', value: expenses?.total || 0, type: 'expense' },
      { label: 'Net Profit', value: (sales?.profit || 0) - (expenses?.total || 0), type: 'net' }
    ]);
  });

  app.get("/api/reports/stock-movement", (req, res) => {
    const movement = db.prepare(`
      SELECT p.name, p.quantity as current_stock, 
             (SELECT SUM(quantity) FROM sales WHERE product_id = p.id) as sold_qty
      FROM products p
      ORDER BY sold_qty DESC
    `).all();
    res.json(movement);
  });

  app.get("/api/reports/supplier-performance", (req, res) => {
    const performance = db.prepare(`
      SELECT s.name as supplier_name, COUNT(p.id) as product_count, SUM(p.quantity) as total_stock
      FROM suppliers s
      LEFT JOIN products p ON s.id = p.supplier_id
      GROUP BY s.id
    `).all();
    res.json(performance);
  });

  app.get("/api/reports/expense-summary", (req, res) => {
    const summary = db.prepare(`
      SELECT category, SUM(amount) as total
      FROM expenses
      GROUP BY category
      ORDER BY total DESC
    `).all();
    res.json(summary);
  });

  // User Management
  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT id, username, name, role, phone FROM users").all();
    res.json(users);
  });

  app.post("/api/users", (req, res) => {
    const { username, password, role, name, phone } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO users (username, password, role, name, phone)
        VALUES (?, ?, ?, ?, ?)
      `).run(username, password, role, name, phone);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/users/password", (req, res) => {
    const { userId, currentPassword, newPassword } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE id = ? AND password = ?").get(userId, currentPassword) as any;
    
    if (!user) {
      return res.status(401).json({ error: "Incorrect current password" });
    }

    db.prepare("UPDATE users SET password = ? WHERE id = ?").run(newPassword, userId);
    res.json({ success: true });
  });

  app.delete("/api/sales", (req, res) => {
    try {
      db.transaction(() => {
        db.prepare("DELETE FROM sales").run();
        db.prepare("DELETE FROM cash_transactions WHERE reason LIKE 'Sale of%'").run();
      })();
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
