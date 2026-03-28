import { query } from '@/lib/db/connection';
import { requireAuth } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    const user = await requireAuth();
    const items = await query(
      `SELECT c.id, c.quantity, p.id as product_id, p.name, p.price, p.sale_price, p.images, p.stock, p.slug
       FROM cart c JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ? AND p.is_active = 1`,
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
    const { product_id, quantity = 1 } = await request.json();
    if (!product_id) return apiError('Product ID required');

    await query(
      `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
      [user.id, product_id, quantity, quantity]
    );
    return apiResponse({ message: 'Added to cart' });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}

export async function DELETE(request) {
  try {
    const user = await requireAuth();
    const { product_id } = await request.json();
    await query('DELETE FROM cart WHERE user_id = ? AND product_id = ?', [user.id, product_id]);
    return apiResponse({ message: 'Removed from cart' });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}

export async function PUT(request) {
  try {
    const user = await requireAuth();
    const { product_id, quantity } = await request.json();
    if (quantity < 1) {
      await query('DELETE FROM cart WHERE user_id = ? AND product_id = ?', [user.id, product_id]);
    } else {
      await query('UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?', [quantity, user.id, product_id]);
    }
    return apiResponse({ message: 'Cart updated' });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}
