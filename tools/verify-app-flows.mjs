// Run from web-lab with the sibling app checkouts and a local Playwright install.
// node tools/verify-app-flows.mjs [--live] [--desktop] [--firefox|--webkit] [--links-only|--flows-only|--state-only|--recovery-only]
import { verifyRecovery } from "./recovery-flows.mjs";
import { verifyState } from "./state-flows.mjs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import { projects } from "../dist/src/projects.js";

const playwright = createRequire(process.env.PLAYWRIGHT_PACKAGE ?? resolve("../internet-security-study/package.json"))("playwright");
const has = flag => process.argv.includes("--" + flag);
const engine = has("firefox") ? "firefox" : has("webkit") ? "webkit" : "chromium";
const width = has("desktop") ? 1280 : has("wide-phone") ? 430 : 390;
const origin = "https://hyungminyoon1.github.io";
const apps = new Set(["web-lab", ...projects.map(project => project.id)]);
const browser = await playwright[engine].launch(engine === "chromium"
  ? { channel: "chrome", args: ["--mute-audio", "--enable-unsafe-swiftshader"] } : {});
const failures = [];

// Each case gets empty storage. Only fetch public static assets, even in live mode.
async function routeAsset(route) {
  const request = route.request();
  const url = new URL(request.url());
  if (["blob:", "data:"].includes(url.protocol)) return route.continue();
  const [, app, ...path] = url.pathname.split("/");
  if (url.origin !== origin || !apps.has(app) || !["GET", "HEAD"].includes(request.method())) return route.abort();
  if (has("live")) return route.continue();
  const root = resolve("..", app === "music-room" ? "score-lab" : app, "dist");
  const file = resolve(root, decodeURIComponent(path.join("/") || "index.html"));
  if (!file.startsWith(root + sep)) return route.abort();
  try {
    await route.fulfill({ path: file });
  } catch {
    await route.abort().catch(() => {});
  }
}

async function run(label, app, exercise, size = width) {
  const phone = size < 700;
  const context = await browser.newContext({
    locale: "ko-KR", viewport: { width: size, height: phone ? 844 : 900 },
    hasTouch: phone, isMobile: phone && engine !== "firefox", serviceWorkers: "block"
  });
  try {
    await context.route("**/*", routeAsset);
    const errors = [];
    context.on("page", tab => tab.on("pageerror", err => errors.push(err.message)));
    context.setDefaultTimeout(6500);
    context.setDefaultNavigationTimeout(25000);
    const page = await context.newPage();
    const response = await page.goto(origin + "/" + app);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await exercise(page);
    assert.deepEqual(errors, []);
    console.log("PASS", label);
  } catch (error) {
    failures.push(label);
    console.error("FAIL", label, error.message.slice(0, 330));
  } finally {
    await context.close();
  }
}

const button = (page, name) => page.getByRole("button", { name, exact: true });

async function practice(page) {
  const nav = route => page.locator('nav [data-route="' + route + '"]').click();
  const input = page.locator("#practice-answer");
  const variant = page.locator("#practice-variant");
  const shortcut = async () => {
    await nav("concepts");
    await page.locator("#concept-search").fill("SQL");
    await button(page, "이 개념 문제 풀기").click();
  };
  let prompts = 0;
  page.on("dialog", dialog => ++prompts < 3 ? dialog.dismiss() : dialog.accept());
  await nav("practice");
  await input.fill("작성 중인 초안");
  const original = await variant.inputValue();
  await button(page, "다른 유형").click();
  await shortcut();
  assert.equal(prompts, 2);
  assert.equal(await variant.inputValue(), original);
  assert.equal(await input.inputValue(), "작성 중인 초안");
  await shortcut();
  assert.equal(prompts, 3);
  assert.notEqual(await variant.inputValue(), original);
  assert.equal(await input.inputValue(), "");
  await input.fill("SQL 초안");
  await button(page, "문제 표시").click();
  await nav("review");
  await button(page, "문제 열기").click();
  assert.equal(prompts, 3);
  assert.equal(await input.inputValue(), "SQL 초안");
}

