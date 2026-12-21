import { NextResponse } from 'next/server';

import type { WooferSessionStore } from '@woofer/core';

/** Route Handler가 외부 API에서 토큰을 받아오는 함수 */
export type TokenFetcher = (request: Request) => Promise<{
  token: string;
  maxAge?: number;
} | null>;

/** createWooferRouteHandler 옵션 */
export interface WooferRouteHandlerConfig {
  /**
   * 외부 인증 API에서 토큰을 가져오는 함수
   */
  fetchToken: TokenFetcher;
  /**
   * 토큰을 저장할 세션 저장소
   */
  sessionStore: WooferSessionStore;
  /**
   * 인증 성공 후 리다이렉트할 경로
   * @default '/'
   */
  redirectPath?: string;
}

/**
 * 인증 콜백 처리용 App Router Route Handler를 생성합니다.
 *
 * OAuth 콜백이나 소셜 로그인 처리에 사용합니다.
 * 토큰을 세션 저장소에 저장하고 redirectPath로 리다이렉트합니다.
 *
 * @param config - Route Handler 설정
 * @returns Next.js App Router Route Handler (GET)
 *
 * @example
 * // app/api/auth/route.ts
 * export const GET = createWooferRouteHandler({
 *   fetchToken: async (req) => {
 *     const code = new URL(req.url).searchParams.get('code');
 *     const res = await fetch(`https://api.example.com/auth?code=${code}`);
 *     const { token } = await res.json();
 *     return { token, maxAge: 900 };
 *   },
 *   sessionStore: new CookieSessionStore(),
 * });
 */
export function createWooferRouteHandler(config: WooferRouteHandlerConfig) {
  const { fetchToken, sessionStore, redirectPath = '/' } = config;

  return async function GET(request: Request): Promise<NextResponse> {
    const result = await fetchToken(request);

    if (!result) {
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    await sessionStore.setToken(result.token, result.maxAge ?? 900);

    return NextResponse.redirect(new URL(redirectPath, request.url));
  };
}
