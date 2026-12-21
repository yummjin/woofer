import Foundation
import WebKit

enum NavigationDecision { case allow, cancel, deeplink }

func resolveNavigationPolicy(url: URL, baseURL: URL, scheme: String) -> NavigationDecision {
    if url.scheme?.lowercased() == scheme.lowercased() { return .deeplink }

    guard let baseHost = baseURL.host, let urlHost = url.host else { return .cancel }

    if urlHost == baseHost || urlHost.hasSuffix(".\(baseHost)") { return .allow }

    return .cancel
}

func parseDeeplink(url: URL, scheme: String) -> DeeplinkResult? {
    guard url.scheme?.lowercased() == scheme.lowercased() else { return nil }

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

final class WooferNavigationDelegate: NSObject, WKNavigationDelegate {
    private let config: WooferConfig

    init(config: WooferConfig) { self.config = config }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }

        switch resolveNavigationPolicy(url: url, baseURL: config.webURL, scheme: config.scheme) {
        case .allow: decisionHandler(.allow)
        case .cancel: decisionHandler(.cancel)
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

        config.sessionStore.clearToken()
        decisionHandler(.cancel)
        DispatchQueue.main.async { self.config.onLoginRequired() }
    }
}
