import { Admin } from "./Admin";
import { Account } from "./Account";
import { type Card, loadDeck, requestDeck } from "./reviews";
import { useEffect, useState } from "react";
import "./App.css";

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
  const [admin, setAdmin] = useState<boolean>();
  return (
    <main className={admin ? "admin-shell" : undefined}>
      <header>
        <strong>VocabLearn</strong>
        <Account onRole={setAdmin} />
      </header>
      {admin === undefined ? <p>Đang tải…</p> : admin ? <Admin /> : <Study />}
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
      <h1>Sinh hoạt hằng ngày</h1>
      <p>Tiếng Anh · A2</p>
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
          <label>
            Còn {queue.length} / {cards.length} thẻ cần học
            <progress value={cards.length - queue.length} max={cards.length} />
          </label>
          <section aria-live="polite">
            <small>
              {card.retry ? "ÔN LẠI" : "MỨC GHI NHỚ"} · {card.level}/5
            </small>
            <h2 lang="en">{card.word}</h2>
            {shown ? (
              <>
                <b>{card.meaning}</b>
                {card.retry && (
                  <p>Lần này chỉ luyện lại. Lịch ôn ngày mai vẫn giữ nguyên.</p>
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
              <button onClick={() => reveal(true)}>Xem nghĩa</button>
            )}
          </section>
        </>
      )}
    </>
  );
}
