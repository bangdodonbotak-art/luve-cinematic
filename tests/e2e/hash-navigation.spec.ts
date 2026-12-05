import { expect, test } from "@playwright/test";

/** Hash deep-links snap the film to the act and keep the hash in the URL. */
test.describe("hash navigation", () => {
  test("deep-link #04-00-woody lands on the Woody act", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto("/#04-00-woody");
    await page.getByRole("button", { name: /enter silent/i }).click({ timeout: 15_000 });
    // Timecode HUD shows the snapped act time.
    await expect(page.locator("[data-timecode]")).toContainText("04:00", { timeout: 15_000 });
    expect(page.url()).toContain("#04-00-woody");
    expect(errors).toEqual([]);
  });

  test("unknown hash does not break the film", async ({ page }) => {
    await page.goto("/#not-an-act");
    await page.getByRole("button", { name: /enter silent/i }).click({ timeout: 15_000 });
    await expect(page.locator("[data-timecode]")).toBeVisible({ timeout: 15_000 });
  });
});
