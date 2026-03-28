'use client';
import { useState, useEffect } from 'react';
import { TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', subtitle: '', image: '', link: '', button_text: 'Shop Now', sort_order: 0 });
  const [saving, setSaving] = useState(false);

  const fetchBanners = () => {
    fetch('/api/banners').then(r => r.json()).then(d => setBanners(d.banners || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/banners', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setSaving(false);
    if (res.ok) { toast.success('Banner added!'); setShowForm(false); setForm({ title: '', subtitle: '', image: '', link: '', button_text: 'Shop Now', sort_order: 0 }); fetchBanners(); }
    else toast.error('Failed');
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this banner?')) return;
    await fetch(`/api/banners/${id}`, { method: 'DELETE' });
    toast.success('Deleted'); fetchBanners();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Banners / Sliders</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="btn-gold px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2">
          <PlusIcon className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">New Banner</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'title', label: 'Title' },
              { key: 'subtitle', label: 'Subtitle' },
              { key: 'image', label: 'Image URL *', required: true, col: 2 },
              { key: 'link', label: 'Link URL' },
              { key: 'button_text', label: 'Button Text' },
              { key: 'sort_order', label: 'Sort Order', type: 'number' },
            ].map(f => (
              <div key={f.key} className={f.col === 2 ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                <input type={f.type || 'text'} required={f.required} value={form[f.key] || ''}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A84C]" />
              </div>
            ))}
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-gold px-6 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
                {saving ? 'Saving...' : 'Add Banner'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-gray-200 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {banners.length === 0 && (
            <div className="sm:col-span-3 text-center py-16 bg-white rounded-2xl text-gray-400">
              No banners yet. Add your first banner!
            </div>
          )}
          {banners.map(banner => (
            <div key={banner.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="relative aspect-video">
                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                <button onClick={() => handleDelete(banner.id)}
                  className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800">{banner.title || 'Untitled'}</h3>
                <p className="text-xs text-gray-500 mt-1">{banner.subtitle}</p>
                <p className="text-xs text-[#C9A84C] mt-1">{banner.link || 'No link'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
