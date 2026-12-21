package io.woofer

/**
 * URL 탐색 정책 결정 결과.
 */
enum class NavigationDecision {
    /** WebView에서 URL을 로드합니다 */
    ALLOW,
    /** URL 로드를 차단합니다 */
    CANCEL,
    /** 딥링크로 처리합니다 */
    DEEPLINK,
}

/**
 * URL 탐색 정책을 결정합니다.
 *
 * @param url 탐색하려는 URL
 * @param baseUrl 기준 웹 서비스 URL
 * @param scheme 딥링크 스킴
 * @return 탐색 처리 결정
 */
fun resolveNavigationPolicy(url: String, baseUrl: String, scheme: String): NavigationDecision {
    if (url.startsWith("$scheme://")) {
        return NavigationDecision.DEEPLINK
    }

    val baseHost = runCatching { java.net.URI(baseUrl).host }.getOrNull() ?: return NavigationDecision.CANCEL
    val urlHost = runCatching { java.net.URI(url).host }.getOrNull() ?: return NavigationDecision.CANCEL

    if (urlHost == baseHost || urlHost.endsWith(".$baseHost")) {
        return NavigationDecision.ALLOW
    }

    // 외부 URL은 기본적으로 차단합니다 — 필요하면 WooferWebViewClient에서 외부 브라우저로 열 수 있어요
    return NavigationDecision.CANCEL
}

/**
 * 딥링크 URL을 파싱합니다.
 *
 * @param url 파싱할 딥링크 URL
 * @param scheme 딥링크 스킴
 * @return 파싱 결과 또는 null
 */
fun parseDeeplink(url: String, scheme: String): DeeplinkResult? {
    if (!url.startsWith("$scheme://")) {
        return null
    }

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
    } else {
        emptyMap()
    }

    return DeeplinkResult(scheme, host, path, params)
}
