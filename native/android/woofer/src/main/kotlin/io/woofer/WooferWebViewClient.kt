package io.woofer

import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient

/**
 * Woofer 전용 WebViewClient.
 *
 * URL 탐색 정책을 적용하고, 딥링크와 401 응답을 처리합니다.
 */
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
                if (result != null) {
                    config.onDeeplink?.invoke(result)
                }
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

        // 메인 프레임 요청에서만 401을 처리해요
        if (request.isForMainFrame && errorResponse.statusCode == 401) {
            config.sessionStore.clearToken()
            view.post { config.onLoginRequired() }
        }
    }
}
