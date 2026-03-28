import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    await requireAdmin();

    const [[{ total_orders }]] = [await query('SELECT COUNT(*) as total_orders FROM orders')];
    const [[{ total_revenue }]] = [await query('SELECT COALESCE(SUM(total),0) as total_revenue FROM orders WHERE payment_status="paid"')];
    const [[{ total_users }]] = [await query('SELECT COUNT(*) as total_users FROM users WHERE role="user"')];
    const [[{ total_products }]] = [await query('SELECT COUNT(*) as total_products FROM products WHERE is_active=1')];

    const recent_orders = await query(
      `SELECT o.id, o.order_number, o.total, o.status, o.created_at, u.name as user_name
       FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5`
    );

    const top_products = await query(
      `SELECT p.name, SUM(oi.quantity) as sold, SUM(oi.total) as revenue
       FROM order_items oi JOIN products p ON oi.product_id = p.id
       GROUP BY oi.product_id ORDER BY sold DESC LIMIT 5`
    );

    const monthly_revenue = await query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, SUM(total) as revenue
       FROM orders WHERE payment_status='paid' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY month ORDER BY month ASC`
    );

    return apiResponse({ total_orders, total_revenue, total_users, total_products, recent_orders, top_products, monthly_revenue });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    console.error(err);
    return apiError('Server error', 500);
  }
}
