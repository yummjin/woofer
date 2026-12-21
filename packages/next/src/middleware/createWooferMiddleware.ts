import type { NextMiddleware, NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import type { WooferSessionStore } from '@woofer/core';

/** createWooferMiddleware 초기화 옵션 */
export interface WooferMiddlewareConfig {
  /**
   * 인증 없이 접근 가능한 경로 목록.
   * 접두사 매칭을 사용합니다 (예: '/login'은 '/login/callback'도 허용).
   */
  publicPaths?: string[];
  /**
   * 인증되지 않은 요청을 리다이렉트할 경로
   * @default '/login'
   */
  loginPath?: string;
  /**
   * 액세스 토큰 쿠키 이름
   * @default 'access_token'
   */
  cookieName?: string;
  /**
   * 커스텀 세션 저장소. 없으면 쿠키에서 직접 토큰을 읽습니다.
   */
  sessionStore?: WooferSessionStore;
}

/**
 * Next.js 미들웨어 함수를 생성합니다.
 *
 * 인증되지 않은 요청을 loginPath로 리다이렉트하고,
 * publicPaths에 해당하는 경로는 그대로 통과시킵니다.
 *
 * @param config - 미들웨어 설정
 * @returns Next.js 미들웨어 함수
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
