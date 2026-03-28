import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError, slugify } from '@/lib/utils';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const isSlug = isNaN(id);
    const field = isSlug ? 'p.slug' : 'p.id';

    const products = await query(
      `SELECT p.*, c.name as category_name, c.slug as category_slug,
       (SELECT AVG(rating) FROM reviews WHERE product_id = p.id AND is_approved = 1) as avg_rating,
       (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND is_approved = 1) as review_count
       FROM products p LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${field} = ? AND p.is_active = 1`,
      [id]
    );

    if (!products.length) return apiError('Product not found', 404);
    return apiResponse({ product: products[0] });
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}

export async function PUT(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const { name, category_id, description, short_description, price, sale_price, sku, stock, images, material, weight, is_featured, is_trending, is_active } = body;

    const slug = slugify(name) + '-' + id;
    await query(
      `UPDATE products SET name=?, slug=?, category_id=?, description=?, short_description=?, price=?,
       sale_price=?, sku=?, stock=?, images=?, material=?, weight=?, is_featured=?, is_trending=?, is_active=?
       WHERE id=?`,
      [name, slug, category_id, description, short_description, price, sale_price || null, sku, stock,
       JSON.stringify(images || []), material, weight, is_featured ? 1 : 0, is_trending ? 1 : 0, is_active ? 1 : 0, id]
    );

    return apiResponse({ message: 'Product updated' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await query('UPDATE products SET is_active = 0 WHERE id = ?', [id]);
    return apiResponse({ message: 'Product deleted' });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
