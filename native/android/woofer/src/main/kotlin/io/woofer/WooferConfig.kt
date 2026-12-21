package io.woofer

data class WooferConfig(
    val webUrl: String,
    val scheme: String,
    val userAgentSuffix: String = "WooferAndroid",
    val sessionStore: WooferSessionStore,
    val commands: Map<String, WooferCommand> = emptyMap(),
    val onLoginRequired: () -> Unit,
    val onDeeplink: ((DeeplinkResult) -> Unit)? = null,
    val tokenRefreshIntervalMs: Long = 13 * 60 * 1_000L,
)

data class DeeplinkResult(
    val scheme: String,
    val host: String,
    val path: String,
    val params: Map<String, String>,
)
