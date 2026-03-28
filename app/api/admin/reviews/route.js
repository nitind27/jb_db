import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    await requireAdmin();
    const reviews = await query(
      `SELECT r.*, u.name as user_name, p.name as product_name
       FROM reviews r JOIN users u ON r.user_id = u.id JOIN products p ON r.product_id = p.id
       ORDER BY r.created_at DESC`
    );
    return apiResponse({ reviews });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}

export async function PUT(request) {
  try {
    await requireAdmin();
    const { id, is_approved } = await request.json();
    await query('UPDATE reviews SET is_approved = ? WHERE id = ?', [is_approved ? 1 : 0, id]);
    return apiResponse({ message: 'Review updated' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}

export async function DELETE(request) {
  try {
    await requireAdmin();
    const { id } = await request.json();
    await query('DELETE FROM reviews WHERE id = ?', [id]);
    return apiResponse({ message: 'Review deleted' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
