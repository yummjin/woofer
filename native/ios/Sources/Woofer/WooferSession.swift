import Foundation
import WebKit

public protocol WooferSessionStore: AnyObject {
    func getToken() -> String?
    func setToken(_ token: String, maxAge: Int)
    func clearToken()
}

public final class CookieSessionStore: WooferSessionStore {
    private let cookieName: String
    private let domain: String
    private let userDefaults: UserDefaults

    public init(cookieName: String = "access_token", domain: String) {
        self.cookieName = cookieName
        self.domain = domain
        self.userDefaults = .standard
    }

    public func getToken() -> String? {
        userDefaults.string(forKey: tokenKey)
    }

    public func setToken(_ token: String, maxAge: Int) {
        userDefaults.set(token, forKey: tokenKey)

        var properties: [HTTPCookiePropertyKey: Any] = [
            .name: cookieName,
            .value: token,
            .domain: domain,
            .path: "/",
            .secure: "TRUE",
            HTTPCookiePropertyKey("HttpOnly"): "YES",
        ]
        properties[.expires] = Date().addingTimeInterval(TimeInterval(maxAge))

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

    private var tokenKey: String { "woofer.token.\(cookieName)" }
}
