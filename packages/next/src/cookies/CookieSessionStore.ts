import type { WooferSessionStore } from '@woofer-kit/core';

/**
 * Next.js App Router cookie-based WooferSessionStore implementation.
 *
 * Designed for use inside Server Actions or Route Handlers.
 * Dynamically imports `next/headers` cookies() at call time.
 */
export class CookieSessionStore implements WooferSessionStore {
  private readonly cookieName: string;
  private readonly defaultMaxAge: number;

  /**
   * @param cookieName - Cookie name to use (default: 'access_token')
   * @param defaultMaxAge - Default token expiry in seconds (default: 900)
   */
  constructor(cookieName = 'access_token', defaultMaxAge = 900) {
    this.cookieName = cookieName;
    this.defaultMaxAge = defaultMaxAge;
  }

  async getToken(): Promise<string | null> {
    // Dynamic import because next/headers is only accessible in a server context
    const { cookies } = await import('next/headers');
    const store = await cookies();
    return store.get(this.cookieName)?.value ?? null;
  }

  async setToken(token: string, maxAge: number): Promise<void> {
    const { cookies } = await import('next/headers');
    const store = await cookies();
    store.set(this.cookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: maxAge > 0 ? maxAge : this.defaultMaxAge,
      sameSite: 'lax',
      path: '/',
    });
  }

  async clearToken(): Promise<void> {
    const { cookies } = await import('next/headers');
    const store = await cookies();
    store.delete(this.cookieName);
  }
}
