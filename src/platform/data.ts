import { apiFetch } from "../api";
export type Person = {
  id: string;
  displayName: string;
  role: "admin" | "user";
  email: string;
};
export type Row = Record<string, any>;
export type Data = Record<string, Row[]> & {
  goal?: Row;
  settings: Row;
  xp: number;
};
export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const statuses = ["Chờ xử lý", "Đang xử lý", "Đã xử lý"];
export const modes: Record<string, string> = {
  meaning: "Chọn nghĩa",
  reverse: "Chọn từ",
  fill: "Điền từ",
  listen: "Nghe viết",
  match: "Ghép cặp",
  custom: "Bài kiểm tra",
};
export const day = (time = Date.now()) =>
  new Date(Number(time) + 25200000).toISOString().slice(0, 10);
export const date = (time: number) =>
  new Date(Number(time)).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export async function request(path: string, body?: unknown, method?: string) {
  const r = await apiFetch("/api/" + path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok)
    throw new Error(
      (
        {
          400: "Kiểm tra dữ liệu nhập hoặc nội dung bài học.",
          401: "Phiên đăng nhập hết hạn. Đăng nhập lại để tiếp tục.",
          403: "Bạn không có quyền thực hiện thao tác này.",
          409: "Dữ liệu bị trùng hoặc đang được sử dụng.",
          429: "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
        } as Record<number, string>
      )[r.status] || "Không thể kết nối với máy chủ.",
    );
  return r.status === 204 ? {} : r.json();
}
