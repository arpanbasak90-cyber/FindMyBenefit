import type { CookieOptions } from 'express';
import jwt from 'jsonwebtoken';
import { AUTH_COOKIE_NAME, env } from '../config/env.js';

export interface AuthTokenPayload {
  sub: string;
  role: 'USER' | 'ADMIN';
  rememberMe?: boolean;
}

export function signAuthToken(payload: AuthTokenPayload, rememberMe = true): string {
  return jwt.sign(
    { ...payload, rememberMe },
    env.AUTH_SECRET,
    { expiresIn: rememberMe ? '7d' : '1d' }
  );
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.AUTH_SECRET) as jwt.JwtPayload;
  if (!decoded || typeof decoded.sub !== 'string' || (decoded.role !== 'USER' && decoded.role !== 'ADMIN')) {
    throw new Error('Invalid token payload');
  }
  return {
    sub: decoded.sub,
    role: decoded.role,
    rememberMe: Boolean(decoded.rememberMe),
  };
}

export function getAuthCookieOptions(rememberMe = true): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    path: '/',
    ...(rememberMe ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : { maxAge: 24 * 60 * 60 * 1000 }),
  };
}

export function getClearAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd,
    path: '/',
  };
}

export { AUTH_COOKIE_NAME };
