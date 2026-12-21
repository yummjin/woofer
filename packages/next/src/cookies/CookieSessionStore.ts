import type { WooferSessionStore } from '@woofer/core';

/**
 * Next.js App Router 쿠키 기반 WooferSessionStore 구현체.
 *
 * 서버 액션 또는 Route Handler 내에서 사용하도록 설계되었습니다.
 * `next/headers`의 cookies()는 함수 호출 시점에 동적으로 임포트합니다.
 */
export class CookieSessionStore implements WooferSessionStore {
  private readonly cookieName: string;
  private readonly defaultMaxAge: number;

  /**
   * @param cookieName - 사용할 쿠키 이름 (기본: 'access_token')
   * @param defaultMaxAge - 기본 토큰 만료 시간 (초, 기본: 900)
   */
  constructor(cookieName = 'access_token', defaultMaxAge = 900) {
    this.cookieName = cookieName;
    this.defaultMaxAge = defaultMaxAge;
  }

  async getToken(): Promise<string | null> {
    // next/headers는 서버 환경에서만 접근 가능하므로 동적 임포트합니다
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
