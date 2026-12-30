import { useEffect, useRef, useState, type FormEvent } from "react";
import { apiFetch } from "./api";
import "./Account.css";
type User = { displayName: string; role: "admin" | "user" };
type Mode = "login" | "register" | "forgot-password" | "reset-password";
const titles = {
  login: "Đăng nhập",
  register: "Tạo tài khoản",
  "forgot-password": "Quên mật khẩu",
  "reset-password": "Đặt lại mật khẩu",
};
function changed() {
  const channel = new BroadcastChannel("vocab-account");
  channel.postMessage("changed");
  channel.close();
  window.location.reload();
}
export function Account() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>("login");
  const resetToken = useRef("");
  const [notice, setNotice] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const [count, setCount] = useState<number>();
  useEffect(() => {
    if (window.location.hash.startsWith("#reset=")) {
      resetToken.current = window.location.hash.slice(7);
      history.replaceState(null, "", location.pathname + location.search);
      setMode("reset-password");
      dialog.current?.showModal();
      setOpen(true);
    }
    let active = true;
    const channel = new BroadcastChannel("vocab-account");
    channel.onmessage = () => window.location.reload();
    async function init() {
      const response = await apiFetch("/api/auth/me");
      if (!active) return;
      if (response.status === 401) {
        setExpired(true);
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!active) return;
      setUser(data.user);
      if (data.user?.role === "admin") {
        const summary = await apiFetch("/api/auth/admin/summary");
        if (summary.ok && active) setCount((await summary.json()).users);
      }
    }
    init().catch(() => {
      if (active) setError("Không tải được tài khoản.");
    });
    return () => {
      active = false;
      channel.close();
    };
  }, []);
  const register = mode === "register";
  const forgot = mode === "forgot-password";
  const reset = mode === "reset-password";
  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (reset) {
      if (body.password !== body.confirm)
        return setError("Mật khẩu nhập lại chưa khớp.");
      if (
        String(body.password).trim().length < 8 ||
        new TextEncoder().encode(String(body.password)).length > 72
      )
        return setError("Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte.");
      delete body.confirm;
      body.token = resetToken.current;
    }
    setNotice("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        if (forgot || reset) {
          if (reset) {
            resetToken.current = "";
            setUser(null);
            setExpired(false);
            setCount(undefined);
          }
          switchMode("login");
          setNotice(
            forgot
              ? "Nếu email đã đăng ký, bạn sẽ nhận được liên kết đặt lại mật khẩu có hiệu lực trong 15 phút."
              : "Đã đặt lại mật khẩu. Hãy đăng nhập bằng mật khẩu mới.",
          );
          return;
        }
        changed();
        return;
      }
      setError(
        res.status === 503
          ? "Chưa cấu hình dịch vụ gửi thư. Vui lòng liên hệ quản trị viên."
          : reset && res.status === 400
            ? "Liên kết đã hết hạn hoặc đã được dùng. Hãy yêu cầu liên kết mới."
            : res.status >= 500
              ? "Máy chủ đang bận. Hãy thử lại sau."
              : res.status === 409
                ? "Email này đã được đăng ký."
                : res.status === 401
                  ? "Email hoặc mật khẩu chưa đúng."
                  : res.status === 429
                    ? "Bạn đã thử nhiều lần. Vui lòng chờ một phút."
                    : "Kiểm tra email, tên và mật khẩu (tối thiểu 8 ký tự, tối đa 72 byte).",
      );
    } catch {
      setError("Không kết nối được máy chủ.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error();
      changed();
    } catch {
      setError("Chưa đăng xuất được. Hãy thử lại.");
      setBusy(false);
    }
  }
  return (
    <div className="account">
      {user || expired ? (
        <>
          <strong>{user?.displayName ?? "Phiên đã hết hạn"}</strong>
          {count !== undefined && <small>Quản trị · {count} tài khoản</small>}
          <button disabled={busy} onClick={logout}>
            {expired ? "Về chế độ khách" : "Đăng xuất"}
          </button>
        </>
      ) : (
        <button
          onClick={() => {
            setError("");
            dialog.current?.showModal();
            setOpen(true);
          }}
        >
          Đăng nhập
        </button>
      )}
      {error && !open && <p role="alert">{error}</p>}
      <dialog
        ref={dialog}
        aria-labelledby="account-title"
        onClose={() => {
          setOpen(false);
          resetToken.current = "";
          switchMode("login");
          setError("");
          dialog.current?.querySelector("form")?.reset();
        }}
      >
        <form key={mode} onSubmit={submit}>
          <button
            type="button"
            className="close"
            aria-label="Đóng"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <h2 id="account-title">{titles[mode]}</h2>
          <p role="status">
            {notice ||
              (forgot
                ? "Nhập email bạn đã dùng để đăng ký VocabLearn."
                : reset
                  ? "Chọn mật khẩu mới. Các phiên đăng nhập cũ sẽ kết thúc."
                  : "Tiến độ khách được lưu riêng trên trình duyệt này.")}
          </p>
          {register && (
            <label>
              Tên hiển thị
              <input
                autoComplete="name"
                name="displayName"
                maxLength={100}
                required
              />
            </label>
          )}
          {!reset && (
            <label>
              Email
              <input
                autoComplete="email"
                type="email"
                name="email"
                maxLength={254}
                required
              />
            </label>
          )}
          {!forgot && (
            <label>
              {reset ? "Mật khẩu mới" : "Mật khẩu"}
              <input
                type="password"
                name="password"
                autoComplete={
                  register || reset ? "new-password" : "current-password"
                }
                required
                minLength={8}
                maxLength={72}
              />
            </label>
          )}
          {reset && (
            <label>
              Nhập lại mật khẩu mới
              <input
                type="password"
                name="confirm"
                autoComplete="new-password"
                required
                minLength={8}
              />
            </label>
          )}
          {mode === "login" && (
            <button
              type="button"
              className="forgot"
              disabled={busy}
              onClick={() => switchMode("forgot-password")}
            >
              Quên mật khẩu?
            </button>
          )}
          {(register || reset) && (
            <small>Ít nhất 8 ký tự, tối đa 72 byte.</small>
          )}
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={busy}>
            {busy
              ? "Đang xử lý…"
              : forgot
                ? "Gửi liên kết"
                : reset
                  ? "Lưu mật khẩu mới"
                  : register
                    ? "Đăng ký"
                    : "Đăng nhập"}
          </button>
          <button
            className="switch"
            type="button"
            disabled={busy}
            onClick={() => {
              switchMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {forgot || reset
              ? "Quay lại đăng nhập"
              : register
                ? "Đã có tài khoản? Đăng nhập"
                : "Chưa có tài khoản? Đăng ký"}
          </button>
        </form>
      </dialog>
    </div>
  );
}
