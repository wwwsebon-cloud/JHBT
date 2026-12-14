// RE : 지후배틀 PC판 (Electron) — 게임은 jihoobattle.kr 을 그대로 연다 (웹에 푸시하면 PC판도 바로 새 버전)
// 실행: cd desktop → npm install (처음 한 번) → npm start · 배포용 폴더: npm run pack → desktop/out/
const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');

const SITE = 'https://jihoobattle.kr/';
const HOME = new URL(SITE).hostname;

// 브라우저와 달리 소리가 처음부터 나오게 (한 번 눌러야 소리가 나는 제한을 끔)
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// 같은 PC 에서 두 번 켜면 새 창 대신 켜져 있던 창을 앞으로
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;

function isGame(url) {
  try { const u = new URL(url); return u.hostname === HOME || u.hostname === 'www.' + HOME; } catch (e) { return false; }
}

// 로그인 창 (구글 · 파이어베이스) 은 앱 안 새 창으로 · 나머지 바깥 주소는 PC 기본 브라우저로
function isAuth(url) {
  try { const h = new URL(url).hostname; return /(^|\.)firebaseapp\.com$/.test(h) || /(^|\.)google\.com$/.test(h) || /(^|\.)googleapis\.com$/.test(h); } catch (e) { return false; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#000000',
    title: 'RE : 지후배틀',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false // 창이 뒤에 있어도 느려지지 않게
    }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isGame(url) || isAuth(url)) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, width: 520, height: 680 } };
    shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (isGame(url) || isAuth(url) || url.startsWith('file:')) return;
    e.preventDefault();
    shell.openExternal(url);
  });

  // 키: F11 전체 화면 · F5 새로고침 · Ctrl+Shift+I 개발자 도구
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (input.key === 'F5') { win.webContents.reload(); e.preventDefault(); }
    else if (input.key.toLowerCase() === 'i' && input.control && input.shift) { win.webContents.toggleDevTools(); e.preventDefault(); }
  });

  // 인터넷이 없어 게임 주소를 못 열면 안내 화면 (다시 시도 버튼)
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (!isMain || code === -3) return; // -3 = 사용자가 멈춤
    win.loadFile(path.join(__dirname, 'offline.html'));
  });

  win.loadURL(SITE);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  // 게임 쪽에서 PC판인지 알 수 있게 UA 끝에 표시 (지금 게임은 이걸 보지 않는다 · 나중에 스팀 기능용)
  const ua = session.defaultSession.getUserAgent();
  session.defaultSession.setUserAgent(ua + ' JHBT-Desktop/' + app.getVersion());
  createWindow();
});

app.on('window-all-closed', () => app.quit());
