import { useState, type FormEvent } from "react";
import Papa from "papaparse";
import {request,levels,statuses,date,day,type Row} from "./data";
import {Chart,Metrics,Password,Details} from "./common";
import type { Props } from "./Platform";
const titles: Record<string, string> = {
  topics: "chủ đề",
  lessons: "bài học",
  vocabulary: "từ vựng",
  users: "tài khoản",
  quizzes: "bài kiểm tra",
  questions: "câu hỏi",
  achievements: "huy hiệu",
  feedbacks: "phản hồi",
  notifications: "thông báo",
};
const schema: Record<string, string> = {
  users: "display_name email role password",
  topics: "name english level description image",
  lessons: "title topic_id",
  vocabulary:
    "word meaning part_of_speech cefr lesson_id ipa example translation image audio_url",
  quizzes: "title lesson_id difficulty amount seconds",
  questions: "quiz_id prompt choices correct explanation",
  achievements: "name symbol threshold",
  notifications: "title content",
  feedbacks: "status reply",
  settings: "xp ranking",
};
const labels: Record<string, string> = {
  display_name: "Tên hiển thị",
  email: "Email",
  role: "Vai trò",
  password: "Mật khẩu tạm",
  name: "Tên",
  english: "Tên tiếng Anh",
  level: "Trình độ",
  description: "Mô tả",
  image: "Ảnh HTTPS hoặc emoji",
  title: "Tiêu đề",
  topic_id: "Chủ đề",
  word: "Từ tiếng Anh",
  meaning: "Nghĩa tiếng Việt",
  part_of_speech: "Từ loại",
  cefr: "Trình độ",
  lesson_id: "Bài học",
  ipa: "Phiên âm IPA",
  example: "Ví dụ tiếng Anh",
  translation: "Dịch ví dụ",
  audio_url: "Âm thanh HTTPS",
  difficulty: "Độ khó",
  amount: "Số câu tối đa",
  seconds: "Thời gian (giây)",
  quiz_id: "Bài kiểm tra",
  prompt: "Câu hỏi",
  choices: "Đáp án, mỗi dòng một lựa chọn (2–6)",
  correct: "Thứ tự đáp án đúng (từ 1)",
  explanation: "Giải thích",
  symbol: "Biểu tượng",
  threshold: "XP cần đạt",
  content: "Nội dung",
  status: "Trạng thái",
  reply: "Trả lời",
  xp: "XP cho mỗi từ mới",
  ranking: "Bảng xếp hạng",
};
const numeric = [
  "threshold",
  "correct",
  "amount",
  "seconds",
  "status",
  "xp",
  "ranking",
];
const optional = [
  "description",
  "image",
  "ipa",
  "translation",
  "audio_url",
  "explanation",
  "reply",
  "english",
];
const csvFields = schema.vocabulary.split(" ");
function download(rows: Row[], name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + Papa.unparse(rows, { escapeFormulae: true })], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export default function Console({ page, ...props }: Props) {
  return <Manager key={page} page={page} {...props} />;
}
function Manager({ page: p, data: d, person, reload, go }: Props) {
  const [q, search] = useState(""),
    [filter, setFilter] = useState(""),
    [topic, setTopic] = useState(""),
    [pos, setPos] = useState(""),
    [created, since] = useState(""),
    [page, setPage] = useState(0),
    [editing, edit] = useState<Row>(),
    [detail, view] = useState<Row>(),
    [message, say] = useState(""),
    [pending, wait] = useState(false),
    [result, show] = useState<Row>();
  const lessons = (v: Row) =>
    d.lessons.filter((l) =>
      d.cards.some((c) => c.lesson_id === l.id && c.card_id === v.id),
    );
  const list = (d[p] || []).filter(
    (x) =>
      (!q ||
        Object.values(x).join(" ").toLowerCase().includes(q.toLowerCase())) &&
      (!filter ||
        String(x.locked ?? x.status ?? x.cefr ?? x.level ?? x.difficulty) ===
          filter) &&
      (!topic || lessons(x).some((l) => l.topic_id === topic)) &&
      (!pos || x.part_of_speech === pos) &&
      (!created || day(x.created_at) >= created),
  );
  const current = Math.min(page, Math.max(0, Math.ceil(list.length / 8) - 1));
  const options: Record<string, [string, string][]> = {
    role: [
      ["user", "Người học"],
      ["admin", "Quản trị viên"],
    ],
    status: statuses.map((x, i) => [String(i), x]),
    ranking: [
      ["1", "Hiện"],
      ["0", "Ẩn"],
    ],
    topic_id: d.topics.map((t) => [t.id, t.name]),
    lesson_id: d.lessons.map((l) => [
      l.id,
      l.title + " · " + (d.topics.find((t) => t.id === l.topic_id)?.name || ""),
    ]),
    quiz_id: d.quizzes.map((x) => [x.id, x.title]),
  };
  for (const k of ["level", "cefr", "difficulty"])
    options[k] = levels.map((l) => [l, l]);
  function prepare(x: Row) {
    const os = d.options.filter((o) => o.question_id === x.id),
      lesson = lessons(x)[0]?.id;
    edit({
      ...x,
      choices: os.map((o) => o.content).join("\n"),
      correct: os[0]?.solution || 1,
      ...(p === "vocabulary" ? { lesson_id: lesson, previous: lesson } : {}),
    });
    say("");
    view(undefined);
  }
  async function change(path: string, body?: Row, method?: string) {
    if (pending) return;
    wait(true);
    say("");
    try {
      await request(path, body, method);
      await reload();
      edit(undefined);
      view(undefined);
      say("Đã lưu thay đổi.");
    } catch (e) {
      say((e as Error).message);
    } finally {
      wait(false);
    }
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data: Row = Object.fromEntries(new FormData(e.currentTarget));
    if(data.announce)data.announce=true;
    for (const k of numeric) if (k in data) data[k] = Number(data[k]);
    if (p === "questions")
      data.choices = data.choices
        .split("\n")
        .map((c: string) => c.trim())
        .filter(Boolean);
    if (
      p === "users" &&
      editing?.id &&
      editing.role !== data.role &&
      !confirm("Thay đổi vai trò và đăng xuất tài khoản này?")
    )
      return;
    void change("manage/" + p, {
      ...data,
      id: editing?.id,
      previous: editing?.previous,
    });
  }
  function form(row: Row) {
    const quizId = row.quiz_id ?? options.quiz_id?.[0]?.[0];
    const lessonId = d.quizzes.find(q => q.id === quizId)?.lesson_id;
    const allowed = new Set(d.cards.filter(c => c.lesson_id === lessonId).map(c => c.card_id));
    return (
      <form className="panel stack" onSubmit={save} key={row.id || "new"}>
        <h3>
          {p === "settings"
            ? "Thiết lập điểm"
            : (row.id ? "Cập nhật " : "Thêm ") + titles[p]}
        </h3>
        {p === "feedbacks" && (
          <p>
            {row.display_name} · {row.category} — {row.content}
          </p>
        )}
        <div className="form-grid">
          {schema[p].split(" ").map((k) => {
            if (k === "password" && row.id) return null;
            const config = {
              name: k,
              required: !optional.includes(k),
              defaultValue:
                row[k] ??
                ({ seconds: 300, amount: 10, threshold: 100 } as Row)[k] ??
                options[k]?.[0]?.[0] ??
                "",
            };
            return (
              <label key={k}>
                {k === "name" ? "Tên " + titles[p] : labels[k]}
                {options[k] ? (
                  <select {...config} onChange={k === "quiz_id" ? e => edit({...row, quiz_id:e.target.value, card_id:""}) : undefined}>
                    {options[k].map(([v, t]) => (
                      <option value={v} key={v}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : [
                    "choices",
                    "content",
                    "reply",
                    "description",
                    "explanation",
                  ].includes(k) ? (
                  <textarea rows={4} {...config} />
                ) : (
                  <input
                    type={
                      numeric.includes(k)
                        ? "number"
                        : ["password", "email"].includes(k)
                          ? k
                          : "text"
                    }
                    {...config}
                  />
                )}
              </label>
            );
          })}
        </div>
        {!row.id&&["topics","lessons"].includes(p)&&<label className="tools"><input type="checkbox" name="announce" style={{flex:"none",width:18,minHeight:18,margin:0}}/>Thông báo cho người học sau khi tạo</label>}
        {p==="questions"&&<label>Từ liên quan để lên lịch ôn (phải thuộc bài của đề)<select key={quizId} name="card_id" defaultValue={row.card_id||""}><option value="">Không gắn từ · Chỉ tính điểm</option>{d.vocabulary.filter(v=>allowed.has(v.id)).map(v=><option key={v.id} value={v.id}>{v.word} · {v.meaning}</option>)}</select></label>}
        {p === "vocabulary" && (
          <p>
            Chủ đề được xác định theo bài học. Nếu chưa có bài, hãy tạo bài học
            trước.
          </p>
        )}
        <div className="tools">
          <button disabled={pending}>Lưu</button>
          {p !== "settings" && (
            <button
              type="button"
              className="soft"
              onClick={() => edit(undefined)}
            >
              Hủy
            </button>
          )}
        </div>
      </form>
    );
  }
  function history(rows: Row[]) {
    return (
      <div className="panel">
        <h3>Kết quả kiểm tra</h3>
        {result && <Details result={result} />}
        {!rows.length && <p>Chưa có bài nộp.</p>}
        {rows.map((h) => (
          <div className="line detail" key={h.id}>
            {d.users.find((u) => u.id === h.user_id)?.display_name} · {h.title}{" "}
            · {date(h.finished)}
            <button
              className="soft"
              onClick={async () => {
                try {
                  show(await request("manage/results/" + h.id));
                } catch (e) {
                  say((e as Error).message);
                }
              }}
            >
              {h.score}/{h.total} · Chi tiết
            </button>
          </div>
        ))}
      </div>
    );
  }
  const [now]=useState(()=>Date.now());
  const users = d.users.filter((x) => x.role === "user");
  const report = p === "reports";
  const counts = d.topics
    .map((t) => ({
      name: t.name,
      count: d.events.filter((e) =>
        lessons({ id: e.card_id }).some((l) => l.topic_id === t.id),
      ).length,
    }))
    .sort((a, b) => b.count - a.count);
  const misses = d.vocabulary
    .map((w) => ({
      word: w.word,
      count: d.events.filter(
        (e) => e.card_id === w.id && e.source === "quiz" && !e.quality,
      ).length,
    }))
    .filter((w) => w.count)
    .sort((a, b) => b.count - a.count);
  async function upload(file: File) {
    if (file.size > 1000000) return say("CSV tối đa 1 MB.");
    const csv = Papa.parse<Row>(await file.text(), {
      header: true,
      skipEmptyLines: true,
    });
    if (csv.errors.length || !csv.data.length || csv.data.length > 500)
      return say("Kiểm tra CSV, tối đa 500 dòng.");
    wait(true);
    const errors: number[] = [];
    for (const [i, row] of csv.data.entries()) {
      try {
        await request(
          "manage/vocabulary",
          Object.fromEntries(csvFields.map((k) => [k, row[k] ?? ""])),
        );
      } catch {
        errors.push(i + 2);
      }
    }
    await reload();
    wait(false);
    say(
      "Đã nhập " +
        (csv.data.length - errors.length) +
        "/" +
        csv.data.length +
        (errors.length ? " · Dòng lỗi hoặc trùng: " + errors.join(", ") : ""),
    );
  }
  return (
    <div className="stack">
      {message && <div role="status">{message}</div>}
      {p === "home" || report ? (
        <>
          {report && (
            <div className="tools">
              <button onClick={() => window.print()}>In / Lưu PDF</button>
              <button
                className="soft"
                onClick={() => download(d.history, "ket-qua")}
                disabled={!d.history.length}
              >
                Xuất kết quả CSV
              </button>
            </div>
          )}
          <Metrics
            items={[
              ["Người học", users.length],
              [
                "Mới trong 7 ngày",
                users.filter((x) => x.created_at > now - 604800000)
                  .length,
              ],
              ["Chủ đề", d.topics.length],
              ["Từ vựng", d.vocabulary.length],
              ["Bài kiểm tra", d.quizzes.length],
              ["Lượt học", d.events.length],
              ["Chờ xử lý", d.feedbacks.filter((f) => !f.status).length],
            ]}
          />
          <Chart events={d.events} />
          <div className="form-grid">
            <div className="panel">
              <h3>Chủ đề học nhiều</h3>
              {counts.slice(0, 5).map((t) => (
                <div className="line detail" key={t.name}>
                  {t.name}
                  <b>{t.count}</b>
                </div>
              ))}
            </div>
            <div className="panel">
              <h3>Từ hay trả lời sai</h3>
              {!misses.length && <p>Chưa ghi nhận câu sai.</p>}
              {misses.slice(0, 5).map((t) => (
                <div className="line detail" key={t.word}>
                  {t.word}
                  <b>{t.count}</b>
                </div>
              ))}
            </div>
          </div>
          {report ? (
            <>
              <div className="panel">
                <h3>Người học mới theo tháng</h3>
                {Array.from(
                  new Set(users.map((u) => day(u.created_at).slice(0, 7))),
                ).map((m) => (
                  <div className="line detail" key={m}>
                    {m}
                    <b>
                      {
                        users.filter((u) => day(u.created_at).startsWith(m))
                          .length
                      }
                    </b>
                  </div>
                ))}
              </div>
              {history(d.history)}
            </>
          ) : (
            <button onClick={() => go("feedbacks")}>Xem phản hồi</button>
          )}
        </>
      ) : p === "settings" ? (
        <>
          {form(d.settings)}
          <Password />
        </>
      ) : (
        <>
          <div className="tools">
            <input
              type="search"
              placeholder="Tìm kiếm…"
              value={q}
              onChange={(e) => {
                search(e.target.value);
                setPage(0);
              }}
            />
            {["topics", "vocabulary", "quizzes", "users", "feedbacks"].includes(
              p,
            ) && (
              <select
                aria-label="Bộ lọc"
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">Tất cả</option>
                {(p === "users"
                  ? [
                      ["0", "Hoạt động"],
                      ["1", "Đã khóa"],
                    ]
                  : p === "feedbacks"
                    ? options.status
                    : options.level
                ).map(([v, t]) => (
                  <option value={v} key={v}>
                    {t}
                  </option>
                ))}
              </select>
            )}
            {p === "users" && (
              <label>
                Tạo từ ngày
                <input type="date" onChange={(e) => since(e.target.value)} />
              </label>
            )}
            {p === "vocabulary" && (
              <>
                <select
                  aria-label="Chủ đề"
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option value="">Mọi chủ đề</option>
                  {d.topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Từ loại"
                  onChange={(e) => setPos(e.target.value)}
                >
                  <option value="">Mọi từ loại</option>
                  {Array.from(
                    new Set(d.vocabulary.map((x) => x.part_of_speech)),
                  ).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </>
            )}
            {p !== "feedbacks" && (
              <button onClick={() => prepare({})}>+ Thêm {titles[p]}</button>
            )}
          </div>
          {p === "vocabulary" && (
            <div className="tools">
              <button
                className="soft"
                disabled={!list.length}
                onClick={() =>
                  download(
                    list.map((x) =>
                      Object.fromEntries(
                        csvFields.map((k) => [
                          k,
                          k === "lesson_id" ? lessons(x)[0]?.id : x[k],
                        ]),
                      ),
                    ),
                    "tu-vung",
                  )
                }
              >
                Xuất CSV
              </button>
              <label>
                Nhập CSV
                <input
                  type="file"
                  accept=".csv"
                  disabled={pending}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(file);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          )}
          {editing && form(editing)}
          {detail && (
            <div className="panel stack">
              <h3>
                {detail.display_name} · {detail.email}
              </h3>
              <p>
                Tham gia {date(detail.created_at)} · Đã học {detail.learned} từ
              </p>
              <Chart events={d.events.filter((e) => e.user_id === detail.id)} />
              {history(d.history.filter((h) => h.user_id === detail.id))}
              <button onClick={() => view(undefined)}>Đóng chi tiết</button>
            </div>
          )}
          <div className="panel tablebox">
            <table>
              <thead>
                <tr>
                  <th>Nội dung</th>
                  <th>Chi tiết</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {list.slice(current * 8, current * 8 + 8).map((x) => {
                  const own = p === "users" && person.email === x.email;
                  return (
                    <tr key={x.id}>
                      <td>
                        {x.name ||
                          x.title ||
                          x.word ||
                          x.prompt ||
                          x.display_name}
                        {p === "users" && <p>{x.email}</p>}
                        {x.hidden === 1 && <small>Đã ẩn</small>}
                      </td>
                      <td>
                        {p === "users"
                          ? x.role +
                            " · " +
                            (x.locked ? "Đã khóa" : "Hoạt động") +
                            " · " +
                            x.learned +
                            " từ"
                          : p === "topics"
                            ? d.vocabulary.filter((w) =>
                                lessons(w).some((l) => l.topic_id === x.id),
                              ).length +
                              " từ · " +
                              (x.level || "")
                            : p === "lessons"
                              ? d.cards.filter((c) => c.lesson_id === x.id)
                                  .length + " từ"
                              : p === "feedbacks"
                                ? statuses[x.status] + " · " + x.content
                                : p === "quizzes"
                                  ? x.difficulty + " · " + x.seconds + " giây"
                                  : p === "achievements"
                                    ? x.threshold + " XP"
                                    : x.meaning || x.content || x.explanation}
                      </td>
                      <td>
                        <div className="tools">
                          {p === "users" && (
                            <button
                              onClick={() => {
                                view(x);
                                show(undefined);
                              }}
                            >
                              Chi tiết
                            </button>
                          )}
                          {!own && (
                            <button className="soft" onClick={() => prepare(x)}>
                              {p === "feedbacks" ? "Trả lời" : "Sửa"}
                            </button>
                          )}
                          {p === "users" && x.role === "user" && (
                            <button
                              className="soft"
                              onClick={() =>
                                change("admin/users/" + x.id + "/lock", {
                                  locked: !x.locked,
                                })
                              }
                            >
                              {x.locked ? "Mở khóa" : "Khóa"}
                            </button>
                          )}
                          {"hidden" in x && (
                            <button
                              className="soft"
                              onClick={() =>
                                change(
                                  "admin/content/" +
                                    p +
                                    "/" +
                                    x.id +
                                    "/visibility",
                                  { hidden: !x.hidden },
                                )
                              }
                            >
                              {x.hidden ? "Hiện" : "Ẩn"}
                            </button>
                          )}
                          {!own && p !== "feedbacks" && (
                            <button
                              className="danger"
                              onClick={() =>
                                confirm(
                                  "Xóa " +
                                    titles[p] +
                                    " này? Thao tác không thể hoàn tác.",
                                ) &&
                                change(
                                  "manage/" + p + "/" + x.id,
                                  undefined,
                                  "DELETE",
                                )
                              }
                            >
                              Xóa
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!list.length && <p>Chưa có dữ liệu phù hợp.</p>}
            <div className="line">
              <button
                className="soft"
                disabled={!current}
                onClick={() => setPage(current - 1)}
              >
                Trước
              </button>
              {current + 1}/{Math.max(1, Math.ceil(list.length / 8))} ·{" "}
              {list.length} mục
              <button
                className="soft"
                disabled={current * 8 + 8 >= list.length}
                onClick={() => setPage(current + 1)}
              >
                Sau
              </button>
            </div>
          </div>
          {p === "achievements" && (
            <div className="panel">
              <h3>Bảng xếp hạng</h3>
              {d.ranking.map((x) => (
                <div className="line detail" key={x.user_id}>
                  {x.nickname} · {x.learned * d.settings.xp} XP
                  <button
                    onClick={() =>
                      confirm("Gỡ biệt danh này?") &&
                      change("manage/ranking", { id: x.user_id })
                    }
                  >
                    Gỡ
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
