import { useState, useEffect, useRef } from "react";
import {request,modes,type Row,type Data} from "./data";
import {Details,Speak} from "./common";
export function Practice({
  data,
  initial,
  reload,
}: {
  data: Data;
  initial: string;
  reload: () => Promise<void>;
}) {
  const [lesson, setLesson] = useState(initial || data.lessons[0]?.id),
    [mode, setMode] = useState("meaning"),
    [quiz, setQuiz] = useState(""),
    [run, setRun] = useState<Row>(),
    [index, setIndex] = useState(0),
    [answers, answer] = useState<string[]>([]),
    [left, setLeft] = useState(0),
    [result, show] = useState<Row>(),
    [error, fail] = useState(""),
    [pending, lock] = useState(false);
  const quizzes = data.quizzes.filter((x) => x.lesson_id === lesson);
  const task = run?.tasks[index],
    custom = quizzes.find((x) => x.id === quiz) || quizzes[0];
  const deadline = useRef(0);
  async function start() {
    lock(true);
    fail("");
    try {
      const r = await request("learn/start", {
        mode,
        lesson,
        quiz: mode === "custom" ? custom?.id : "",
      });
      show(undefined);
      setRun(r);
      deadline.current = Date.now() + r.seconds * 1000;
      setLeft(r.seconds);
      answer(r.tasks.map(() => ""));
      setIndex(0);
    } catch {
      fail("Bài này chưa có câu phù hợp. Chọn bài hoặc dạng khác.");
    } finally {
      lock(false);
    }
  }
  async function submit() {
    if (!run || pending) return;
    lock(true);
    fail("");
    try {
      const r = await request("learn/submit", { id: run.id, answers });
      show(r);
      setRun(undefined);
      await reload();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    if (!run) return;
    const timer = setInterval(
      () =>
        setLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))),
      500,
    );
    return () => clearInterval(timer);
  }, [run]);
  const send = useRef(submit);
  useEffect(() => {
    send.current = submit;
  });
  useEffect(() => {
    if (run && left === 0) void send.current();
  }, [left, run]);
  function change(v: string, i = index) {
    answer((arr) => arr.map((old, k) => (k === i ? v : old)));
  }
  return (
    <div className="stack">
      {error && <p role="alert">{error}</p>}
      {result ? (
        <>
          <div className="line">
            <button onClick={start} disabled={pending}>
              Làm lại
            </button>
            <button className="soft" onClick={() => show(undefined)}>
              Chọn bài khác
            </button>
          </div>
          <Details result={result} />
        </>
      ) : !run ? (
        <div className="panel stack">
          <h3>Chọn bài luyện tập</h3>
          <select
            aria-label="Bài học"
            value={lesson}
            onChange={(e) => setLesson(e.target.value)}
          >
            {data.lessons.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
          <div className="tiles">
            {Object.entries(modes).map(([k, v], i) => (
              <button
                className={mode === k ? "" : "soft"}
                key={k}
                onClick={() => setMode(k)}
              >
                {["🇻🇳", "🔤", "✍️", "🎧", "🧩", "📋"][i]} {v}
              </button>
            ))}
          </div>
          {mode === "custom" &&
            (custom ? (
              <>
                <select
                  aria-label="Đề kiểm tra"
                  value={custom.id}
                  onChange={(e) => setQuiz(e.target.value)}
                >
                  {quizzes.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.title} · {x.difficulty}
                    </option>
                  ))}
                </select>
                <p>
                  Tối đa {custom.amount} câu · {custom.seconds} giây
                </p>
              </>
            ) : (
              <p>Bài này chưa có đề của quản trị viên.</p>
            ))}
          <button
            disabled={pending || !lesson || (mode === "custom" && !custom)}
            onClick={start}
          >
            Bắt đầu làm bài
          </button>
        </div>
      ) : (
        <div className="panel stack">
          <div className="line">
            <b>
              {modes[mode]} · {answers.filter(Boolean).length}/{answers.length}
            </b>
            <b>
              ⏱ {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </b>
          </div>
          <progress
            value={answers.filter(Boolean).length}
            max={answers.length}
          />
          {mode === "match" ? (
            run.tasks.map((t: Row, i: number) => (
              <label className="line" key={i}>
                {t.prompt}
                <select
                  value={answers[i]}
                  onChange={(e) => change(e.target.value, i)}
                >
                  <option value="">Ghép nghĩa</option>
                  {t.options.map((o: string) => (
                    <option
                      disabled={answers.includes(o) && answers[i] !== o}
                      key={o}
                    >
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            ))
          ) : (
            <>
              <h3>
                Câu {index + 1} · {task.prompt}
              </h3>
              {task.audio && <Speak word={task.audio} />}
              {task.options.length ? (
                task.options.map((o: string) => (
                  <button
                    key={o}
                    className={answers[index] === o ? "" : "soft"}
                    onClick={() => change(o)}
                  >
                    {o}
                  </button>
                ))
              ) : (
                <input
                  placeholder="Nhập đáp án"
                  value={answers[index]}
                  maxLength={512}
                  onChange={(e) => change(e.target.value)}
                />
              )}
              <div className="line">
                <button
                  className="soft"
                  disabled={!index}
                  onClick={() => setIndex(index - 1)}
                >
                  Câu trước
                </button>
                {index < answers.length - 1 && (
                  <button onClick={() => setIndex(index + 1)}>Câu tiếp</button>
                )}
              </div>
            </>
          )}
          <button
            disabled={pending}
            onClick={() => {
              if (
                answers.every(Boolean) ||
                confirm("Còn câu chưa trả lời. Nộp bài ngay?")
              )
                void submit();
            }}
          >
            Nộp bài
          </button>
        </div>
      )}
    </div>
  );
}
