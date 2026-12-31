import {
  useState,
  useEffect,
  useRef,
  useCallback,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import {
  Home,
  Library,
  Layers,
  NotebookPen,
  Trophy,
  ChartNoAxesCombined,
  MessageSquareText,
  RotateCcw,
  UserRound,
  ClipboardCheck,
  Moon,
  Sun,
  PanelLeft,
  Bell,
  ArrowRight,
  Flame,
  Heart,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  GraduationCap,
  Users,
  Settings,
  LogOut,
  FileQuestion,
} from "lucide-react";
import {day,date,request,levels,statuses,modes,type Data,type Person,type Row} from "./data";
import {Chart,Details,Metrics,Password,Picture,Speak} from "./common";
import { Practice } from "./Practice";
import "./platform.css";
const Console = lazy(() => import("./Console"));
const nav = {
  home: ["Trang chủ", Home],
  topics: ["Chủ đề", Library],
  study: ["Học từ vựng", Layers],
  practice: ["Luyện tập", ClipboardCheck],
  review: ["Ôn tập", RotateCcw],
  book: ["Sổ tay", NotebookPen],
  stats: ["Thống kê", ChartNoAxesCombined],
  awards: ["Thành tích", Trophy],
  feedback: ["Góp ý", MessageSquareText],
  profile: ["Hồ sơ cá nhân", UserRound],
  news: ["Thông báo", Bell],
};
const adminNav = {
  home: ["Tổng quan", Home],
  users: ["Tài khoản", Users],
  topics: ["Chủ đề", Library],
  lessons: ["Bài học", GraduationCap],
  vocabulary: ["Từ vựng", BookOpen],
  quizzes: ["Bài kiểm tra", ClipboardCheck],
  questions: ["Câu hỏi", FileQuestion],
  achievements: ["Thành tích", Trophy],
  feedbacks: ["Phản hồi", MessageSquareText],
  notifications: ["Thông báo", Bell],
  reports: ["Báo cáo", ChartNoAxesCombined],
  settings: ["Cài đặt", Settings],
};
function unique(words: Row[]) {
  return Array.from(new Map(words.map((w) => [w.id, w])).values());
}
export default function Platform({
  person,
  sample,
}: {
  person: Person;
  sample: ReactNode;
}) {
  const [now,tick]=useState(()=>Date.now());
useEffect(()=>{const t=setInterval(()=>tick(Date.now()),30000);return()=>clearInterval(t)},[]);
const admin = person.role === "admin";
  const [page, go] = useState("home"),
    [data, update] = useState<Data>(),
    [error, fail] = useState(""),
    [collapsed, toggle] = useState(false),
    [dark, theme] = useState(localStorage.getItem("vl-theme") === "dark");
  const menu: Record<string, (string | typeof Home)[]> = admin ? adminNav : nav;
  const reload = useCallback(async () => {
    try {
      const d = await request(admin ? "manage" : "learn");
      update(d);
      fail("");
    } catch (e) {
      fail((e as Error).message);
    }
  }, [admin]);
  useEffect(() => {
    const timer=setTimeout(()=>{void reload()},0);return()=>clearTimeout(timer);
  }, [reload]);
  useEffect(() => {
    document.documentElement.classList.toggle("night", dark);
    localStorage.setItem("vl-theme", dark ? "dark" : "light");
    return () => document.documentElement.classList.remove("night");
  }, [dark]);
  const count = admin
    ? data?.feedbacks.filter((f) => f.status === 0).length
    : data?.notices.length;
  return (
    <div className={"campus " + (collapsed ? "compact" : "")}>
      <aside className="rail">
        <button
          className="rail-toggle"
          aria-label="Thu gọn thanh bên"
          onClick={() => toggle(!collapsed)}
        >
          <PanelLeft size={18} />
          <span>{admin ? "Quản trị" : "Góc học tập"}</span>
        </button>
        {Object.entries(menu).map(([k, [name, Icon]]) => (
          <button
            key={k}
            title={String(name)}
            aria-label={String(name)}
            aria-current={page === k ? "page" : undefined}
            onClick={() => go(k)}
          >
            <Icon size={19} />
            <span>{String(name)}</span>
          </button>
        ))}
        {admin && (
          <button
            aria-label="Thoát quản trị"
            onClick={() =>
              document
                .querySelector<HTMLButtonElement>(
                  ".account > button:last-of-type",
                )
                ?.click()
            }
          >
            <LogOut size={19} />
            <span>Đăng xuất</span>
          </button>
        )}
      </aside>
      <div className="workspace">
        <div className="line heading">
          <div>
            <small>
              {admin
                ? "TRUNG TÂM QUẢN TRỊ"
                : "VOCABLEARN  /  " + new Date(now).toLocaleDateString("vi-VN")}
            </small>
            <h1>
              {page === "home" && !admin
                ? "Chào " + person.displayName + "!"
                : String(menu[page]?.[0] || "Học thử")}
            </h1>
          </div>
          <div className="tools">
            <button
              className="soft"
              aria-label="Chuyển giao diện"
              onClick={() => theme(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="soft"
              aria-label="Mở thông báo"
              onClick={() => go(admin ? "feedbacks" : "news")}
            >
              <Bell />
              {count || ""}
            </button>
          </div>
        </div>
        {error && (
          <div role="alert">
            {error} <button onClick={reload}>Tải lại</button>
          </div>
        )}
        {data ? (
          <Suspense fallback="Đang tải…">
            {admin ? (
              <Console
                data={data}
                person={person}
                page={page}
                reload={reload}
                go={go}
              />
            ) : page === "sample" ? (
              <div className="sample">{sample}</div>
            ) : (
              <Learner now={now}
                data={data}
                person={person}
                page={page}
                reload={reload}
                go={go}
              />
            )}
          </Suspense>
        ) : (
          !error && "Đang tải…"
        )}
      </div>
    </div>
  );
}
export type Props = {
  person: Person;
  data: Data;
  page: string;
  go: (k: string) => void;
  reload: () => Promise<void>;
};
function Learner({ person, data: d, page, go, reload,now }: Props & {now:number}) {
  const [filter, level] = useState(""),
    [query, search] = useState(""),
    [lesson, select] = useState(""),
    [index, move] = useState(0),
    [deck, load] = useState<Row[]>([]),
    [back, flip] = useState(false),
    [msg, say] = useState(""),
    [result, show] = useState<Row>(),
    [busy, lock] = useState(false);
  const began = useRef(now);
  const progress = new Map(d.reviews.map((x) => [x.card_id, x])),
    known = d.reviews.filter((x) => x.repetitions > 0).length;
  const words = unique(d.words),
    due = words
      .filter((w) => progress.get(w.id)?.due <= now)
      .sort((a, b) => progress.get(a.id)!.due - progress.get(b.id)!.due);
  const weak = words.filter(
    (w) =>
      progress.has(w.id) &&
      (!progress.get(w.id)?.repetitions ||
        d.events.filter((e) => e.card_id === w.id && e.quality === 0).length >=
          2),
  );
  const days = new Set(d.events.map((e) => day(e.studied))),
    today = new Set(
      d.events.filter((e) => day(e.studied) === day(now)).map((e) => e.card_id),
    ).size;
  let streak = 0;
  while (
    days.has(day(now - (streak + (days.has(day(now)) ? 0 : 1)) * 86400000))
  )
    streak++;
  const target = d.goal?.target || 10;
  const key = "vl-current-" + person.id;
  const resume=localStorage.getItem(key);
  const last =
    d.words.find((w)=>w.lesson_id+":"+w.id===resume)||d.words.find(w=>w.id===resume)||
    d.words.find((w) => w.id === d.events[0]?.card_id) ||
    d.words.find((w) => w.cefr === d.goal?.level) ||
    d.words[0];
  const active = lesson || last?.lesson_id;
  const study = deck.length
    ? deck
    : d.words.filter((w) => w.lesson_id === active);
  const word = study[index];
  const fav = d.favorites.find((f) => f.card_id === word?.id);
  const favorites = words.filter((w) =>
    d.favorites.some((f) => f.card_id === w.id),
  );
  const scores = d.history.reduce((a, x) => a + Number(x.score), 0),
    total = d.history.reduce((a, x) => a + Number(x.total), 0);
  const time =
    d.events.reduce((a, e) => a + Number(e.duration), 0) +
    d.history.reduce(
      (a, h) => a + Math.floor((h.finished - h.started) / 1000),
      0,
    );
  const [previousPage,setPreviousPage]=useState(page);
if(previousPage!==page){ setPreviousPage(page);
    say("");
    search("");
    level("");
    show(undefined);
  }
useEffect(()=>{began.current = Date.now();
  }, [page]);
  async function act(path: string, body?: unknown, method?: string) {
    if (busy) return false;
    lock(true);
    say("");
    try {
      await request("learn/" + path, body, method);
      await reload();
      say("Đã lưu thay đổi.");
      return true;
    } catch (e) {
      say((e as Error).message);
      return false;
    } finally {
      lock(false);
    }
  }
  function jump(i: number, list = study) {
    move(i);
    flip(false);
    began.current = Date.now();
    if(list[i]){select(list[i].lesson_id);localStorage.setItem(key,list[i].lesson_id+":"+list[i].id)}
  }
  function start(list: Row[], i = 0) {
    if (!list.length) return;
    load(list);
    select(list[i].lesson_id);
    jump(i, list);
    go("study");
  }
  const matches = (w: Row) =>
    [w.word, w.meaning, w.name, w.english, w.note]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim());
  const topics = d.topics
    .map(
      (t) =>
        ({
          ...t,
          words: unique(d.words.filter((w) => w.topic_id === t.id && (!filter || w.cefr===filter))),
        }) as Row,
    )
    .filter((t) => t.words.length);
  const recommended = topics
    .slice()
    .sort(
      (a, b) =>
        Number(b.level === d.goal?.level) - Number(a.level === d.goal?.level) ||
        a.words.filter((w: Row) => progress.has(w.id)).length -
          b.words.filter((w: Row) => progress.has(w.id)).length,
    );
  const cards = (items: Row[]) => (
    <div className="tiles">
      {items.map((t) => {
        const n = t.words.filter((w: Row) => progress.has(w.id)).length;
        return (
          <article className="panel topic" key={t.id}>
            <div className="line">
              <div className="art">
                <Picture src={t.image} />
              </div>
              <small>{t.level || t.words[0].cefr}</small>
            </div>
            <h3>{t.name}</h3>
            <p>
              {t.english} · {t.description || t.words[0].word}
            </p>
            <progress value={n} max={t.words.length} />
            <div className="line">
              <label>
                {n}/{t.words.length} từ
              </label>
              <button
                aria-label={"Học " + t.name}
                onClick={() => start(t.words)}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
  const bar = (
    <div className="tools">
      <input
        type="search"
        placeholder="Tìm chủ đề, từ hoặc nghĩa…"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <select
        aria-label="Trình độ"
        value={filter}
        onChange={(e) => level(e.target.value)}
      >
        <option value="">Mọi trình độ</option>
        {levels.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </div>
  );
  return (
    <div className="stack" key={page}>
      {msg && <div role="status">{msg}</div>}
      {page === "home" && (
        <>
          <div className="welcome">
            <div>
              <div className="kicker">
                <Flame size={18} /> {streak} ngày liên tiếp · {d.xp} XP
              </div>
              <h2>
                {last
                  ? d.lessons.find((x) => x.id === last.lesson_id)?.title
                  : "Chào mừng bạn"}
              </h2>
              <p>
                Hôm nay bạn đã học {today}/{target} từ
              </p>
              <progress value={Math.min(today, target)} max={target} />
              <button
                disabled={!last}
                onClick={() => {
                  const list = d.words.filter(
                    (x) => x.lesson_id === last.lesson_id,
                  );
                  start(
                    list,
                    list.findIndex((w) => w.id === last.id),
                  );
                }}
              >
                {d.events.length ? "Tiếp tục học" : "Bắt đầu học"}{" "}
                <ArrowRight size={17} />
              </button>
            </div>
            <div className="hero-art">
              <Picture
                src={d.topics.find((t) => t.id === last?.topic_id)?.image}
                fallback="📚"
              />
            </div>
          </div>
          <Metrics
            items={[
              ["Từ đã học", d.reviews.length],
              ["Đã nhớ", known],
              ["Đến hạn ôn", due.length],
              ["Chuỗi ngày", streak],
            ]}
          />
          <div className="line">
            <h3>Gợi ý dành cho bạn</h3>
            <button className="soft" onClick={() => go("topics")}>
              Tất cả chủ đề <ArrowRight size={16} />
            </button>
          </div>
          {cards(recommended.slice(0, 3))}
          <div className="tools">
            <button onClick={() => go("review")}>Ôn tập hôm nay</button>
            <button className="soft" onClick={() => go("sample")}>
              Bộ thẻ mẫu
            </button>
          </div>
        </>
      )}
      {page === "topics" && (
        <>
          {bar}
          {cards(
            topics.filter(
              (t) =>
                (!filter ||
                  t.level === filter ||
                  t.words.some((w: Row) => w.cefr === filter)) &&
                (matches(t) || t.words.some(matches)),
            ),
          )}
          <div className="panel">
            <h3>Bài học</h3>
            {d.lessons.map((l) => {
              const list = d.words.filter(
                (w) => w.lesson_id === l.id && (!filter || w.cefr === filter),
              );
              return list.length &&
                (matches({ name: l.title }) ||
                  list.some(matches) ||
                  matches(d.topics.find((t) => t.id === l.topic_id) || {})) ? (
                <div className="line detail" key={l.id}>
                  {l.title} · {list.length} từ
                  <button onClick={() => start(list)}>Học bài</button>
                </div>
              ) : null;
            })}
          </div>
        </>
      )}
      {page === "study" && (
        <>
          <div className="line">
            <select
              aria-label="Chuyển bài"
              value={active ?? ""}
              onChange={(e) =>
                start(d.words.filter((w) => w.lesson_id === e.target.value))
              }
            >
              {d.lessons
                .filter((l) => d.words.some((w) => w.lesson_id === l.id))
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
            </select>
            <button className="soft" onClick={() => go("topics")}>
              Chọn chủ đề
            </button>
          </div>
          {word ? (
            <div className="panel flash">
              <div className="line">
                <label>
                  Thẻ {index + 1} / {study.length} · {word.cefr}
                </label>
                <button
                  className="soft"
                  aria-label="Yêu thích"
                  aria-pressed={!!fav}
                  disabled={busy}
                  onClick={() => act("favorite", { card: word.id, save: !fav })}
                >
                  <Heart fill={fav ? "#e85c75" : "none"} />
                </button>
              </div>
              <progress value={index + 1} max={study.length} />
              <div className="flip" key={word.id + String(back)}>
                {!back && (
                  <div className="art">
                    <Picture src={word.image} />
                  </div>
                )}
                <h2 lang="en">{word.word}</h2>
                <Speak word={word.word} url={word.audio_url} />
                {back ? (
                  <>
                    <h3>{word.meaning}</h3>
                    <p>
                      {word.ipa} · {word.part_of_speech}
                    </p>
                    <blockquote>
                      {word.example}
                      <p>{word.translation}</p>
                    </blockquote>
                  </>
                ) : (
                  <p>Thử nhớ nghĩa trước khi lật thẻ.</p>
                )}
              </div>
              <div className="tools center">
                <button
                  className="soft"
                  aria-label="Thẻ trước"
                  disabled={!index || busy}
                  onClick={() => jump(index - 1)}
                >
                  <ChevronLeft />
                </button>
                <button onClick={() => flip(!back)}>
                  {back ? "Mặt trước" : "Lật thẻ"}
                </button>
                <button
                  className="soft"
                  aria-label="Thẻ sau"
                  disabled={busy || index + 1 === study.length}
                  onClick={() => jump(index + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
              {back && (
                <div className="tools center">
                  {["Chưa nhớ", "Khó", "Đã nhớ", "Dễ"].map((name, i) => (
                    <button
                      disabled={busy}
                      key={name}
                      onClick={async () => {
                        if (
                          await act("rate", {
                            card: word.id,
                            quality: i,
                            duration: Math.max(
                              1,
                              Math.min(
                                600,
                                Math.round((Date.now() - began.current) / 1000),
                              ),
                            ),
                          })
                        ) {
                          say("");
                          jump(index + 1);
                        }
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="panel stack">
              <h3>
                {study.length ? "Đã học hết bộ thẻ!" : "Chưa có thẻ trong bài."}
              </h3>
              <button onClick={() => go("practice")}>Luyện tập ngay</button>
              <button className="soft" onClick={() => jump(0)}>
                Học lại
              </button>
            </div>
          )}
        </>
      )}
      {page === "practice" && (
        <Practice data={d} initial={active} reload={reload} />
      )}
      {page === "review" && (
        <>
          {[
            ["Đến hạn hôm nay", due],
            ["Chưa nhớ hoặc sai nhiều lần", weak],
            ["Tất cả từ đã học", words.filter((w) => progress.has(w.id))],
          ].map(([name, list]) => (
            <div className="panel line" key={String(name)}>
              <h3>
                {String(name)} · {list.length}
              </h3>
              <button
                disabled={!list.length}
                onClick={() => start(list as Row[])}
              >
                Ôn ngay
              </button>
            </div>
          ))}
          <div className="panel">
            <h3>Lịch ôn tiếp theo</h3>
            {d.reviews
              .slice()
              .sort((a, b) => a.due - b.due)
              .map((r) => {
                const w = words.find((w) => w.id === r.card_id);
                return (
                  w && (
                    <div className="line detail" key={r.card_id}>
                      {w.word}
                      <label>{date(r.due)}</label>
                    </div>
                  )
                );
              })}
            <p>
              Chưa nhớ sẽ ôn sau 10 phút. Các từ đã nhớ được giãn lịch theo số
              lần ôn.
            </p>
          </div>
        </>
      )}

      {page === "book" && (
        <>
          <div className="tools">
            <input
              placeholder="Tìm từ đã lưu"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <button
              disabled={!favorites.length}
              onClick={() => start(favorites)}
            >
              Ôn từ yêu thích
            </button>
          </div>
          <div className="panel stack">
            <h3>Yêu thích · {favorites.length}</h3>
            {!favorites.length && (
              <p>Nhấn trái tim trên thẻ để lưu từ vào đây.</p>
            )}
            {favorites.filter(matches).map((w) => (
              <form
                className="tools"
                key={w.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  void act("favorite", {
                    card: w.id,
                    save: true,
                    note: new FormData(e.currentTarget).get("note"),
                  });
                }}
              >
                <b>
                  {w.word} · {w.meaning}
                </b>
                <input
                  name="note"
                  placeholder="Ghi chú"
                  defaultValue={
                    d.favorites.find((f) => f.card_id === w.id)?.note
                  }
                />
                <button>Lưu</button>
                <button
                  type="button"
                  className="soft"
                  onClick={() => act("favorite", { card: w.id, save: false })}
                >
                  Bỏ lưu
                </button>
              </form>
            ))}
          </div>
          <form
            className="panel tools"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget;
              if (await act("sets", Object.fromEntries(new FormData(f))))
                f.reset();
            }}
          >
            <input
              name="name"
              required
              maxLength={100}
              placeholder="Tên bộ từ riêng"
            />
            <button>Tạo bộ từ</button>
          </form>
          {d.sets.map((set) => (
            <div key={set.id} className="panel stack">
              <div className="line">
                <h3>{set.name}</h3>
                <button
                  className="soft"
                  onClick={() =>
                    confirm("Xóa bộ và các từ bên trong?") &&
                    act("sets/" + set.id, undefined, "DELETE")
                  }
                >
                  Xóa bộ
                </button>
              </div>
              {[
                ...d.personal.filter((x) => x.set_id === set.id && matches(x)),
                {} as Row,
              ].map((w) => (
                <form
                  key={w.id || "new"}
                  className="tools"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = e.currentTarget;
                    if (
                      (await act("personal", {
                        id: w.id,
                        set_id: set.id,
                        ...Object.fromEntries(new FormData(f)),
                      })) &&
                      !w.id
                    )
                      f.reset();
                  }}
                >
                  {["word", "meaning", "note"].map((k, i) => (
                    <input
                      key={k}
                      name={k}
                      required={i < 2}
                      defaultValue={w[k]}
                      placeholder={["Từ tiếng Anh", "Nghĩa", "Ghi chú"][i]}
                    />
                  ))}
                  <button>{w.id ? "Lưu" : "Thêm từ"}</button>
                  {w.id && (
                    <>
                      <Speak word={w.word} />
                      <button
                        className="soft"
                        type="button"
                        onClick={() =>
                          confirm("Xóa từ này?") &&
                          act("personal/" + w.id, undefined, "DELETE")
                        }
                      >
                        Xóa
                      </button>
                    </>
                  )}
                </form>
              ))}
            </div>
          ))}
        </>
      )}
      {page === "stats" && (
        <>
          <Metrics
            items={[
              ["Từ đã học", d.reviews.length],
              ["Đã nhớ", known],
              ["Chưa nhớ", d.reviews.length - known],
              [
                "Tỷ lệ đúng",
                total ? Math.round((100 * scores) / total) + "%" : "—",
              ],
              [
                "Thời gian",
                Math.floor(time / 60) + " phút " + (time % 60) + " giây",
              ],
            ]}
          />
          <Chart events={d.events} />
          {result && <Details result={result} />}
          <div className="panel">
            <h3>Lịch sử kiểm tra</h3>
            {!d.history.length && <p>Chưa có bài đã nộp.</p>}
            {d.history.map((h) => (
              <div key={h.id} className="line detail">
                {date(h.finished)} · {h.title} · {modes[h.mode]}
                <button
                  className="soft"
                  onClick={async () => {
                    try {
                      show(await request("learn/results/" + h.id));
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
          <div className="panel">
            <h3>Lịch sử học</h3>
            {d.events.map((e, i) => (
              <div className="line detail" key={i}>
                {date(e.studied)} ·{" "}
                {words.find((w) => w.id === e.card_id)?.word || "Đã ẩn"}
                <label>{["Chưa nhớ", "Khó", "Đã nhớ", "Dễ"][e.quality]}</label>
              </div>
            ))}
          </div>
        </>
      )}
      {(page === "awards" || page === "profile") && (
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            const b = Object.fromEntries(new FormData(e.currentTarget));
            void act("goals", { ...b, target: Number(b.target) });
          }}
        >
          <h3>Thiết lập học tập</h3>
          <div className="tools">
            <label>
              Từ mỗi ngày
              <input
                type="number"
                min="1"
                max="100"
                required
                defaultValue={target}
                name="target"
              />
            </label>
            <label>
              Trình độ
              <select defaultValue={d.goal?.level || "A1"} name="level">
                {levels.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Biệt danh xếp hạng
              <input
                name="nickname"
                maxLength={50}
                placeholder="Để trống để ẩn"
                defaultValue={d.goal?.nickname || ""}
              />
            </label>
          </div>
          <p>
            Biệt danh và XP sẽ hiển thị trên bảng xếp hạng khi bạn nhập biệt
            danh.
          </p>
          <button>Lưu mục tiêu</button>
        </form>
      )}
      {page === "profile" && (
        <>
          <button
            onClick={() =>
              document
                .querySelector<HTMLButtonElement>(".account > button")
                ?.click()
            }
          >
            Cập nhật hồ sơ · {person.displayName}
          </button>
          <Password />
        </>
      )}
      {page === "awards" && (
        <>
          <Metrics
            items={[
              ["Điểm kinh nghiệm", d.xp + " XP"],
              ["Mỗi từ mới", d.settings.xp + " XP"],
              ["Chuỗi ngày", streak],
            ]}
          />
          <div className="tiles">
            {d.badges.map((b) => (
              <div className="panel" key={b.id}>
                <h2>{b.symbol}</h2>
                <h3>{b.name}</h3>
                <p>
                  {d.earned.some((e) => e.badge_id === b.id)
                    ? "Đã nhận"
                    : "Cần " + b.threshold + " XP"}
                </p>
              </div>
            ))}
          </div>
          <div className="panel">
            <h3>Bảng xếp hạng</h3>
            {!d.settings.ranking
              ? "Đang tạm ẩn"
              : !d.board.length
                ? "Chưa có người tham gia"
                : d.board.map((u, i) => (
                    <div className="line detail" key={u.nickname}>
                      {i + 1}. {u.nickname}
                      <b>{u.xp} XP</b>
                    </div>
                  ))}
          </div>
        </>
      )}
      {page === "feedback" && (
        <>
          <form
            className="panel stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget;
              if (await act("feedback", Object.fromEntries(new FormData(f))))
                f.reset();
            }}
          >
            <h3>Góp ý hoặc báo lỗi</h3>
            <select name="category">
              {["Góp ý", "Từ vựng", "Nghĩa", "Hình ảnh", "Phát âm"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <textarea
              required
              name="content"
              maxLength={2000}
              placeholder="Ghi tên từ, bài học và nội dung cần hỗ trợ"
            />
            <button disabled={busy}>Gửi phản hồi</button>
          </form>
          {d.feedback.map((f) => (
            <div className="panel" key={f.id}>
              <small>{statuses[f.status]}</small>
              <p>{f.content}</p>
              {f.reply && <b>Phản hồi từ quản trị viên · {f.reply}</b>}
            </div>
          ))}
        </>
      )}
      {page === "news" &&
        (!d.notices.length ? (
          <p>Chưa có thông báo.</p>
        ) : (
          d.notices.map((n) => (
            <div className="panel" key={n.id}>
              <label>{date(n.created)}</label>
              <h3>{n.title}</h3>
              <p>{n.content}</p>
            </div>
          ))
        ))}
    </div>
  );
}
