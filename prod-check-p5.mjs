import { chromium } from "playwright";
const BASE = "https://relay-crm-eta.vercel.app";
const READ_ONLY = /signed in to the demo account/i;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const log = (...a) => console.log(...a);

async function signIn(page, email, password) {
  await page.goto(BASE + "/login", { waitUntil: "domcontentloaded" });
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await page.waitForURL("**/dashboard", { timeout: 45000 });
}

// 1. the demo account, on production
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto(BASE + "/login", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /use the demo account/i }).click();
  log("demo button filled:", await page.inputValue("#email"));
  await page.getByRole("button", { name: /^sign in$/i }).click();
  await page.waitForURL("**/dashboard", { timeout: 45000 });
  log("demo signed in, url:", page.url(), "| title:", await page.title());
  log("dashboard shows records:", await page.getByText(/Helios|Verity|Northwind/).first().isVisible());
  const robots = await page.getAttribute('meta[name="robots"]', "content");
  log("dashboard robots:", robots);
  await page.goto(BASE + "/tasks", { waitUntil: "domcontentloaded" });
  const newTask = page.getByRole("button", { name: /new task/i }).first();
  log("New task control enabled:", await newTask.isEnabled());
  await newTask.click();
  await page.fill("#task-dialog-title", "Production check, should not be created");
  await page.getByRole("button", { name: /^create task$/i }).click();
  let message = "";
  for (let i = 0; i < 60 && !message; i++) {
    const texts = await page.evaluate(() => Array.from(document.querySelectorAll("[data-sonner-toast], [role=alert]")).map((n) => n.textContent ?? ""));
    message = texts.find((t) => READ_ONLY.test(t)) ?? "";
    if (!message) await page.waitForTimeout(250);
  }
  log("write refused:", JSON.stringify(message));
  await context.close();
}

// 2. the owner account
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  try {
    await signIn(page, "youssef@relay.dev", "relay-owner");
    log("owner signed in, url:", page.url());
    await page.goto(BASE + "/deals", { waitUntil: "domcontentloaded" });
    log("owner deals page title:", await page.title(), "| deals visible:", await page.getByText(/Helios: fleet ops rollout/).first().isVisible());
    await page.goto(BASE + "/settings", { waitUntil: "domcontentloaded" });
    log("owner settings shows the workspace name:", await page.inputValue("#workspace-name"));
    log("owner Save workspace enabled:", await page.getByRole("button", { name: /^save workspace$/i }).isEnabled());
  } catch (error) {
    log("owner sign-in FAILED:", error.message.split("\n")[0]);
    const alert = await page.locator("[role=alert]").first().textContent().catch(() => null);
    log("page said:", JSON.stringify(alert));
  }
  await context.close();
}
await browser.close();
