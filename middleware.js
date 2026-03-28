import { NextResponse } from 'next/server';

// Lightweight JWT decode for Edge runtime (no Node.js crypto needed)
function decodeJwtPayload(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth_token')?.value;

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url));
    const payload = decodeJwtPayload(token);
    if (!payload || payload.role !== 'admin') return NextResponse.redirect(new URL('/', request.url));
  }

  // Protect user routes
  const protectedPaths = ['/profile', '/orders', '/wishlist', '/checkout'];
  if (protectedPaths.some(p => pathname.startsWith(p))) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/profile/:path*', '/orders/:path*', '/wishlist/:path*', '/checkout/:path*'],
};
