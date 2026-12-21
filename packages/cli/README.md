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
2. **패키지 이름** - `package.json`의 name 필드
3. **UA 스킴** - 네이티브 앱 UserAgent 식별자 (예: `MyApp` → `MyAppAndroid` / `MyAppIOS`)

## 생성되는 파일

```
my-app/
├── app/
│   └── api/
│       └── auth/
│           └── route.ts     # 인증 콜백 Route Handler
├── middleware.ts             # 인증 미들웨어
└── providers.tsx             # WooferProvider 래퍼
```

## 다음 단계

```bash
cd my-app
pnpm add @woofer-kit/core @woofer-kit/next next react react-dom
pnpm dev
```
