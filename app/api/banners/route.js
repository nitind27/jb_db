import { query } from '@/lib/db/connection';
import { requireAdmin } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    const banners = await query('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC');
    return apiResponse({ banners });
  } catch {
    return apiError('Server error', 500);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const { title, subtitle, image, link, button_text, sort_order } = await request.json();
    if (!image) return apiError('Image is required');
    await query(
      'INSERT INTO banners (title, subtitle, image, link, button_text, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
      [title, subtitle, image, link, button_text, sort_order || 0]
    );
    return apiResponse({ message: 'Banner created' }, 201);
  } catch (err) {
    if (err.message === 'Forbidden') return apiError('Forbidden', 403);
    return apiError('Server error', 500);
  }
}
