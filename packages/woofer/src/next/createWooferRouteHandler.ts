import { NextResponse } from 'next/server';

import type { WooferSessionStore } from '../session/types';

/** Function that fetches a token from an external API for the Route Handler */
export type TokenFetcher = (request: Request) => Promise<{
  token: string;
  maxAge?: number;
} | null>;

/** Options for createWooferRouteHandler */
export interface WooferRouteHandlerConfig {
  /**
   * Function that retrieves a token from an external auth API
   */
  fetchToken: TokenFetcher;
  /**
   * Session store to persist the token
   */
  sessionStore: WooferSessionStore;
  /**
   * Path to redirect to after successful authentication.
   * @default '/'
   */
  redirectPath?: string;
}

/**
 * Creates an App Router Route Handler for handling auth callbacks.
 *
 * Use for OAuth callbacks or social login flows.
 * Stores the token in the session store and redirects to redirectPath.
 *
 * @param config - Route Handler configuration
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
