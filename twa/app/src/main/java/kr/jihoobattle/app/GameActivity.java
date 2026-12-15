package kr.jihoobattle.app;

import android.view.WindowManager;
import androidx.browser.trusted.TrustedWebActivityDisplayMode;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/**
 * 앱 시작 화면 (LauncherActivity 그대로 + 화면 모드만 바꿈).
 * 라이브러리의 immersive 는 화면 구멍 (노치) 처리가 「기본값」이라 가로 화면에서 그 자리를 비워 둔다 (위에 빈 띠)
 * → 노치 자리까지 채우고 (SHORT_EDGES) · 상태바를 끌어내려도 다시 숨긴다 (sticky).
 */
public class GameActivity extends LauncherActivity {
    @Override
    protected TrustedWebActivityDisplayMode getDisplayMode() {
        return new TrustedWebActivityDisplayMode.ImmersiveMode(true, WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES);
    }
}
