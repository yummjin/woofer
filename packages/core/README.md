# @woofer/core

Framework-agnostic webview bridge core package.

Handles platform detection, deeplink parsing, and native bridge command calls.
Works with any web framework — Next.js, Remix, Vite, and more.

## Installation

```bash
pnpm add @woofer/core
```

## API

### BridgeClient

Wraps web-to-native command calls in Promises.

```typescript
import { BridgeClient } from '@woofer/core';

const bridge = new BridgeClient({ timeout: 5000 });

// Call a native command
await bridge.call('haptic', 'light');
const result = await bridge.call<{ url: string }>('camera');

// Refresh token (deduplicates concurrent requests automatically)
const ok = await bridge.refreshToken();
```

### platform

UA-based platform detection utilities.

```typescript
import { platform } from '@woofer/core';

platform.isAndroid();       // true/false
platform.isIOS();           // true/false
platform.isInApp();         // detected via window.WooferBridge or UA pattern
platform.isAppUserAgent(navigator.userAgent, /MyApp(Android|IOS)/);
```

### parseDeeplink / buildDeeplink

Parse and build deeplink URLs.

```typescript
import { parseDeeplink, buildDeeplink } from '@woofer/core';

const result = parseDeeplink('myapp://product/123?ref=home', 'myapp');
// { scheme: 'myapp', host: 'product', pathname: '/123', searchParams: ... }

const url = buildDeeplink('myapp', 'product/123', { ref: 'home' });
// 'myapp://product/123?ref=home'
```

### WooferSessionStore

Session token store interface. Implement it yourself or use `CookieSessionStore` from `@woofer/next`.

```typescript
import type { WooferSessionStore } from '@woofer/core';

class MyStore implements WooferSessionStore {
  async getToken() { ... }
  async setToken(token, maxAge) { ... }
  async clearToken() { ... }
}
```
