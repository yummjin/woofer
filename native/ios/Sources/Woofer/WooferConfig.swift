import Foundation

/// Woofer 초기화 설정.
///
/// `Woofer.Builder`를 통해 생성합니다.
public struct WooferConfig {
    /// 로드할 웹 서비스 URL
    public let webURL: URL
    /// 딥링크 스킴 (예: "myapp")
    public let scheme: String
    /// WKWebView UserAgent에 추가할 접미사
    public let userAgentSuffix: String
    /// 토큰 세션 저장소
    public let sessionStore: WooferSessionStore
    /// 등록된 네이티브 명령 맵
    public let commands: [String: any WooferCommand]
    /// 인증이 필요할 때 호출되는 클로저
    public let onLoginRequired: () -> Void
    /// 딥링크를 수신했을 때 호출되는 클로저
    public let onDeeplink: ((DeeplinkResult) -> Void)?
    /// 토큰 자동 갱신 주기 (초, 기본: 13분)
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

/// 딥링크 파싱 결과
public struct DeeplinkResult {
    public let scheme: String
    public let host: String
    public let path: String
    public let params: [String: String]
}
