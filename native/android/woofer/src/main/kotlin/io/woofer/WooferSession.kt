package io.woofer

import android.content.Context
import android.webkit.CookieManager

/**
 * 네이티브 측 세션 토큰 저장소 인터페이스.
 *
 * [CookieSessionStore] 기본 구현체를 사용하거나 직접 구현합니다.
 */
interface WooferSessionStore {
    /** 저장된 액세스 토큰을 반환합니다. 없으면 null. */
    fun getToken(): String?

    /**
     * 액세스 토큰을 저장합니다.
     * @param token 저장할 토큰
     * @param maxAge 만료 시간 (초)
     */
    fun setToken(token: String, maxAge: Int)

    /** 저장된 토큰을 삭제합니다. */
    fun clearToken()
}

/**
 * Android [CookieManager] 기반 토큰 저장소 구현체.
 *
 * WebView 쿠키와 동기화하여 웹과 네이티브가 같은 토큰을 공유합니다.
 *
 * @param context Android Context
 * @param cookieName 사용할 쿠키 이름 (기본: "access_token")
 * @param domain 쿠키를 설정할 도메인
 */
class CookieSessionStore(
    context: Context,
    private val cookieName: String = "access_token",
    private val domain: String,
) : WooferSessionStore {

    private val cookieManager = CookieManager.getInstance()
    private val prefs = context.getSharedPreferences("woofer_session", Context.MODE_PRIVATE)

    override fun getToken(): String? {
        return prefs.getString(cookieName, null)
    }

    override fun setToken(token: String, maxAge: Int) {
        prefs.edit().putString(cookieName, token).apply()

        // WebView 쿠키에도 동기화해요
        val cookie = "$cookieName=$token; Max-Age=$maxAge; Path=/; HttpOnly; SameSite=Lax"
        cookieManager.setCookie("https://$domain", cookie)
        cookieManager.flush()
    }

    override fun clearToken() {
        prefs.edit().remove(cookieName).apply()
        cookieManager.setCookie("https://$domain", "$cookieName=; Max-Age=0; Path=/")
        cookieManager.flush()
    }
}
