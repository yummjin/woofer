package io.woofer

/**
 * Woofer 초기화 설정.
 *
 * [Woofer.Builder]를 통해 생성합니다.
 */
data class WooferConfig(
    /** 로드할 웹 서비스 URL */
    val webUrl: String,
    /** 딥링크 스킴 (예: "myapp") */
    val scheme: String,
    /** WebView UserAgent에 추가할 접미사 */
    val userAgentSuffix: String = "WooferAndroid",
    /** 토큰 세션 저장소 */
    val sessionStore: WooferSessionStore,
    /** 등록된 네이티브 명령 맵 */
    val commands: Map<String, WooferCommand> = emptyMap(),
    /** 인증이 필요할 때 호출되는 콜백 */
    val onLoginRequired: () -> Unit,
    /** 딥링크를 수신했을 때 호출되는 콜백 */
    val onDeeplink: ((DeeplinkResult) -> Unit)? = null,
    /**
     * 토큰 자동 갱신 주기 (밀리초)
     * 기본: 13분 (토큰 유효 시간 15분 기준)
     */
    val tokenRefreshIntervalMs: Long = 13 * 60 * 1_000L,
)

/** 딥링크 파싱 결과 */
data class DeeplinkResult(
    val scheme: String,
    val host: String,
    val path: String,
    val params: Map<String, String>,
)
