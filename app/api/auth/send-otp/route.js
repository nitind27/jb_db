import { query } from '@/lib/db/connection';
import { sendOTPEmail } from '@/lib/email/mailer';
import { apiResponse, apiError } from '@/lib/utils';

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) return apiError('Email is required');

    const users = await query('SELECT id, name FROM users WHERE email = ? AND is_active = 1', [email]);
    // Always respond success to prevent email enumeration
    if (users.length === 0) {
      return apiResponse({ message: 'If that email exists, an OTP has been sent.' });
    }

    const otp = generateOTP();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate old OTPs for this email
    await query('UPDATE otp_codes SET is_used = 1 WHERE email = ?', [email]);

    // Insert new OTP
    await query(
      'INSERT INTO otp_codes (email, otp, expires_at) VALUES (?, ?, ?)',
      [email, otp, expires_at]
    );

    // Send email
    await sendOTPEmail(email, otp, users[0].name);

    return apiResponse({ message: 'OTP sent to your email address.' });
  } catch (err) {
    console.error('Send OTP error:', err);
    return apiError('Failed to send OTP. Check email configuration.', 500);
  }
}
