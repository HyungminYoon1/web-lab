import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

async function secondTab(page) {
  const tab = await page.context().newPage();
  await tab.goto(page.url());
  return tab;
}

async function exported(page, selector) {
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator(selector).click()]);
  return JSON.parse(await readFile(await file.path(), "utf8"));
}

async function policies(page) {
  for (const seed of ["11", "22", "33"]) {
    await page.locator("#seed").fill(seed);
    await page.locator("#prepare").click();
    await page.locator("#applyPolicy").click();
    await page.locator("#saveCurrent").click();
    await page.locator("#savedPolicies option").filter({ hasText: "시드 " + seed }).waitFor({ state: "attached" });
  }
  const other = await secondTab(page);
  const list = other.locator("#savedPolicies");
  await list.selectOption("1");
  await page.locator("#savedPolicies").selectOption("0");
  await page.locator("#deletePolicy").click();
  await page.locator("#savedCount").filter({ hasText: "2 / 10" }).waitFor();
  await other.bringToFront();
  await other.locator("#deletePolicy").click();
  await other.locator("#status").filter({ hasText: "다시 확인" }).waitFor({ state: "attached" });
  assert.match(await list.locator("option:checked").textContent(), /시드 22/);
  await other.reload();
  const options = await list.locator("option").allTextContents();
  assert.ok(options.some(text => text.includes("시드 33")), "stale index removed policy 33");
  assert.equal(options.length, 2, "a stale delete must ask the user to review the new list");
  assert.match(await list.locator("option:checked").textContent(), /시드 22/);
  await other.locator("#deletePolicy").click();
  await other.locator("#savedCount").filter({ hasText: "1 / 10" }).waitFor();
  await other.reload();
  assert.equal(await list.locator("option").count(), 1);
  assert.match(await list.locator("option").textContent(), /시드 33/);
}

async function city(page) {
  await page.locator("#seed").fill("trialcity");
  await page.locator("#apply-seed").click();
  const turn = (tab, count) => tab.locator("#turn").filter({ hasText: count }).waitFor();
  await page.locator("#pass").click();
  await turn(page, "02");
  const other = await secondTab(page);
  assert.equal(await other.locator("#turn").innerText(), "02");
  await page.bringToFront();
  for (const next of ["03", "04", "05"]) {
    await page.locator("#pass").click();
    await turn(page, next);
  }
  assert.equal(await page.locator("#turn").innerText(), "05");
  const prompts = [];
  other.on("dialog", dialog => {
    prompts.push(dialog.message());
    return prompts.length === 1 ? dialog.dismiss() : dialog.accept();
  });
  await other.bringToFront();
  await other.locator("#pass").click();
  await other.locator("#notice").filter({ hasText: "다른 탭" }).waitFor();
  await page.reload();
  assert.equal(await page.locator("#turn").innerText(), "05");
  assert.equal(await other.locator("#turn").innerText(), "02");
  await other.locator("#pass").click();
  await other.locator("#turn").filter({ hasText: "05" }).waitFor();
  assert.equal(prompts.length, 2);
  await other.locator("#pass").click();
  await turn(other, "06");
  await other.reload();
  assert.equal(await other.locator("#turn").innerText(), "06");
}

async function wrongAnswer(page, seed) {
  await page.locator("#seed").fill(seed);
  await page.locator("#apply-seed").click();
  if (await page.locator("#answer").isVisible()) {
    await page.locator("#answer").fill("999999");
    await page.locator("#submit").click();
  } else await page.locator("#skip").click();
}

