package io.woofer

import android.content.Context
import android.webkit.CookieManager

interface WooferSessionStore {
    fun getToken(): String?
    fun setToken(token: String, maxAge: Int)
    fun clearToken()
}

class CookieSessionStore(
    context: Context,
    private val cookieName: String = "access_token",
    private val domain: String,
) : WooferSessionStore {

    private val cookieManager = CookieManager.getInstance()
    private val prefs = context.getSharedPreferences("woofer_session", Context.MODE_PRIVATE)

    override fun getToken(): String? = prefs.getString(cookieName, null)

    override fun setToken(token: String, maxAge: Int) {
        prefs.edit().putString(cookieName, token).apply()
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
