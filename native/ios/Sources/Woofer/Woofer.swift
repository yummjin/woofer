import Foundation
import UIKit

/// Woofer iOS 라이브러리 진입점.
///
/// `Builder`로 설정하고 `build()`를 호출하면 준비된 `WooferViewController`를 반환합니다.
///
/// ```swift
/// // AppDelegate.swift
/// let vc = Woofer.Builder()
///     .webURL(URL(string: "https://my-app.com")!)
///     .scheme("myapp")
///     .userAgent(suffix: "MyAppIOS")
///     .session(CookieSessionStore(domain: "my-app.com"))
///     .onLoginRequired { [weak self] in
///         self?.showLoginScreen()
///     }
///     .build()
///
/// window?.rootViewController = vc
/// ```
public final class Woofer {
    public final class Builder {
        private var webURL: URL?
        private var scheme: String = ""
        private var userAgentSuffix: String = "WooferIOS"
        private var sessionStore: (any WooferSessionStore)?
        private var commands: [String: any WooferCommand] = [:]
        private var onLoginRequired: (() -> Void)?
        private var onDeeplink: ((DeeplinkResult) -> Void)?
        private var tokenRefreshInterval: TimeInterval = 13 * 60

        public init() {}

        /// 로드할 웹 서비스 URL을 설정합니다.
        @discardableResult
        public func webURL(_ url: URL) -> Builder {
            webURL = url
            return self
        }

        /// 딥링크 스킴을 설정합니다 (예: "myapp").
        @discardableResult
        public func scheme(_ scheme: String) -> Builder {
            self.scheme = scheme
            return self
        }

        /// UA 접미사를 설정합니다 (기본: "WooferIOS").
        @discardableResult
        public func userAgent(suffix: String) -> Builder {
            userAgentSuffix = suffix
            return self
        }

        /// 세션 토큰 저장소를 설정합니다.
        @discardableResult
        public func session(_ store: any WooferSessionStore) -> Builder {
            sessionStore = store
            return self
        }

        /// 네이티브 명령을 등록합니다.
        @discardableResult
        public func command(_ name: String, handler: any WooferCommand) -> Builder {
            commands[name] = handler
            return self
        }

        /// 인증이 필요할 때 호출되는 클로저를 설정합니다.
        @discardableResult
        public func onLoginRequired(_ action: @escaping () -> Void) -> Builder {
            onLoginRequired = action
            return self
        }

        /// 딥링크 수신 클로저를 설정합니다.
        @discardableResult
        public func onDeeplink(_ handler: @escaping (DeeplinkResult) -> Void) -> Builder {
            onDeeplink = handler
            return self
        }

        /// 토큰 자동 갱신 주기를 설정합니다 (초).
        @discardableResult
        public func tokenRefreshInterval(_ interval: TimeInterval) -> Builder {
            tokenRefreshInterval = interval
            return self
        }

        /// 설정을 검증하고 `WooferViewController`를 생성합니다.
        public func build() -> WooferViewController {
            guard let webURL else {
                preconditionFailure("webURL()을 호출해 URL을 설정해주세요")
            }
            guard !scheme.isEmpty else {
                preconditionFailure("scheme()을 호출해 딥링크 스킴을 설정해주세요")
            }
            guard let sessionStore else {
                preconditionFailure("session()을 호출해 WooferSessionStore를 설정해주세요")
            }
            guard let onLoginRequired else {
                preconditionFailure("onLoginRequired()를 호출해 로그인 콜백을 설정해주세요")
            }

            let config = WooferConfig(
                webURL: webURL,
                scheme: scheme,
                userAgentSuffix: userAgentSuffix,
                sessionStore: sessionStore,
                commands: commands,
                onLoginRequired: onLoginRequired,
                onDeeplink: onDeeplink,
                tokenRefreshInterval: tokenRefreshInterval
            )

            return WooferViewController(config: config)
        }
    }
}
