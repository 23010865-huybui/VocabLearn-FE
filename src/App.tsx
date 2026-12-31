import { lazy, Suspense } from "react";
import type { Person } from "./platform/data";
const Platform = lazy(() => import("./platform/Platform"));
import { Account } from "./Account";
import { type Card, loadDeck, requestDeck } from "./reviews";
import { useEffect, useState } from "react";
import "./App.css";
import "./Studio.css";

const ratings = [
  [false, "Chưa nhớ"],
  [true, "Đã nhớ"],
] as const;
function CompletedLesson({ cards, next }: { cards: Card[]; next: number }) {
  const [list, setList] = useState(false);
  const [practice, setPractice] = useState<Card[]>([]);
  const [visible, setVisible] = useState(false);
  const current = practice[0];
  if (current) {
    return (
      <>
        <label>
          Học lại · Còn {practice.length} / {cards.length} thẻ
          <progress value={cards.length - practice.length} max={cards.length} />
        </label>
        <section aria-live="polite">
          <small>Luyện thêm · Giữ nguyên lịch ôn</small>
          <h2 lang="en">{current.word}</h2>
          {visible ? (
            <>
              <b>{current.meaning}</b>
              <p lang="en">{current.example}</p>
              <div>
                {ratings.map(([remembered, label]) => (
                  <button
                    key={label}
                    onClick={() => {
                      const rest = practice.slice(1);
                      setPractice(remembered ? rest : [...rest, current]);
                      setVisible(false);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button onClick={() => setVisible(true)}>Xem nghĩa</button>
          )}
          <button
            className="leave-practice"
            onClick={() => {
              setPractice([]);
              setVisible(false);
            }}
          >
            Kết thúc học lại
          </button>
        </section>
      </>
    );
  }
  return (
    <section className="completed">
      <small>
        Hoàn thành {cards.length} / {cards.length} thẻ
      </small>
      <h2>{list ? "Từ đã học" : "Đã học xong!"}</h2>
      <p>Lần ôn tiếp theo vào {new Date(next).toLocaleString("vi-VN")}</p>
      <div>
        <button
          aria-expanded={list}
          aria-controls="learned-words"
          onClick={() => setList(!list)}
        >
          {list ? "Thu gọn" : "Xem lại"}
        </button>
        <button
          onClick={() => {
            setList(false);
            setPractice(cards);
          }}
        >
          Học lại
        </button>
      </div>
      <p>Học lại không thay đổi mức ghi nhớ hay lịch ôn.</p>
      <ol id="learned-words" hidden={!list}>
        {cards.map((item) => (
          <li key={item.word}>
            <b lang="en">{item.word}</b> — {item.meaning}
            <p lang="en">{item.example}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function App() {
  const [person, identity] = useState<Person | null>(null);
  const [admin, setAdmin] = useState<boolean>();
  return (
    <main className={person ? "platform-shell" : undefined}>
      <header>
        <strong className="brand">
          <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
            <rect width="40" height="40" rx="12" fill="#106351" />
            <path fill="#fff" d="M7 10q8 0 12 5v16q-4-5-12-5z" />
            <path fill="#c7ed94" d="M33 10q-8 0-12 5v16q4-5 12-5z" />
          </svg>
          VocabLearn
        </strong>
        <Account onRole={setAdmin} onIdentity={identity} />
      </header>
      {admin === undefined ? (
        <p>Đang tải…</p>
      ) : person ? (
        <Suspense fallback={<p>Đang mở lớp học…</p>}>
          <Platform person={person} sample={<Study />} />
        </Suspense>
      ) : (
        <Study />
      )}
    </main>
  );
}
function Study() {
  const [cards, setCards] = useState<Card[]>([]);
  const [shown, reveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let active = true;
    loadDeck()
      .then((data) => {
        if (active) setCards(data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const queue = cards.filter((c) => c.ready);
  const card = queue[0];
  const next = Math.min(...cards.map((c) => c.due));
  useEffect(() => {
    if (card || !Number.isFinite(next)) return;
    const timer = setTimeout(
      () => {
        loadDeck()
          .then((data) => {
            setCards(data);
            setNow(Date.now());
          })
          .catch(() => setError(true));
      },
      Math.min(86400000, Math.max(1000, next - Date.now())),
    );
    return () => clearTimeout(timer);
  }, [card, next, now]);
  async function rate(correct: boolean) {
    setBusy(true);
    try {
      setCards(await requestDeck(card, correct));
      reveal(false);
      setNow(Date.now());
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="studio">
        <aside className="lesson-cover">
          <small>Tiếng Anh · A2</small>
          <h1>Sinh hoạt hằng ngày</h1>
          {cards.length > 0 && !error && (
            <label>
              <strong>Tiến độ bài học</strong>
              <output>
                {cards.length - queue.length}/{cards.length} thẻ
              </output>
              <progress
                value={cards.length - queue.length}
                max={cards.length}
              />
            </label>
          )}
          <svg className="scenery" viewBox="0 0 400 232" aria-hidden="true">
            <circle cx="278" cy="88" r="63" fill="#ffcf7a" />
            <path d="M0 138Q92 44 224 132T400 78V232H0" fill="#6bb5a0" />
            <path d="M0 132L54 93l50 39v72H0" fill="#f8dcb2" />
            <path
              d="M-10 138L54 84l62 51"
              fill="none"
              stroke="#e58257"
              strokeWidth="13"
            />
            <path d="M32 141h18v30H32zm33 0h18v30H65z" fill="#235c54" />
            <path d="M90 176Q210 124 400 159V232H90" fill="#b8da89" />
            {[120, 155, 350, 382].map((x, i) => (
              <g key={x} transform={`translate(${x} ${i % 2 ? 25 : 5})`}>
                <ellipse
                  cy="118"
                  rx="22"
                  ry="63"
                  fill={i % 2 ? "#246e60" : "#3f9480"}
                />
                <path
                  d="M0 99v86m0-48-11-14"
                  stroke="#124d47"
                  strokeWidth="4"
                />
              </g>
            ))}
            <path d="M0 180Q163 156 400 186V232H0" fill="#438d69" />
            <path d="M0 210Q174 173 400 201V232H0" fill="#124d47" />
            <g transform="translate(183 124)">
              <rect width="136" height="63" rx="15" fill="#ffe9c9" />
              <path d="M0 34h136v19q0 10-10 10H10Q0 63 0 53Z" fill="#ee8759" />
              {[9, 39, 69, 99].map((x) => (
                <rect
                  key={x}
                  x={x}
                  y="9"
                  width="26"
                  height="23"
                  rx="4"
                  fill="#205952"
                />
              ))}
              {[26, 108].map((x) => (
                <circle
                  key={x}
                  cx={x}
                  cy="62"
                  r="10"
                  stroke="#123f3a"
                  strokeWidth="7"
                  fill="#ffedcb"
                />
              ))}
            </g>
            <path
              d="M33 46q8-3 13 5 3-9 13-9m12-18q8-3 13 5 3-9 13-9"
              stroke="#bde6c1"
              strokeWidth="3"
              fill="none"
            />
          </svg>
        </aside>
        <div className="study-stage">
          {error ? (
            <section role="alert">
              Không thể đồng bộ thẻ. Hãy kiểm tra máy chủ.
              <button onClick={() => location.reload()}>Tải lại</button>
            </section>
          ) : !cards.length ? (
            <p>Đang tải thẻ…</p>
          ) : !card ? (
            <CompletedLesson cards={cards} next={next} />
          ) : (
            <>
              <section className="word-card" aria-live="polite">
                <div className="card-meta">
                  <strong>
                    <svg
                      aria-hidden="true"
                      width="23"
                      height="23"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="6" y="6" width="15" height="14" rx="3" />
                      <path d="M3 16V6Q3 3 6 3H17M10 11h7m-7 4h4" />
                    </svg>
                    Flashcard
                  </strong>
                  <small>
                    {card.retry ? "Ôn lại" : "Mức ghi nhớ"}{" "}
                    <i aria-hidden="true" className="memory-dots">
                      {Array.from({ length: 5 }, (_, i) => (
                        <em
                          key={i}
                          className={i < card.level ? "filled" : ""}
                        />
                      ))}
                    </i>{" "}
                    {card.level}/5
                  </small>
                </div>
                <h2 lang="en">{card.word}</h2>
                {shown ? (
                  <>
                    <b>{card.meaning}</b>
                    {card.retry && (
                      <p>
                        Lần này chỉ luyện lại. Lịch ôn ngày mai vẫn giữ nguyên.
                      </p>
                    )}
                    <p lang="en">{card.example}</p>
                    <div>
                      {ratings.map(([score, label]) => (
                        <button
                          key={label}
                          disabled={busy}
                          onClick={() => rate(score)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p>Thử nhớ nghĩa của từ trước khi lật thẻ.</p>
                    <button onClick={() => reveal(true)}>
                      Xem nghĩa <i aria-hidden="true">→</i>
                    </button>
                  </>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
