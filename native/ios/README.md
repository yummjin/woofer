# woofer-ios

iOS WKWebView 쉘 라이브러리. Swift Package Manager로 배포됩니다.

## 요구사항

- iOS 15+
- Swift 5.9+

## 설치

```swift
// Package.swift
dependencies: [
    .package(url: "https://github.com/yummjin/woofer-ios.git", from: "0.1.0")
]
```

또는 Xcode → File → Add Package Dependencies에서 URL을 입력합니다.

## 사용법

```swift
// AppDelegate.swift
import UIKit
import Woofer

@main
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        let vc = Woofer.Builder()
            .webURL(URL(string: "https://my-app.com")!)
            .scheme("myapp")
            .userAgent(suffix: "MyAppIOS")
            .session(CookieSessionStore(domain: "my-app.com"))
            .onLoginRequired { [weak self] in
                self?.showLoginScreen()
            }
            .onDeeplink { result in
                // result.host, result.path, result.params 활용
            }
            .build()

        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = vc
        window?.makeKeyAndVisible()
        return true
    }
}
```

## 커스텀 명령 등록

`WooferCommand` 프로토콜을 채택해 명령을 구현합니다:

```swift
import Woofer

final class ShareCommand: WooferCommand {
    func execute(payload: [String: Any]?, callback: @escaping WooferCallback) {
        guard let title = payload?["title"] as? String,
              let urlString = payload?["url"] as? String else {
            callback(.failure(WooferCommandError("title과 url이 필요해요")))
            return
        }

        DispatchQueue.main.async {
            let vc = UIActivityViewController(
                activityItems: [title, URL(string: urlString)!],
                applicationActivities: nil
            )
            UIApplication.shared.windows.first?.rootViewController?.present(vc, animated: true)
        }

        callback(.success(nil))
    }
}

// 등록
let vc = Woofer.Builder()
    .command("share", handler: ShareCommand())
    .build()
```

## 웹 측 연동

iOS에서는 `window.Bridge`를 자동으로 주입합니다:

```typescript
// @woofer/core BridgeClient가 자동으로 처리합니다
const bridge = new BridgeClient();
await bridge.call('share', { title: '공유 제목', url: 'https://...' });
```
