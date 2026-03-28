import { query } from '@/lib/db/connection';
import { requireAuth } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    const user = await requireAuth();
    const items = await query(
      `SELECT w.id, p.id as product_id, p.name, p.price, p.sale_price, p.images, p.slug, p.stock
       FROM wishlist w JOIN products p ON w.product_id = p.id
       WHERE w.user_id = ? AND p.is_active = 1`,
      [user.id]
    );
    return apiResponse({ items });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const { product_id } = await request.json();
    if (!product_id) return apiError('Product ID required');

    const existing = await query('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?', [user.id, product_id]);
    if (existing.length > 0) {
      await query('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', [user.id, product_id]);
      return apiResponse({ message: 'Removed from wishlist', action: 'removed' });
    }

    await query('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)', [user.id, product_id]);
    return apiResponse({ message: 'Added to wishlist', action: 'added' });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}
