import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "./api";
import "./Admin.css";
const labels = {
  overview: "Tổng quan",
  users: "Tài khoản",
  topics: "Chủ đề",
  vocabulary: "Từ vựng",
  lessons: "Bài học",
  questions: "Câu hỏi",
};
type Tab = keyof typeof labels;
type Kind = Exclude<Tab, "overview" | "users">;
type Item = {
  id: string;
  hidden: number;
  name?: string;
  word?: string;
  meaning?: string;
  example?: string;
  part_of_speech?: string;
  cefr?: string;
  title?: string;
  topic_id?: string;
  cards?: string[];
  lesson_id?: string;
  prompt?: string;
  choices?: string[];
  correct?: number;
};
type Person = {
  id: string;
  email: string;
  display_name: string;
  locked: number;
  role: string;
  created_at: number;
};
type Content = Record<Kind, Item[]>;
const metrics = {
  accounts: "Tài khoản",
  topics: "Chủ đề",
  words: "Từ vựng",
  lessons: "Bài học",
  questions: "Câu hỏi",
  completed: "Phiên đã hoàn tất",
};
const tabs = Object.keys(labels) as Tab[];
function title(i: Item) {
  return i.name || i.word || i.title || i.prompt || "";
}
async function call(path: string, data?: unknown) {
  const r = await apiFetch(
    "/api/admin/" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (!r.ok)
    throw Error(
      r.status === 409
        ? "Dữ liệu trùng hoặc đã có lịch sử học. Kiểm tra lại hoặc ẩn mục cũ."
        : r.status === 400
          ? "Kiểm tra các trường, liên kết và đáp án."
          : r.status === 401 || r.status === 403
            ? "Phiên không còn quyền quản trị. Hãy đăng nhập lại."
            : "Không thể tải hoặc lưu dữ liệu.",
    );
  return r.json();
}
export function Admin() {
  const [tab, select] = useState<Tab>("overview");
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<{ items: Person[]; total: number }>({
    items: [],
    total: 0,
  });
  const [content, setContent] = useState<Content>({
    topics: [],
    vocabulary: [],
    lessons: [],
    questions: [],
  });
  const [query, search] = useState("");
  const [status, filter] = useState("");
  const [page, go] = useState(1);
  const [version, reload] = useState(0);
  const [loading, wait] = useState(true);
  const [busy, lock] = useState(false);
  const [error, fail] = useState("");
  const [notice, notify] = useState("");
  const [edit, open] = useState<Item | null>(null);
  const userQuery =
    tab === "users"
      ? new URLSearchParams({ q: query, page: String(page), status }).toString()
      : "";
  useEffect(() => {
    let active = true;
    async function load() {
      wait(true);
      fail("");
      const data = await call(
        tab === "overview"
          ? "overview"
          : tab === "users"
            ? "users?" + userQuery
            : "content",
      );
      if (!active) return;
      if (tab === "overview") setStats(data);
      else if (tab === "users") {
        setUsers(data);
        if (!data.items.length && page > 1) go(page - 1);
      } else setContent(data);
    }
    load()
      .catch((e) => {
        if (active) fail(e.message);
      })
      .finally(() => {
        if (active) wait(false);
      });
    return () => {
      active = false;
    };
  }, [tab, version, userQuery, page]);
  async function change(path: string, data: unknown) {
    lock(true);
    fail("");
    notify("");
    try {
      await call(path, data);
      open(null);
      notify("Đã lưu thay đổi.");
      reload((v) => v + 1);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const kind = tab === "users" || tab === "overview" ? null : tab;
  const items = kind
    ? content[kind].filter((i) =>
        (title(i) + " " + (i.meaning || ""))
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      )
    : [];
  return (
    <article className="admin">
      <small>QUẢN TRỊ VIÊN</small>
      <h1>{labels[tab]}</h1>
      <nav aria-label="Quản trị">
        {tabs.map((key) => (
          <button
            key={key}
            aria-pressed={tab === key}
            disabled={busy}
            onClick={() => {
              select(key);
              search("");
              filter("");
              go(1);
              open(null);
              notify("");
              fail("");
            }}
          >
            {labels[key]}
          </button>
        ))}
      </nav>
      {error && (
        <p role="alert">
          {error} <button onClick={() => reload((v) => v + 1)}>Tải lại</button>
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {tab !== "overview" && !edit && (
        <div className="tools">
          <input
            aria-label="Tìm kiếm"
            placeholder={kind ? "Tìm theo tên hoặc từ…" : "Tên hoặc email…"}
            maxLength={254}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(1);
            }}
          />
          {kind ? (
            <button
              disabled={loading || busy}
              onClick={() => {
                open({ id: "", hidden: 0 });
                notify("");
                fail("");
              }}
            >
              + Thêm {labels[kind].toLowerCase()}
            </button>
          ) : (
            <select
              aria-label="Trạng thái"
              value={status}
              onChange={(e) => {
                filter(e.target.value);
                go(1);
              }}
            >
              <option value="">Mọi trạng thái</option>
              <option value="0">Hoạt động</option>
              <option value="1">Đã khóa</option>
            </select>
          )}
        </div>
      )}
      {loading ? (
        <p>Đang tải…</p>
      ) : tab === "overview" ? (
        <>
          <div className="metrics">
            {Object.entries(metrics).map(([key, name]) => (
              <div key={key}>
                {name}
                <strong>{stats[key] ?? 0}</strong>
              </div>
            ))}
          </div>
          <p>
            Số liệu gồm cả nội dung đã ẩn. Phiên học thử với bộ sáu thẻ mẫu được
            lưu riêng.
          </p>
          <h3>Bắt đầu soạn bài</h3>
          <p>
            Tạo chủ đề và từ vựng, sau đó gắn từ vào bài học và soạn câu hỏi
            trắc nghiệm.
          </p>
        </>
      ) : tab === "users" ? (
        <>
          <div className="grid-wrap">
            <table>
              <thead>
                <tr>
                  <th>Người dùng</th>
                  <th>Ngày tạo</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.items.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.display_name}
                      <br />
                      {u.email}
                    </td>
                    <td>
                      {new Date(Number(u.created_at)).toLocaleDateString(
                        "vi-VN",
                      )}
                    </td>
                    <td>
                      {u.role === "admin"
                        ? "Quản trị viên"
                        : u.locked
                          ? "Đã khóa"
                          : "Hoạt động"}
                    </td>
                    <td>
                      {u.role === "user" && (
                        <button
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                (u.locked
                                  ? "Mở khóa "
                                  : "Khóa và thu hồi các phiên của ") +
                                  u.email +
                                  "?",
                              )
                            )
                              void change("users/" + u.id + "/lock", {
                                locked: !u.locked,
                              });
                          }}
                        >
                          {u.locked ? "Mở khóa" : "Khóa"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="tools">
            <button disabled={page === 1} onClick={() => go(page - 1)}>
              Trước
            </button>{" "}
            Trang {page} · {users.total} tài khoản{" "}
            <button
              disabled={page * 5 >= users.total}
              onClick={() => go(page + 1)}
            >
              Tiếp
            </button>
          </div>
        </>
      ) : kind && edit ? (
        <Editor
          item={edit}
          kind={kind}
          content={content}
          busy={busy}
          cancel={() => {
            open(null);
            fail("");
          }}
          save={(body) => change("content/" + kind, body)}
        />
      ) : (
        kind && (
          <>
            {!items.length && <p>Chưa có mục phù hợp.</p>}
            {items.map((i) => (
              <div className="entry" key={i.id}>
                <div>
                  <strong>{title(i)}</strong>
                  <p>
                    {i.meaning ||
                      content.topics.find((t) => t.id === i.topic_id)?.name ||
                      content.lessons.find((l) => l.id === i.lesson_id)
                        ?.title}{" "}
                    {i.hidden ? " · Đang ẩn" : ""}
                  </p>
                </div>
                <button
                  disabled={busy}
                  onClick={() => {
                    open(i);
                    notify("");
                    fail("");
                  }}
                >
                  Sửa
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    if (i.hidden || confirm("Ẩn " + title(i) + "?"))
                      void change(
                        "content/" + kind + "/" + i.id + "/visibility",
                        { hidden: !i.hidden },
                      );
                  }}
                >
                  {i.hidden ? "Hiện" : "Ẩn"}
                </button>
              </div>
            ))}
          </>
        )
      )}
    </article>
  );
}
function Editor({
  kind,
  item,
  content,
  busy,
  cancel,
  save,
}: {
  kind: Kind;
  item: Item;
  content: Content;
  busy: boolean;
  cancel: () => void;
  save: (body: unknown) => void;
}) {
  const [cards, setCards] = useState(item.cards || []);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    save({
      ...Object.fromEntries(form),
      id: item.id || undefined,
      cards,
      choices: form.getAll("choice"),
      correct: Number(form.get("correct")),
    });
  }
  function input(key: keyof Item, label: string, max: number) {
    return (
      <label>
        {label}
        <input
          required
          name={key}
          maxLength={max}
          defaultValue={String(item[key] ?? "")}
        />
      </label>
    );
  }
  function link(key: "topic_id" | "lesson_id", label: string, options: Item[]) {
    return (
      <label>
        {label}
        <select name={key} required defaultValue={item[key] || ""}>
          <option value="">Chọn {label.toLowerCase()}</option>
          {options
            .filter((o) => !o.hidden)
            .map((o) => (
              <option value={o.id} key={o.id}>
                {title(o)}
              </option>
            ))}
        </select>
      </label>
    );
  }
  return (
    <form onSubmit={submit}>
      <h3>{item.id ? "Chỉnh sửa" : "Thêm mới"}</h3>
      {kind === "topics" && input("name", "Tên chủ đề", 100)}
      {kind === "vocabulary" && (
        <>
          {input("word", "Từ tiếng Anh", 128)}
          {input("meaning", "Nghĩa", 512)}
          {input("part_of_speech", "Từ loại", 32)}
          <label>
            Trình độ
            <select name="cefr" defaultValue={item.cefr}>
              {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          {input("example", "Câu ví dụ", 2000)}
        </>
      )}
      {kind === "lessons" && (
        <>
          {input("title", "Tên bài học", 200)}
          {link("topic_id", "Chủ đề", content.topics)}
          <fieldset>
            <legend>Chọn từ theo thứ tự học · {cards.length} từ</legend>
            {!content.vocabulary.some((v) => !v.hidden) && (
              <p>Hãy thêm từ vựng trước.</p>
            )}
            {content.vocabulary
              .filter((v) => !v.hidden || cards.includes(v.id))
              .map((v) => (
                <label key={v.id}>
                  <input
                    type="checkbox"
                    checked={cards.includes(v.id)}
                    onChange={(e) =>
                      setCards(
                        e.target.checked
                          ? [...cards, v.id]
                          : cards.filter((id) => id !== v.id),
                      )
                    }
                  />{" "}
                  {cards.includes(v.id) ? cards.indexOf(v.id) + 1 + ". " : ""}
                  {v.word} — {v.meaning}
                  {v.hidden ? " (đã ẩn, cần bỏ chọn)" : ""}
                </label>
              ))}
          </fieldset>
        </>
      )}
      {kind === "questions" && (
        <>
          {link("lesson_id", "Bài học", content.lessons)}
          {input("prompt", "Câu hỏi", 2000)}
          <fieldset>
            <legend>Đánh dấu đáp án đúng</legend>
            {(item.choices || ["", "", "", ""]).map((choice, i) => (
              <label className="choice" key={i}>
                <input
                  aria-label={"Đúng " + (i + 1)}
                  type="radio"
                  name="correct"
                  value={i}
                  required
                  defaultChecked={item.correct === i}
                />
                <input
                  required
                  name="choice"
                  aria-label={"Đáp án " + (i + 1)}
                  placeholder={"Đáp án " + (i + 1)}
                  maxLength={500}
                  defaultValue={choice}
                />
              </label>
            ))}
          </fieldset>
        </>
      )}
      <div className="tools">
        <button
          type="submit"
          disabled={busy || (kind === "lessons" && !cards.length)}
        >
          Lưu
        </button>
        <button type="button" disabled={busy} onClick={cancel}>
          Hủy
        </button>
      </div>
    </form>
  );
}
