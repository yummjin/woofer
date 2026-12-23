# create-woofer

woofer 프로젝트 scaffold CLI.

## 사용법

```bash
npx create-woofer my-app
# 또는
pnpm create woofer my-app
```

인터랙티브 프롬프트가 실행되며 다음 항목을 묻습니다:

1. **프레임워크 선택** - 현재 Next.js 15만 지원
2. **패키지 이름** - iOS Bundle ID / Android 패키지명 (예: `com.mycompany.myapp`)
3. **UA 스킴** - 네이티브 앱 UserAgent 식별자 (예: `MyApp` → `MyAppAndroid` / `MyAppIOS`)
4. **Web app URL** - 네이티브 WebView가 열 주소

## 생성되는 구조

```
my-app/
├── woofer.config.ts          # 웹/iOS/Android 설정 단일 소스
├── assets/
│   ├── icon.png              # 앱 아이콘 (1024x1024)
│   └── splash.png            # 스플래시 이미지
├── web/                      # Next.js 앱
│   ├── app/
│   │   ├── api/auth/route.ts # 인증 콜백 Route Handler
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── middleware.ts          # 인증 미들웨어
│   └── package.json
├── ios/                      # Xcode 앱 프로젝트
└── android/                  # Gradle 앱 프로젝트
```

## 다음 단계

```bash
cd my-app

# 웹 의존성 설치
cd web && pnpm install && cd ..

# assets/icon.png, assets/splash.png 교체 후
woofer sync

# 웹 개발 서버 실행
cd web && pnpm dev
```

`woofer sync`는 `woofer.config.ts` 값과 아이콘/스플래시 자산을 네이티브 프로젝트에 반영합니다. iOS 프로젝트는 Xcode에서 `ios/<앱 이름>.xcodeproj`를 열고 실행할 수 있습니다.

생성된 iOS/Android 앱은 `woofer.config.ts`의 웹 주소와 호스트를 사용해 Woofer를 초기화하고 `CookieSessionStore`를 연결합니다. `onLoginRequired`에는 프로젝트의 로그인 화면 전환 동작을 연결하세요.
