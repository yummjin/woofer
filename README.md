# woofer

**woofer** — Web 서비스를 Android/iOS 네이티브 앱으로 증폭시키는 웹뷰 쉘 프레임워크.

기존 웹 서비스에 네이티브 앱 쉘을 얹어, 딥링크·인증·브릿지 명령을 한 패키지로 처리합니다.

---

## 패키지

| 패키지 | 설명 |
|---|---|
| [`@woofer/core`](./packages/core) | Framework-agnostic 웹뷰 브릿지 코어 |
| [`@woofer/next`](./packages/next) | Next.js 15 App Router 어댑터 |
| [`create-woofer`](./packages/cli) | 프로젝트 scaffold CLI |
| [`woofer-android`](./native/android) | Android WebView 쉘 라이브러리 (Kotlin) |
| [`woofer-ios`](./native/ios) | iOS WKWebView 쉘 라이브러리 (Swift) |

---

## 빠른 시작

### Web (Next.js)

```bash
npx create-woofer my-app
cd my-app
pnpm dev
```

또는 기존 Next.js 프로젝트에 직접 추가:

```bash
pnpm add @woofer/core @woofer/next
```

```tsx
// app/layout.tsx
import { WooferProvider } from '@woofer/next/react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <WooferProvider config={{ userAgentPattern: /MyAppAndroid|MyAppIOS/ }}>
          {children}
        </WooferProvider>
      </body>
    </html>
  );
}
```

```ts
// middleware.ts
import { createWooferMiddleware } from '@woofer/next/middleware';

export default createWooferMiddleware({
  publicPaths: ['/login', '/api/auth'],
  loginPath: '/login',
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

```tsx
// app/page.tsx
'use client';
import { useBridge, useWoofer } from '@woofer/next/react';

export default function Page() {
  const { isInApp } = useWoofer();
  const bridge = useBridge();

  async function handleShare() {
    await bridge.call('share', { title: 'Hello woofer!' });
  }

  return (
    <div>
      <p>In native app: {String(isInApp)}</p>
      {isInApp && <button onClick={handleShare}>Share</button>}
    </div>
  );
}
```

---

### Android

`settings.gradle.kts`에 JitPack을 추가하고 의존성을 선언합니다:

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        maven { url = uri("https://jitpack.io") }
    }
}
```

```kotlin
// app/build.gradle.kts
dependencies {
    implementation("io.github.yummjin:woofer-android:0.1.0")
}
```

```kotlin
// MainActivity.kt
val woofer = Woofer.Builder()
    .webUrl("https://my-app.com")
    .scheme("myapp")
    .userAgent("MyAppAndroid")
    .session(CookieSessionStore(this))
    .onLoginRequired { startActivity(Intent(this, LoginActivity::class.java)) }
    .build()

setContentView(woofer.webView)
```

---

### iOS

`Package.swift` 의존성에 추가합니다:

```swift
dependencies: [
    .package(url: "https://github.com/yummjin/woofer-ios.git", from: "0.1.0")
]
```

```swift
// AppDelegate.swift
import Woofer

let vc = Woofer.Builder()
    .webURL(URL(string: "https://my-app.com")!)
    .scheme("myapp")
    .userAgent(suffix: "MyAppIOS")
    .session(CookieSessionStore())
    .onLoginRequired { [weak self] in
        self?.showLoginScreen()
    }
    .build()

window?.rootViewController = vc
```

---

## 개발

```bash
# 의존성 설치
pnpm install

# 전체 빌드
pnpm build

# 전체 테스트
pnpm test

# 린트
pnpm lint
```

---

## 라이선스

MIT © [yummjin](https://github.com/yummjin)
