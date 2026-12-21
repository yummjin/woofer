package io.woofer

import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient

class WooferWebViewClient(
    private val config: WooferConfig,
) : WebViewClient() {

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url.toString()

        return when (resolveNavigationPolicy(url, config.webUrl, config.scheme)) {
            NavigationDecision.ALLOW -> false
            NavigationDecision.CANCEL -> true
            NavigationDecision.DEEPLINK -> {
                val result = parseDeeplink(url, config.scheme)
                if (result != null) config.onDeeplink?.invoke(result)
                true
            }
        }
    }

    override fun onReceivedHttpError(
        view: WebView,
        request: WebResourceRequest,
        errorResponse: android.webkit.WebResourceResponse,
    ) {
        super.onReceivedHttpError(view, request, errorResponse)
        if (request.isForMainFrame && errorResponse.statusCode == 401) {
            config.sessionStore.clearToken()
            view.post { config.onLoginRequired() }
        }
    }
}
