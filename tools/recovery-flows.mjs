import assert from "node:assert/strict";

const button = (p, name) => p.getByRole("button", { name, exact: true });
async function tab(page, app) {
  const next = await page.context().newPage();
  await next.goto(app ? new URL("/" + app + "/", page.url()).href : page.url());
  return next;
}
async function title(page, value) {
  await page.locator("#title").fill(value);
  await page.locator("#title").press("Tab");
}

async function clay(page) {
  const count = n => page.locator("#object-count").filter({ hasText: n + " / 8" }).waitFor();
  await page.locator("#new").click();
  await page.locator("#quality").selectOption("low");
  await page.locator("#create").click();
  await page.locator("#object-count").filter({ hasText: "8,066" }).waitFor();
  await page.locator("#copy-object").click();
  await count(2);
  await title(page, "두 개의 조각");
  await page.locator("#storage-status").filter({ hasText: "자동 저장됨" }).waitFor();
  const close = async (name, dialog, key) => {
    await page.locator(name).click();
    await page.locator(dialog).evaluate(node => {
      window.closedDialog = new Promise(resolve => node.addEventListener("close", () => resolve(true), { once: true }));
    });
    if (key) await page.keyboard.press("Escape");
    else await page.locator(dialog + " [value=cancel]").click();
    await page.evaluate(() => window.closedDialog);
  };
  for (const key of [true, false]) {
    await close("#new", "#new-dialog", key);
    assert.equal(await page.locator("#title").inputValue(), "두 개의 조각");
    assert.ok(await page.locator("#undo").isEnabled());
    await count(2);
  }
  await page.locator("#add-object").click();
  await page.locator("#add-dialog [value=add]").click();
  await count(3);
  for (const key of [true, false]) {
    await close("#add-object", "#add-dialog", key);
    assert.match(await page.locator("#object-count").innerText(), /^3 \/ 8/);
  }
  const reopened = await tab(page);
  await reopened.locator("#object-count").filter({ hasText: "3 / 8" }).waitFor();
}

