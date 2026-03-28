import { query } from '@/lib/db/connection';
import { apiResponse, apiError } from '@/lib/utils';

export async function POST(request) {
  try {
    const { code, order_total } = await request.json();
    if (!code) return apiError('Coupon code required');

    const coupons = await query(
      `SELECT * FROM coupons WHERE code = ? AND is_active = 1
       AND (expires_at IS NULL OR expires_at > NOW())
       AND (max_uses IS NULL OR used_count < max_uses)`,
      [code.toUpperCase()]
    );

    if (!coupons.length) return apiError('Invalid or expired coupon', 400);
    const coupon = coupons[0];

    if (order_total < coupon.min_order)
      return apiError(`Minimum order of PKR ${coupon.min_order} required`, 400);

    const discount = coupon.type === 'percentage'
      ? Math.round((order_total * coupon.value) / 100)
      : Math.min(coupon.value, order_total);

    return apiResponse({ coupon, discount, message: `Coupon applied! You save PKR ${discount.toLocaleString()}` });
  } catch {
    return apiError('Server error', 500);
  }
}
