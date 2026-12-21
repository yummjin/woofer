<img src="woofer.png" alt="woofer" width="96" height="96">

# woofer

**All client in one.**

Manage your iOS, Android, and web clients from a single codebase.
Register bridge commands once and call them from anywhere. No glue code, no platform-specific wiring.

## Packages

| Package                              | Description                                                                 |
| ------------------------------------ | --------------------------------------------------------------------------- |
| [`@woofer-kit/core`](./packages/core)    | Framework-agnostic bridge client, platform detection, and deeplink parser   |
| [`@woofer-kit/next`](./packages/next)    | Next.js 15 App Router adapter - middleware, cookie session, and React hooks |
| [`create-woofer`](./packages/cli)    | Scaffold CLI to get started in seconds                                      |
| [`woofer-android`](./native/android) | Android WebView shell library (Kotlin)                                      |
| [`woofer-ios`](./native/ios)         | iOS WKWebView shell library (Swift)                                         |

## Quick Start

**Scaffold a new project:**

```bash
npx create-woofer my-app
```

**Or add to an existing Next.js project:**

```bash
pnpm add @woofer-kit/core @woofer-kit/next
```

```tsx
// app/layout.tsx
import { WooferProvider } from "@woofer-kit/next/react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        <WooferProvider config={{ userAgentPattern: "MyApp(Android|IOS)" }}>
          {children}
        </WooferProvider>
      </body>
    </html>
  );
}
```

```ts
// middleware.ts
import { createWooferMiddleware } from "@woofer-kit/next/middleware";

export default createWooferMiddleware({
  publicPaths: ["/login", "/api/auth"],
  loginPath: "/login",
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
```

```tsx
// any client component
"use client";
import { useBridge, useWoofer } from "@woofer-kit/next/react";

export default function Page() {
  const { isInApp } = useWoofer();
  const bridge = useBridge();

  return (
    <div>
      <p>In native app: {String(isInApp)}</p>
      {isInApp && (
        <button
          onClick={() => bridge.call("share", { title: "Hello woofer!" })}
        >
          Share
        </button>
      )}
    </div>
  );
}
```

**Android:**

```kotlin
val woofer = Woofer.Builder()
    .webUrl("https://my-app.com")
    .scheme("myapp")
    .userAgent("MyAppAndroid")
    .session(CookieSessionStore(this))
    .command("share", ShareCommand())
    .onLoginRequired { startActivity(Intent(this, LoginActivity::class.java)) }
    .build()

setContentView(woofer.webView)
```

**iOS:**

```swift
let vc = Woofer.Builder()
    .webURL(URL(string: "https://my-app.com")!)
    .scheme("myapp")
    .userAgent(suffix: "MyAppIOS")
    .session(CookieSessionStore())
    .command("share", ShareCommand())
    .onLoginRequired { [weak self] in self?.showLoginScreen() }
    .build()

window?.rootViewController = vc
```

## Bridge Commands

Register a command on Android and iOS, then call it from your web app with a single line:

```ts
await bridge.call("share", { title: "Hello woofer!" });
await bridge.call("haptic", "light");
const ok = await bridge.refreshToken();
```

Commands are fully defined by developer.
Woofer provides the transport, security validation, timeout handling, and callback plumbing.

## Development

```bash
pnpm install   # install dependencies
pnpm build     # build all packages
pnpm test      # run all tests
pnpm lint      # lint all packages
```

## License

MIT © [yummjin](https://github.com/yummjin)
