package io.woofer

import android.content.Context

class Woofer private constructor(
    val config: WooferConfig,
    val webView: WooferWebView,
) {
    class Builder(private val context: Context) {
        private var webUrl: String = ""
        private var scheme: String = ""
        private var userAgentSuffix: String = "WooferAndroid"
        private var sessionStore: WooferSessionStore? = null
        private val commands: MutableMap<String, WooferCommand> = mutableMapOf()
        private var onLoginRequired: (() -> Unit)? = null
        private var onDeeplink: ((DeeplinkResult) -> Unit)? = null
        private var tokenRefreshIntervalMs: Long = 13 * 60 * 1_000L

        fun webUrl(url: String): Builder = apply { webUrl = url }
        fun scheme(scheme: String): Builder = apply { this.scheme = scheme }
        fun userAgent(suffix: String): Builder = apply { userAgentSuffix = suffix }
        fun session(store: WooferSessionStore): Builder = apply { sessionStore = store }
        fun command(name: String, handler: WooferCommand): Builder = apply { commands[name] = handler }
        fun onLoginRequired(action: () -> Unit): Builder = apply { onLoginRequired = action }
        fun onDeeplink(handler: (DeeplinkResult) -> Unit): Builder = apply { onDeeplink = handler }
        fun tokenRefreshInterval(intervalMs: Long): Builder = apply { tokenRefreshIntervalMs = intervalMs }

        fun build(): Woofer {
            requireNotNull(sessionStore) { "Call session() to set a WooferSessionStore" }
            require(webUrl.isNotEmpty()) { "Call webUrl() to set the web service URL" }
            require(scheme.isNotEmpty()) { "Call scheme() to set the deeplink scheme" }
            requireNotNull(onLoginRequired) { "Call onLoginRequired() to set a login callback" }

            val wooferConfig = WooferConfig(
                webUrl = webUrl,
                scheme = scheme,
                userAgentSuffix = userAgentSuffix,
                sessionStore = sessionStore!!,
                commands = commands.toMap(),
                onLoginRequired = onLoginRequired!!,
                onDeeplink = onDeeplink,
                tokenRefreshIntervalMs = tokenRefreshIntervalMs,
            )

            val webView = WooferWebView(context, wooferConfig)
            return Woofer(wooferConfig, webView)
        }
    }
}
