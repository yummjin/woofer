# @woofer/core

Framework-agnostic 웹뷰 브릿지 코어 패키지.

플랫폼 감지, 딥링크 파싱, 네이티브 브릿지 명령 호출을 담당합니다.
Next.js, Remix, Vite 등 어떤 웹 프레임워크에서도 사용할 수 있습니다.

## 설치

```bash
pnpm add @woofer/core
```

## API

### BridgeClient

웹→네이티브 명령 호출을 Promise로 래핑합니다.

```typescript
import { BridgeClient } from '@woofer/core';

const bridge = new BridgeClient({ timeout: 5000 });

// 네이티브 명령 호출
await bridge.call('haptic', 'light');
const result = await bridge.call<{ url: string }>('camera');

// 토큰 갱신 (중복 요청 자동 합치기)
const ok = await bridge.refreshToken();
```

### platform

UA 기반 플랫폼 감지 유틸리티.

```typescript
import { platform } from '@woofer/core';

platform.isAndroid();       // true/false
platform.isIOS();           // true/false
platform.isInApp();         // window.Bridge 또는 UA 패턴으로 감지
platform.isAppUserAgent(navigator.userAgent, /MyApp(Android|IOS)/);
```

### parseDeeplink / buildDeeplink

딥링크 URL 파싱 및 조립.

```typescript
import { parseDeeplink, buildDeeplink } from '@woofer/core';

const result = parseDeeplink('myapp://product/123?ref=home', 'myapp');
// { scheme: 'myapp', host: 'product', pathname: '/123', searchParams: ... }

const url = buildDeeplink('myapp', 'product/123', { ref: 'home' });
// 'myapp://product/123?ref=home'
```

### WooferSessionStore

세션 토큰 저장소 인터페이스. 직접 구현하거나 `@woofer/next`의 `CookieSessionStore`를 사용합니다.

```typescript
import type { WooferSessionStore } from '@woofer/core';

class MyStore implements WooferSessionStore {
  async getToken() { ... }
  async setToken(token, maxAge) { ... }
  async clearToken() { ... }
}
```
