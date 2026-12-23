// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N10(page) {
    await page.setViewportSize({width:320,height:568});
    const dialog = page.locator("dialog[open]");
    await page.locator("[data-project=engineer-practice] .project-preview").click();
    assert.ok(await dialog.evaluate(el => { el.scrollTop = el.scrollHeight; return el.scrollTop > 0; }));
    await page.locator("#dialog-close").click();
    await dialog.waitFor({state:"hidden"});
    const next = page.locator("[data-project=clay-room] .project-preview");
    await next.click();
    await dialog.waitFor();
    await page.waitForTimeout(250);
    assert.equal(await dialog.evaluate(el => el.scrollTop), 0);
    await page.keyboard.press("Escape");
    await dialog.waitFor({state:"hidden"});
    assert.ok(await next.evaluate(el => document.activeElement === el));
  },
  async N14(page) {
    const search = page.locator("#catalog-search");
    const filter = page.locator("#difficulty-filter");
    const results = () => page.locator("[data-project]").evaluateAll(nodes => nodes.map(n => n.dataset.project));
    for (const [key, label] of [["intro","입문부터"],["advanced","심화부터"]]) {
      await search.fill("");
      await filter.selectOption(key);
      const expected = await results();
      assert.ok(expected.length);
      await filter.selectOption("all");
      await search.fill(label);
      assert.deepEqual(await results(), expected);
    }
  },
};
