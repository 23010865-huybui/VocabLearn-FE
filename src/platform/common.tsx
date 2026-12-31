import {request,day,type Row} from "./data";

import { useState } from "react";
import {
  AreaChart,
  Area,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { Volume2 } from "lucide-react";
export function Picture({
  src,
  fallback = "📘",
}: {
  src?: string;
  fallback?: string;
}) {
  const [failed, set] = useState("");
  return src?.startsWith("https://") ? (
    failed === src ? (
      fallback
    ) : (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => set(src)}
      />
    )
  ) : (
    src || fallback
  );
}
export function Speak({ word, url }: { word: string; url?: string }) {
  const [error, set] = useState(false);
  function play() {
    set(false);
    function speak() {
      if (!window.speechSynthesis) {
        set(true);
        return;
      }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(word);
      u.lang = "en-US";
      u.rate = 0.85;
      u.onerror = (e) => {
        if (!["canceled", "interrupted"].includes(e.error)) set(true);
      };
      speechSynthesis.speak(u);
    }
    if (url?.startsWith("https://")) void new Audio(url).play().catch(speak);
    else speak();
  }
  return (
    <>
      <button className="sound" aria-label="Nghe phát âm" onClick={play}>
        <Volume2 size={21} />
      </button>
      {error && (
        <p role="alert">
          Không phát được âm thanh. Hãy kiểm tra giọng tiếng Anh trên thiết bị.
        </p>
      )}
    </>
  );
}
export function Chart({ events }: { events: Row[] }) {
  const [period, set] = useState(0);
  const grouped = Array.from({ length: period === 2 ? 6 : 7 }, (_, i) => {
    const now = new Date(day() + "T00:00:00Z");
    if (period === 2) {
      now.setUTCDate(1);
      now.setUTCMonth(now.getUTCMonth() - 5 + i);
    } else
      now.setUTCDate(
        now.getUTCDate() -
          (6 - i) * (period === 1 ? 7 : 1) -
          (period === 1 ? 6 : 0),
      );
    const start = now.toISOString().slice(0, period === 2 ? 7 : 10);
    const end = day(now.getTime() + (period === 1 ? 6 : 0) * 86400000);
    return {
      label: start.split("-").slice(1).reverse().join("/"),
      count: events.filter((e) =>
        period === 2
          ? day(e.studied).startsWith(start)
          : day(e.studied) >= start && day(e.studied) <= end,
      ).length,
    };
  });
  return (
    <div className="panel">
      <div className="line">
        <h3>Lượt học</h3>
        <select
          aria-label="Khoảng thời gian"
          value={period}
          onChange={(e) => set(+e.target.value)}
        >
          {["Ngày", "Tuần", "Tháng"].map((x, i) => (
            <option key={x} value={i}>
              {x}
            </option>
          ))}
        </select>
      </div>
      <ResponsiveContainer width="100%" height={216}>
        <AreaChart data={grouped} margin={{ top: 18, right: 15, left: -25 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 5" />
          <XAxis dataKey="label" fontSize={11} />
          <YAxis allowDecimals={false} fontSize={12} />
          <Tooltip contentStyle={{ color: "#14385e" }} />
          <Area
            isAnimationActive={false}
            name="Lượt học"
            dataKey="count"
            stroke="#2771dd"
            fill="#82b9ff"
            strokeWidth={3}
            type="monotone"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function Metrics({ items }: { items: [string, string | number][] }) {
  return (
    <div className="metrics">
      {items.map(([name, value]) => (
        <div className="panel" key={name}>
          <label>{name}</label>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
export function Details({ result }: { result: Row }) {
  return (
    <div className="panel">
      <h3>
        Kết quả · {result.score}/{result.total} câu đúng
      </h3>
      {result.details.map((t: Row, i: number) => (
        <div key={i} className="detail">
          <b>
            {t.correct ? "✓" : "✕"} {t.prompt}
          </b>
          <p>
            Bạn chọn {t.answer || "—"} · Đáp án <strong>{t.solution}</strong>
          </p>
          <p>{t.explanation}</p>
        </div>
      ))}
    </div>
  );
}
export function Password() {
  const [msg, set] = useState("");
  return (
    <form
      className="panel stack"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        if (data.password !== data.confirm)
          return set("Mật khẩu nhập lại không khớp.");
        try {
          await request("auth/change-password", data);
          location.reload();
        } catch {
          set(
            "Kiểm tra mật khẩu hiện tại. Mật khẩu mới phải khác mật khẩu cũ và tối đa 72 byte.",
          );
        }
      }}
    >
      <h3>Đổi mật khẩu</h3>
      {[
        ["current", "Mật khẩu hiện tại"],
        ["password", "Mật khẩu mới"],
        ["confirm", "Nhập lại mật khẩu mới"],
      ].map(([key, title]) => (
        <label key={key}>
          {title}
          <input
            type="password"
            name={key}
            required
            minLength={8}
            autoComplete={
              key === "current" ? "current-password" : "new-password"
            }
          />
        </label>
      ))}
      <p>Đổi mật khẩu sẽ đăng xuất trên mọi thiết bị.</p>
      {msg && <p role="alert">{msg}</p>}
      <button>Đổi mật khẩu và đăng xuất</button>
    </form>
  );
}
