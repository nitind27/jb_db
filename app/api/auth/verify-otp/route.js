import { query } from '@/lib/db/connection';
import { apiResponse, apiError } from '@/lib/utils';

export async function POST(request) {
  try {
    const { email, otp } = await request.json();
    if (!email || !otp) return apiError('Email and OTP are required');

    const rows = await query(
      `SELECT * FROM otp_codes 
       WHERE email = ? AND otp = ? AND is_used = 0 AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [email, otp]
    );

    if (rows.length === 0) return apiError('Invalid or expired OTP', 400);

    // Mark OTP as used
    await query('UPDATE otp_codes SET is_used = 1 WHERE id = ?', [rows[0].id]);

    // Generate a short-lived reset token
    const reset_token = require('crypto').randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min
    await query('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ?', [reset_token, expiry, email]);

    return apiResponse({ message: 'OTP verified', reset_token });
  } catch (err) {
    console.error(err);
    return apiError('Server error', 500);
  }
}
