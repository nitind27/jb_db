import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 20;
    const offset = (page - 1) * limit;
    const status = searchParams.get('status');

    let where = [];
    let params = [];
    if (status) { where.push('o.status = ?'); params.push(status); }
    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const orders = await query(
      `SELECT o.*, u.name as user_name, COUNT(oi.id) as item_count
       FROM orders o JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       ${whereClause} GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return apiResponse({ orders });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
