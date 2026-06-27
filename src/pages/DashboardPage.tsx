import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../api/dashboardApi';
import Spinner from '../components/Spinner';
import ErrorMessage from '../components/ErrorMessage';

interface SummaryCardProps {
  label: string;
  value: number;
  colorClass: string;
  icon: React.ReactNode;
}

interface LowStockProduct {
  _id: string;
  name: string;
  sku: string;
  stock: number;
  reorderLevel: number;
}

interface DashboardSummary {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  lowStockProducts: LowStockProduct[];
}

function SummaryCard({ label, value, colorClass, icon }: SummaryCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-slate-700">
      <div className="absolute top-0 right-0 -mr-6 -mt-6 h-24 w-24 rounded-full opacity-10 blur-xl bg-current" />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorClass}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getDashboardSummary();
        setSummary(res.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Dashboard Overview</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Real-time summary of your products, orders, and stock alerts.
        </p>
      </div>

      <ErrorMessage message={error} />

      {summary && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              label="Total Products"
              value={summary.totalProducts}
              colorClass="bg-blue-500/10 text-blue-400"
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              }
            />
            <SummaryCard
              label="Total Orders"
              value={summary.totalOrders}
              colorClass="bg-green-500/10 text-green-400"
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              }
            />
            <SummaryCard
              label="Pending Orders"
              value={summary.pendingOrders}
              colorClass="bg-yellow-500/10 text-yellow-400"
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <SummaryCard
              label="Low Stock Alert"
              value={summary.lowStockProducts.length}
              colorClass="bg-red-500/10 text-red-400"
              icon={
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              }
            />
          </div>

          {summary.lowStockProducts.length > 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-xl">
              <div className="flex items-center gap-2 mb-6">
                <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                <h3 className="text-lg font-semibold text-white">Critical Low Stock Alerts</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-3 font-semibold">Product Name</th>
                      <th className="pb-3 font-semibold">SKU</th>
                      <th className="pb-3 font-semibold">Current Stock</th>
                      <th className="pb-3 font-semibold">Reorder Threshold</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {summary.lowStockProducts.map((p) => (
                      <tr key={p._id} className="group hover:bg-slate-800/20 transition">
                        <td className="py-4 font-medium text-white">{p.name}</td>
                        <td className="py-4">
                          <span className="inline-flex items-center rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300 border border-slate-700">
                            {p.sku}
                          </span>
                        </td>
                        <td className="py-4">
                          <span className="inline-flex items-center rounded-full bg-red-400/10 px-2.5 py-0.5 text-xs font-semibold text-red-400 border border-red-400/20">
                            {p.stock} left
                          </span>
                        </td>
                        <td className="py-4 text-slate-400">{p.reorderLevel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/10 p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-4 text-sm font-semibold text-slate-200">No stock alerts</h3>
              <p className="mt-1 text-sm text-slate-400">All products have healthy inventory levels.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
