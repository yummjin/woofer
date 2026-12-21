import Foundation
import WebKit

/// 웹→네이티브 브릿지 메시지 핸들러.
///
/// `WKScriptMessageHandler`를 구현하여 JS의 `window.webkit.messageHandlers.woofer.postMessage()`
/// 호출을 처리합니다.
///
/// 메시지 형식: `{ "name": "commandName", "payload": {...}, "callbackName": "..." }`
final class WooferBridgeHandler: NSObject, WKScriptMessageHandler {
    private weak var webView: WKWebView?
    private let commands: [String: any WooferCommand]
    private let onLoginRequired: () -> Void

    init(
        webView: WKWebView,
        commands: [String: any WooferCommand],
        onLoginRequired: @escaping () -> Void
    ) {
        self.webView = webView
        self.commands = commands
        self.onLoginRequired = onLoginRequired
    }

    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        guard message.name == "woofer",
              let body = message.body as? [String: Any],
              let name = body["name"] as? String else {
            return
        }

        let payload = body["payload"] as? [String: Any]
        let callbackName = body["callbackName"] as? String

        if name == "requestLogin" {
            DispatchQueue.main.async { self.onLoginRequired() }
            return
        }

        guard let command = commands[name] else {
            if let cbName = callbackName {
                sendError(callbackName: cbName, message: "Unknown command: \(name)")
            }
            return
        }

        command.execute(payload: payload) { [weak self] result in
            guard let self, let cbName = callbackName else { return }

            DispatchQueue.main.async {
                switch result {
                case .success(let data):
                    self.sendSuccess(callbackName: cbName, data: data)
                case .failure(let error):
                    self.sendError(callbackName: cbName, message: error.localizedDescription)
                }
            }
        }
    }

    private func sendSuccess(callbackName: String, data: Any?) {
        let dataJson: String
        if let data {
            dataJson = (try? String(data: JSONSerialization.data(withJSONObject: data), encoding: .utf8)) ?? "null"
        } else {
            dataJson = "null"
        }

        let js = "window['\(callbackName)']({\"success\":true,\"data\":\(dataJson)})"
        webView?.evaluateJavaScript(js)
    }

    private func sendError(callbackName: String, message: String) {
        let escaped = message.replacingOccurrences(of: "\"", with: "\\\"")
        let js = "window['\(callbackName)']({\"success\":false,\"error\":\"\(escaped)\"})"
        webView?.evaluateJavaScript(js)
    }
}
