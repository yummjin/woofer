package io.woofer

import android.content.Context

/**
 * Woofer 진입점.
 *
 * [Builder]로 설정하고 [build]를 호출하면 준비된 [WooferWebView]를 반환합니다.
 *
 * @example
 * val woofer = Woofer.Builder(this)
 *     .webUrl("https://my-app.com")
 *     .scheme("myapp")
 *     .userAgent("MyAppAndroid")
 *     .session(CookieSessionStore(this, domain = "my-app.com"))
 *     .onLoginRequired { startActivity(Intent(this, LoginActivity::class.java)) }
 *     .build()
 *
 * setContentView(woofer.webView)
 * woofer.webView.loadApp()
 */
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

        /** 로드할 웹 서비스 URL을 설정합니다. */
        fun webUrl(url: String): Builder = apply { webUrl = url }

        /** 딥링크 스킴을 설정합니다 (예: "myapp"). */
        fun scheme(scheme: String): Builder = apply { this.scheme = scheme }

        /** UA 접미사를 설정합니다 (기본: "WooferAndroid"). */
        fun userAgent(suffix: String): Builder = apply { userAgentSuffix = suffix }

        /** 세션 토큰 저장소를 설정합니다. */
        fun session(store: WooferSessionStore): Builder = apply { sessionStore = store }

        /** 네이티브 명령을 등록합니다. */
        fun command(name: String, handler: WooferCommand): Builder = apply {
            commands[name] = handler
        }

        /** 인증이 필요할 때 호출되는 콜백을 설정합니다. */
        fun onLoginRequired(action: () -> Unit): Builder = apply { onLoginRequired = action }

        /** 딥링크 수신 콜백을 설정합니다. */
        fun onDeeplink(handler: (DeeplinkResult) -> Unit): Builder = apply {
            onDeeplink = handler
        }

        /** 토큰 자동 갱신 주기를 설정합니다 (밀리초). */
        fun tokenRefreshInterval(intervalMs: Long): Builder = apply {
            tokenRefreshIntervalMs = intervalMs
        }

        /** 설정을 검증하고 [Woofer] 인스턴스를 생성합니다. */
        fun build(): Woofer {
            requireNotNull(sessionStore) { "session()을 호출해 WooferSessionStore를 설정해주세요" }
            require(webUrl.isNotEmpty()) { "webUrl()을 호출해 URL을 설정해주세요" }
            require(scheme.isNotEmpty()) { "scheme()을 호출해 딥링크 스킴을 설정해주세요" }
            requireNotNull(onLoginRequired) { "onLoginRequired()를 호출해 로그인 콜백을 설정해주세요" }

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
