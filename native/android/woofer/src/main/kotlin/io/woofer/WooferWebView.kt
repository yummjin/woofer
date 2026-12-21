package io.woofer

import android.annotation.SuppressLint
import android.content.Context
import android.webkit.WebSettings
import android.webkit.WebView

/**
 * Woofer 설정이 적용된 WebView 래퍼.
 *
 * JavaScript, DOM 스토리지, 혼합 콘텐츠 허용 등 웹뷰 쉘에 필요한
 * 기본 설정과 브릿지 핸들러 등록을 처리합니다.
 */
@SuppressLint("SetJavaScriptEnabled")
class WooferWebView(
    context: Context,
    private val config: WooferConfig,
) : WebView(context) {

    init {
        setupSettings()
        setupBridge()
        webViewClient = WooferWebViewClient(config)
    }

    private fun setupSettings() {
        settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            useWideViewPort = true
            loadWithOverviewMode = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            userAgentString = "$userAgentString ${config.userAgentSuffix}"
        }
    }

    private fun setupBridge() {
        val handler = WooferBridgeHandler(
            webView = this,
            commands = config.commands,
            onLoginRequired = config.onLoginRequired,
        )
        addJavascriptInterface(handler, "Android")
    }

    /** 설정된 webUrl을 로드합니다. */
    fun loadApp() {
        loadUrl(config.webUrl)
    }
}
