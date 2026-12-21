package io.woofer

enum class NavigationDecision { ALLOW, CANCEL, DEEPLINK }

fun resolveNavigationPolicy(url: String, baseUrl: String, scheme: String): NavigationDecision {
    if (url.startsWith("$scheme://")) return NavigationDecision.DEEPLINK

    val baseHost = runCatching { java.net.URI(baseUrl).host }.getOrNull() ?: return NavigationDecision.CANCEL
    val urlHost = runCatching { java.net.URI(url).host }.getOrNull() ?: return NavigationDecision.CANCEL

    if (urlHost == baseHost || urlHost.endsWith(".$baseHost")) return NavigationDecision.ALLOW

    return NavigationDecision.CANCEL
}

fun parseDeeplink(url: String, scheme: String): DeeplinkResult? {
    if (!url.startsWith("$scheme://")) return null

    val withoutScheme = url.removePrefix("$scheme://")
    val (pathPart, queryPart) = if ('?' in withoutScheme) {
        withoutScheme.substringBefore('?') to withoutScheme.substringAfter('?')
    } else {
        withoutScheme to ""
    }

    val segments = pathPart.split('/')
    val host = segments.firstOrNull() ?: ""
    val path = segments.drop(1).joinToString("/").let { if (it.isEmpty()) "/" else "/$it" }

    val params = if (queryPart.isNotEmpty()) {
        queryPart.split('&').associate { param ->
            val (k, v) = param.split('=').let { it[0] to (it.getOrNull(1) ?: "") }
            k to v
        }
    } else emptyMap()

    return DeeplinkResult(scheme, host, path, params)
}