async function think(page) {
  const other = await secondTab(page);
  await wrongAnswer(page, "trialone");
  await wrongAnswer(other, "trialtwo");
  await other.locator("#xp-count").filter({ hasText: "4 XP" }).waitFor();
  await page.reload();
  const { record } = await exported(page, "#export");
  assert.equal(record.answered, 2);
  assert.equal(record.xp, 4);
  assert.deepEqual(record.mistakes.map(item => item.seed).sort(), ["trialone", "trialtwo"]);
  page.once("dialog", d => d.accept());
  await page.locator("#clear").click();
  await page.locator("#xp-count").filter({ hasText: "0 XP" }).waitFor();
  await wrongAnswer(other, "third");
  await other.locator("#xp-count").filter({ hasText: "2 XP" }).waitFor();
  await page.reload();
  const after = await exported(page, "#export");
  assert.deepEqual(after.record.mistakes.map(item => item.seed), ["third"]);
  assert.equal(after.record.answered, 1);
}

async function atlas(page) {
  const other = await secondTab(page);
  const answer = async tab => {
    await tab.locator("[data-tab=practice]").click();
    await tab.locator("#start-quiz").click();
    await tab.locator("#quiz .answer").first().click();
  };
  await answer(page);
  await answer(other);
  const count = async () => {
    await page.reload();
    await page.locator("[data-tab=notebook]").click();
    return (await exported(page, "#export-record")).answered;
  };
  assert.equal(await count(), 2);
  page.once("dialog", d => d.accept());
  await page.locator("#reset-record").click();
  await other.locator("#quiz .quiz-bottom button").last().click();
  await other.locator("#quiz .answer").first().click();
  assert.equal(await count(), 1);
}

const button = (page, name) => page.getByRole("button", { name, exact: true });

async function exam(page) {
  const difficulty = page.locator("#difficulty");
  const variant = page.locator("#seed");
  await page.locator("[data-mode=challenge]").click();
  await page.locator("#skip").click();
  await page.locator("#next").click();
  const original = await difficulty.inputValue(), seed = await variant.inputValue();
  const index = await page.locator("#question-number").textContent();
  assert.match(index, /02/);
  const answer = page.locator("#answer");
  if (await answer.isVisible()) await answer.fill("32");
  let count = 0;
  page.on("dialog", d => ++count === 1 ? d.dismiss() : d.accept());
  await difficulty.selectOption("1");
  assert.equal(count, 1);
  assert.equal(await difficulty.inputValue(), original);
  assert.equal(await variant.inputValue(), seed);
  assert.equal(await page.locator("#question-number").textContent(), index);
  if (await answer.isVisible()) assert.equal(await answer.inputValue(), "32");
  await difficulty.selectOption("1");
  assert.equal(count, 2);
  assert.equal(await difficulty.inputValue(), "1");
  assert.match(await page.locator("#question-number").textContent(), /01/);
}

async function notebook(page) {
  const type = page.getByLabel("문제 유형", { exact: true });
  const level = page.getByLabel("문제 단계", { exact: true });
  const fields = page.locator(".problem-fields input");
  const prompt = page.locator(".problem-prompt");
  const memo = page.locator(".problem-notebook textarea");
  await button(page, "문제 풀기").click();
  await fields.first().fill("1/3");
  await fields.last().fill("1/4");
  await page.locator(".problem-notebook summary").click();
  await memo.fill("중간 계산");
  const start = await prompt.textContent();
  let count = 0;
  page.on("dialog", d => ++count === 5 ? d.accept() : d.dismiss());
  await type.selectOption({ index: 1 });
  assert.equal(await type.inputValue(), "mix");
  await level.selectOption("0");
  assert.equal(await level.inputValue(), "1");
  await button(page, "새 문제").click();
  await button(page, "개념 학습").click();
  await button(page, "이 개념의 새 문제").click();
  await button(page, "문제 풀기").click();
  assert.equal(count, 4);
  assert.equal(await prompt.textContent(), start);
  assert.equal(await fields.first().inputValue(), "1/3");
  assert.equal(await fields.last().inputValue(), "1/4");
  assert.equal(await memo.inputValue(), "중간 계산");
  await type.selectOption({ index: 1 });
  assert.equal(count, 5);
  assert.equal(await fields.first().inputValue(), "");
  assert.equal(await memo.inputValue(), "");
}

