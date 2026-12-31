import { createRequire } from "node:module";
import { createServer } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const output = process.env.AUTH_OUTPUT || "docs/auth";
process.env.NODE_ENV = "test";
delete process.env.SMTP_HOST;
delete process.env.FRONTEND_URL;
const requireBE = createRequire(
  new URL("../../VocabLearn-BE/package.json", import.meta.url),
);
const { NestFactory } = requireBE("@nestjs/core");
let resetLink;
const mail = requireBE("./dist/modules/auth/reset-mail.js");
mail.resetDelivery = () => async (_email, token) => {
  resetLink = mail.resetLink(token);
};
const { AppModule } = requireBE("./dist/app.module.js");
const app = await NestFactory.create(AppModule, {
  logger: false,
  abortOnError: false,
});
let vite, browser;
try {
  await app.listen(0, "127.0.0.1");
  await requireBE("./dist/database/catalog.js").seedCatalog(
    app.get(requireBE("./dist/database/database.module.js").Database),
  );
  vite = await createServer({
    server: {
      host: "127.0.0.1",
      port: 0,
      proxy: { "/api": await app.getUrl() },
    },
  });
  await vite.listen();
  process.env.FRONTEND_URL = vite.resolvedUrls.local[0];
  process.env.PORT = new URL(await app.getUrl()).port;
  browser = await chromium.launch({ channel: "msedge", headless: true });
  const desktop = { width: 1920, height: 1080 };
  const page = await browser.newPage({ viewport: desktop });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto(vite.resolvedUrls.local[0]);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const capture = async (name) => {
    if (!process.env.CAPTURE_AUTH) return;
    await page.evaluate(() => document.fonts.ready);
    const shot = (folder) =>
      page.screenshot({
        path: output + "/" + folder + "/" + name + ".png",
        animations: "disabled",
      });
    await shot("desktop");
    if (name === "01-register" || name === "02-profile") {
      await page.setViewportSize({ width: 390, height: 844 });
      await shot("mobile");
      await page.setViewportSize(desktop);
    }
  };
  const card = (word) =>
    page.getByRole("heading", { name: word, exact: true }).waitFor();
  async function signIn(register) {
    await button("Đăng nhập").click();
    if (register) {
      await page.locator(".switch").click();
      await page.locator("[name=displayName]").fill("Học viên");
    }
    await page.locator("[name=email]").fill("demo@example.test");
    await page.locator("[name=password]").fill("sample-only-pass");
    await capture(register ? "01-register" : "03-login");
    await page.locator("button[type=submit]").click();
    await button("Đăng xuất").waitFor();
  }
  await card("commute");
  const logo = await page.locator(".brand svg").screenshot();
  await signIn(true);
  await button("Sửa hồ sơ").click();
  await page.locator("[name=profileName]").fill("Minh Anh");

  await page.locator("[name=birthDate]").fill("2004-02-29");
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: logo });
  await button("Xóa ảnh").waitFor();

  await page.locator("[name=phone]").fill("0900000000");
  await page.locator("[name=gender]").selectOption("female");
  await page.locator("[name=hometown]").fill("Hà Nội");
  await capture("02-profile");
  await button("Lưu thay đổi").click();
  await page
    .locator(".account > strong")
    .filter({ hasText: "Minh Anh" })
    .waitFor();
  const { Database } = requireBE("./dist/database/database.module.js");
  const [student] = await app.get(Database).rows(
    "SELECT password_hash, role FROM users WHERE email=?", ["demo@example.test"],
  );
  assert.equal(student.role, "user");
  const matches = await requireBE("bcryptjs").compare("sample-only-pass", student.password_hash);
  assert.equal(matches, true);
  const denied = await page.request.get(new URL("/api/admin/users", page.url()).href);
  assert.equal(denied.status(), 403);
  await button("Bắt đầu học").click();
  await button("Lật thẻ").click();
  await button("Yêu thích").click();
  await page.locator('[aria-label="Yêu thích"][aria-pressed=true]').waitFor();
  await capture("08-flashcard");
  await button("Đã nhớ").click();
  await button("Lật thẻ").waitFor();
  await button("Trang chủ").click();
  await button("Tiếp tục học").waitFor();

  await capture("09-home");
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.getByText("Gợi ý dành cho bạn").waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    if (process.env.CAPTURE_AUTH)
      await page.screenshot({
        path: output + "/mobile/home-" + width + ".png",
        fullPage: true,
        animations: "disabled",
      });
  }
  await page.setViewportSize(desktop);
  await button("Chuyển giao diện").click();
  await button("Chủ đề").click();
  await page.getByPlaceholder("Tìm chủ đề, từ hoặc nghĩa…").fill("family");
  await button("Học Gia đình").waitFor();
  await capture("10-topics");
  await button("Chuyển giao diện").click();
  await button("Luyện tập").click();
  await page.getByLabel("Bài học", { exact: true }).selectOption("unit-0");
  await button("Bắt đầu làm bài").click();
  await button("Câu tiếp").waitFor();
  await capture("11-practice");
  for (let i = 0; i < 10; i++) {
    await page.locator(".workspace .panel > button").first().click();
    if (i < 9) await button("Câu tiếp").click();
  }
  await button("Nộp bài").click();
  await button("Làm lại").waitFor();
  await capture("12-result");
  await button("Sổ tay").click();
  await page.getByPlaceholder("Tên bộ từ riêng").fill("Từ riêng");
  await button("Tạo bộ từ").click();
  await page.getByPlaceholder("Từ tiếng Anh").fill("lake");
  await page.getByPlaceholder("Nghĩa", { exact: true }).fill("hồ");
  await button("Thêm từ").click();
  await button("Xóa").waitFor();
  await button("Góp ý").click();
  await page.locator("textarea").fill("Kiểm tra nghĩa từ lake");
  await button("Gửi phản hồi").click();
  await page.getByText("Chờ xử lý").waitFor();
  await button("Thống kê").click();
  await page.getByText("Lịch sử kiểm tra").waitFor();
  await capture("13-stats");
  await button("Trang chủ").click();
  await button("Bộ thẻ mẫu").click();
  await button("Xem nghĩa").click();
  await button("Đã nhớ").click();
  await card("errand");
  await button("Đăng xuất").click();
  await card("commute");
  await button("Đăng nhập").waitFor();
  assert.equal(
    (
      await page.request
        .get(new URL("/api/auth/me", page.url()).href)
        .then((r) => r.json())
    ).user,
    null,
  );
  await capture("06-logout");
  await button("Đăng nhập").click();
  await page.locator(".switch").click();
  await page.locator("[name=displayName]").fill("  MINH   ANH ");
  await page.locator("[name=email]").fill("another@example.test");
  await page.locator("[name=password]").fill("sample-only-pass");
  await page.locator("button[type=submit]").click();
  await page.getByText(/Tên hiển thị này đã được sử dụng/).waitFor();
  assert.equal(
    await page.locator("[name=email]").inputValue(),
    "another@example.test",
  );
  await page.locator("[name=displayName]").fill("Học viên mới");
  await page.locator("[name=email]").fill("DEMO@example.test");
  const duplicate = page.waitForResponse((r) =>
    r.url().endsWith("/api/auth/register"),
  );
  await page.locator("button[type=submit]").click();
  const conflict = await duplicate;
  assert.equal(conflict.status(), 409);
  if (process.env.CAPTURE_AUTH) {
    const report = await browser.newPage({ viewport: { width: 1100, height: 720 } });
    await report.setContent(`<style>body{background:#102339;color:#f0f6ff;margin:54px;font:20px Segoe UI}h1{font-size:32px}pre{font:21px/1.6 Consolas;color:#98f1d0;white-space:pre-wrap}</style>
      <h1>VocabLearn · Sprint 2</h1>Edge · SQLite · Kiểm tra tài khoản thử nghiệm<pre></pre>`);
    const lines = [
      "users.password_hash     " + student.password_hash.slice(0, 7) + "… (đã ẩn)",
      "bcrypt.compare          " + matches,
      "POST /api/auth/register " + conflict.status() + " " + conflict.statusText() + " (email trùng)",
      "GET /api/admin/users    " + denied.status() + " " + denied.statusText() + " (role=" + student.role + ")",
    ];
    if (process.env.JEST_LOG)
      lines.push("", "Backend · npm run test:e2e -- --runInBand", readFileSync(process.env.JEST_LOG, "utf8"));
    await report.locator("pre").evaluate((el, data) => el.textContent = data, lines.join("\n"));
    await report.screenshot({ path: output + "/desktop/acceptance.png", fullPage: true });
    await report.close();
  }
  await page.getByText("Email này đã được đăng ký.").waitFor();
  await capture("07-duplicate-email");
  await page.locator(".switch").click();
  await button("Đóng").click();
  console.log("PASS duplicate display name");
  await signIn(false);
  await button("Bộ thẻ mẫu").click();
  await card("errand");
  await page
    .locator(".account > strong")
    .filter({ hasText: "Minh Anh" })
    .waitFor();

  await page.locator(".account > canvas").waitFor();
  await capture("04-learner");
  await button("Sửa hồ sơ").click();
  assert.equal(
    await page.locator("[name=birthDate]").inputValue(),
    "2004-02-29",
  );

  for (const [key, value] of Object.entries({
    phone: "0900000000",
    gender: "female",
    hometown: "Hà Nội",
  }))
    assert.equal(await page.locator("[name=" + key + "]").inputValue(), value);
  await page.locator("[name=phone]").fill("");
  await page.locator("[name=gender]").selectOption("");
  await page.locator("[name=hometown]").fill("");
  await button("Xóa ảnh").click();
  await page.locator("[name=birthDate]").fill("");
  await button("Lưu thay đổi").click();
  await page.locator(".account > canvas").waitFor({ state: "detached" });
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await card("errand");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  async function remember() {
    await button("Xem nghĩa").click();
    await button("Đã nhớ").click();
  }
  for (let i = 0; i < 5; i++) await remember();
  await button("Xem lại").click();
  assert.equal(await page.locator("#learned-words li").count(), 6);
  const deck = async () =>
    (await page.request.get(new URL("/api/cards", page.url()).href)).json();
  const saved = await deck();
  await button("Thu gọn").click();
  await button("Học lại").click();
  await button("Xem nghĩa").click();
  await button("Chưa nhớ").click();
  for (let i = 0; i < 5; i++) await remember();
  await card(saved[0].word);
  await remember();
  await button("Xem lại").waitFor();
  await button("Học lại").click();
  await button("Kết thúc học lại").click();
  await page.reload();
  await button("Bộ thẻ mẫu").click();
  await button("Xem lại").waitFor();
  assert.deepEqual(await deck(), saved);
  console.log("PASS review list, retry, replay and saved schedule");
  await button("Đăng xuất").click();
  await card("commute");
  await button("Đăng nhập").click();
  await button("Quên mật khẩu?").click();
  await page.locator("[name=email]").fill("demo@example.test");
  await button("Gửi link đặt lại mật khẩu").click();
  await page.getByText(/Nếu email đã đăng ký/).waitFor();
  assert.ok(resetLink);
  assert.equal(new URL(resetLink).pathname, "/api/auth/reset-password");
  await page.goto(resetLink);
  await page.getByRole("heading", { name: "Đặt lại mật khẩu" }).waitFor();
  assert.equal(new URL(page.url()).hash, "");
  await page.locator("[name=password]").fill("replacement-only");
  await page.locator("[name=confirm]").fill("mismatch-only");
  await button("Đặt lại mật khẩu").click();
  await page.getByText(/chưa khớp/).waitFor();
  await page.locator("[name=confirm]").fill("replacement-only");
  await button("Đặt lại mật khẩu").click();
  await page.getByText(/Đã đặt lại mật khẩu/).waitFor();
  assert.equal(new URL(page.url()).hash, "");
  console.log("PASS forgot and reset password");
  await app
    .get(Database)
    .run("UPDATE users SET role='admin' WHERE email=?", ["demo@example.test"]);
  await page.locator("[name=email]").fill("demo@example.test");
  await page.locator("[name=password]").fill("replacement-only");
  await page.locator("button[type=submit]").click();
  await page.getByRole("heading", { name: "Tổng quan", exact: true }).waitFor();
  await page.getByText("Chủ đề học nhiều").waitFor();
  await capture("05-admin");
  await button("Sửa hồ sơ").click();
  await page.locator("[name=birthDate]").fill("1999-08-15");
  await button("Lưu thay đổi").click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await button("Sửa hồ sơ").click();
  assert.equal(
    await page.locator("[name=birthDate]").inputValue(),
    "1999-08-15",
  );
  await button("Đóng hồ sơ").click();
  await button("Chủ đề").click();
  await button("+ Thêm chủ đề").click();
  await page.getByLabel("Tên chủ đề").fill("Ẩm thực mới");
  await button("Lưu").click();
  await page.locator("input[type=search]").fill("Ẩm thực mới");
  await page.getByText("Ẩm thực mới", { exact: true }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await button("Tài khoản").click();
  await page.getByText("demo@example.test", { exact: false }).waitFor();
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  await button("Đăng xuất").click();
  await card("commute");
  console.log("PASS admin dashboard, create topic, mobile accounts and logout");
  console.log("PASS registration, review, guest restoration and sign-in");
} finally {
  await browser?.close();
  await vite?.close();
  await app.close();
}
