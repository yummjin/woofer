import Foundation
import WebKit

/// 네이티브 측 세션 토큰 저장소 프로토콜.
///
/// `CookieSessionStore` 기본 구현체를 사용하거나 직접 구현합니다.
public protocol WooferSessionStore: AnyObject {
    /// 저장된 액세스 토큰을 반환합니다. 없으면 nil.
    func getToken() -> String?

    /// 액세스 토큰을 저장합니다.
    /// - Parameters:
    ///   - token: 저장할 토큰
    ///   - maxAge: 만료 시간 (초)
    func setToken(_ token: String, maxAge: Int)

    /// 저장된 토큰을 삭제합니다.
    func clearToken()
}

/// HTTPCookieStorage 기반 토큰 저장소 구현체.
///
/// WKWebView 쿠키 저장소와 동기화하여 웹과 네이티브가 같은 토큰을 공유합니다.
public final class CookieSessionStore: WooferSessionStore {
    private let cookieName: String
    private let domain: String
    private let userDefaults: UserDefaults

    /// - Parameters:
    ///   - cookieName: 사용할 쿠키 이름 (기본: "access_token")
    ///   - domain: 쿠키를 설정할 도메인
    public init(cookieName: String = "access_token", domain: String) {
        self.cookieName = cookieName
        self.domain = domain
        self.userDefaults = .standard
    }

    public func getToken() -> String? {
        return userDefaults.string(forKey: tokenKey)
    }

    public func setToken(_ token: String, maxAge: Int) {
        userDefaults.set(token, forKey: tokenKey)

        // WKWebView 쿠키 저장소에도 동기화해요
        var properties: [HTTPCookiePropertyKey: Any] = [
            .name: cookieName,
            .value: token,
            .domain: domain,
            .path: "/",
            .secure: "TRUE",
            .httpOnly: "YES",
        ]

        let expiresDate = Date().addingTimeInterval(TimeInterval(maxAge))
        properties[.expires] = expiresDate

        if let cookie = HTTPCookie(properties: properties) {
            WKWebsiteDataStore.default().httpCookieStore.setCookie(cookie)
        }
    }

    public func clearToken() {
        userDefaults.removeObject(forKey: tokenKey)

        WKWebsiteDataStore.default().httpCookieStore.getAllCookies { cookies in
            for cookie in cookies where cookie.name == self.cookieName {
                WKWebsiteDataStore.default().httpCookieStore.delete(cookie)
            }
        }
    }

    private var tokenKey: String {
        "woofer.token.\(cookieName)"
    }
}