async function challenge(page) {
  await page.locator("#applyPolicy").click();
  await page.locator("#advance").click();
  const status = () => page.locator("#budget,#activePolicy,#policyLog").allTextContents();
  const before = await status();
  assert.ok(await page.locator("#saveCurrent").isEnabled());
  await page.locator("#challengeMode").click();
  assert.deepEqual(await status(), before);
  assert.ok(await page.locator("#saveCurrent").isEnabled());
  await page.locator("#prepare").click();
  assert.ok(await page.locator("#saveCurrent").isDisabled());
}

async function lesson(page) {
  const title = page.locator(".study-article h2");
  for (const [label, expected] of [["다음 개념 →", "조건부 확률과 베이즈"], ["← 이전", "평균과 분산"]]) {
    await button(page, label).click();
    assert.equal(await title.innerText(), expected);
    assert.ok(await title.evaluate(h => {
      const box = h.getBoundingClientRect();
      return h === document.activeElement && box.top >= 0 && box.bottom <= innerHeight;
    }), "the new title must be visible and focused");
  }
}

const results = page => page.locator("#project-grid article").evaluateAll(items => items.map(n => n.dataset.project));
async function categories(page) {
  const query = page.locator("#catalog-search");
  for (const [id, label] of [["creative", "창작"], ["game", "게임"], ["learning", "학습"], ["experiment", "실험"]]) {
    await query.fill("");
    await page.locator("[data-filter=" + id + "]").click();
    const expected = await results(page);
    assert.ok(expected.length > 0);
    await query.fill(label);
    assert.deepEqual(await results(page), expected);
    await page.locator("[data-filter=all]").click();
    assert.deepEqual(await results(page), expected);
  }
}

async function titles(page) {
  for (const [term, first] of [["정보처리기사", "engineer-practice"], ["그림판", "draw-desk"], ["그리기", "draw-desk"], ["조형", "clay-room"]]) {
    await page.locator("#catalog-search").fill(term);
    assert.equal((await results(page))[0], first);
  }
}

async function parallelAnswers(page, app) {
  const tabs = [page, await secondTab(page)];
  const atlas = app === "element-atlas";
  for (const [i, tab] of tabs.entries()) {
    if (atlas) {
      await tab.locator("[data-tab=practice]").click();
      await tab.locator("#start-quiz").click();
    } else {
      await tab.locator("#seed").fill("overlap" + i);
      await tab.locator("#apply-seed").click();
    }
  }
  await Promise.all(tabs.map(tab => tab.locator(atlas ? "#quiz .answer" : "#skip").first().click()));
  for (const tab of tabs) {
    if (atlas) await tab.locator("[data-tab=notebook]").click();
    const counter = tab.locator(atlas ? "#record-stats strong" : "#xp-count").first();
    await counter.filter({ hasText: atlas ? /^2$/ : /^4 XP$/ }).waitFor({ state: "attached" });
  }
  await page.reload();
  if (atlas) await page.locator("[data-tab=notebook]").click();
  const result = await exported(page, atlas ? "#export-record" : "#export");
  assert.equal((atlas ? result : result.record).answered, 2);
}

export async function verifyState(run) {
  await run("policy selection across tabs", "traffic-lab/", policies);
  await run("stale city turn", "pocket-city/", city);
  await run("concurrent mistake records", "think-forge/", think);
  await run("concurrent element records", "element-atlas/", atlas);
  for (const id of ["element-atlas", "think-forge"]) {
    await run("overlapping submissions " + id, id + "/", page => parallelAnswers(page, id));
  }
  await run("exam switch", "think-forge/", exam);
  await run("draft answers and scratch", "data-mirage/", notebook);
  await run("active traffic mode", "traffic-lab/", challenge);
  await run("lesson focus", "data-mirage/", lesson);
  await run("category search", "web-lab/", categories);
  await run("title priority and aliases", "web-lab/", titles);
}
