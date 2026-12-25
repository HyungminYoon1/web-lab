// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H16(page) {
    const numbers = () => page.locator(".project-number").allTextContents();
    const all = await numbers();
    assert.equal(all.length, 21);
    for (const n of all) {
      await page.fill("#catalog-search", n);
      assert.equal((await numbers())[0], n);
      await page.fill("#catalog-search", "#" + n);
      assert.deepEqual(await numbers(), [n]);
    }
    await page.fill("#catalog-search", "3D");
    assert((await numbers()).includes("19"));
    await page.fill("#catalog-search", "#21");
    await page.click("[data-filter=creative]");
    assert.equal((await numbers()).length, 0);
  },
  async I14(page) {
    const field = page.locator("#catalog-search");
    await field.fill("정처기");
    await page.click(".project-preview");
    const address = page.url();
    await page.goBack();
    await page.locator("dialog[open]").waitFor({state:"hidden"});
    await field.fill("클레이");
    for (const reload of [false,true]) {
      await page.goForward();
      await page.locator("dialog[open]").waitFor();
      if (reload) await page.reload();
      await page.locator("dialog[open]").waitFor();
      assert.equal(page.url(), address);
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({state:"hidden"});
      assert.equal(await field.inputValue(), "클레이");
      assert(await field.evaluate(el => document.activeElement === el));
    }
    const shared = await page.context().newPage();
    try {
      await shared.goto(address);
      await shared.locator("dialog[open]").waitFor();
      assert.equal(await shared.inputValue("#catalog-search"), "");
    } finally { await shared.close(); }
  },
};