async function exam(page, mock) {
  const input = page.locator("#exam-answer");
  const heading = page.locator(".page-heading");
  let submission;
  page.on("dialog", dialog => {
    if (!dialog.message().includes("제출")) return dialog.accept();
    submission = dialog.message();
    return dialog.dismiss();
  });
  if (mock) await page.locator('nav [data-route="exam"]').click();
  await button(page, mock ? "모의시험 시작" : "진단평가 시작").click();
  await input.fill("123");
  assert.match(await heading.innerText(), /답안 작성 1 \/ 20/);
  assert.equal(await page.locator(".exam-map .answered").count(), 1);
  assert.ok(await input.evaluate(node => node === document.activeElement));
  await button(page, "시험 제출").click();
  assert.match(submission, /미응답 19문항/);
  await page.reload();
  assert.equal(await input.inputValue(), "123");
  await input.fill("  ");
  assert.match(await heading.innerText(), /답안 작성 0 \/ 20/);
  assert.equal(await page.locator(".exam-map .answered").count(), 0);
}

async function gallery(page) {
  const query = page.locator("#catalog-search");
  const level = page.locator("#difficulty-filter");
  const preview = page.locator("#project-dialog");
  const creative = page.locator('[data-filter="creative"]');
  await creative.click();
  await query.fill("조각");
  await level.selectOption("intro");
  await page.locator("[data-project=clay-room] .project-preview").click();
  await preview.waitFor();
  await page.goBack({ waitUntil: "commit" });
  await preview.waitFor({ state: "hidden" });
  await query.fill("그림");
  await page.goForward({ waitUntil: "commit" });
  await preview.waitFor();
  assert.match(await page.locator("#dialog-title").innerText(), /CLAY ROOM/i);
  await page.locator("#dialog-close").click();
  await preview.waitFor({ state: "hidden" });
  assert.equal(await query.inputValue(), "그림");
  assert.ok(await query.evaluate(node => node === document.activeElement));
  assert.equal(await level.inputValue(), "intro");
  assert.equal(await creative.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("[data-project] .project-preview").count(), 1);
}

async function review(page) {
  const first = page.locator(".recall-card").first();
  const choice = first.locator("button").last();
  const feedback = first.locator(".recall-feedback");
  const details = page.locator(".recall-answer").first();
  await choice.click();
  const text = await feedback.innerText();
  assert.ok(text.trim());
  await details.locator("summary").click();
  await details.getByRole("link", { name: "개념 다시 보기" }).click();
  await page.waitForURL("**/#lesson/**");
  await page.goBack({ waitUntil: "commit" });
  await page.locator("#recall-week").waitFor();
  assert.equal(await choice.getAttribute("aria-pressed"), "true");
  assert.equal(await feedback.innerText(), text);
  assert.ok(await details.evaluate(node => node.open));
  await page.locator(".recall-weeks a").nth(1).click();
  await page.locator('.recall-weeks a[aria-current=page]').filter({ hasText: "10주" }).waitFor();
  assert.equal(await page.locator('.recall-card [aria-pressed=true]').count(), 0);
  assert.equal(await page.locator(".recall-answer[open]").count(), 0);
}

async function exportMap(page) {
  const details = page.locator(".map-sharing");
  if (!await details.evaluate(node => node.open)) await details.locator("summary").click();
  await page.locator("#exportMap").click();
  return JSON.parse((await page.locator("#mapCode").inputValue()).slice(5));
}

async function undo(page) {
  const map = page.locator("#map");
  await page.locator("#clear").click();
  await map.press("ArrowRight");
  await map.press("Space");
  const edited = await exportMap(page);
  for (const id of ["sample", "clear"]) {
    await page.locator("#" + id).click();
    assert.notDeepEqual(await exportMap(page), edited);
    assert.ok(await page.locator("#undo").isEnabled(), "undo disabled after " + id);
    await page.locator("#undo").click();
    assert.deepEqual(await exportMap(page), edited);
  }
}

