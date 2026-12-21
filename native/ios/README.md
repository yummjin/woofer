# woofer-ios

iOS WKWebView shell library distributed via Swift Package Manager.

## Requirements

- iOS 15+
- Swift 5.9+

## Installation

```swift
// Package.swift
dependencies: [
    .package(url: "https://github.com/yummjin/woofer-ios.git", from: "0.1.0")
]
```

Or add the URL in Xcode via File > Add Package Dependencies.

## Usage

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
                // Use result.host, result.path, result.params
            }
            .build()

        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = vc
        window?.makeKeyAndVisible()
        return true
    }
}
```

## Registering Custom Commands

Adopt the `WooferCommand` protocol to implement a command:

```swift
import Woofer

final class ShareCommand: WooferCommand {
    func execute(payload: [String: Any]?, callback: @escaping WooferCallback) {
        guard let title = payload?["title"] as? String,
              let urlString = payload?["url"] as? String else {
            callback(.failure(WooferCommandError("title and url are required")))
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

// Register
let vc = Woofer.Builder()
    .command("share", handler: ShareCommand())
    .build()
```

## Web-side Integration

`window.WooferBridge` is automatically injected by the iOS shell:

```typescript
// Handled automatically by @woofer-kit/core BridgeClient
const bridge = new BridgeClient();
await bridge.call('share', { title: 'Hello', url: 'https://...' });
```
