import { expect, test } from "@playwright/test";

const key = "lucas-reis.theme";
const ptArticle = "/pt/blog/review-cwes/";
const search = "/pt/blog/?q=sysreptor";

for (const saved of [null, "dark", "unknown"]) {
  test(`uses the correct palette before hydration with preference ${saved}`, async ({ page }) => {
    const dark = saved === "dark";
    await page.emulateMedia({ colorScheme: dark ? "light" : "dark" });
    if (saved) await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [key, saved]);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && /hydration|react error/i.test(message.text())) errors.push(message.text());
    });
    // Let the inline bootstrap run, keeping the React chunks pending until paint.
    const { promise, resolve } = Promise.withResolvers();
    await page.route("**/_next/**/*.js", async (route) => {
      await promise;
      await route.continue();
    });
    await page.goto(ptArticle, { waitUntil: "commit" });
    try {
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator("html")).toHaveCSS("background-color", dark ? "rgb(21, 22, 22)" : "rgb(251, 250, 247)");
      await expect(page.locator('[role="switch"]')).toBeDisabled();
    } finally {
      resolve();
    }
    const toggle = page.getByRole("switch", { name: "Modo escuro" });
    await expect(toggle).toBeEnabled();
    await expect(toggle).toHaveAttribute("aria-checked", String(dark));
    await page.emulateMedia({ colorScheme: dark ? "dark" : "light" });
    await expect(page.locator("html")).toHaveCSS("color-scheme", dark ? "dark" : "light");
    expect(errors).toEqual([]);
  });
}

test("switches by keyboard, persists across locales and history and keeps the article intact", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(ptArticle + "#section-4-exame");
  const toggle = page.getByRole("switch");
  await expect(page.locator("#section-4-exame")).toBeInViewport();
  const article = page.locator("article");
  const before = await article.innerText();
  await toggle.evaluate((el) => el.focus({ preventScroll: true }));
  const position = await page.evaluate(() => scrollY);
  await page.keyboard.press("Space");
  await expect(toggle).toBeFocused();
  await expect(toggle).toBeChecked();
  await expect(page).toHaveURL(/#section-4-exame$/);
  expect(await page.evaluate(() => scrollY)).toBe(position);
  expect(await article.innerText()).toEqual(before);
  expect(await toggle.locator("span").evaluate((track) =>
    getComputedStyle(track, "::before").transitionProperty)).not.toContain("transform");
  await expect(article.getByRole("link", { name: "LinkedIn" })).toHaveCSS("background-color", "rgb(17, 17, 15)");
  await expect(article.getByRole("link", { name: "Enviar e-mail" })).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page.getByRole("switch", { name: "Dark mode" })).toBeChecked();
  await page.reload();
  await expect(toggle).toBeChecked();
  await page.goto("/missing-page/");
  await expect(toggle).toBeChecked();
  await toggle.press("Enter");
  await expect(toggle).not.toBeChecked();
  expect(await page.evaluate((key) => localStorage.getItem(key), key)).toBe("light");
  await page.goBack();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(toggle).not.toBeChecked();
});

test("keeps search results and the current choice when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("Blocked", "SecurityError"); } });
  });
  const requests = [];
  page.on("request", (request) => {
    if (request.url().includes("blog-search/")) requests.push(request.url());
  });
  await page.goto(search);
  const results = page.getByRole("region", { name: "Resultados da pesquisa" });
  await expect(results).toContainText("SysReptor localmente");
  const toggle = page.getByRole("switch");
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.getByRole("searchbox")).toHaveValue("sysreptor");
  await expect(results).toContainText("SysReptor localmente");
  await expect(page).toHaveURL(/\/pt\/blog\/\?q=sysreptor$/);
  expect(requests).toHaveLength(1);
});

test("switches by touch without moving the first mobile card", async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 375, height: 667 } });
  await page.goto("/pt/blog/");
  const link = page.getByRole("link", { name: "Ler artigo" });
  const toggle = page.getByRole("switch");
  await expect(toggle).toBeEnabled();
  const position = await link.boundingBox();
  await toggle.tap();
  await expect(toggle).toBeChecked();
  await expect(link).toBeInViewport({ ratio: 1 });
  expect(await link.boundingBox()).toEqual(position);
  await page.close();
});

test("offers a readable light page without a dead control when scripting is disabled", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, colorScheme: "dark" });
  await page.goto(ptArticle);
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(page.locator('[role="switch"]')).toBeHidden();
  await expect(page.getByRole("link", { name: "Enviar e-mail" })).toBeVisible();
  await page.close();
});
