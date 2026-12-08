import { chromium } from "playwright";
const base = "http://localhost:3000";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
p.on("console", (m) => console.log("CONSOLE", m.type(), m.text().slice(0, 300)));
p.on("pageerror", (e) => console.log("PAGEERROR", String(e).slice(0, 300)));
p.on("response", (r) => {
  if (r.request().method() === "POST") console.log("POST", r.status(), r.url().slice(0, 80));
});
p.on("framenavigated", (f) => { if (f === p.mainFrame()) console.log("NAV", f.url()); });

async function attempt(email, password, label) {
  console.log("---", label);
  await p.goto(`${base}/login`, { waitUntil: "networkidle" });
  await p.fill("#email", email);
  await p.fill("#password", password);
  await p.click('button[type="submit"]');
  await p.waitForTimeout(4000);
  const alert = await p.locator('[role="alert"]').first().innerText().catch(() => "(none)");
  console.log("url now:", p.url());
  console.log("alert:", alert.replace(/\n/g, " ").slice(0, 200));
  await p.waitForTimeout(1500);
  console.log("alert after 1.5s:", await p.locator('[role="alert"]').first().innerText().catch(() => "(gone)"));
}

await attempt("youssef@relay.dev", "relay-demo", "correct credentials");
await attempt("youssef@relay.dev", "wrong-password", "wrong password");
await b.close();
