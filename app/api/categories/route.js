import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError, slugify } from '@/lib/utils';

export async function GET() {
  try {
    const categories = await query(
      `SELECT c.*, COUNT(p.id) as product_count
       FROM categories c LEFT JOIN products p ON c.id = p.category_id AND p.is_active = 1
       WHERE c.is_active = 1 GROUP BY c.id ORDER BY c.sort_order ASC`
    );
    return apiResponse({ categories });
  } catch (err) {
    return apiError('Server error', 500);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const { name, description, image, sort_order } = await request.json();
    if (!name) return apiError('Name is required');
    const slug = slugify(name);
    await query(
      'INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, ?)',
      [name, slug, description, image, sort_order || 0]
    );
    return apiResponse({ message: 'Category created' }, 201);
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
