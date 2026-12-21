import Foundation
import WebKit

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
        webView?.evaluateJavaScript("window['\(callbackName)']({\"success\":true,\"data\":\(dataJson)})")
    }

    private func sendError(callbackName: String, message: String) {
        let escaped = message.replacingOccurrences(of: "\"", with: "\\\"")
        webView?.evaluateJavaScript("window['\(callbackName)']({\"success\":false,\"error\":\"\(escaped)\"})")
    }
}
