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
};
