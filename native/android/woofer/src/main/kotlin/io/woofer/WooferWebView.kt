package io.woofer

import android.annotation.SuppressLint
import android.content.Context
import android.webkit.WebSettings
import android.webkit.WebView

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
        addJavascriptInterface(handler, "WooferBridge")
    }

    fun loadApp() {
        loadUrl(config.webUrl)
    }
}
