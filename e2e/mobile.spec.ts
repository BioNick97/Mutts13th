import { expect, test } from "@playwright/test";

for (const width of [320, 390, 430]) {
  test(`homepage fits a ${width}px mobile viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      page: document.documentElement.scrollWidth,
    }));

    expect(dimensions.page).toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    await expect(page.getByRole("link", { name: /view cart/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /call to order/i }).first()).toBeVisible();
  });
}

test("public routes render cleanly and admin remains protected", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  for (const route of ["/", "/menu", "/location", "/about"]) {
    const response = await page.goto(route);
    expect(response?.ok(), `${route} should return a successful response`).toBe(true);
    await expect(page.locator("main")).toBeVisible();
  }

  await page.goto("/menu");
  await expect(page.getByText("$0.00")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /add/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /call to order/i })).toBeVisible();

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  expect(pageErrors).toEqual([]);
});

test("disabled ordering redirects to the menu and rejects API orders", async ({
  page,
  request,
}) => {
  await page.goto("/order");
  await expect(page).toHaveURL(/\/menu$/);

  const response = await request.post("/api/orders", {
    data: {
      customer: { name: "Test", phone: "4075550100" },
      lines: [{ itemId: "anything", quantity: 1 }],
    },
  });

  expect(response.status()).toBe(503);
  expect(await response.text()).toContain("not currently available");
});
