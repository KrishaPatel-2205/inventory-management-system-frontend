import { useState, useEffect } from 'react';
import { getProducts, deleteProduct } from '../api/productsApi';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import ErrorMessage from '../components/ErrorMessage';
import ProductModal from '../components/ProductModal';

interface Product {
  _id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  reorderLevel: number;
  isActive: boolean;
}

export default function ProductsPage() {
  const auth = useAuth();
  const user = auth?.user;
  const isAdmin = user?.role === 'Admin';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getProducts({ search, category, page, limit });
      setProducts(res.data.data);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, page]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      fetchProducts();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Delete product failed.');
    }
  };

  const handleEdit = (product: Product) => {
    setEditProduct(product);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditProduct(null);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditProduct(null);
    fetchProducts();
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Products</h2>
          <p className="mt-1 text-sm text-slate-400">
            View, filter, and manage your inventory items list.
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={handleAdd}
            className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-500 transition duration-200"
          >
            <svg className="mr-1.5 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Product
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="text"
            className="block w-full rounded-lg border border-slate-800 bg-slate-900/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Search products by name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
          </span>
          <input
            type="text"
            className="block w-full rounded-lg border border-slate-800 bg-slate-900/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Filter by category..."
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Spinner />
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-xl space-y-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm text-slate-300">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3.5 font-semibold">Name</th>
                  <th className="pb-3.5 font-semibold">SKU</th>
                  <th className="pb-3.5 font-semibold">Category</th>
                  <th className="pb-3.5 font-semibold">Price</th>
                  <th className="pb-3.5 font-semibold text-center">Stock Status</th>
                  <th className="pb-3.5 font-semibold">Reorder Level</th>
                  <th className="pb-3.5 font-semibold">Status</th>
                  {isAdmin && <th className="pb-3.5 font-semibold text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="py-8 text-center text-slate-500 font-medium">
                      No products found matching filters.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p._id} className="group hover:bg-slate-800/10 transition">
                      <td className="py-4 font-semibold text-white">{p.name}</td>
                      <td className="py-4">
                        <span className="inline-flex items-center rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300 border border-slate-700">
                          {p.sku}
                        </span>
                      </td>
                      <td className="py-4 text-slate-400">{p.category}</td>
                      <td className="py-4 text-white font-medium">₹{p.price}</td>
                      <td className="py-4 text-center">
                        {p.stock <= p.reorderLevel ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-400/10 px-2.5 py-0.5 text-xs font-semibold text-red-400 border border-red-400/20">
                            <span className="h-1 w-1 rounded-full bg-red-500" />
                            {p.stock} (Low Stock)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-400/20">
                            <span className="h-1 w-1 rounded-full bg-emerald-500" />
                            {p.stock} (In Stock)
                          </span>
                        )}
                      </td>
                      <td className="py-4 text-slate-400">{p.reorderLevel}</td>
                      <td className="py-4">
                        {p.isActive ? (
                          <span className="inline-flex items-center rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300 border border-slate-750">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-medium text-slate-500 border border-slate-850">
                            Inactive
                          </span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(p)}
                              className="inline-flex items-center rounded-lg border border-slate-750 bg-slate-800/40 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(p._id)}
                              className="inline-flex items-center rounded-lg border border-red-900/30 bg-red-950/20 px-3 py-1.5 text-xs font-semibold text-red-400 shadow-sm transition hover:bg-red-900/20 hover:border-red-900/50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="inline-flex items-center rounded-lg border border-slate-750 bg-slate-800/40 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-850 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-xs text-slate-400 font-medium">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="inline-flex items-center rounded-lg border border-slate-750 bg-slate-800/40 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-850 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {modalOpen && <ProductModal product={editProduct || undefined} onClose={handleModalClose} />}
    </div>
  );
}
