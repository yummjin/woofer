package io.woofer

import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONObject

class WooferBridgeHandler(
    private val webView: WebView,
    private val commands: Map<String, WooferCommand>,
    private val onLoginRequired: () -> Unit,
) {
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

    @JavascriptInterface
    fun requestLogin() {
        webView.post { onLoginRequired() }
    }
}
