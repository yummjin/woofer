import Foundation
import WebKit

/// URL 탐색 처리 결정
enum NavigationDecision {
    /// WebView에서 URL을 로드합니다
    case allow
    /// URL 로드를 차단합니다
    case cancel
    /// 딥링크로 처리합니다
    case deeplink
}

/// URL 탐색 정책을 결정합니다.
///
/// - Parameters:
///   - url: 탐색하려는 URL
///   - baseURL: 기준 웹 서비스 URL
///   - scheme: 딥링크 스킴
/// - Returns: 탐색 처리 결정
func resolveNavigationPolicy(url: URL, baseURL: URL, scheme: String) -> NavigationDecision {
    if url.scheme?.lowercased() == scheme.lowercased() {
        return .deeplink
    }

    guard let baseHost = baseURL.host, let urlHost = url.host else {
        return .cancel
    }

    if urlHost == baseHost || urlHost.hasSuffix(".\(baseHost)") {
        return .allow
    }

    // 외부 URL은 기본적으로 차단해요 - 필요하면 WooferNavigationDelegate에서 외부 브라우저로 열 수 있어요
    return .cancel
}

/// 딥링크 URL을 파싱합니다.
///
/// - Parameters:
///   - url: 파싱할 딥링크 URL
///   - scheme: 딥링크 스킴
/// - Returns: 파싱 결과 또는 nil
func parseDeeplink(url: URL, scheme: String) -> DeeplinkResult? {
    guard url.scheme?.lowercased() == scheme.lowercased() else {
        return nil
    }

    let host = url.host ?? ""
    let path = url.path.isEmpty ? "/" : url.path

    var params: [String: String] = [:]
    if let components = URLComponents(url: url, resolvingAgainstBaseURL: false) {
        for item in components.queryItems ?? [] {
            params[item.name] = item.value ?? ""
        }
    }

    return DeeplinkResult(scheme: scheme, host: host, path: path, params: params)
}

/// WKWebView 탐색 정책을 적용하는 delegate.
final class WooferNavigationDelegate: NSObject, WKNavigationDelegate {
    private let config: WooferConfig

    init(config: WooferConfig) {
        self.config = config
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }

        switch resolveNavigationPolicy(url: url, baseURL: config.webURL, scheme: config.scheme) {
        case .allow:
            decisionHandler(.allow)
        case .cancel:
            decisionHandler(.cancel)
        case .deeplink:
            decisionHandler(.cancel)
            if let result = parseDeeplink(url: url, scheme: config.scheme) {
                config.onDeeplink?(result)
            }
        }
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationResponse: WKNavigationResponse,
        decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void
    ) {
        guard let httpResponse = navigationResponse.response as? HTTPURLResponse,
              navigationResponse.isForMainFrame,
              httpResponse.statusCode == 401 else {
            decisionHandler(.allow)
            return
        }

        // 메인 프레임 401 → 토큰 삭제 후 로그인 화면으로 이동해요
        config.sessionStore.clearToken()
        decisionHandler(.cancel)
        DispatchQueue.main.async { self.config.onLoginRequired() }
    }
}
