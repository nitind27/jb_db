import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError, slugify } from '@/lib/utils';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');
    const trending = searchParams.get('trending');
    const sort = searchParams.get('sort') || 'created_at_desc';
    const offset = (page - 1) * limit;

    let where = ['p.is_active = 1'];
    let params = [];

    if (category) { where.push('c.slug = ?'); params.push(category); }
    if (search) { where.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (featured === '1') { where.push('p.is_featured = 1'); }
    if (trending === '1') { where.push('p.is_trending = 1'); }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const sortMap = {
      'price_asc': 'p.price ASC',
      'price_desc': 'p.price DESC',
      'name_asc': 'p.name ASC',
      'created_at_desc': 'p.created_at DESC',
    };
    const orderBy = sortMap[sort] || 'p.created_at DESC';

    const [countResult] = await query(
      `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id ${whereClause}`,
      params
    );

    const products = await query(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p LEFT JOIN categories c ON p.category_id = c.id
       ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return apiResponse({
      products,
      pagination: {
        page, limit,
        total: countResult.total,
        pages: Math.ceil(countResult.total / limit)
      }
    });
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const { name, category_id, description, short_description, price, sale_price, sku, stock, images, material, weight, is_featured, is_trending } = body;

    if (!name || !price) return apiError('Name and price are required');

    const slug = slugify(name) + '-' + Date.now();
    await query(
      `INSERT INTO products (name, slug, category_id, description, short_description, price, sale_price, sku, stock, images, material, weight, is_featured, is_trending)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, slug, category_id, description, short_description, price, sale_price || null, sku, stock || 0,
       JSON.stringify(images || []), material, weight, is_featured ? 1 : 0, is_trending ? 1 : 0]
    );

    return apiResponse({ message: 'Product created' }, 201);
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    console.error(err);
    return apiError('Server error', 500);
  }
}