// Use real browser hit testing, pointer capture and coalescing, including a second finger.
async function touches(page, locator) {
  await locator.evaluate(node => node.scrollIntoView({ block: "center", inline: "nearest" }));
  const rect = await locator.boundingBox();
  const point = (id, x, y) => ({ id, x: Math.round(rect.x + rect.width * x), y: Math.round(rect.y + rect.height * y) });
  const session = await page.context().newCDPSession(page);
  const send = async (type, ...touchPoints) => {
    await session.send("Input.dispatchTouchEvent", { type, touchPoints });
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  };
  return { send, point };
}

// A secondary contact may end while the original pointer is still captured.
async function releaseOtherPointer(locator) {
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    await locator.dispatchEvent(type, { pointerId: 99, pointerType: "touch", isPrimary: false });
  }
}

async function orbit(page) {
  const seed = page.locator("#seed");
  await seed.fill("REVIEW");
  await seed.press("Enter");
  const { point, send } = await touches(page, page.locator("#space"));
  const plan = () => page.evaluate(() => ["angle", "power"].map(id => document.getElementById(id).value));
  await send("touchStart", point(1, .65, .38));
  const finger = point(1, .66, .47);
  await send("touchMove", finger);
  const expected = await plan();
  await send("touchStart", finger, point(2, .3, .6));
  await send("touchMove", finger, point(2, .27, .8));
  assert.deepEqual(await plan(), expected);
  await releaseOtherPointer(page.locator("#space"));
  await send("touchMove", point(1, .78, .32), point(2, .27, .8));
  const continued = await plan();
  assert.notDeepEqual(continued, expected);
  await send("touchEnd");
  assert.deepEqual(await plan(), continued);
  await page.reload();
  assert.deepEqual(await plan(), continued);
}

async function walls(page, extra, fast) {
  await page.locator("#clear").click();
  const { point, send } = await touches(page, page.locator("#map"));
  const [w, h] = (await page.locator("#mapSize").innerText()).match(/\d+/g).map(Number);
  const cell = (id, x, y) => point(id, (x + .5) / w, (y + .5) / h);
  let finger = cell(1, 3, 3);
  await send("touchStart", finger);
  for (let x = 3 + (fast ? 4 : 1); x <= 15; x += fast ? 4 : 1) {
    finger = cell(1, x, 3);
    await send("touchMove", finger);
  }
  if (extra) {
    await send("touchStart", finger, cell(2, 10, 8));
    await send("touchMove", finger, cell(2, 11, 8));
    await releaseOtherPointer(page.locator("#map"));
  }
  await send("touchEnd");
  const map = await exportMap(page);
  return map.tiles.flatMap((v, i) => v === -1 ? [i] : []);
}

async function stroke(page, extra) {
  const normal = await walls(page, false, false);
  assert.equal(normal.length, 13);
  assert.deepEqual(await walls(page, extra, !extra), normal);
}

async function music(page) {
  async function addNote(extra) {
    const roll = page.locator("#roll-scroll");
    const { send } = await touches(page, roll);
    const [x, y, z] = await roll.evaluate(node => {
      const grid = document.querySelector("#grid");
      const rect = node.getBoundingClientRect();
      const x = Math.round(rect.left + 105), rows = [];
      for (let y = Math.ceil(rect.top) + 59; y <= rect.bottom - 23; y += 24) {
        if ([x, x + 125].every(col => document.elementFromPoint(col, y) === grid)) rows.push(y);
      }
      return [x, rows[0], rows.at(-1)];
    });
    assert.ok(z > y);
    const prior = await page.locator("#grid .note:not(.ghost)").evaluateAll(nodes => nodes.map(n => n.dataset.id));
    const finger = { id: 1, x: x + 78, y };
    await send("touchStart", { id: 1, x, y });
    await send("touchMove", finger);
    if (extra) {
      await send("touchStart", finger, { id: 2, x: x + 125, y: z });
      await send("touchMove", finger, { id: 2, x: x + 168, y: z });
      await releaseOtherPointer(page.locator("#grid"));
      assert.equal(await page.locator("#grid .ghost").count(), 1);
    }
    await send("touchEnd");
    await page.reload();
    await page.locator("#grid .note").first().waitFor();
    const notes = await page.evaluate(ids => JSON.parse(localStorage.getItem("score-lab-project-v1"))
      .tracks[0].notes.filter(n => !ids.includes(n.id)).map(({ pitch, start, duration }) => ({ pitch, start, duration })), prior);
    assert.equal(notes.length, 1);
    return notes;
  }
  const original = await addNote(false);
  await page.evaluate(() => localStorage.removeItem("score-lab-project-v1"));
  await page.reload();
  assert.deepEqual(await addNote(true), original);
}

