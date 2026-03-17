import React from 'react';
import { Card, cn } from '../components/UI';
import { TrendingUp, DollarSign, Package, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ProfitDetails = () => {
  const navigate = useNavigate();
  const [data, setData] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch('/api/reports/sales-summary')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-4">
        <button 
          onClick={() => {
            if (window.history.length > 2) {
              navigate(-1);
            } else {
              navigate('/');
            }
          }}
          className="p-2 hover:bg-[var(--color-bg-card)] rounded-xl transition-colors text-[var(--color-text-muted)]"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-main)] tracking-tight">Profit Details</h1>
          <p className="text-[var(--color-text-muted)]">Breakdown of sales and profit per item.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Total Sales</p>
          <p className="text-2xl font-bold text-[var(--color-text-main)]">
            KES {data.reduce((sum, item) => sum + (item.total_sales ?? 0), 0).toLocaleString()}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Total Profit</p>
          <p className="text-2xl font-bold text-emerald-600">
            KES {data.reduce((sum, item) => sum + (item.total_profit ?? 0), 0).toLocaleString()}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-1">Avg Margin</p>
          <p className="text-2xl font-bold text-blue-600">
            {(data.reduce((sum, item) => sum + ((item.total_profit ?? 0) / (item.total_sales || 1) * 100), 0) / (data.length || 1)).toFixed(1)}%
          </p>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider border-b border-[var(--color-border-main)]">
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4 text-center">Qty Sold</th>
                <th className="px-6 py-4 text-right">Total Sales</th>
                <th className="px-6 py-4 text-right">Total Profit</th>
                <th className="px-6 py-4 text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-main)]">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-[var(--color-text-muted)]">Loading data...</td></tr>
              ) : data.map((item, idx) => (
                <tr key={idx} className="hover:bg-[var(--color-bg-main)]/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-semibold text-[var(--color-text-main)]">{item.product_name}</td>
                  <td className="px-6 py-4 text-sm text-center text-[var(--color-text-main)] font-bold">{item.total_quantity ?? 0}</td>
                  <td className="px-6 py-4 text-sm text-right text-[var(--color-text-muted)]">KES {(item.total_sales ?? 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-right text-emerald-600 font-bold">KES {(item.total_profit ?? 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-lg">
                      {((item.total_profit ?? 0) / (item.total_sales || 1) * 100).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
