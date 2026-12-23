# create-woofer

Scaffold CLI for woofer projects.

## Usage

```bash
npx create-woofer my-app
# or
pnpm create woofer my-app
```

An interactive prompt will ask for:

1. **Framework** - Next.js 15 (more coming)
2. **Package name** - iOS Bundle ID / Android package name (e.g. `com.mycompany.myapp`)
3. **UA scheme** - Native app UserAgent identifier (e.g. `MyApp` -> `MyAppAndroid` / `MyAppIOS`)
4. **Web app URL** - URL the native WebView will load

## Generated structure

```
my-app/
├── woofer.config.ts          # Single source of truth for web/iOS/Android config
├── assets/
│   ├── icon.png              # App icon (1024x1024)
│   └── splash.png            # Splash image
├── web/                      # Next.js app
│   ├── app/
│   │   ├── api/auth/route.ts # Auth callback Route Handler
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── middleware.ts          # Auth middleware
│   └── package.json
├── ios/                      # Xcode app project
└── android/                  # Gradle app project
```

## Next steps

```bash
cd my-app

# Install web dependencies
cd web && pnpm install && cd ..

# Replace assets/icon.png and assets/splash.png, then
woofer sync

# Start the web dev server
cd web && pnpm dev
```

`woofer sync` applies `woofer.config.ts` values and icon/splash assets to the native projects. Open `ios/<AppName>.xcodeproj` in Xcode to run the iOS app.

The generated iOS/Android apps initialize Woofer with the web URL and host from `woofer.config.ts` and wire up `CookieSessionStore`. Connect your login screen transition to `onLoginRequired`.
