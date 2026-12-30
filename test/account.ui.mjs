import { createRequire } from "node:module";
import { createServer } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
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
  resetLink = "#reset=" + token;
};
const { AppModule } = requireBE("./dist/app.module.js");
const app = await NestFactory.create(AppModule, {
  logger: false,
  abortOnError: false,
});
let vite, browser;
try {
  await app.listen(0, "127.0.0.1");
  vite = await createServer({
    server: {
      host: "127.0.0.1",
      port: 0,
      proxy: { "/api": await app.getUrl() },
    },
  });
  await vite.listen();
  browser = await chromium.launch({ channel: "msedge", headless: true });
  const desktop = { width: 1920, height: 1080 };
  const page = await browser.newPage({ viewport: desktop });
  page.setDefaultTimeout(8000);
  await page.goto(vite.resolvedUrls.local[0]);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const capture = async (name) => {
    if (!process.env.CAPTURE_AUTH) return;
    await page.evaluate(() => document.fonts.ready);
    const shot = (folder) =>
      page.screenshot({
        path: "docs/auth/" + folder + "/" + name + ".png",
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
  await signIn(true);
  await button("Sửa hồ sơ").click();
  await page.locator("[name=profileName]").fill("Minh Anh");
  await capture("02-profile");
  await button("Lưu thay đổi").click();
  await page.locator(".account").getByText("Minh Anh").waitFor();
  assert.equal(
    (
      await page.request.get(new URL("/api/admin/users", page.url()).href)
    ).status(),
    403,
  );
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
  assert.equal((await duplicate).status(), 409);
  await page.getByText("Email này đã được đăng ký.").waitFor();
  await capture("07-duplicate-email");
  await page.locator(".switch").click();
  await button("Đóng").click();
  console.log("PASS duplicate display name");
  await signIn(false);
  await card("errand");
  await page.locator(".account").getByText("Minh Anh").waitFor();
  await capture("04-learner");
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
  await button("Xem lại").waitFor();
  assert.deepEqual(await deck(), saved);
  console.log("PASS review list, retry, replay and saved schedule");
  await button("Đăng xuất").click();
  await card("commute");
  await button("Đăng nhập").click();
  await button("Quên mật khẩu?").click();
  await page.locator("[name=email]").fill("demo@example.test");
  await button("Gửi liên kết").click();
  await page.getByText(/Nếu email đã đăng ký/).waitFor();
  assert.ok(resetLink);
  await page.goto(vite.resolvedUrls.local[0] + "?test=reset" + resetLink);
  await page.locator("[name=password]").fill("replacement-only");
  await page.locator("[name=confirm]").fill("mismatch-only");
  await button("Lưu mật khẩu mới").click();
  await page.getByText(/chưa khớp/).waitFor();
  await page.locator("[name=confirm]").fill("replacement-only");
  await button("Lưu mật khẩu mới").click();
  await page.getByText(/Đã đặt lại mật khẩu/).waitFor();
  assert.equal(new URL(page.url()).hash, "");
  console.log("PASS forgot and reset password");
  const { Database } = requireBE("./dist/database/database.module.js");
  await app
    .get(Database)
    .run("UPDATE users SET role='admin' WHERE email=?", ["demo@example.test"]);
  await page.locator("[name=email]").fill("demo@example.test");
  await page.locator("[name=password]").fill("replacement-only");
  await page.locator("button[type=submit]").click();
  await page.getByRole("heading", { name: "Tổng quan", exact: true }).waitFor();
  await capture("05-admin");
  await button("Chủ đề").click();
  await button("+ Thêm chủ đề").click();
  await page.getByLabel("Tên chủ đề").fill("Du lịch");
  await button("Lưu").click();
  await page.getByText("Du lịch", { exact: true }).waitFor();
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
