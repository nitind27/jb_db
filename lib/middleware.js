import { cookies } from 'next/headers';
import { getUserFromToken } from './auth';

export async function getAuthUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  return getUserFromToken(token);
}

export async function requireAuth() {
  const user = await getAuthUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}

export async function requireAdmin() {
  const user = await getAuthUser();
  if (!user || user.role !== 'admin') throw new Error('Forbidden');
  return user;
}
