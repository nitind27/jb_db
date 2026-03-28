'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { formatPrice, getImageUrl } from '@/lib/utils';
import { PencilIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

function ProductForm({ product, categories, onSave, onCancel }) {
  const [form, setForm] = useState(product || { name: '', category_id: '', price: '', sale_price: '', stock: '', sku: '', material: '', weight: '', short_description: '', description: '', images: '', is_featured: false, is_trending: false });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, images: form.images ? form.images.split('\n').filter(Boolean) : [] };
    const url = product ? `/api/products/${product.id}` : '/api/products';
    const method = product ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setSaving(false);
    if (res.ok) { toast.success(product ? 'Product updated!' : 'Product created!'); onSave(); }
    else { const d = await res.json(); toast.error(d.error || 'Failed'); }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
      <h2 className="text-lg font-bold text-gray-900 mb-5">{product ? 'Edit Product' : 'Add New Product'}</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { key: 'name', label: 'Product Name', required: true, col: 2 },
          { key: 'price', label: 'Price (PKR)', type: 'number', required: true },
          { key: 'sale_price', label: 'Sale Price (PKR)', type: 'number' },
          { key: 'stock', label: 'Stock', type: 'number' },
          { key: 'sku', label: 'SKU' },
          { key: 'material', label: 'Material' },
          { key: 'weight', label: 'Weight' },
        ].map(f => (
          <div key={f.key} className={f.col === 2 ? 'sm:col-span-2' : ''}>
            <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
            <input type={f.type || 'text'} required={f.required} value={form[f.key] || ''}
              onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A84C]" />
          </div>
        ))}

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
          <select value={form.category_id || ''} onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A84C] bg-white">
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Image URLs (one per line)</label>
          <textarea rows={3} value={form.images || ''} onChange={e => setForm(p => ({ ...p, images: e.target.value }))}
            placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A84C] resize-none" />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Short Description</label>
          <input type="text" value={form.short_description || ''} onChange={e => setForm(p => ({ ...p, short_description: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A84C]" />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Full Description</label>
          <textarea rows={4} value={form.description || ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A84C] resize-none" />
        </div>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={!!form.is_featured} onChange={e => setForm(p => ({ ...p, is_featured: e.target.checked }))} className="accent-[#C9A84C]" />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={!!form.is_trending} onChange={e => setForm(p => ({ ...p, is_trending: e.target.checked }))} className="accent-[#C9A84C]" />
            Trending
          </label>
        </div>

        <div className="sm:col-span-2 flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-gold px-6 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
            {saving ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={onCancel} className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-gray-200 hover:bg-gray-50">Cancel</button>
        </div>
      </form>
    </div>
  );
}

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(searchParams.get('action') === 'add');
  const [editProduct, setEditProduct] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch(`/api/products?page=${page}&limit=15`).then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(([pd, cd]) => {
      setProducts(pd.products || []);
      setPagination(pd.pagination || {});
      setCategories(cd.categories || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [page]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Product deleted'); fetchData(); }
  };

  const handleSave = () => { setShowForm(false); setEditProduct(null); fetchData(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <button onClick={() => { setShowForm(true); setEditProduct(null); }}
          className="btn-gold px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
          <PlusIcon className="w-4 h-4" /> Add Product
        </button>
      </div>

      {(showForm || editProduct) && (
        <ProductForm product={editProduct} categories={categories} onSave={handleSave} onCancel={() => { setShowForm(false); setEditProduct(null); }} />
      )}

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400">No products yet. Add your first product!</td></tr>
                )}
                {products.map(p => {
                  const imgs = typeof p.images === 'string' ? JSON.parse(p.images || '[]') : (p.images || []);
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={imgs[0] || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=60&q=80'} alt={p.name} className="w-10 h-10 object-cover rounded-lg" />
                          <div>
                            <p className="font-medium text-gray-800 line-clamp-1">{p.name}</p>
                            <p className="text-xs text-gray-400">{p.sku || 'No SKU'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{p.category_name || '—'}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#C9A84C]">{formatPrice(p.sale_price || p.price)}</p>
                        {p.sale_price && <p className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${p.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>{p.stock}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {p.is_featured === 1 && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Featured</span>}
                          {p.is_trending === 1 && <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">Trending</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => { setEditProduct({ ...p, images: imgs.join('\n') }); setShowForm(false); }}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(p.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${p === page ? 'btn-gold' : 'border border-gray-200 hover:border-[#C9A84C] text-gray-600'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return <Suspense fallback={<div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>}><AdminProductsContent /></Suspense>;
}
