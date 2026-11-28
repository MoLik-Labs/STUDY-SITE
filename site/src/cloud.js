// Đám mây: đăng nhập bằng Firebase Auth (liên kết qua email, mật khẩu, Google). Dữ liệu nằm trên máy chủ
// (Worker + Cloudflare KV) và được gọi qua API với ID token. Module này KHÔNG import SDK Firebase.
// SDK được truyền vào qua `sdk` (xem firebase-sdk.js), nhờ vậy logic đăng nhập và đồng bộ kiểm thử được
// bằng SDK giả, và trình duyệt chỉ tải Firebase khi thật sự cần (khách không tải gì).
//
// Dữ liệu trên máy chủ (xem docs/API.md):
//   /api/v1/plan      kế hoạch học của site (GET, PUT có base, DELETE)
//   /api/v1/profile   hồ sơ: displayName, className, grade
//   /api/v1/keys      dữ liệu Vật lí theo khoá (GET ?since, PUT theo lô, DELETE)
//   /api/v1/account   xoá toàn bộ dữ liệu của tài khoản
export const HINT_KEY = 'sf.account';      // {uid, email}: để biết đã đăng nhập trước khi SDK tải xong
export const LINK_KEY = 'sf.emailForSignIn'; // email đã nhập để gửi liên kết (đăng nhập trên cùng máy)
export const PENDING_KEY = 'sf.auth.pending'; // 'google' khi đang chờ quay lại từ Google
export const MIN_PASSWORD = 8;                 // tối thiểu phía client; Firebase có thể yêu cầu cao hơn
const UID = /^[A-Za-z0-9_-]{1,128}$/;
const MAX_STATE = 900_000;                 // giới hạn kế hoạch gửi lên (khớp máy chủ)
const RECENT_LOGIN_MS = 4 * 60 * 1000;     // Firebase yêu cầu đăng nhập trong ~5 phút để xoá tài khoản

// Quyết định đồng bộ theo mốc thời gian của lần ghi cuối. Trả về 'pull' | 'push' | 'none'.
// Bên nào mới hơn thắng; bên còn lại được ghi đè (bản local được sao lưu trước khi kéo về).
// baseUpdated: mốc SERVER của lần đồng bộ gần nhất (null nếu chưa đồng bộ lần nào).
// Máy có sửa gì không và đám mây có đổi không được so với mốc này bằng chuỗi,
// nên không phụ thuộc đồng hồ máy. Chỉ khi CẢ HAI bên cùng đổi (sửa lúc offline)
// mới so thời gian; khi đó bên mới hơn thắng.
export function decideSync(localUpdated, remoteUpdated, baseUpdated = null) {
  const local = Date.parse(localUpdated);
  const remote = Date.parse(remoteUpdated);
  const hasLocal = Number.isFinite(local);
  const hasRemote = Number.isFinite(remote);
  const localDirty = hasLocal && localUpdated !== baseUpdated;
  if (!hasRemote) return localDirty ? 'push' : 'none'; // đã xoá trên đám mây thì không tự phục hồi
  const remoteChanged = remoteUpdated !== baseUpdated;
  if (!remoteChanged) return localDirty ? 'push' : 'none';
  if (!localDirty) return 'pull';
  if (remote > local) return 'pull';
  if (remote < local) return 'push';
  return 'none';
}

