import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_PORT === '465',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendOTPEmail(email, otp, name = '') {
  await transporter.sendMail({
    from: `"LuxeJewels" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your Password Reset OTP — LuxeJewels',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eee;">
        <div style="background:linear-gradient(135deg,#C9A84C,#A07830);padding:32px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:28px;letter-spacing:1px;">LuxeJewels</h1>
          <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:13px;">Premium Jewellery</p>
        </div>
        <div style="padding:32px;">
          <h2 style="color:#1A1A1A;margin:0 0 8px;">Password Reset OTP</h2>
          <p style="color:#666;font-size:14px;margin:0 0 24px;">Hi ${name || 'there'}, use the OTP below to reset your password. It expires in <strong>10 minutes</strong>.</p>
          <div style="background:#FFF8E7;border:2px dashed #C9A84C;border-radius:12px;padding:24px;text-align:center;margin:0 0 24px;">
            <p style="margin:0 0 4px;font-size:12px;color:#999;text-transform:uppercase;letter-spacing:2px;">Your OTP Code</p>
            <p style="margin:0;font-size:42px;font-weight:bold;color:#C9A84C;letter-spacing:12px;">${otp}</p>
          </div>
          <p style="color:#999;font-size:12px;margin:0;">If you didn't request this, please ignore this email. Do not share this OTP with anyone.</p>
        </div>
        <div style="background:#f9f9f9;padding:16px;text-align:center;border-top:1px solid #eee;">
          <p style="margin:0;font-size:12px;color:#aaa;">© ${new Date().getFullYear()} LuxeJewels. All rights reserved.</p>
        </div>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(email, order, items) {
  const itemsHtml = items.map(i => `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0;">${i.product_name}</td>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0;text-align:center;">${i.quantity}</td>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0;text-align:right;">PKR ${Number(i.total).toLocaleString()}</td>
    </tr>
  `).join('');

  await transporter.sendMail({
    from: `"LuxeJewels" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Order Confirmed #${order.order_number} — LuxeJewels`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eee;">
        <div style="background:linear-gradient(135deg,#C9A84C,#A07830);padding:32px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:28px;">LuxeJewels</h1>
          <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;">Order Confirmed! 🎉</p>
        </div>
        <div style="padding:32px;">
          <p style="color:#666;font-size:14px;">Your order <strong>#${order.order_number}</strong> has been placed successfully.</p>
          <table style="width:100%;border-collapse:collapse;margin:20px 0;">
            <thead>
              <tr style="background:#f9f9f9;">
                <th style="padding:10px;text-align:left;font-size:12px;color:#999;">ITEM</th>
                <th style="padding:10px;text-align:center;font-size:12px;color:#999;">QTY</th>
                <th style="padding:10px;text-align:right;font-size:12px;color:#999;">TOTAL</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div style="border-top:2px solid #C9A84C;padding-top:16px;text-align:right;">
            <p style="margin:4px 0;font-size:14px;color:#666;">Shipping: PKR ${Number(order.shipping_cost).toLocaleString()}</p>
            <p style="margin:4px 0;font-size:18px;font-weight:bold;color:#C9A84C;">Total: PKR ${Number(order.total).toLocaleString()}</p>
          </div>
        </div>
      </div>
    `,
  });
}
