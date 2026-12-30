import assert from "node:assert/strict";

// Check the paper itself, leaving the preview's navigation links alone.
export async function checkPrintLinks(page) {
  assert.equal(await page.locator(".paper .ability-copy").count(), 0);
  for (const media of ["screen", "print"]) {
    await page.emulateMedia({ media });
    assert.equal(
      await page.getByRole("contentinfo").isVisible(),
      media === "screen",
    );
    const styled = await page.locator(".paper a").evaluateAll((links) =>
      links
        .filter((link) => {
          const style = getComputedStyle(link);
          return (
            style.color !== getComputedStyle(link.parentElement).color ||
            style.textDecorationLine !== "none" ||
            getComputedStyle(link, "::after").content.includes(
              link.getAttribute("href"),
            )
          );
        })
        .map((link) => link.outerHTML),
    );
    assert.deepEqual(styled, [], media + " rule links on " + page.url());
  }
  await page.emulateMedia({ media: null });
}
