import { query } from '@/lib/db/connection';
import { requireAuth } from '@/lib/middleware';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

export async function PUT(request) {
  try {
    const user = await requireAuth();
    const { name, phone, current_password, new_password } = await request.json();

    if (new_password) {
      const users = await query('SELECT password FROM users WHERE id = ?', [user.id]);
      const valid = await verifyPassword(current_password, users[0].password);
      if (!valid) return apiError('Current password is incorrect');
      const hashed = await hashPassword(new_password);
      await query('UPDATE users SET name=?, phone=?, password=? WHERE id=?', [name, phone, hashed, user.id]);
    } else {
      await query('UPDATE users SET name=?, phone=? WHERE id=?', [name, phone, user.id]);
    }

    return apiResponse({ message: 'Profile updated' });
  } catch (err) {
    if (err.message === 'Unauthorized') return apiError('Unauthorized', 401);
    return apiError('Server error', 500);
  }
}
