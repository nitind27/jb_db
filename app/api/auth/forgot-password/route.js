import { query } from '@/lib/db/connection';
import { apiResponse, apiError } from '@/lib/utils';
import crypto from 'crypto';

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) return apiError('Email is required');

    const users = await query('SELECT id FROM users WHERE email = ?', [email]);
    // Always return success to prevent email enumeration
    if (users.length === 0)
      return apiResponse({ message: 'If that email exists, a reset link has been sent.' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    await query('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ?', [token, expiry, email]);

    // In production, send email here via nodemailer
    console.log(`Reset link: ${process.env.NEXTAUTH_URL}/reset-password?token=${token}`);

    return apiResponse({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}
