export { createWooferMiddleware } from './middleware/createWooferMiddleware';
export type { WooferMiddlewareConfig } from './middleware/createWooferMiddleware';

export { CookieSessionStore } from './cookies/CookieSessionStore';
export { clearAuthCookies, getAuthToken, setAuthCookies } from './cookies/helpers';
export type { TokenCookieOptions } from './cookies/helpers';

export { createWooferRouteHandler } from './route/createWooferRouteHandler';
export type { TokenFetcher, WooferRouteHandlerConfig } from './route/createWooferRouteHandler';

// React client components are intentionally excluded from this barrel.
// Import them from '@woofer-kit/next/react' instead:
//   import { WooferProvider, useWoofer, useBridge } from '@woofer-kit/next/react';
