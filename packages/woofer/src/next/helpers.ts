import type { NextRequest, NextResponse } from 'next/server';

/** Options for setAuthCookies */
export interface TokenCookieOptions {
  /**
   * Cookie name.
   * @default 'access_token'
   */
  cookieName?: string;
  /**
   * Expiry duration in seconds.
   * @default 900 (15 minutes)
   */
  maxAge?: number;
  /**
   * SameSite attribute.
   * @default 'lax'
   */
  sameSite?: 'lax' | 'strict' | 'none';
}

const DEFAULT_COOKIE_NAME = 'access_token';
const DEFAULT_MAX_AGE = 900;

/**
 * Sets the access token cookie on a NextResponse.
 *
 * @param response - NextResponse to set the cookie on
 * @param token - Access token to store
 * @param options - Cookie options
 */
export function setAuthCookies(
  response: NextResponse,
  token: string,
  options?: TokenCookieOptions,
): void {
  const cookieName = options?.cookieName ?? DEFAULT_COOKIE_NAME;
  const maxAge = options?.maxAge ?? DEFAULT_MAX_AGE;
  const sameSite = options?.sameSite ?? 'lax';

  response.cookies.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge,
    sameSite,
    path: '/',
  });
}

/**
 * Deletes the access token cookie from a NextResponse.
 *
 * @param response - NextResponse to delete the cookie from
 * @param cookieName - Cookie name to delete (default: 'access_token')
 */
export function clearAuthCookies(response: NextResponse, cookieName?: string): void {
  response.cookies.delete(cookieName ?? DEFAULT_COOKIE_NAME);
}

/**
 * Reads the access token from a NextRequest.
 *
 * @param request - NextRequest to read the token from
 * @param cookieName - Cookie name to read (default: 'access_token')
 * @returns Token string, or null if not found
 */
export function getAuthToken(request: NextRequest, cookieName?: string): string | null {
  return request.cookies.get(cookieName ?? DEFAULT_COOKIE_NAME)?.value ?? null;
}
