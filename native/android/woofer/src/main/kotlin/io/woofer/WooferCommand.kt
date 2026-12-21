package io.woofer

import android.webkit.WebView
import org.json.JSONObject

abstract class WooferCommand {
    abstract fun execute(webView: WebView, callbackName: String?, payload: JSONObject?)

    protected fun callback(webView: WebView, callbackName: String, vararg args: Any?) {
        val argsJson = args.joinToString(",") { arg ->
            when (arg) {
                null -> "null"
                is String -> "\"${arg.replace("\"", "\\\"")}\""
                is Boolean -> arg.toString()
                is Number -> arg.toString()
                else -> "\"${arg.toString().replace("\"", "\\\"")}\""
            }
        }
        val result = """{"success":true,"data":$argsJson}"""
        webView.post { webView.evaluateJavascript("window['$callbackName']($result)", null) }
    }

    protected fun callbackError(webView: WebView, callbackName: String, message: String) {
        val result = """{"success":false,"error":"${message.replace("\"", "\\\"")}"}"""
        webView.post { webView.evaluateJavascript("window['$callbackName']($result)", null) }
    }
}
