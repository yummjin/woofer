import { CookieSessionStore, createWooferRouteHandler } from '@woofer-kit/next';

/**
 * OAuth 콜백 Route Handler 예시.
 *
 * 실제 사용 시 fetchToken 내부의 API 엔드포인트를 교체하세요.
 */
export const GET = createWooferRouteHandler({
  fetchToken: async (req) => {
    const code = new URL(req.url).searchParams.get('code');

    if (!code) {
      return null;
    }

    // 실제 인증 API로 교체하세요
    const res = await fetch(`https://api.example.com/auth/token?code=${code}`);

    if (!res.ok) {
      return null;
    }

    const { access_token, expires_in } = (await res.json()) as {
      access_token: string;
      expires_in?: number;
    };

    return { token: access_token, maxAge: expires_in ?? 900 };
  },
  sessionStore: new CookieSessionStore(),
  redirectPath: '/',
});