async function drawing(page) {
  await title(page, "원본");
  const old = await tab(page);
  await page.bringToFront();
  await page.locator("#add-layer").click();
  const canvas = await page.locator("#canvas").boundingBox();
  await page.mouse.move(canvas.x + canvas.width * .3, canvas.y + canvas.height * .3);
  await page.mouse.down();
  await page.mouse.move(canvas.x + canvas.width * .65, canvas.y + canvas.height * .6, { steps: 8 });
  await page.mouse.up();
  await title(page, "선 추가");
  const count = await page.locator("#object-count").textContent();
  assert.match(count, /3 레이어.*36 개체/);
  await old.bringToFront();
  await old.locator("#layer-name").fill("별도 작업");
  await old.locator("#layer-name").press("Tab");
  const reopened = await tab(page);
  assert.equal(await reopened.locator("#title").inputValue(), "선 추가");
  assert.equal(await reopened.locator("#object-count").textContent(), count);
  assert.match(await old.locator("#save-state").textContent(), /다른 탭|파일 저장/);
  assert.equal(await old.locator("#layer-name").inputValue(), "별도 작업");
  await old.bringToFront();
  await old.setViewportSize({width:320, height:844});
  assert.ok(await old.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  old.once("dialog", d => d.dismiss());
  await old.locator("#load-latest").click();
  assert.equal(await old.locator("#layer-name").inputValue(), "별도 작업");
  old.once("dialog", d => d.accept());
  await Promise.all([old.waitForEvent("load"), old.locator("#load-latest").click()]);
  await old.locator("#object-count").filter({hasText: "36 개체"}).waitFor();
  assert.equal(await old.locator("#title").inputValue(), "선 추가");
}

async function level(page, n) {
  await page.locator("#campaign").click();
  await page.locator('#level-list [data-level="' + n + '"]').click();
}
async function badge(page, id, label) {
  const gallery = await tab(page, "web-lab");
  await gallery.locator('[data-project="' + id + '"] .session-meta').filter({ hasText: label }).waitFor({state: "attached"});
  await gallery.close();
}
async function vault(page) {
  const old = await tab(page);
  await page.bringToFront();
  await level(page, 1);
  const board = page.locator("#board");
  for (const key of ["ArrowRight", "ArrowRight", ...Array(4).fill("ArrowUp"), "r", ...Array(18).fill("ArrowRight")]) await board.press(key);
  await page.locator("#result-title").filter({ hasText:"탈출 성공" }).waitFor();
  assert.equal(await page.locator("#campaign-count").innerText(), "1 / 15");
  await old.bringToFront();
  await old.locator("#board").press("ArrowRight");
  const reopened = await tab(page);
  assert.equal(await reopened.locator("#campaign-count").innerText(), "1 / 15");
  await level(reopened, 1);
  assert.match(await reopened.locator("#best-score").innerText(), /2490/);
  await badge(page, "echo-vault", "1/15 완료");
  await reopened.locator("#clear").click();
  await reopened.locator("#clear-confirm").click();
  await reopened.locator("#clear-dialog").waitFor({state:"hidden"});
  await old.locator("#board").press("ArrowRight");
  await reopened.reload();
  assert.equal(await reopened.locator("#campaign-count").innerText(), "0 / 15");
}

async function mirrors(page) {
  const old = await tab(page);
  const seed = async p => {
    await p.locator("#seed").fill("newtest");
    await p.locator("#apply-seed").click();
  };
  await page.bringToFront();
  await seed(page);
  for (const i of [0, 1, 2, 3]) await page.locator('[data-piece="' + i + '"]').click();
  await page.locator("#result").filter({hasText:"940점"}).waitFor();
  await old.bringToFront();
  await old.locator("#new-puzzle").click();
  const reopened = await tab(page);
  assert.ok((await reopened.locator("#recent option").allTextContents()).some(t => t.includes("newtest")));
  await seed(reopened);
  assert.equal(await reopened.locator("#best").innerText(), "940점");
  await badge(page, "light-route", "1/18 완료");
  await reopened.locator("details:has(#clear) summary").click();
  reopened.once("dialog", d => d.accept());
  await reopened.locator("#clear").click();
  await reopened.locator("#notice").filter({ hasText: "삭제했습니다" }).waitFor();
  await old.locator("#new-puzzle").click();
  await seed(reopened);
  assert.equal(await reopened.locator("#best").innerText(), "—");
}

async function contracts(page) {
  const old = await tab(page);
  const layouts = p => p.evaluate(() => JSON.parse(localStorage.getItem("parcel-panic-save-v2")).entries);
  await page.bringToFront();
  await level(page, 1);
  await page.locator("#hint").click();
  await page.locator("#board").press("ArrowRight");
  await page.locator("#board").press("Space");
  const saved = p => p.locator("#save-status").filter({ hasText: "기기에 저장됨" }).waitFor();
  await saved(page);
  const first = (await layouts(page))[1];
  assert.equal(Object.keys(first.layout).length, 6);
  assert.equal(first.assisted, true);
  await old.bringToFront();
  await level(old, 2);
  await old.locator("#board").press("Space");
  await saved(old);
  const updated = await layouts(old);
  assert.deepEqual(updated[1], first);
  assert.equal(Object.keys(updated[2].layout).length, 5);
  await old.reload();
  await level(old, 1);
  await saved(old);
  assert.deepEqual((await layouts(old))[1], first);
  // Two open copies of the same contract must never silently replace each other.
  const stale = await tab(old);
  await old.bringToFront();
  await old.locator("#board").press("ArrowRight");
  await old.locator("#board").press("Delete");
  await saved(old);
  const latest = (await layouts(old))[1];
  assert.notDeepEqual(latest, first);
  await stale.bringToFront();
  await stale.locator("#hint").click();
  await stale.locator("#save-status").filter({hasText:"다른 탭"}).waitFor();
  assert.deepEqual((await layouts(stale))[1], latest);
  await stale.locator(".save-tools summary").click();
  await stale.locator("#restore").click();
  await stale.locator("#save-status").filter({hasText:"복원됨"}).waitFor();
}

async function resume(page) {
  await level(page, 3);
  for (const key of ["ArrowRight","ArrowRight","ArrowRight","Space"]) await page.locator("#board").press(key);
  await page.reload();
  const status = await page.locator("#save-status").innerText();
  assert.match(status, /세 사람의 무게/);
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.reload();
  assert.equal(await page.locator("#save-status").innerText(), status);
  await page.locator("#resume").click();
  assert.match(await page.locator("#beat-count").innerText(), /^4 /);
  await page.locator("#board").press("Space");
  assert.match(await page.locator("#beat-count").innerText(), /^5 /);
}

async function scope(page) {
  await button(page, "오늘의 10문제 →").click();
  await page.locator(".option").first().click();
  await button(page, "정답 확인").click();
  await button(page, "다음 문제 →").click();
  await page.locator(".option").last().click();
  const selected = page.locator(".option input:checked");
  const value = await selected.inputValue();
  const active = page.locator('[data-exam][aria-pressed="true"]');
  await active.click();
  assert.equal(await page.locator(".practice-top").count(), 1);
  assert.match(await page.locator(".practice-top").innerText(), /2 \/ 10/);
  await page.locator('[data-exam][aria-pressed="false"]').click();
  await page.locator("#confirm-no").click();
  assert.equal(await selected.inputValue(), value);
  await page.locator('[data-exam][aria-pressed="false"]').click();
  await page.locator("#confirm-yes").click();
  await page.waitForURL("**/#home");
}
async function visibleTitle(node) {
  assert.ok(await node.evaluate(el => {
    const {top, bottom} = el.getBoundingClientRect();
    return el === document.activeElement && top >= 0 && bottom <= innerHeight;
  }), "new heading must be visible and focused");
}
async function questionList(page) {
  const first = page.locator(".question-list h3").first();
  const title = await first.innerText();
  await button(page, "다음 →").click();
  assert.notEqual(await first.innerText(), title);
  await visibleTitle(first);
  assert.ok(await first.evaluate(el => el.closest("article").getBoundingClientRect().top >= -1));
  await button(page, "← 이전").click();
  assert.equal(await first.innerText(), title);
  await visibleTitle(first);
}
async function examPage(page, mock) {
  page.on("dialog", dialog => dialog.accept());
  if (mock) await page.locator('nav [data-route="exam"]').click();
  await button(page, mock ? "모의시험 시작" : "진단평가 시작").click();
  const answer = page.locator("#exam-answer");
  await answer.fill("first");
  for (const step of [button(page,"다음 →"), page.locator(".exam-map button").nth(2),
    button(page,"← 이전"), page.locator(".exam-map button").first()]) {
    await step.scrollIntoViewIfNeeded();
    await step.click();
    await visibleTitle(page.locator(".page-heading h1"));
  }
  assert.equal(await answer.inputValue(), "first");
}
async function discover(page) {
  const find = async term => {
    await page.locator("#catalog-search").fill(term);
    return page.locator("#project-grid article").evaluateAll(all => all.map(n => n.dataset.project));
  };
  for (const [en, ko] of [["Java","자바"],["Python","파이썬"]]) {
    const ids = await find(en);
    assert.ok(ids.includes("engineer-practice"));
    assert.deepEqual(await find(ko), ids);
  }
  for (const [value, label] of [["intro","입문"],["advanced","심화"]]) {
    for (const category of ["all", "game"]) {
      await page.locator("[data-filter=" + category + "]").click();
      await page.locator("#difficulty-filter").selectOption(value);
      const expected = await find("");
      await page.locator("#difficulty-filter").selectOption("all");
      assert.deepEqual(await find(label), expected);
    }
  }
}

export async function verifyRecovery(run) {
  await run("clay cancel", "clay-room/", clay, 1280);
  await run("drawing conflict", "draw-desk/", drawing, 1280);
  await run("vault records", "echo-vault/", vault, 1280);
  await run("light records", "light-route/", mirrors, 1280);
  await run("parcel contracts", "parcel-panic/", contracts, 1280);
  await run("vault resume", "echo-vault/", resume);
  await run("practice scope", "internet-security-study/#practice", scope, 390);
  for (const mock of [false, true]) await run(mock ? "mock heading" : "diagnostic heading", "engineer-practice/", p => examPage(p, mock), 390);
  await run("question list", "internet-security-study/#practice", questionList, 390);
  await run("gallery aliases", "web-lab/", discover, 390);
}
