# woofer-android

Android WebView shell library written in Kotlin.

## Requirements

- Android SDK 26+
- Kotlin 2.1+

## Installation

Distributed via JitPack:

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

## Usage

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
                // Implement haptic feedback
            }
            .onLoginRequired {
                startActivity(Intent(this, LoginActivity::class.java))
            }
            .onDeeplink { result ->
                // Use result.host, result.path, result.params
            }
            .build()

        setContentView(woofer.webView)
        woofer.webView.loadApp()
    }
}
```

## Registering Custom Commands

Extend `WooferCommand` to implement a command:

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
        webView.context.startActivity(Intent.createChooser(intent, "Share"))

        callbackName?.let { callback(webView, it) }
    }
}

// Register
woofer = Woofer.Builder(this)
    .command("share", ShareCommand())
    .build()
```
