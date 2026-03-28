'use client';
import { useState, useEffect } from 'react';
import { TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchReviews = () => {
    fetch('/api/admin/reviews').then(r => r.json()).then(d => setReviews(d.reviews || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleApprove = async (id, approve) => {
    await fetch('/api/admin/reviews', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_approved: approve }),
    });
    toast.success(approve ? 'Review approved' : 'Review hidden');
    fetchReviews();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this review?')) return;
    await fetch('/api/admin/reviews', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    toast.success('Deleted'); fetchReviews();
  };

  const filtered = reviews.filter(r =>
    filter === 'all' ? true : filter === 'pending' ? !r.is_approved : r.is_approved
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
        <div className="flex gap-2">
          {[['all', 'All'], ['pending', 'Pending'], ['approved', 'Approved']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === val ? 'btn-gold' : 'border border-gray-200 text-gray-600 hover:border-[#C9A84C]'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="space-y-4">
          {filtered.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center text-gray-400">No reviews found</div>
          )}
          {filtered.map(review => (
            <div key={review.id} className="bg-white rounded-2xl shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-[#C9A84C] rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {review.user_name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">{review.user_name}</p>
                      <p className="text-xs text-gray-500">{review.product_name}</p>
                    </div>
                    <div className="flex ml-2">
                      {[1,2,3,4,5].map(s => (
                        <StarIcon key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? 'text-[#C9A84C]' : 'text-gray-200'}`} />
                      ))}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ml-auto ${review.is_approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  {review.comment && <p className="text-sm text-gray-600 ml-11">{review.comment}</p>}
                  <p className="text-xs text-gray-400 ml-11 mt-1">{new Date(review.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!review.is_approved ? (
                    <button onClick={() => handleApprove(review.id, true)}
                      className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg" title="Approve">
                      <CheckIcon className="w-4 h-4" />
                    </button>
                  ) : (
                    <button onClick={() => handleApprove(review.id, false)}
                      className="p-1.5 text-yellow-500 hover:bg-yellow-50 rounded-lg" title="Hide">
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => handleDelete(review.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
