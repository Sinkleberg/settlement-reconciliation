"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const modules = process.env.SETTLEMENT_NODE_MODULES ?? path.join(
  process.env.USERPROFILE, ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules",
);
const executablePath = process.env.SETTLEMENT_CHROMIUM ?? path.join(
  process.env.LOCALAPPDATA, "ms-playwright", "chromium_headless_shell-1259", "chrome-headless-shell-win64", "chrome-headless-shell.exe",
);
const { chromium } = require(path.join(modules, "playwright"));
const output = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, "evidence");
const webpage = pathToFileURL(path.join(__dirname, "report.html")).href;
const checks = [];
const requests = [];
const faults = [];

function check(name, value, expected) {
  assert.deepEqual(value, expected, name);
  checks.push(name);
}

async function open(browser, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, offline: true });
  const page = await context.newPage();
  page.on("pageerror", (error) => faults.push(error.message));
  page.on("request", (request) => {
    const uri = new URL(request.url());
    if (uri.protocol !== "file:") requests.push(uri.protocol);
  });
  await page.goto(webpage, { waitUntil: "load" });
  return { context, page };
}

async function run() {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    executablePath, headless: true,
    args: ["--disable-gpu", "--disable-background-networking", "--disable-component-update", "--no-pings"],
  });
  try {
    const desktop = await open(browser, 1440, 900);
    const page = desktop.page;
    check("default corrected view", await page.locator("#profile").inputValue(), "corrected");
    check("actual corrected KPIs", await page.locator(".metric-value").allTextContents(), ["$863.50", "$64.02", "$64.02", "0"]);
    check("bank clears by cutoff", await page.getByRole("row", { name: /Verified deposits applied/ }).locator("td").allTextContents(),
      ["-$142.50", "-$721.00"]);
    check("net pending includes signed unissued fees", await page.getByRole("row", { name: /Unissued processor activity/ }).locator("td").allTextContents(),
      ["-$3.60", "$0.00"]);
    check("specific order attribution shown", (await page.locator(".control").first().textContent())
      .includes("order 000105 instead of 000104"), true);
    check("unknown bank reference shown", (await page.locator(".control").nth(1).textContent()).includes("P-9999"), true);
    check("desktop layout fits", await page.evaluate(() => document.documentElement.scrollWidth), 1440);
    await page.screenshot({ path: path.join(output, "settlement-review.png"), animations: "disabled", scale: "device" });
    await page.selectOption("#profile", "baseline");
    check("baseline shows held cash", await page.locator(".metric-value").allTextContents(), ["$503.50", "$64.02", "$424.02", "0"]);
    check("baseline payout hold by cutoff", await page.getByRole("row", { name: /Payouts on hold/ }).locator("td").allTextContents(),
      ["$0.00", "$360.00"]);
    await desktop.context.close();

    const mobile = await open(browser, 390, 844);
    check("mobile layout fits", await mobile.page.evaluate(() => document.documentElement.scrollWidth), 390);
    check("mobile bridge visible", await mobile.page.locator("#bridge tr").count(), 9);
    await mobile.context.close();
    check("no external requests", requests, []);
    check("no JavaScript errors", faults, []);
    const png = fs.readFileSync(path.join(output, "settlement-review.png"));
    const dimensions = [png.readUInt32BE(16), png.readUInt32BE(20)];
    check("high-resolution screenshot", dimensions, [2880, 1800]);
    fs.writeFileSync(path.join(output, "browser-checks.json"), JSON.stringify({
      browser: "Chromium " + browser.version(), mode: "file:// offline --disable-gpu", dimensions, checks,
    }, null, 2) + "\n");
    console.log(checks.length + " buyer visual checks passed");
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
