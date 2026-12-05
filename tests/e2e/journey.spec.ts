import { expect, test } from "@playwright/test";

/** End-to-end journey: loader → film → notes → finder → dawn → footer. */
test.describe("journey", () => {
  test("full journey on desktop", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    // Ignore external-resource failures: Google Fonts is fetched from
    // fonts.googleapis.com, which this VM's egress proxy cannot reach
    // (ERR_TUNNEL_CONNECTION_FAILED) — environmental, not a site bug.
    // Fallback fonts apply. Everything else must be clean.
    const siteErrors = () => consoleErrors.filter((e) => !e.includes("ERR_TUNNEL_CONNECTION_FAILED"));

    await page.goto("/");
    await expect(page.getByRole("button", { name: /enter with sound/i })).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /enter silent/i }).click();
    await expect(page.locator(".film-root")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("[data-timecode]")).toContainText("00:00");

    // Notes section (S2) — three movements, no horizontal overflow.
    await page.locator("#notes").scrollIntoViewIfNeeded();
    await expect(page.getByText("Top Notes", { exact: false }).first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);

    // Finder (S3): three answers → a result hour + WhatsApp link.
    await page.locator("#find-your-hour").scrollIntoViewIfNeeded();
    await page.getByRole("option", { name: "Morning" }).click();
    await page.getByRole("option", { name: "Wake me up" }).click();
    await page.getByRole("option", { name: "A few hours" }).click();
    await expect(page.getByText("00:15", { exact: false }).first()).toBeVisible();
    // The finder's own WhatsApp link (the header pill is `hidden` below
    // the sm breakpoint, so scope the check to the finder section).
    await expect(page.locator('#find-your-hour a[href*="wa.me/6281314565000"]')).toBeVisible();

    // Dawn finale (S4) + footer WhatsApp CTA.
    await page.locator("#dawn").scrollIntoViewIfNeeded();
    await expect(page.locator('a[href*="wa.me/6281314565000"]').last()).toBeVisible();
    expect(siteErrors()).toEqual([]);
  });

  test("mobile 375px has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /enter silent/i }).click({ timeout: 15_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  });
});
