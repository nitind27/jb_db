import { query } from '@/lib/db/connection';
import { hashPassword, generateToken } from '@/lib/auth';
import { apiResponse, apiError } from '@/lib/utils';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password)
      return apiError('All fields are required');

    if (password.length < 6)
      return apiError('Password must be at least 6 characters');

    const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0)
      return apiError('Email already registered');

    const hashed = await hashPassword(password);
    const result = await query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashed]
    );

    const token = generateToken({ id: result.insertId, email, role: 'user' });
    const cookieStore = await cookies();
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return apiResponse({ message: 'Registration successful', user: { id: result.insertId, name, email, role: 'user' } }, 201);
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}