// Mã lỗi Firebase → câu tiếng Việt. Không bao giờ hiện mã kỹ thuật cho người dùng.
const MESSAGES = {
  'auth/invalid-email': 'Email không hợp lệ.',
  'auth/missing-email': 'Hãy nhập email.',
  'auth/too-many-requests': 'Gửi quá nhiều yêu cầu. Thử lại sau vài phút.',
  'auth/network-request-failed': 'Không có mạng. Dữ liệu vẫn được giữ trên máy.',
  'auth/invalid-action-code': 'Liên kết đăng nhập không hợp lệ hoặc đã dùng. Hãy gửi lại liên kết.',
  'auth/expired-action-code': 'Liên kết đăng nhập đã hết hạn. Hãy gửi lại liên kết.',
  'auth/user-disabled': 'Tài khoản này đã bị khoá.',
  'auth/operation-not-allowed': 'Cách đăng nhập này chưa được bật trong Firebase.',
  'auth/unauthorized-domain': 'Tên miền này chưa được thêm vào Authorized domains của Firebase.',
  'auth/requires-recent-login': 'Vì bảo mật, hãy đăng xuất, đăng nhập lại rồi xoá tài khoản ngay.',
  'auth/popup-closed-by-user': 'Đăng nhập bị huỷ.',
  // Email + mật khẩu. "invalid-credential" gộp cả sai email lẫn sai mật khẩu (bật Email enumeration
  // protection trong Firebase), nên câu thông báo cũng không tiết lộ email đã đăng ký hay chưa.
  'auth/invalid-credential': 'Email hoặc mật khẩu chưa đúng.',
  'auth/wrong-password': 'Email hoặc mật khẩu chưa đúng.',
  'auth/user-not-found': 'Email hoặc mật khẩu chưa đúng.',
  'auth/weak-password': 'Mật khẩu quá yếu. Dùng ít nhất 8 ký tự.',
  'auth/email-already-in-use': 'Email này đã có tài khoản. Hãy đăng nhập.',
  'auth/password-does-not-meet-requirements': 'Mật khẩu chưa đủ yêu cầu (ít nhất 8 ký tự, có chữ và số).',
  'auth/missing-password': 'Hãy nhập mật khẩu.',
  'auth/user-token-expired': 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.',
  // Hết lượt gửi email của gói miễn phí trong ngày (tính chung cả dự án).
  'auth/quota-exceeded': 'Hết lượt gửi email hôm nay trên gói miễn phí. Thử lại ngày mai.',
  'unauthenticated': 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.',
  'conflict': 'Dữ liệu vừa được sửa ở nơi khác. Hãy đồng bộ lại.',
  'rate-limited': 'Thao tác quá nhanh. Thử lại sau một phút.',
  'server-503': 'Dữ liệu chưa sẵn sàng trên bản này. Thử lại sau.',
  'timeout': 'Quá thời gian chờ. Kiểm tra mạng rồi thử lại.',
};
export function friendlyError(code) {
  return MESSAGES[code] || 'Có lỗi khi kết nối. Thử lại sau.';
}

function codeOf(err) {
  if (err && typeof err.code === 'string') return err.code;
  return '';
}

function withTimeout(promise, ms) {
  let timer = 0;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'timeout' })), ms);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

