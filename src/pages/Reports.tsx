import React from 'react';
import { motion } from 'motion/react';
import { Card, Button, Modal, cn } from '../components/UI';
import { FileText, Download, Share2, Calendar, ChevronRight, Printer } from 'lucide-react';

export const Reports = () => {
  const [generating, setGenerating] = React.useState<string | null>(null);
  const [reportData, setReportData] = React.useState<any>(null);
  const [activeReport, setActiveReport] = React.useState<string | null>(null);

  const handleGenerate = async (title: string) => {
    setGenerating(title);
    
    let endpoint = '';
    if (title === 'Daily Sales Report') endpoint = '/api/reports/sales-summary';
    else if (title === 'Cash Flow Analysis') endpoint = '/api/reports/payment-methods';
    else if (title === 'Monthly P&L Statement') endpoint = '/api/reports/profit-loss';
    else if (title === 'Stock Movement Report') endpoint = '/api/reports/stock-movement';
    else if (title === 'Supplier Performance') endpoint = '/api/reports/supplier-performance';
    else if (title === 'Expense Breakdown') endpoint = '/api/reports/expense-summary';
    else {
      setTimeout(() => {
        setGenerating(null);
        alert(`${title} generation is being implemented.`);
      }, 1000);
      return;
    }

    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      setReportData(data);
      setActiveReport(title);
    } catch (err) {
      alert('Failed to generate report');
    } finally {
      setGenerating(null);
    }
  };

  const reportTypes = [
    { title: 'Daily Sales Report', description: 'Summary of all transactions today.', icon: FileText, color: 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' },
    { title: 'Cash Flow Analysis', description: 'Detailed breakdown of cash in vs cash out.', icon: FileText, color: 'bg-pink-100 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400' },
    { title: 'Monthly P&L Statement', description: 'Profit and loss overview for the current month.', icon: FileText, color: 'bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400' },
    { title: 'Stock Movement Report', description: 'Track how stock is entering and leaving your shop.', icon: FileText, color: 'bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400' },
    { title: 'Supplier Performance', description: 'Analyze which suppliers are most reliable.', icon: FileText, color: 'bg-purple-100 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400' },
    { title: 'Expense Breakdown', description: 'Categorized view of all business expenses.', icon: FileText, color: 'bg-slate-100 dark:bg-slate-500/10 text-slate-600 dark:text-slate-400' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Reports</h1>
          <p className="text-[var(--color-text-muted)]">Generate and export business data.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="w-4 h-4" />
            Select Range
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportTypes.map((report, idx) => (
          <Card 
            key={idx} 
            onClick={() => handleGenerate(report.title)}
            className={cn(
              "p-6 flex items-center gap-6 group hover:border-emerald-200 dark:hover:border-emerald-500/30 transition-all cursor-pointer relative overflow-hidden",
              generating === report.title && "opacity-70 pointer-events-none"
            )}
          >
            {generating === report.title && (
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute top-0 left-0 right-0 h-1 bg-emerald-500"
              />
            )}
            <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shrink-0", report.color)}>
              <report.icon size={32} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-[var(--color-text-main)] mb-1">
                {generating === report.title ? 'Generating...' : report.title}
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] line-clamp-1">{report.description}</p>
            </div>
            <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 hover:bg-[var(--color-bg-main)] rounded-lg text-[var(--color-text-muted)] hover:text-emerald-600 transition-colors">
                <Download size={20} />
              </button>
              <button className="p-2 hover:bg-[var(--color-bg-main)] rounded-lg text-[var(--color-text-muted)] hover:text-blue-600 transition-colors">
                <Share2 size={20} />
              </button>
            </div>
            <ChevronRight className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
          </Card>
        ))}
      </div>

      <Modal 
        isOpen={!!activeReport} 
        onClose={() => setActiveReport(null)} 
        title={activeReport || ''}
        variant="purple-blue"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--color-text-muted)]">Generated on {new Date().toLocaleString()}</p>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-4 h-4" />
              Print
            </Button>
          </div>

          <div className="border border-[var(--color-border-main)] rounded-2xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-[var(--color-bg-main)]">
                <tr className="text-xs font-bold text-[var(--color-text-muted)] uppercase">
                  {activeReport === 'Daily Sales Report' && (
                    <>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-center">Qty</th>
                      <th className="px-4 py-3 text-right">Sales</th>
                      <th className="px-4 py-3 text-right">Profit</th>
                    </>
                  )}
                  {activeReport === 'Cash Flow Analysis' && (
                    <>
                      <th className="px-4 py-3">Payment Method</th>
                      <th className="px-4 py-3 text-right">Total Amount</th>
                    </>
                  )}
                  {activeReport === 'Monthly P&L Statement' && (
                    <>
                      <th className="px-4 py-3">Item</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                    </>
                  )}
                  {activeReport === 'Stock Movement Report' && (
                    <>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-center">Sold Qty</th>
                      <th className="px-4 py-3 text-right">Current Stock</th>
                    </>
                  )}
                  {activeReport === 'Supplier Performance' && (
                    <>
                      <th className="px-4 py-3">Supplier</th>
                      <th className="px-4 py-3 text-center">Products</th>
                      <th className="px-4 py-3 text-right">Total Stock</th>
                    </>
                  )}
                  {activeReport === 'Expense Breakdown' && (
                    <>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Total Spent</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-main)]">
                {Array.isArray(reportData) && reportData.length > 0 ? reportData.map((row: any, i: number) => (
                  <tr key={i} className="text-sm">
                    {activeReport === 'Daily Sales Report' && (
                      <>
                        <td className="px-4 py-3 font-medium">{row.product_name}</td>
                        <td className="px-4 py-3 text-center">{row.total_quantity}</td>
                        <td className="px-4 py-3 text-right">KES {row.total_sales.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-emerald-600 font-bold">KES {row.total_profit.toLocaleString()}</td>
                      </>
                    )}
                    {activeReport === 'Cash Flow Analysis' && (
                      <>
                        <td className="px-4 py-3 font-medium">{row.payment_method}</td>
                        <td className="px-4 py-3 text-right font-bold">KES {row.total.toLocaleString()}</td>
                      </>
                    )}
                    {activeReport === 'Monthly P&L Statement' && (
                      <>
                        <td className="px-4 py-3 font-medium">{row.label}</td>
                        <td className={cn(
                          "px-4 py-3 text-right font-bold",
                          row.type === 'income' ? "text-emerald-600" : row.type === 'expense' ? "text-red-500" : "text-blue-600"
                        )}>
                          KES {row.value.toLocaleString()}
                        </td>
                      </>
                    )}
                    {activeReport === 'Stock Movement Report' && (
                      <>
                        <td className="px-4 py-3 font-medium">{row.name}</td>
                        <td className="px-4 py-3 text-center font-bold">{row.sold_qty || 0}</td>
                        <td className="px-4 py-3 text-right text-[var(--color-text-muted)]">{row.current_stock}</td>
                      </>
                    )}
                    {activeReport === 'Supplier Performance' && (
                      <>
                        <td className="px-4 py-3 font-medium">{row.supplier_name}</td>
                        <td className="px-4 py-3 text-center">{row.product_count}</td>
                        <td className="px-4 py-3 text-right font-bold">{row.total_stock || 0}</td>
                      </>
                    )}
                    {activeReport === 'Expense Breakdown' && (
                      <>
                        <td className="px-4 py-3 font-medium">{row.category}</td>
                        <td className="px-4 py-3 text-right font-bold text-red-500">KES {row.total.toLocaleString()}</td>
                      </>
                    )}
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                      No data available for this report.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1 gradient-emerald">
              <Download className="w-4 h-4" />
              Download PDF
            </Button>
            <Button variant="outline" className="flex-1">
              <Share2 className="w-4 h-4" />
              Share Report
            </Button>
          </div>
        </div>
      </Modal>

      <Card className="p-8 bg-slate-900 text-white border-none overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2">Automated Reports</h2>
          <p className="text-slate-400 max-w-md mb-6">
            Schedule reports to be sent directly to your email or WhatsApp every evening at closing time.
          </p>
          <Button className="bg-emerald-500 hover:bg-emerald-600 text-white border-none">
            Configure Automation
          </Button>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-emerald-500/20 to-transparent pointer-events-none" />
        <FileText className="absolute -right-8 -bottom-8 text-white/5" size={240} />
      </Card>
    </div>
  );
};
