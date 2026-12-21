import Foundation

public struct WooferConfig {
    public let webURL: URL
    public let scheme: String
    public let userAgentSuffix: String
    public let sessionStore: WooferSessionStore
    public let commands: [String: any WooferCommand]
    public let onLoginRequired: () -> Void
    public let onDeeplink: ((DeeplinkResult) -> Void)?
    public let tokenRefreshInterval: TimeInterval

    init(
        webURL: URL,
        scheme: String,
        userAgentSuffix: String = "WooferIOS",
        sessionStore: WooferSessionStore,
        commands: [String: any WooferCommand],
        onLoginRequired: @escaping () -> Void,
        onDeeplink: ((DeeplinkResult) -> Void)?,
        tokenRefreshInterval: TimeInterval = 13 * 60
    ) {
        self.webURL = webURL
        self.scheme = scheme
        self.userAgentSuffix = userAgentSuffix
        self.sessionStore = sessionStore
        self.commands = commands
        self.onLoginRequired = onLoginRequired
        self.onDeeplink = onDeeplink
        self.tokenRefreshInterval = tokenRefreshInterval
    }
}

public struct DeeplinkResult {
    public let scheme: String
    public let host: String
    public let path: String
    public let params: [String: String]
}