export function createCloud({ config, sdk, storage, now = () => Date.now(), redirectTo = '', timeoutMs = 15000 } = {}) {
  const enabled = !!(config && config.projectId && config.apiKey && sdk);
  let user = null;               // { uid, email } khi đã đăng nhập
  let emailLinkHref = '';        // liên kết email đang chờ xác nhận email (khi máy khác mở)
  let unsubscribe = null;

  function setHint(u) {
    try {
      if (!storage) return;
      if (u) storage.setItem(HINT_KEY, JSON.stringify({ uid: u.uid, email: u.email || '' }));
      else storage.removeItem(HINT_KEY);
    } catch { /* không ghi được thì lần sau SDK tự kiểm tra */ }
  }
  function getItem(k) { try { return storage ? storage.getItem(k) : null; } catch { return null; } }
  function setItem(k, v) { try { if (storage) storage.setItem(k, v); } catch { /* bỏ qua */ } }
  function delItem(k) { try { if (storage) storage.removeItem(k); } catch { /* bỏ qua */ } }

  function requireUid(uid) {
    if (!UID.test(String(uid || ''))) throw new Error('Mã tài khoản không hợp lệ.');
    return uid;
  }
  function requireUser() {
    if (!user) throw new Error('Chưa đăng nhập.');
    return user;
  }
  // Giữ mã lỗi (code) để lớp bọc ngoài vẫn nhận ra lỗi gốc.
  function fail(err) {
    const code = codeOf(err);
    // Lỗi từ máy chủ đã là câu tiếng Việt (err.friendly); lỗi khác thì dùng bảng theo mã.
    return Object.assign(new Error(err.friendly || friendlyError(code)), { code });
  }
  async function op(promise) {
    try {
      return await withTimeout(promise, timeoutMs);
    } catch (err) {
      throw fail(err);
    }
  }

  function setUser(u) {
    user = u ? { uid: u.uid, email: u.email || '' } : null;
    setHint(user);
  }

  const api = {
    enabled,

    // Gọi một lần khi tải trang. Xử lý liên kết email hoặc quay lại từ Google, rồi đồng bộ
    // trạng thái đăng nhập với SDK. Trả về null hoặc {ok, text, needEmail?}.
    async init(href) {
      if (!enabled) return null;
      let notice = null;
      try {
        if (!unsubscribe && sdk.onUser) unsubscribe = sdk.onUser(u => { if (!u) { user = null; setHint(null); } });
        const current = await withTimeout(sdk.authReady(), timeoutMs);
        setUser(current);
        if (sdk.isEmailLink(href || '')) {
          const email = getItem(LINK_KEY) || '';
          if (email) {
            notice = await api.finishEmailLink(email, href);
          } else {
            emailLinkHref = href;
            notice = { ok: false, needEmail: true, text: 'Nhập email bạn đã dùng để nhận liên kết, để hoàn tất đăng nhập.' };
          }
        } else if (getItem(PENDING_KEY) === 'google') {
          delItem(PENDING_KEY);
          const u = await op(sdk.finishRedirect());
          if (u) {
            setUser(u);
            notice = { ok: true, text: 'Đã đăng nhập bằng ' + (u.email || 'Google') + '.' };
          }
        }
      } catch (err) {
        if (codeOf(err) === 'auth/requires-recent-login') throw err;
        notice = { ok: false, text: 'Không xác nhận được tài khoản: ' + fail(err).message };
      }
      return notice;
    },

    async finishEmailLink(email, href) {
      const clean = String(email || '').trim();
      const link = href || emailLinkHref;
      if (!clean) return { ok: false, needEmail: true, text: 'Hãy nhập email.' };
      try {
        const u = await op(sdk.completeEmailLink(clean, link));
        delItem(LINK_KEY);
        emailLinkHref = '';
        setUser(u);
        return { ok: true, text: 'Đã đăng nhập bằng ' + u.email + '.' };
      } catch (err) {
        return { ok: false, text: 'Không đăng nhập được: ' + fail(err).message };
      }
    },

    needsEmail() { return !!emailLinkHref; },

    signedIn: () => !!user,
    userId: () => (user ? user.uid : null),
    email: () => (user ? user.email : ''),

    // Gửi liên kết đăng nhập tới email. Firebase tự tạo tài khoản nếu chưa có.
    async sendEmailLink(email) {
      if (!enabled) throw new Error('Đám mây chưa được bật trên bản này.');
      const clean = String(email || '').trim();
      if (!clean) throw new Error('Hãy nhập email.');
      try {
        await op(sdk.sendEmailLink(clean, redirectTo));
      } catch (err) {
        throw fail(err);
      }
      setItem(LINK_KEY, clean);
    },

    // Email + mật khẩu (tài khoản tạo mới phải có mật khẩu đủ mạnh; Firebase tự kiểm tối thiểu).
    // Tạo tài khoản: gửi email xác nhận (lỗi gửi không làm hỏng việc tạo tài khoản).
    async signUpWithPassword(email, password) {
      if (!enabled) throw new Error('Đám mây chưa được bật trên bản này.');
      const clean = String(email || '').trim();
      const pw = String(password || '');
      if (!clean) throw Object.assign(new Error(friendlyError('auth/missing-email')), { code: 'auth/missing-email' });
      if (pw.length < MIN_PASSWORD) throw Object.assign(new Error(friendlyError('auth/weak-password')), { code: 'auth/weak-password' });
      const u = await op(sdk.signUpWithPassword(clean, pw, redirectTo));
      setUser(u);
      return { ok: true, text: 'Đã tạo tài khoản ' + u.email + '. Email xác nhận đã được gửi (nếu chưa thấy, kiểm tra thư rác).' };
    },
    async signInWithPassword(email, password) {
      if (!enabled) throw new Error('Đám mây chưa được bật trên bản này.');
      const clean = String(email || '').trim();
      if (!clean) throw Object.assign(new Error(friendlyError('auth/missing-email')), { code: 'auth/missing-email' });
      if (!password) throw Object.assign(new Error(friendlyError('auth/missing-password')), { code: 'auth/missing-password' });
      const u = await op(sdk.signInWithPassword(clean, String(password)));
      setUser(u);
      return { ok: true, text: 'Đã đăng nhập bằng ' + u.email + '.' };
    },
    // Gửi thư đặt lại mật khẩu. Luôn trả cùng một thông báo, không tiết lộ email có tồn tại hay không.
    async sendPasswordReset(email) {
      if (!enabled) throw new Error('Đám mây chưa được bật trên bản này.');
      const clean = String(email || '').trim();
      if (!clean) throw Object.assign(new Error(friendlyError('auth/missing-email')), { code: 'auth/missing-email' });
      await op(sdk.sendPasswordReset(clean, redirectTo));
      return { ok: true, text: 'Nếu email này đã đăng ký, thư đặt lại mật khẩu đã được gửi.' };
    },

    // Chuyển sang Google. Trang sẽ rời đi và quay lại; init() nhận kết quả.
    async signInWithGoogle() {
      if (!enabled) throw new Error('Đám mây chưa được bật trên bản này.');
      setItem(PENDING_KEY, 'google');
      try {
        await sdk.startGoogle(redirectTo);
      } catch (err) {
        delItem(PENDING_KEY);
        throw fail(err);
      }
    },

    async signOut() {
      try {
        if (enabled) await op(sdk.signOut());
      } finally {
        user = null;
        setHint(null);
        delItem(LINK_KEY);
      }
    },

    // Kế hoạch: mốc 'updated' do MÁY CHỦ ghi (không dựa vào đồng hồ từng máy).
    async pullPlan(uid) {
      requireUid(uid);
      const data = await op(sdk.api('/api/v1/plan'));
      const state = data && data.state && typeof data.state === 'object' ? data.state : null;
      if (!state) return null;
      return { state, updated_at: typeof state.updated === 'string' ? state.updated : '' };
    },

    // base: mốc server của lần đồng bộ gần nhất. Máy chủ từ chối (conflict) nếu nó đã mới hơn.
    // Trả về mốc server mới (ISO) để máy ghi lại làm mốc chung.
    async pushPlan(uid, state, base) {
      requireUid(uid);
      const json = JSON.stringify(state);
      if (json.length > MAX_STATE) throw new Error('Kế hoạch quá lớn để đồng bộ. Hãy xoá bớt mục cũ.');
      const saved = await op(sdk.api('/api/v1/plan', { method: 'PUT', body: { state, base: base || null } }));
      return saved && saved.state && typeof saved.state.updated === 'string' ? saved.state.updated : null;
    },

    async deletePlan(uid) {
      requireUid(uid);
      await op(sdk.api('/api/v1/plan', { method: 'DELETE' }));
    },

    async getProfile(uid) {
      requireUid(uid);
      const data = await op(sdk.api('/api/v1/profile'));
      const p = (data && data.profile) || {};
      return {
        displayName: typeof p.displayName === 'string' ? p.displayName : '',
        className: typeof p.className === 'string' ? p.className : '',
      };
    },

    async saveProfile(uid, { displayName, className }) {
      requireUid(uid);
      await op(sdk.api('/api/v1/profile', {
        method: 'PUT',
        body: { displayName: String(displayName || '').slice(0, 60), className: String(className || '').slice(0, 40) },
      }));
    },

    // Xoá dữ liệu trên máy chủ trước, rồi mới xoá tài khoản Firebase. Thứ tự này bắt buộc: cần ID token
    // còn hiệu lực, và Firebase chỉ cho xoá tài khoản khi vừa đăng nhập.
    async deleteAccount() {
      const u = requireUser();
      requireUid(u.uid);
      const last = sdk.lastSignInMs ? sdk.lastSignInMs() : now();
      if (now() - last > RECENT_LOGIN_MS) {
        throw new Error(friendlyError('auth/requires-recent-login'));
      }
      await op(sdk.api('/api/v1/account', { method: 'DELETE' }));
      try {
        await op(sdk.deleteAuthUser());
      } catch (err) {
        throw fail(err);
      }
      user = null;
      setHint(null);
      delItem(LINK_KEY);
    },
  };
  return api;
}
