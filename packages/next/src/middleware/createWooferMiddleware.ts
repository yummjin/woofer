import type { NextMiddleware, NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import type { WooferSessionStore } from '@woofer-kit/core';

/** Options for createWooferMiddleware */
export interface WooferMiddlewareConfig {
  /**
   * Paths accessible without authentication.
   * Uses prefix matching (e.g. '/login' also allows '/login/callback').
   */
  publicPaths?: string[];
  /**
   * Path to redirect unauthenticated requests to.
   * @default '/login'
   */
  loginPath?: string;
  /**
   * Access token cookie name.
   * @default 'access_token'
   */
  cookieName?: string;
  /**
   * Custom session store. Falls back to reading the token directly from cookies if omitted.
   */
  sessionStore?: WooferSessionStore;
}

/**
 * Creates a Next.js middleware function.
 *
 * Redirects unauthenticated requests to loginPath and
 * passes through requests that match publicPaths.
 *
 * @param config - Middleware configuration
 * @returns Next.js middleware function
 *
 * @example
 * // middleware.ts
 * export default createWooferMiddleware({
 *   publicPaths: ['/login', '/api/auth'],
 *   loginPath: '/login',
 * });
 */
export function createWooferMiddleware(config: WooferMiddlewareConfig): NextMiddleware {
  const {
    publicPaths = [],
    loginPath = '/login',
    cookieName = 'access_token',
  } = config;

  return async (request: NextRequest) => {
    const { pathname } = request.nextUrl;

    const isPublic = publicPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

    if (isPublic) {
      return NextResponse.next();
    }

    let token: string | null = null;

    if (config.sessionStore) {
      token = await config.sessionStore.getToken();
    } else {
      token = request.cookies.get(cookieName)?.value ?? null;
    }

    if (!token) {
      const loginUrl = new URL(loginPath, request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  };
}
