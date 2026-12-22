// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R06(page) {
    const card = page.locator('[data-project="sense-lab"]');
    assert.match(await card.locator(".session-meta").innerText(), /0\s*\/\s*6/);
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("Storage disabled", "SecurityError"); }
      });
    });
    await page.reload();
    assert.doesNotMatch(await card.locator(".session-meta").innerText(), /0\s*\/\s*6/);
    await card.locator(".project-preview").click();
    assert.doesNotMatch(await page.locator("#dialog-session").innerText(), /0\s*\/\s*6/);
  },
  async R10(page) {
    const results = async query => {
      await page.locator("#catalog-search").fill(query);
      return page.locator("[data-project]").evaluateAll(cards => cards.map(card => card.dataset.project).sort());
    };
    const games = await results("입문 게임");
    assert.equal(games.length, 4);
    assert.deepEqual(await results("게임 입문"), games);
    assert.equal((await results("창작 입문")).length, 3);
    assert.deepEqual(await results("정처기"), ["engineer-practice"]);
  },
  async R15(page) {
    const search = page.locator("#catalog-search");
    await search.fill("작곡실");
    const top = await page.evaluate(() => scrollY);
    await search.dispatchEvent("keydown", { key: "Enter", isComposing: true });
    assert.equal(await page.evaluate(() => scrollY), top);
    await search.press("Enter");
    assert.equal(await page.locator("[data-project]").count(), 1);
    assert.ok(await page.locator("[data-project]").first().evaluate(el => {
      const box = el.getBoundingClientRect();
      return box.top >= 0 && box.top + 100 < innerHeight;
    }));
  },
};
