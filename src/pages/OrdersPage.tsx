import { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus } from '../api/ordersApi';
import { getProducts } from '../api/productsApi';
import Spinner from '../components/Spinner';
import ErrorMessage from '../components/ErrorMessage';
import OrderModal from '../components/OrderModal';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Cancelled'];

interface OrderItem {
  productId: {
    _id: string;
    name: string;
  } | null;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  createdAt: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  isActive: boolean;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getOrders();
      setOrders(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load orders lists.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await getProducts({ limit: 100 });
      setProducts(res.data.data);
    } catch (_) {}
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateOrderStatus(id, status);
      fetchOrders();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Status update failed.');
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20';
      case 'Confirmed':
        return 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20';
      case 'Cancelled':
        return 'bg-red-400/10 text-red-400 border-red-400/20';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Orders</h2>
          <p className="mt-1 text-sm text-slate-400">
            Create new customer orders and manage fulfillment status updates.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-500 transition duration-200"
        >
          <svg className="mr-1.5 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Order
        </button>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Spinner />
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3.5 font-semibold">Customer</th>
                  <th className="pb-3.5 font-semibold">Order Items</th>
                  <th className="pb-3.5 font-semibold">Total Amount</th>
                  <th className="pb-3.5 font-semibold">Status</th>
                  <th className="pb-3.5 font-semibold">Created At</th>
                  <th className="pb-3.5 font-semibold text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-medium">
                      No orders placed yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o._id} className="group hover:bg-slate-800/10 transition">
                      <td className="py-4 font-semibold text-white">{o.customerName}</td>
                      <td className="py-4">
                        <ul className="space-y-1 text-slate-400 text-xs">
                          {o.items.map((item, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                              <span className="font-medium text-slate-300">{item.productId?.name || 'Unknown Item'}</span>
                              <span>×</span>
                              <span className="font-semibold text-white">{item.quantity}</span>
                              <span className="text-slate-500">(@ ₹{item.price})</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-4 font-semibold text-white text-base">₹{o.totalAmount}</td>
                      <td className="py-4">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${statusBadge(o.status)}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="py-4 text-slate-400">
                        {new Date(o.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="py-4 text-right">
                        <select
                          className="inline-flex rounded-lg border border-slate-750 bg-slate-800 px-2 py-1.5 text-xs font-semibold text-white transition focus:border-brand-500 focus:outline-none"
                          value={o.status}
                          onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <OrderModal
          products={products}
          onClose={() => {
            setModalOpen(false);
            fetchOrders();
          }}
        />
      )}
    </div>
  );
}
