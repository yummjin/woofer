# @woofer-kit/next

[![npm](https://img.shields.io/npm/v/@woofer-kit/next)](https://www.npmjs.com/package/@woofer-kit/next)
[![license](https://img.shields.io/npm/l/@woofer-kit/next)](./LICENSE)

Next.js 15 App Router adapter for woofer.

Provides SSR cookie-based token management, middleware, BFF Route Handler factory, and React hooks.
Includes [`@woofer-kit/core`](https://www.npmjs.com/package/@woofer-kit/core) - no need to install it separately.

## Getting Started

**New project - scaffold everything at once:**

```bash
npx create-woofer my-app
```

**Existing Next.js project:**

```bash
npm install @woofer-kit/core @woofer-kit/next
yarn add @woofer-kit/core @woofer-kit/next
pnpm add @woofer-kit/core @woofer-kit/next
```

## API

### WooferProvider / useWoofer / useBridge

```tsx
// app/layout.tsx
import { WooferProvider } from '@woofer-kit/next/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <WooferProvider config={{ userAgentPattern: 'MyApp(Android|IOS)' }}>
          {children}
        </WooferProvider>
      </body>
    </html>
  );
}
```

```tsx
// app/page.tsx
'use client';
import { useBridge, useWoofer } from '@woofer-kit/next/react';

export default function Page() {
  const { isInApp } = useWoofer();
  const bridge = useBridge();

  async function handleShare() {
    await bridge.call('share', { title: 'Hello' });
  }

  return <button onClick={handleShare}>Share</button>;
}
```

### createWooferMiddleware

```ts
// middleware.ts
import { createWooferMiddleware } from '@woofer-kit/next/middleware';

export default createWooferMiddleware({
  publicPaths: ['/login', '/api/auth'],
  loginPath: '/login',
  cookieName: 'access_token',
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

### setAuthCookies / clearAuthCookies / getAuthToken

```ts
// app/api/auth/route.ts
import { NextResponse } from 'next/server';
import { setAuthCookies } from '@woofer-kit/next/cookies';

export async function GET(request: Request) {
  const token = await fetchTokenFromExternalAPI(request);
  const response = NextResponse.redirect(new URL('/', request.url));
  setAuthCookies(response, token, { maxAge: 900 });
  return response;
}
```

### CookieSessionStore

```ts
import { CookieSessionStore } from '@woofer-kit/next/cookies';

const store = new CookieSessionStore('access_token', 900);
const token = await store.getToken();
```

### createWooferRouteHandler

```ts
// app/api/auth/callback/route.ts
import { CookieSessionStore, createWooferRouteHandler } from '@woofer-kit/next';

export const GET = createWooferRouteHandler({
  fetchToken: async (req) => {
    const code = new URL(req.url).searchParams.get('code');
    const res = await fetch(`https://api.example.com/oauth?code=${code}`);
    const { access_token } = await res.json();
    return { token: access_token, maxAge: 900 };
  },
  sessionStore: new CookieSessionStore(),
  redirectPath: '/',
});
```
