# woofer-android

Android WebView 쉘 라이브러리. Kotlin으로 작성되었습니다.

## 요구사항

- Android SDK 26+
- Kotlin 2.1+

## 설치

JitPack을 통해 배포됩니다:

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        maven { url = uri("https://jitpack.io") }
    }
}
```

```kotlin
// app/build.gradle.kts
dependencies {
    implementation("io.github.yummjin:woofer-android:0.1.0")
}
```

## 사용법

```kotlin
// MainActivity.kt
import io.woofer.CookieSessionStore
import io.woofer.Woofer

class MainActivity : AppCompatActivity() {

    private lateinit var woofer: Woofer

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        woofer = Woofer.Builder(this)
            .webUrl("https://my-app.com")
            .scheme("myapp")
            .userAgent("MyAppAndroid")
            .session(CookieSessionStore(this, domain = "my-app.com"))
            .command("haptic") { webView, callbackName, payload ->
                // 햅틱 피드백 구현
            }
            .onLoginRequired {
                startActivity(Intent(this, LoginActivity::class.java))
            }
            .onDeeplink { result ->
                // result.host, result.path, result.params 활용
            }
            .build()

        setContentView(woofer.webView)
        woofer.webView.loadApp()
    }
}
```

## 커스텀 명령 등록

`WooferCommand`를 상속해 명령을 구현합니다:

```kotlin
import io.woofer.WooferCommand
import android.webkit.WebView
import org.json.JSONObject

class ShareCommand : WooferCommand() {
    override fun execute(webView: WebView, callbackName: String?, payload: JSONObject?) {
        val title = payload?.optString("title") ?: ""
        val url = payload?.optString("url") ?: ""

        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, "$title $url")
        }
        webView.context.startActivity(Intent.createChooser(intent, "공유"))

        callbackName?.let { callback(webView, it) }
    }
}

// 등록
woofer = Woofer.Builder(this)
    .command("share", ShareCommand())
    .build()
```
