# RE : 지후배틀 안드로이드 앱 (TWA)

크롬이 주소창 없이 **https://jihoobattle.kr/** 을 앱 화면으로 띄운다 (Trusted Web Activity).
게임 파일을 넣지 않으므로 **웹에 푸시하면 앱도 바로 새 버전** · 업데이트마다 APK 를 다시 만들 필요 없다.

- 패키지 `kr.jihoobattle.app` · 서명 키는 예전 Capacitor 앱 (`app/`) 과 같은 `Documents/jhbt-app/jhbt-release.jks`
  (`app/android/keystore.properties` 를 읽는다) → 예전 APK 위에 덮어 설치된다.
- 사이트의 `/.well-known/assetlinks.json` 에 이 서명 키 지문 (SHA-256) 이 있어야 주소창 없이 열린다
  (없으면 위에 주소 막대가 보인다 · `_config.yml` 의 `include`).
- 웹 푸시 알림은 앱 알림으로 온다 (`DelegationService` · Android 13+ 알림 권한).
- 크롬 (또는 TWA 를 지원하는 브라우저) 이 없는 폰은 앱 안 WebView 로 연다 (`FALLBACK_STRATEGY`).

## 만들기
```
cd twa
JAVA_HOME=<JDK 21> ./gradlew.bat assembleRelease
```
→ `twa/app/build/outputs/apk/release/app-release.apk`

**앱 껍데기를 바꿀 때만** (아이콘 · 이름 · 주소) `versionCode` +1 · `versionName` 을 올려 다시 만든다. 게임 업데이트로는 안 만든다.
