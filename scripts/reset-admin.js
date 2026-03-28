/**
 * Run this script to reset the admin password to Admin@123
 * Usage: node scripts/reset-admin.js
 */

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Parse .env.local manually
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [key, ...val] = line.split('=');
    if (key && val.length) process.env[key.trim()] = val.join('=').trim();
  });
}

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'jewellery_db',
  });

  const password = 'Admin@123';
  const hash = await bcrypt.hash(password, 12);

  // Update existing admin
  const [result] = await conn.execute(
    'UPDATE users SET password = ? WHERE email = ?',
    [hash, 'admin@luxejewels.com']
  );

  if (result.affectedRows === 0) {
    // Insert if not exists
    await conn.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin', 'admin@luxejewels.com', hash, 'admin']
    );
    console.log('✅ Admin user created.');
  } else {
    console.log('✅ Admin password reset to: Admin@123');
  }

  await conn.end();
}

main().catch(err => { console.error('❌ Error:', err.message); process.exit(1); });
