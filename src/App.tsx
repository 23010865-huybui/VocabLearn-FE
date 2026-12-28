import { Account } from "./Account";
import { type Card, loadDeck, requestDeck } from "./reviews";
import { useEffect, useState } from "react";
import "./App.css";

const ratings = [
  [false, "Chưa nhớ"],
  [true, "Đã nhớ"],
] as const;
export default function App() {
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
    <main>
      <header>
        <strong>VocabLearn</strong>
        <Account />
      </header>
      <h1>Sinh hoạt hằng ngày</h1>
      <p>Tiếng Anh · A2</p>
      {error ? (
        <section role="alert">
          Không thể đồng bộ thẻ. Hãy kiểm tra máy chủ.
          <button onClick={() => location.reload()}>Tải lại</button>
        </section>
      ) : !cards.length ? (
        <p>Đang tải thẻ…</p>
      ) : (
        <>
          <label>
            Còn {queue.length} / {cards.length} thẻ cần học
            <progress value={cards.length - queue.length} max={cards.length} />
          </label>
          {card ? (
            <section aria-live="polite">
              <small>
                {card.retry ? "ÔN LẠI" : "MỨC GHI NHỚ"} · {card.level}/5
              </small>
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
                <button onClick={() => reveal(true)}>Xem nghĩa</button>
              )}
            </section>
          ) : (
            <section>
              <h2>Đã học xong!</h2>Lần ôn tiếp theo vào{" "}
              {new Date(next).toLocaleString("vi-VN")}
            </section>
          )}
        </>
      )}
    </main>
  );
}
