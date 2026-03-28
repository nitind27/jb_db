import { query } from '@/lib/db/connection';
import { requireAuth } from '@/lib/middleware';
import { apiResponse, apiError, generateOrderNumber } from '@/lib/utils';

export async function GET(request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 10;
    const offset = (page - 1) * limit;

    const orders = await query(
      `SELECT o.*, COUNT(oi.id) as item_count FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?`,
      [user.id, limit, offset]
    );

    return apiResponse({ orders });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const { items, shipping_address, payment_method, notes, coupon_code, discount = 0 } = await request.json();

    if (!items?.length) return apiError('No items in order');
    if (!shipping_address) return apiError('Shipping address required');

    let subtotal = 0;
    for (const item of items) {
      subtotal += (item.sale_price || item.price) * item.quantity;
    }
    const shipping_cost = subtotal > 5000 ? 0 : 200;
    const total = Math.max(0, subtotal + shipping_cost - discount);
    const order_number = generateOrderNumber();

    const result = await query(
      `INSERT INTO orders (user_id, order_number, subtotal, shipping_cost, discount, total, payment_method, shipping_address, notes, coupon_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, order_number, subtotal, shipping_cost, discount, total, payment_method || 'cod',
       JSON.stringify(shipping_address), notes ?? null, coupon_code ?? null]
    );

    const orderId = result.insertId;
    for (const item of items) {
      await query(
        `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity, total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id ?? null,
          item.name ?? null,
          item.image ?? null,
          item.sale_price ?? item.price ?? 0,
          item.quantity ?? 1,
          (item.sale_price ?? item.price ?? 0) * (item.quantity ?? 1)
        ]
      );
    }

    // Clear cart after order
    await query('DELETE FROM cart WHERE user_id = ?', [user.id]);

    return apiResponse({ message: 'Order placed successfully', order_number, order_id: orderId }, 201);
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    console.error(err);
    return apiError('Server error', 500);
  }
}
