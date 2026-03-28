import { query } from '@/lib/db/connection';
import { verifyPassword, generateToken } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password)
      return apiError('Email and password are required');

    const users = await query('SELECT * FROM users WHERE email = ? AND is_active = 1', [email]);
    if (users.length === 0)
      return apiError('Invalid credentials', 401);

    const user = users[0];
    const valid = await verifyPassword(password, user.password);
    if (!valid) return apiError('Invalid credentials', 401);

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    const cookieStore = await cookies();
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return apiResponse({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
    });
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}
