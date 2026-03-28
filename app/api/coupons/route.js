import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    await requireAdmin();
    const coupons = await query('SELECT * FROM coupons ORDER BY created_at DESC');
    return apiResponse({ coupons });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const { code, type, value, min_order, max_uses, expires_at } = await request.json();
    if (!code || !value) return apiError('Code and value are required');

    await query(
      'INSERT INTO coupons (code, type, value, min_order, max_uses, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
      [code.toUpperCase(), type || 'percentage', value, min_order || 0, max_uses || null, expires_at || null]
    );
    return apiResponse({ message: 'Coupon created' }, 201);
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    if (err.code === 'ER_DUP_ENTRY') return apiError('Coupon code already exists');
    return apiError('Server error', 500);
  }
}
