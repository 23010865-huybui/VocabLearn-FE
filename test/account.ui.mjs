import { createRequire } from "node:module";
import { createServer } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
process.env.NODE_ENV = "test";
const requireBE = createRequire(
  new URL("../../VocabLearn-BE/package.json", import.meta.url),
);
const { NestFactory } = requireBE("@nestjs/core");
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
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  await page.goto(vite.resolvedUrls.local[0]);
  const button = (name) => page.getByRole("button", { name, exact: true });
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
    await page.locator("button[type=submit]").click();
    await button("Đăng xuất").waitFor();
  }
  await card("commute");
  await signIn(true);
  await button("Xem nghĩa").click();
  await button("Đã nhớ").click();
  await card("errand");
  await button("Đăng xuất").click();
  await card("commute");
  await page.setViewportSize({ width: 1280, height: 850 });
  await signIn(false);
  await card("errand");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
    false,
  );
  console.log("PASS registration, review, guest restoration and sign-in");
} finally {
  await browser?.close();
  await vite?.close();
  await app.close();
}
