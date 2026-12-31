import { useEffect, useRef, useState, type FormEvent } from "react";
import { apiFetch } from "./api";
import "./Account.css";

const paths = {
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  person: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0",
  phone: "M4 3h4l2 5-3 2a16 16 0 0 0 7 7l2-3 5 2v4c-1 3-9 0-13-4S1 4 4 3Z",
  place:
    "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  date: "M3 5h18v16H3zM7 3v5m10-5v5M3 11h18m-13 5h2",
  gender:
    "M14 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5 5v5m-3-2h6m0-12 7-6m-5 0h5v5",
  edit: "M4 16 16 4l4 4L8 20l-5 1zM13 7l4 4",
  exit: "M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5",
  photo: "M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  check: "m4 12 5 5L20 6",
};
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Avatar({ value }: { value: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const bytes = Uint8ClampedArray.from(atob(value), (c) => c.charCodeAt(0));
    ref.current
      ?.getContext("2d")
      ?.putImageData(new ImageData(bytes, 128, 128), 0, 0);
  }, [value]);
  return (
    <canvas
      className="profile-photo"
      ref={ref}
      width={128}
      height={128}
      role="img"
      aria-label="Ảnh đại diện"
    />
  );
}
async function readAvatar(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw new Error();
  const bitmap = await createImageBitmap(file);
  try {
    const size = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(
      bitmap,
      (bitmap.width - size) / 2,
      (bitmap.height - size) / 2,
      size,
      size,
      0,
      0,
      128,
      128,
    );
    const pixels = ctx.getImageData(0, 0, 128, 128).data;
    let raw = "";
    for (let offset = 0; offset < pixels.length; offset += 4096)
      raw += String.fromCharCode(...pixels.subarray(offset, offset + 4096));
    return btoa(raw);
  } finally {
    bitmap.close();
  }
}
type User = {
  id: string;
  avatar: string | null;
  birthDate: string | null;
  phone: string | null;
  gender: string | null;
  hometown: string | null;
  email: string;
  displayName: string;
  role: "admin" | "user";
};
function Profile({
  user,
  onSaved,
}: {
  user: User;
  onSaved: (user: User) => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [previewName, setPreviewName] = useState(user.displayName);
  const [today, setToday] = useState("");
  const [birthday, setBirthday] = useState(user.birthDate ?? "");
  const [avatar, setAvatar] = useState(user.avatar);
  const [reading, setReading] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  async function selectPhoto(file?: File) {
    if (!file) return;
    setReading(true);
    setError("");
    try {
      setAvatar(await readAvatar(file));
    } catch {
      setError("Không đọc được ảnh. Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB.");
    } finally {
      setReading(false);
    }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reading || saving) return;
    const form = new FormData(event.currentTarget);
    const displayName = form.get("profileName");
    const birthDate = form.get("birthDate") || null;
    setSaving(true);
    setError("");
    try {
      const response = await apiFetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          birthDate,
          phone: form.get("phone") || null,
          gender: form.get("gender") || null,
          hometown: form.get("hometown") || null,
          avatar: avatar === user.avatar ? undefined : avatar,
        }),
      });
      if (response.status === 409)
        return setError("Tên hiển thị này đã được sử dụng.");
      if (response.status === 400) {
        const { code } = await response.json();
        if (code === "INVALID_PHONE")
          return setError(
            "Nhập số điện thoại bắt đầu bằng 0 (10–11 chữ số) hoặc mã quốc gia như +84.",
          );
        if (code === "INVALID_GENDER")
          return setError("Vui lòng chọn lại giới tính.");
        if (code === "INVALID_HOMETOWN")
          return setError("Quê quán tối đa 120 ký tự.");
        return setError(
          code === "INVALID_DATE"
            ? "Ngày sinh không hợp lệ."
            : code === "INVALID_AVATAR"
              ? "Ảnh không hợp lệ."
              : "Nhập tên từ 1 đến 100 ký tự.",
        );
      }
      if (response.status === 401) return changed();
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!data.user) return changed();
      onSaved(data.user);
      modal.current?.close();
    } catch {
      setError("Không thể lưu hồ sơ. Hãy thử lại.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <button
        onClick={() => {
          setError("");
          setAvatar(user.avatar);
          setPreviewName(user.displayName);
          setBirthday(user.birthDate ?? "");
          setToday(
            new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10),
          );
          modal.current?.querySelector("form")?.reset();
          modal.current?.showModal();
        }}
      >
        <Icon name="edit" />
        Sửa hồ sơ
      </button>
      <dialog
        className="profile-sheet"
        ref={modal}
        aria-labelledby="profile-title"
        onCancel={(e) => {
          if (saving || reading) e.preventDefault();
        }}
      >
        <form
          key={JSON.stringify([
            user.birthDate,
            user.displayName,
            user.phone,
            user.gender,
            user.hometown,
          ])}
          onSubmit={save}
        >
          <button
            type="button"
            className="close"
            aria-label="Đóng hồ sơ"
            disabled={saving || reading}
            onClick={() => modal.current?.close()}
          >
            ×
          </button>
          <div className="account-cover">
            <h2 id="profile-title">Hồ sơ cá nhân</h2>
            <p>{user.role === "admin" ? "Quản trị viên" : "Người học"}</p>
          </div>

          <div className="photo-editor">
            {avatar ? (
              <Avatar value={avatar} />
            ) : (
              <span aria-hidden="true">
                {(previewName.trim() || user.displayName)
                  .slice(0, 1)
                  .toUpperCase()}
              </span>
            )}
            <div className="photo-tools">
              <div className="identity">
                <strong>{previewName.trim() || user.displayName}</strong>
                <small>
                  {user.role === "admin" ? "Quản trị viên" : "Người học"}
                </small>
              </div>
              <input
                hidden
                style={{ display: "none" }}
                type="file"
                ref={picker}
                accept="image/png,image/jpeg,image/webp"
                aria-label="Tệp ảnh đại diện"
                onChange={(e) => {
                  void selectPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={saving || reading}
                onClick={() => picker.current?.click()}
              >
                <Icon name="photo" />
                {reading ? "Đang đọc…" : avatar ? "Thay ảnh" : "Chọn ảnh"}
              </button>
              {avatar && (
                <button
                  type="button"
                  disabled={saving || reading}
                  onClick={() => setAvatar(null)}
                >
                  Xóa ảnh
                </button>
              )}
              <p>JPG, PNG, WebP · Tối đa 5 MB</p>
            </div>
          </div>
          <div className="profile-fields">
            <label>
              <Icon name="mail" />
              Email
              <input readOnly value={user.email} />
            </label>
            <label>
              <Icon name="person" />
              Tên hiển thị
              <input
                name="profileName"
                onChange={(e) => setPreviewName(e.currentTarget.value)}
                required
                maxLength={100}
                defaultValue={user.displayName}
              />
            </label>

            <label>
              <Icon name="date" />
              Ngày sinh
              <input
                name="birthDate"
                type="date"
                min="1900-01-01"
                max={today}
                value={birthday}
                onChange={(e) => setBirthday(e.currentTarget.value)}
              />
              {birthday && (
                <small>
                  Ngày sinh: {birthday.split("-").reverse().join("/")}
                </small>
              )}
            </label>

            <label>
              <Icon name="gender" />
              Giới tính
              <select name="gender" defaultValue={user.gender ?? ""}>
                <option value="">Chưa chọn</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
                <option value="undisclosed">Không muốn chia sẻ</option>
              </select>
            </label>
            <label>
              <Icon name="phone" />
              Số điện thoại
              <input
                type="tel"
                autoComplete="tel"
                name="phone"
                maxLength={24}
                placeholder="0… hoặc +84…"
                defaultValue={user.phone ?? ""}
              />
            </label>
            <label>
              <Icon name="place" />
              Quê quán
              <input
                name="hometown"
                maxLength={120}
                placeholder="Tỉnh, thành phố"
                defaultValue={user.hometown ?? ""}
              />
            </label>
          </div>
          <p className="profile-help">
            Chỉ tên hiển thị là bắt buộc. Email dùng để đăng nhập.
          </p>
          {error && <p role="alert">{error}</p>}
          <footer>
            <button
              type="button"
              disabled={saving || reading}
              onClick={() => modal.current?.close()}
            >
              Hủy
            </button>
            <button type="submit" disabled={saving || reading}>
              <Icon name="check" />
              {saving ? "Đang lưu…" : "Lưu thay đổi"}
            </button>
          </footer>
        </form>
      </dialog>
    </>
  );
}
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
export function Account({
  onRole,
  onIdentity,
}: {
  onRole: (admin: boolean) => void;
  onIdentity: (value: User | null) => void;
}) {
  const [open, setOpen] = useState(()=>window.location.hash.startsWith("#reset="));
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>(()=>window.location.hash.startsWith("#reset=")?"reset-password":"login");
  const resetToken = useRef("");
  const [notice, setNotice] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (window.location.hash.startsWith("#reset=")) {
      resetToken.current = window.location.hash.slice(7);
      history.replaceState(null, "", location.pathname + location.search);
      dialog.current?.showModal();
    }
    let active = true;
    const channel = new BroadcastChannel("vocab-account");
    channel.onmessage = () => window.location.reload();
    async function init() {
      const response = await apiFetch("/api/auth/me");
      if (!active) return;
      if (response.status === 401) {
        setExpired(true);
        onRole(false);
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!active) return;
      setUser(data.user);
      onIdentity(data.user);
      onRole(data.user?.role === "admin");
    }
    init().catch(() => {
      if (active) {
        onRole(false);
        setError("Không tải được tài khoản.");
      }
    });
    return () => {
      active = false;
      channel.close();
    };
  }, [onRole, onIdentity]);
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
            onIdentity(null);
            setExpired(false);
            onRole(false);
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
      if (register && res.status === 409) {
        const { code } = await res.json();
        setError(
          code === "DISPLAY_NAME_TAKEN"
            ? "Tên hiển thị này đã được sử dụng. Hãy chọn tên khác."
            : "Email này đã được đăng ký.",
        );
        dialog.current
          ?.querySelector<HTMLInputElement>(
            code === "DISPLAY_NAME_TAKEN"
              ? "[name=displayName]"
              : "[name=email]",
          )
          ?.select();
        return;
      }
      setError(
        res.status === 502 || res.status === 504
          ? "Không kết nối được Backend. Hãy kiểm tra máy chủ rồi thử lại."
          : forgot && res.status === 503
            ? "Chưa cấu hình dịch vụ gửi thư. Vui lòng liên hệ quản trị viên."
            : reset && res.status === 400
              ? "Liên kết đã hết hạn hoặc đã được dùng. Hãy yêu cầu liên kết mới."
              : res.status >= 500
                ? `Máy chủ gặp lỗi (HTTP ${res.status}). Hãy thử lại sau.`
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
          {user?.avatar && <Avatar value={user.avatar} />}
          <strong>{user?.displayName ?? "Phiên đã hết hạn"}</strong>
          {user && (
            <Profile
              user={user}
              onSaved={(value) => {
                setUser(value);
                onIdentity(value);
              }}
            />
          )}

          <button disabled={busy} onClick={logout}>
            <Icon name="exit" />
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
          <div className="account-cover">
            <h2 id="account-title">{titles[mode]}</h2>
          </div>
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
              <Icon name="person" />
              Tên hiển thị (không trùng)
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
              <Icon name="mail" />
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
              <Icon name="lock" />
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
              <Icon name="lock" />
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
                ? "Gửi link đặt lại mật khẩu"
                : reset
                  ? "Đặt lại mật khẩu"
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
