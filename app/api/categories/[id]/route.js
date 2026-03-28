import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError, slugify } from '@/lib/utils';

export async function PUT(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { name, description, image, sort_order, is_active } = await request.json();
    const slug = slugify(name);
    await query(
      'UPDATE categories SET name=?, slug=?, description=?, image=?, sort_order=?, is_active=? WHERE id=?',
      [name, slug, description, image, sort_order || 0, is_active ? 1 : 0, id]
    );
    return apiResponse({ message: 'Category updated' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await query('UPDATE categories SET is_active = 0 WHERE id = ?', [id]);
    return apiResponse({ message: 'Category deleted' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
