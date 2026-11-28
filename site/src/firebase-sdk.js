// Lớp mỏng quanh Firebase Auth (modular) và lời gọi API. Chỉ file này import 'firebase/*'.
// Được tải lười: khách không bao giờ tải file này. cloud.js và account.js nhận đối tượng này qua `sdk`.
// Cấu hình (apiKey, authDomain, projectId, appId) là khoá CÔNG KHAI của web app, không phải bí mật.
// Dữ liệu nằm ở máy chủ (Cloudflare KV); mọi yêu cầu mang ID token của Firebase và Worker kiểm tra.
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver,
  GoogleAuthProvider, signInWithRedirect, getRedirectResult, sendSignInLinkToEmail,
  isSignInWithEmailLink, signInWithEmailLink, onAuthStateChanged, signOut, deleteUser,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification,
} from 'firebase/auth';

import { friendlyError } from './cloud.js';
export { friendlyError };

// Lỗi từ máy chủ đã là câu tiếng Việt (trường message). Mang theo mã để lớp trên quyết định.
async function apiCall(path, opts, token) {
  const headers = { Accept: 'application/json', Authorization: 'Bearer ' + token };
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    cache: 'no-store',
    credentials: 'omit',
  });
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* không phải JSON */ }
  if (!res.ok) {
    const e = data && data.error ? data.error : {};
    const code = e.code === 'conflict' ? 'conflict' : (res.status === 429 ? 'rate-limited' : 'server-' + res.status);
    const msg = e.message || 'Có lỗi khi kết nối. Thử lại sau.';
    throw Object.assign(new Error(msg), { code, status: res.status, friendly: msg });
  }
  return data;
}

export function createSdk(config) {
  const app = initializeApp({
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    appId: config.appId,
  });
  // App Check (reCAPTCHA v3, miễn phí): gắn token vào yêu cầu tới Auth để chặn client giả dùng khoá
  // công khai. Chỉ bật khi có khoá site key. Lỗi khởi tạo KHÔNG được làm hỏng đăng nhập.
  if (config.appCheckKey) {
    try {
      initializeAppCheck(app, { provider: new ReCaptchaV3Provider(config.appCheckKey), isTokenAutoRefreshEnabled: true });
    } catch { /* bỏ qua: đăng nhập vẫn chạy */ }
  }
  // IndexedDB trước, localStorage dự phòng. Không dùng popup: _headers đặt COOP same-origin,
  // và đăng nhập Google đi bằng chuyển hướng (signInWithRedirect) nên không cần cửa sổ phụ.
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
  auth.languageCode = 'vi'; // email xác nhận và trang đặt lại mật khẩu của Firebase bằng tiếng Việt
  const userOf = u => (u ? { uid: u.uid, email: u.email || '', lastSignInMs: Date.parse(u.metadata && u.metadata.lastSignInTime) || 0 } : null);

  return {
    onUser(cb) {
      return onAuthStateChanged(auth, u => cb(userOf(u)));
    },
    authReady() {
      return new Promise((resolve, reject) => {
        const off = onAuthStateChanged(auth, u => { off(); resolve(userOf(u)); }, reject);
      });
    },
    isEmailLink(href) {
      return !!href && isSignInWithEmailLink(auth, href);
    },
    async completeEmailLink(email, href) {
      const cred = await signInWithEmailLink(auth, email, href);
      return userOf(cred.user);
    },
    async sendEmailLink(email, url) {
      await sendSignInLinkToEmail(auth, email, { url, handleCodeInApp: true });
    },
    async signUpWithPassword(email, password, url) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // Email xác nhận là phụ: lỗi gửi không làm hỏng việc tạo tài khoản.
      try { await sendEmailVerification(cred.user, { url }); } catch { /* bỏ qua */ }
      return userOf(cred.user);
    },
    async signInWithPassword(email, password) {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return userOf(cred.user);
    },
    async sendPasswordReset(email, url) {
      await sendPasswordResetEmail(auth, email, { url });
    },
    async startGoogle() {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithRedirect(auth, provider);
    },
    async finishRedirect() {
      const cred = await getRedirectResult(auth);
      return cred ? userOf(cred.user) : null;
    },
    signOut: () => signOut(auth),
    lastSignInMs: () => (auth.currentUser ? userOf(auth.currentUser).lastSignInMs : 0),
    async deleteAuthUser() {
      if (auth.currentUser) await deleteUser(auth.currentUser);
    },
    // Gọi API của Worker với ID token hiện tại. Trả về JSON (hoặc null với 204).
    async api(path, opts = {}) {
      if (!auth.currentUser) throw Object.assign(new Error('Chưa đăng nhập.'), { code: 'unauthenticated' });
      const token = await auth.currentUser.getIdToken();
      return apiCall(path, opts, token);
    },
    friendly: friendlyError,
  };
}
