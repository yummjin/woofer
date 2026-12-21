import UIKit
import WebKit

/// Woofer 웹뷰를 담는 UIViewController.
///
/// `Woofer.Builder.build()`로 생성합니다.
/// 이 ViewController를 직접 초기화하지 말고 Builder를 사용하세요.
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
        fatalError("WooferViewController는 코드로만 초기화할 수 있어요")
    }

    public override func viewDidLoad() {
        super.viewDidLoad()
        setupWebView()
        loadApp()
    }

    private func setupWebView() {
        let configuration = WKWebViewConfiguration()

        // 브릿지 핸들러 등록
        bridgeHandler = WooferBridgeHandler(
            webView: WKWebView(frame: .zero, configuration: configuration),
            commands: config.commands,
            onLoginRequired: config.onLoginRequired
        )
        configuration.userContentController.add(bridgeHandler, name: "woofer")

        // 브릿지 초기화 스크립트 주입 - window.Bridge를 통해 웹에서 명령을 호출할 수 있게 해요
        let bridgeScript = WKUserScript(
            source: """
            window.Bridge = {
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

        // UA 접미사 추가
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