async function mouseStroke(page) {
  await page.locator("#clear").click();
  const map = page.locator("#map");
  await map.scrollIntoViewIfNeeded();
  const r = await map.boundingBox();
  const move = x => page.mouse.move(r.x + (x + .5) * r.width / 20, r.y + 3.5 * r.height / 12);
  await move(3);
  await page.mouse.down();
  await move(7);
  await move(11);
  await move(15);
  await page.mouse.up();
  assert.equal((await exportMap(page)).tiles.filter(v => v === -1).length, 13);
  await page.locator("#undo").click();
  assert.ok((await exportMap(page)).tiles.every(v => v === 1));
}

async function links(page) {
  const welcome = page.locator("#welcome-dialog[open]");
  if (await welcome.isVisible()) {
    await welcome.getByRole("link", { name: /WEB LAB/ }).click({ trial: true });
    await welcome.locator("#welcome-tutorial").click();
  }
  const link = page.locator('a[href="' + origin + '/web-lab/"]:visible, a[href="/web-lab/"]:visible').first();
  for (const size of [1280, 320, 390]) {
    await page.setViewportSize({ width: size, height: 844 });
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    assert.ok(await link.isVisible(), "missing gallery link at " + size);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "horizontal overflow at " + size);
    await link.click({ trial: true });
  }
  const target = await link.getAttribute("target");
  const popup = target === "_blank" ? page.waitForEvent("popup") : null;
  if (width < 700) await link.tap();
  else await link.click();
  const galleryPage = popup ? await popup : page;
  await galleryPage.locator("#catalog-search").waitFor({ timeout: 18000 });
  assert.equal(new URL(galleryPage.url()).pathname, "/web-lab/");
  if (popup) assert.ok(await galleryPage.evaluate(() => !window.opener));
}

try {
  if (!has("links-only") && !has("state-only")) await verifyRecovery(run);
  if (!has("links-only") && !has("recovery-only")) await verifyState(run);
  if (!has("links-only") && !has("state-only") && !has("recovery-only")) {
    await run("1 draft", "engineer-practice/", practice);
    if (engine === "chromium" && width < 700) {
      await run("2 note", "music-room/", music);
      await run("3 aim", "orbit-courier/", orbit);
      await run("4 second finger", "route-race/", p => stroke(p, true));
      await run("6 fast stroke", "route-race/", p => stroke(p, false));
    }
    if (width >= 700) await run("6 mouse stroke", "route-race/", mouseStroke);
    for (const mock of [false, true]) await run(mock ? "5 mock" : "5 diagnostic", "engineer-practice/", p => exam(p, mock));
    await run("7 history", "web-lab/", gallery);
    await run("9 review", "internet-security-study/#final-review", review);
    await run("10 undo", "route-race/", undo);
  }
  if (!has("flows-only") && !has("state-only") && !has("recovery-only")) {
    for (let i = 0; i < projects.length; i += 3) {
      await Promise.all(projects.slice(i, i + 3).map(({ id }) => run("8 " + id, id + "/", links, width)));
    }
  }
} finally {
  await browser.close();
}
console.log(engine, width, has("live") ? "live" : "local", "failures:", failures.length, failures.join(", "));
if (failures.length) process.exitCode = 1;
