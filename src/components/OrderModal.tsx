import { useState } from 'react';
import { createOrder } from '../api/ordersApi';
import ErrorMessage from './ErrorMessage';

interface Product {
  _id: string;
  name: string;
  price: number;
  isActive: boolean;
}

interface OrderItem {
  productId: string;
  quantity: number;
}

interface OrderModalProps {
  products: Product[];
  onClose: () => void;
}

export default function OrderModal({ products, onClose }: OrderModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState<OrderItem[]>([{ productId: '', quantity: 1 }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleItemChange = (index: number, field: keyof OrderItem, value: string | number) => {
    const updated = [...items];
    if (field === 'quantity') {
      updated[index].quantity = parseInt(value as string) || 1;
    } else {
      updated[index].productId = value as string;
    }
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { productId: '', quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const validItems = items.filter((i) => i.productId);
    if (!validItems.length) {
      setError('Please select at least one product.');
      return;
    }
    setLoading(true);
    try {
      await createOrder({ customerName, items: validItems });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create order. Check stock availability.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm transition duration-300"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl animate-scaleUp max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <h3 className="text-lg font-bold text-white">Create New Order</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-4 my-2 pr-1">
          <ErrorMessage message={error} />

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Customer Name
              </label>
              <input
                className="block w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-500 transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Order Items
              </label>

              {items.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row gap-3 items-start sm:items-end border border-slate-800/80 bg-slate-950/30 p-3 rounded-xl"
                >
                  <div className="w-full sm:flex-1">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Product
                    </label>
                    <select
                      className="block w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white transition focus:border-brand-500 focus:outline-none"
                      value={item.productId}
                      onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                      required
                    >
                      <option value="">Select product</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id} disabled={!p.isActive}>
                          {p.name} (₹{p.price}) {!p.isActive ? '- Inactive' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-24 shrink-0">
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      className="block w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-white transition focus:border-brand-500 focus:outline-none"
                      value={item.quantity}
                      min={1}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={items.length === 1}
                    className="h-8.5 w-8.5 rounded-lg border border-red-900/30 bg-red-950/20 flex items-center justify-center text-red-400 hover:bg-red-900/20 disabled:opacity-40 transition"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center rounded-lg border border-slate-750 bg-slate-800/40 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <svg className="mr-1 h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Add Item
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-750 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-brand-500 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
