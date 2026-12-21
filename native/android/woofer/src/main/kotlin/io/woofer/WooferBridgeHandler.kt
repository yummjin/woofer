package io.woofer

import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONObject

/**
 * 웹→네이티브 브릿지 핸들러.
 *
 * `window.Android.call(name, payload, callbackName)` 형태로 JS에서 호출됩니다.
 * WebView에 `addJavascriptInterface(handler, "Android")`로 등록합니다.
 */
class WooferBridgeHandler(
    private val webView: WebView,
    private val commands: Map<String, WooferCommand>,
    private val onLoginRequired: () -> Unit,
) {
    /**
     * JS에서 네이티브 명령을 호출합니다.
     *
     * @param name 명령 이름
     * @param payloadJson JSON 직렬화된 인자 (없으면 빈 문자열)
     * @param callbackName 결과를 받을 JS 전역 함수 이름 (없으면 빈 문자열)
     */
    @JavascriptInterface
    fun call(name: String, payloadJson: String, callbackName: String) {
        val command = commands[name]
        if (command == null) {
            if (callbackName.isNotEmpty()) {
                val error = """{"success":false,"error":"Unknown command: $name"}"""
                webView.post {
                    webView.evaluateJavascript("window['$callbackName']($error)", null)
                }
            }
            return
        }

        val payload = if (payloadJson.isNotEmpty()) {
            runCatching { JSONObject(payloadJson) }.getOrNull()
        } else {
            null
        }

        val cb = callbackName.ifEmpty { null }
        command.execute(webView, cb, payload)
    }

    /**
     * 웹에서 로그인이 필요하다고 알릴 때 호출합니다.
     */
    @JavascriptInterface
    fun requestLogin() {
        webView.post { onLoginRequired() }
    }
}
