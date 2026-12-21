import UIKit
import WebKit

public final class WooferViewController: UIViewController {
    private let config: WooferConfig
    private var webView: WKWebView!
    private var bridgeHandler: WooferBridgeHandler!
    private var navigationDelegate: WooferNavigationDelegate!

    init(config: WooferConfig) {
        self.config = config
        super.init(nibName: nil, bundle: nil)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) {
        fatalError("Use Woofer.Builder to create WooferViewController")
    }

    public override func viewDidLoad() {
        super.viewDidLoad()
        setupWebView()
        loadApp()
    }

    private func setupWebView() {
        let configuration = WKWebViewConfiguration()

        bridgeHandler = WooferBridgeHandler(
            webView: WKWebView(frame: .zero, configuration: configuration),
            commands: config.commands,
            onLoginRequired: config.onLoginRequired
        )
        configuration.userContentController.add(bridgeHandler, name: "woofer")

        let bridgeScript = WKUserScript(
            source: """
            window.WooferBridge = {
                call: function(name, payload, callbackName) {
                    window.webkit.messageHandlers.woofer.postMessage({
                        name: name,
                        payload: payload || {},
                        callbackName: callbackName || ''
                    });
                },
                requestLogin: function() {
                    window.webkit.messageHandlers.woofer.postMessage({ name: 'requestLogin' });
                }
            };
            """,
            injectionTime: .atDocumentStart,
            forMainFrameOnly: false
        )
        configuration.userContentController.addUserScript(bridgeScript)

        webView = WKWebView(frame: view.bounds, configuration: configuration)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]

        webView.evaluateJavaScript("navigator.userAgent") { [weak self] result, _ in
            guard let self, let ua = result as? String else { return }
            self.webView.customUserAgent = "\(ua) \(self.config.userAgentSuffix)"
        }

        navigationDelegate = WooferNavigationDelegate(config: config)
        webView.navigationDelegate = navigationDelegate

        view.addSubview(webView)
    }

    private func loadApp() {
        let request = URLRequest(url: config.webURL)
        webView.load(request)
    }
}
