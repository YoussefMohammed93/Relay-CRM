import { chromium } from "playwright";
const base = "http://localhost:3000";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
p.on("console", (m) => console.log("CONSOLE", m.type(), m.text().slice(0, 200)));
p.on("framenavigated", (f) => { if (f === p.mainFrame()) console.log("NAV", f.url()); });
await p.goto(`${base}/login`, { waitUntil: "networkidle" });
await p.click('text=Use the demo account');
await p.click('button[type="submit"]');
for (const t of [500, 1500, 4000]) {
  await p.waitForTimeout(t);
  const alert = await p.locator('[role="alert"]').first().innerText().catch(() => "(gone)");
  console.log(`after ${t}ms -> url=${p.url()} alert=${alert.replace(/\n/g," ").slice(0,160)}`);
}
await b.close();
