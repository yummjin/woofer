import Foundation
import UIKit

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

        @discardableResult
        public func webURL(_ url: URL) -> Builder { webURL = url; return self }

        @discardableResult
        public func scheme(_ scheme: String) -> Builder { self.scheme = scheme; return self }

        @discardableResult
        public func userAgent(suffix: String) -> Builder { userAgentSuffix = suffix; return self }

        @discardableResult
        public func session(_ store: any WooferSessionStore) -> Builder { sessionStore = store; return self }

        @discardableResult
        public func command(_ name: String, handler: any WooferCommand) -> Builder { commands[name] = handler; return self }

        @discardableResult
        public func onLoginRequired(_ action: @escaping () -> Void) -> Builder { onLoginRequired = action; return self }

        @discardableResult
        public func onDeeplink(_ handler: @escaping (DeeplinkResult) -> Void) -> Builder { onDeeplink = handler; return self }

        @discardableResult
        public func tokenRefreshInterval(_ interval: TimeInterval) -> Builder { tokenRefreshInterval = interval; return self }

        public func build() -> WooferViewController {
            guard let webURL else { preconditionFailure("Call webURL() to set the web service URL") }
            guard !scheme.isEmpty else { preconditionFailure("Call scheme() to set the deeplink scheme") }
            guard let sessionStore else { preconditionFailure("Call session() to set a WooferSessionStore") }
            guard let onLoginRequired else { preconditionFailure("Call onLoginRequired() to set a login callback") }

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
