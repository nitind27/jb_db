import { query } from '@/lib/db/connection';
import { hashPassword } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';

export async function POST(request) {
  try {
    const { reset_token, password } = await request.json();
    if (!reset_token || !password) return apiError('Token and password are required');
    if (password.length < 6) return apiError('Password must be at least 6 characters');

    const users = await query(
      'SELECT id FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()',
      [reset_token]
    );

    if (users.length === 0) return apiError('Invalid or expired reset token', 400);

    const hashed = await hashPassword(password);
    await query(
      'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
      [hashed, users[0].id]
    );

    return apiResponse({ message: 'Password reset successfully. You can now login.' });
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}
