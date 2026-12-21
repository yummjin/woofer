package io.woofer

import android.webkit.WebView
import org.json.JSONObject

/**
 * 웹에서 호출 가능한 네이티브 명령 추상 클래스.
 *
 * [execute]를 구현하고 처리 완료 후 [callback]을 호출해 웹에 결과를 돌려줍니다.
 *
 * @example
 * val hapticCommand = object : WooferCommand() {
 *     override fun execute(webView: WebView, callbackName: String?, payload: JSONObject?) {
 *         val style = payload?.optString("style") ?: "light"
 *         performHaptic(style)
 *         callbackName?.let { callback(webView, it) }
 *     }
 * }
 */
abstract class WooferCommand {
    /**
     * 명령을 실행합니다.
     *
     * @param webView 명령을 호출한 WebView
     * @param callbackName 결과를 돌려줄 JS 콜백 함수 이름 (null이면 응답 불필요)
     * @param payload 웹에서 전달한 JSON 데이터
     */
    abstract fun execute(webView: WebView, callbackName: String?, payload: JSONObject?)

    /**
     * 웹의 콜백 함수를 호출해 결과를 전달합니다.
     *
     * @param webView 콜백을 호출할 WebView
     * @param callbackName JS 전역 함수 이름
     * @param args 전달할 인자 (JSON으로 직렬화됩니다)
     */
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

        val successResult = """{"success":true,"data":$argsJson}"""
        webView.post {
            webView.evaluateJavascript("window['$callbackName']($successResult)", null)
        }
    }

    /**
     * 웹의 콜백 함수에 에러를 전달합니다.
     *
     * @param webView 콜백을 호출할 WebView
     * @param callbackName JS 전역 함수 이름
     * @param message 에러 메시지
     */
    protected fun callbackError(webView: WebView, callbackName: String, message: String) {
        val errorResult = """{"success":false,"error":"${message.replace("\"", "\\\"")}"}"""
        webView.post {
            webView.evaluateJavascript("window['$callbackName']($errorResult)", null)
        }
    }
}
