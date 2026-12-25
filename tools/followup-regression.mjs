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
  async F08(page) {
    const field=page.locator("#catalog-search"), level=page.locator("#difficulty-filter");
    const game=page.locator("[data-filter=game]"), cards=page.locator(".project-preview");
    await game.click();
    await level.selectOption("intro");
    await field.fill("입문");
    const match=await cards.first().getAttribute("aria-label");
    assert.equal(await cards.count(),4);
    await cards.first().click();
    const url = page.url();
    assert.ok(!decodeURI(url).includes("입문"));
    await page.reload();
    await page.locator("#dialog-close").click();
    await page.locator("#project-dialog").waitFor({state:"hidden"});
    assert.equal(await field.inputValue(), "입문");
    assert.equal(await level.inputValue(), "intro");
    assert.equal(await game.getAttribute("aria-pressed"), "true");
    assert.equal(await cards.count(),4);
    assert.equal(await page.locator(":focus").getAttribute("aria-label"),match);
    await page.goForward();
    await page.locator("#dialog-close").press("Escape");
    await page.locator("#project-dialog").waitFor({state:"hidden"});
    assert.equal(await cards.count(),4);
    const direct=await page.context().newPage();
    await direct.goto(url);
    await direct.locator("#dialog-close").click();
    assert.equal(await direct.locator(".project-preview").count(),21);
  },
  async G11(page) {
    const search = page.locator("#catalog-search");
    for (const [term,slug] of [["진도","engineer-practice"],["진도","internet-security-study"],
        ["자격증","engineer-practice"],["클레이","clay-room"],["찰흙","clay-room"]]) {
      await search.fill(term);
      assert.equal(await page.locator('[data-project="'+slug+'"]').count(),1,term);
    }
    await page.locator('[data-filter="learning"]').click();
    assert.equal(await page.locator("[data-project]").count(),0);
  },
};
