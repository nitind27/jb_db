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
    const search = searchParams.get('search');

    let where = ['role = "user"'];
    let params = [];
    if (search) { where.push('(name LIKE ? OR email LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }

    const whereClause = 'WHERE ' + where.join(' AND ');
    const users = await query(
      `SELECT id, name, email, phone, is_active, created_at FROM users ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    const [{ total }] = await query(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);

    return apiResponse({ users, total });
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
