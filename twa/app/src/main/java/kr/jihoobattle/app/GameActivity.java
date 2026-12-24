package kr.jihoobattle.app;

import android.content.pm.ActivityInfo;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.browser.customtabs.CustomTabsCallback;
import androidx.browser.trusted.ScreenOrientation;
import androidx.browser.trusted.TrustedWebActivityDisplayMode;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import com.google.androidbrowserhelper.trusted.TwaLauncher;
import com.google.androidbrowserhelper.trusted.splashscreens.SplashScreenStrategy;

/**
 * 앱 시작 화면 (LauncherActivity 그대로 + 화면 모드 · 화면 방향만 바꿈).
 * 화면 모드: 라이브러리의 immersive 는 화면 구멍 (노치) 처리가 「기본값」이라 그 자리를 비워 둔다
 * → 노치 자리까지 채우고 (SHORT_EDGES) · 상태바를 끌어내려도 다시 숨긴다 (sticky).
 * 화면 방향: 폰은 세로 · 태블릿은 가로 (게임의 u3Mob 과 같은 기준 = 짧은 변 560 미만이 폰).
 */
public class GameActivity extends LauncherActivity {
    private boolean phone() { return getResources().getConfiguration().smallestScreenWidthDp < 560; }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // 배경이 비치는 화면은 안드로이드 8.0 이하에서 방향을 정하면 꺼진다 (시작 그림에만 해당 · 게임 화면 방향은 아래에서 크롬이 지킨다)
        if (Build.VERSION.SDK_INT > Build.VERSION_CODES.O) {
            setRequestedOrientation(phone() ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        }
    }

    @Override
    protected TrustedWebActivityDisplayMode getDisplayMode() {
        return new TrustedWebActivityDisplayMode.ImmersiveMode(true, WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES);
    }

    @Override
    protected TwaLauncher createTwaLauncher() {
        final int side = phone() ? ScreenOrientation.PORTRAIT : ScreenOrientation.LANDSCAPE;
        return new TwaLauncher(this) {
            @Override
            public void launch(TrustedWebActivityIntentBuilder builder, CustomTabsCallback callback, SplashScreenStrategy splash, Runnable done, FallbackStrategy fallback) {
                super.launch(builder.setScreenOrientation(side), callback, splash, done, fallback);
            }
        };
    }
}
