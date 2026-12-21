import type { NextRequest, NextResponse } from 'next/server';

/** setAuthCookies 옵션 */
export interface TokenCookieOptions {
  /**
   * 쿠키 이름
   * @default 'access_token'
   */
  cookieName?: string;
  /**
   * 만료 시간 (초)
   * @default 900 (15분)
   */
  maxAge?: number;
  /**
   * SameSite 속성
   * @default 'lax'
   */
  sameSite?: 'lax' | 'strict' | 'none';
}

const DEFAULT_COOKIE_NAME = 'access_token';
const DEFAULT_MAX_AGE = 900;

/**
 * NextResponse에 액세스 토큰 쿠키를 설정합니다.
 *
 * @param response - 쿠키를 설정할 NextResponse
 * @param token - 저장할 액세스 토큰
 * @param options - 쿠키 옵션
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
 * NextResponse에서 액세스 토큰 쿠키를 삭제합니다.
 *
 * @param response - 쿠키를 삭제할 NextResponse
 * @param cookieName - 삭제할 쿠키 이름 (기본: 'access_token')
 */
export function clearAuthCookies(response: NextResponse, cookieName?: string): void {
  response.cookies.delete(cookieName ?? DEFAULT_COOKIE_NAME);
}

/**
 * NextRequest에서 액세스 토큰을 꺼냅니다.
 *
 * @param request - 토큰을 읽을 NextRequest
 * @param cookieName - 읽을 쿠키 이름 (기본: 'access_token')
 * @returns 토큰 문자열 또는 없으면 null
 */
export function getAuthToken(request: NextRequest, cookieName?: string): string | null {
  return request.cookies.get(cookieName ?? DEFAULT_COOKIE_NAME)?.value ?? null;
}
