import { query } from '@/lib/db/connection';
import { requireAuth, requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request, { params }) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    const orders = await query(
      'SELECT * FROM orders WHERE id = ? AND (user_id = ? OR ? = "admin")',
      [id, user.id, user.role]
    );
    if (!orders.length) return apiError('Order not found', 404);

    const items = await query('SELECT * FROM order_items WHERE order_id = ?', [id]);
    return apiResponse({ order: { ...orders[0], items } });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}

export async function PUT(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { status, payment_status } = await request.json();
    await query('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?', [status, payment_status, id]);
    return apiResponse({ message: 'Order updated' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
