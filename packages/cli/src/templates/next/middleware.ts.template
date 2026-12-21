import { createWooferMiddleware } from '@woofer-kit/next/middleware';

export default createWooferMiddleware({
  publicPaths: ['/login', '/api/auth'],
  loginPath: '/login',
  cookieName: 'access_token',
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
