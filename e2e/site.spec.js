import { expect, test } from "@playwright/test";

const postPath = "/blog/review-cwes/";

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(root.scrollWidth, document.body.scrollWidth) - root.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}

test("connects home anchors, latest writing, blog, and article navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See experience" }).click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator("#work")).toBeInViewport();

  await page.getByRole("link", { name: "Review CWES" }).click();
  await expect(page).toHaveURL(new RegExp(`${postPath}$`));
  await page.getByRole("link", { name: /Back to blog/ }).click();
  await expect(page).toHaveURL(/\/blog\/$/);

  await page.getByRole("link", { name: "Work" }).click();
  await expect(page).toHaveURL(/\/#work$/);

  await page.goto("/blog/");
  for (let press = 0; press < 7; press += 1) {
    await page.keyboard.press("Tab");
    if (await page.getByRole("link", { name: "Contact" }).evaluate((element) => element === document.activeElement)) break;
  }
  await expect(page.getByRole("link", { name: "Contact" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact")).toBeInViewport();
});

test("brand returns from the blog to the beginning of the home page", async ({ page }) => {
  await page.goto("/#contact");
  await page.getByRole("navigation", { name: "Footer navigation" }).getByRole("link", { name: "Blog" }).click();
  await page.getByRole("link", { name: "lucas-reis — home" }).click();

  await expect(page).toHaveURL(/\/#main-content$/);
  await expect(page.getByRole("heading", { name: "I find security flaws in software." })).toBeInViewport();
  await expect(page.getByText("Lucas Reis de Oliveira da Silva · São Paulo, SP")).toBeVisible();
  await expect(page.getByRole("heading", { name: "About me." })).toBeVisible();
});

test("switches between the English and Portuguese blog indexes and article versions", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/blog/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const englishSwitch = page.getByRole("navigation", { name: "Blog language" });
  await expect(englishSwitch.getByRole("link", { name: "EN" })).toHaveAttribute("aria-current", "page");
  await englishSwitch.getByRole("link", { name: "PT" }).click();
  await expect(page).toHaveURL(/\/pt\/blog\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.getByRole("heading", { level: 1, name: "Artigos." })).toBeVisible();
  await expect(page.getByRole("link", { name: "O que achei da CWES" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  const portugueseSwitch = page.getByRole("navigation", { name: "Idioma do blog" });
  await expect(portugueseSwitch.getByRole("link", { name: "PT" })).toHaveAttribute("aria-current", "page");
  await portugueseSwitch.getByRole("link", { name: "EN" }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Posts." })).toBeVisible();
  await page.goto(postPath);
  const articleSwitch = page.getByRole("navigation", { name: "Article language" });
  await expect(articleSwitch.getByRole("link", { name: "EN" })).toHaveAttribute("aria-current", "page");
  await articleSwitch.getByRole("link", { name: "PT" }).click();
  await expect(page).toHaveURL(/\/pt\/blog\/review-cwes\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "O que achei da CWES" })).toBeVisible();
});

test("offers a readable recovery path for an unknown page", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const response = await page.goto("/no-such-page/");

  expect(response.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "We couldn’t find that page." })).toBeVisible();
  await expect(page.locator("main h1")).toHaveCSS("color", "rgb(17, 17, 15)");
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse the blog" })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.setViewportSize({ width: 320, height: 760 });
  await expectNoHorizontalOverflow(page);
  await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
  await expect(page.getByRole("contentinfo")).toBeVisible();

  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

for (const viewport of [
  { label: "320px", width: 320, height: 760 },
  { label: "200% reflow equivalent", width: 640, height: 900 },
]) {
  test(`keeps all routes readable without clipping at ${viewport.label}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const route of ["/", "/blog/", postPath, "/pt/blog/", "/pt/blog/review-cwes/"]) {
      await page.goto(route);
      await expectNoHorizontalOverflow(page);
      await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
      await expect(page.getByRole("contentinfo")).toBeVisible();
    }

    await page.goto(postPath);
    const paragraphWidth = await page.locator("article p").first().evaluate((element) => element.getBoundingClientRect().width);
    expect(paragraphWidth).toBeLessThanOrEqual(720);
  });
}

test("reserves terminal space while the one-shot animation completes", async ({ page }) => {
  await page.addInitScript(() => {
    window.__layoutShiftScore = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__layoutShiftScore += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto("/");
  const terminal = page.locator("figure").first();
  await terminal.scrollIntoViewIfNeeded();
  const initialHeight = await terminal.evaluate((element) => element.getBoundingClientRect().height);
  await expect(page.getByTestId("animated-terminal-transcript")).toContainText("0 findings", { timeout: 6_000 });
  const finalHeight = await terminal.evaluate((element) => element.getBoundingClientRect().height);
  const layoutShiftScore = await page.evaluate(() => window.__layoutShiftScore);

  expect(Math.abs(finalHeight - initialHeight)).toBeLessThanOrEqual(1);
  expect(layoutShiftScore).toBeLessThan(0.1);
});

test("all sections remain sharp even before hydration", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/");
  for (const selector of ["[class*=terminalWrap]", "#work li", "#about", "#contact"]) {
    await expect(page.locator(selector).first()).toHaveCSS("filter", "none");
  }
});

test("keeps the individual article free from reveal motion", async ({ page }) => {
  await page.goto(postPath);
  await expect(page.locator("article .reveal-on-load, article .reveal-on-scroll")).toHaveCount(0);
});

test("the first post is readable without scrolling on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  for (const path of ["/pt/blog/", "/blog/"]) {
    await page.goto(path);
    await expect(page.locator("article h3")).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: /Ler artigo|Read article/ })).toBeInViewport({ ratio: 1 });
  }
});

test("fragment navigation transfers keyboard focus, including from the blog", async ({ page }) => {
  for (const [path, label, hash] of [
    ["/", "Work", "#work"], ["/", "About", "#about"], ["/", "See experience", "#work"],
    ["/", "Contact", "#contact"], ["/pt/blog/", "Contato", "#contact"],
  ]) {
    await page.goto(path);
    await page.getByRole("link", { name: label, exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(hash)).toBeFocused();
    if (hash === "#contact") {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "contato@lucas-reis.com" })).toBeFocused();
    }
  }
});

test("shows organization marks and the supplied portrait without replacing text labels", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#work img[alt='']")).toHaveCount(5);
  const logoBackgrounds = await page.locator("[class*=organizationLogoFrame], [class*=institutionLogoFrame]").evaluateAll((frames) =>
    frames.map((frame) => getComputedStyle(frame).backgroundColor),
  );
  expect(new Set(logoBackgrounds)).toEqual(new Set(["rgb(255, 255, 255)"]));
  const logoFrames = page.locator("#work [data-logo]");
  for (const frame of await logoFrames.all()) {
    await frame.scrollIntoViewIfNeeded();
    await expect(frame.locator("img")).toHaveJSProperty("complete", true);
  }
  const workLogos = await page.locator("#work [data-logo]").evaluateAll((frames) => frames.map((frame) => {
    const image = frame.querySelector("img");
    const box = frame.getBoundingClientRect();
    return {
      width: box.width,
      height: box.height,
      fit: getComputedStyle(image).objectFit,
      loaded: image.complete && image.naturalWidth > 0,
    };
  }));
  expect(workLogos).toHaveLength(5);
  expect(new Set(workLogos.map(({ width, height }) => `${width}x${height}`)).size).toBe(1);
  expect(workLogos.every(({ fit, loaded }) => fit === "contain" && loaded)).toBe(true);
  await expect(page.getByRole("img", { name: "Portrait of Lucas Reis" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Portrait of Lucas Reis" })).toHaveAttribute("src", /lucas-reis-profile\.jpeg/);
  await expect(page.getByText("Federal University of ABC", { exact: true })).toBeAttached();
  await expect(page.getByText("SENAI-SP", { exact: true })).toBeAttached();
});

test("shows the complete UFABC mark in Academic Background", async ({ page }) => {
  await page.goto("/");
  const workLogo = page.locator('#work [data-logo="ufabc"] img');
  const academicLogo = page.locator("li").filter({ hasText: "Bachelor of Computer Science" }).locator("img");
  await expect(academicLogo).toHaveAttribute("src", await workLogo.getAttribute("src"));

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await academicLogo.scrollIntoViewIfNeeded();
    await expect(academicLogo).toHaveJSProperty("complete", true);
    const image = await academicLogo.evaluate((element) => {
      const imageBox = element.getBoundingClientRect();
      const frameBox = element.parentElement.getBoundingClientRect();
      return {
        loaded: element.naturalWidth > 0,
        contained: imageBox.left >= frameBox.left && imageBox.right <= frameBox.right &&
          imageBox.top >= frameBox.top && imageBox.bottom <= frameBox.bottom,
        fit: getComputedStyle(element).objectFit,
      };
    });
    expect(image).toEqual({ loaded: true, contained: true, fit: "contain" });
  }
});

test("uses quick tactile feedback on links without changing the Contact interaction", async ({ page }) => {
  await page.goto("/");

  const workLink = page.getByRole("link", { name: "Work", exact: true });
  const contactLink = page.getByRole("link", { name: "Contact", exact: true });
  await expect(workLink).toHaveClass(/touch-feedback/);
  await expect(contactLink).not.toHaveClass(/touch-feedback/);

  const transitionDuration = await workLink.evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(transitionDuration).toContain("0.12s");
  await workLink.hover();
  await expect(workLink).toHaveCSS("color", "rgb(7, 89, 183)");
});

test("keeps credential content aligned when a date is absent", async ({ page }) => {
  await page.goto("/");
  const contentOffsets = await page.locator("ul[class*=credentialList] li").evaluateAll((rows) =>
    rows.map((row) => row.children[1].getBoundingClientRect().x),
  );

  expect(Math.max(...contentOffsets) - Math.min(...contentOffsets)).toBeLessThanOrEqual(1);
});

for (const [path, question, email, back] of [
  ["/pt/blog/", "Ficou com alguma dúvida?", "Enviar e-mail", "Voltar aos artigos em português"],
  ["/blog/", "Have any questions?", "Send email", "Back to articles in English"],
]) {
  test(`article signature, outline and locale continuity on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    await page.goto(path + "review-cwes/");
    const signature = page.locator("article footer");
    await expect(signature.getByRole("heading", { name: question })).toBeVisible();
    await expect(signature).not.toContainText("Se você está decidindo");
    const linkedin = signature.getByRole("link", { name: "LinkedIn" });
    const mail = signature.getByRole("link", { name: email });
    await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/lucas-reis-o");
    await expect(mail).toHaveAttribute("href", "mailto:contato@lucas-reis.com");
    await expect(linkedin).toHaveCSS("background-color", "rgb(17, 17, 15)");
    await expect(mail).toHaveCSS("background-color", "rgb(255, 255, 255)");
    expect((await linkedin.boundingBox()).x).toBeLessThan((await mail.boundingBox()).x);
    await expect(signature.getByRole("link", { name: back })).toHaveAttribute("href", path);
    for (const region of ["banner", "contentinfo"]) {
      await expect(page.getByRole(region).getByRole("link", { name: "Blog", exact: true })).toHaveAttribute("href", path);
    }
    const firstSection = page.locator('article nav a[href^="#"]').first();
    const hash = await firstSection.getAttribute("href");
    await firstSection.click();
    await expect(page.locator(hash)).toBeFocused();
    await expect(page.locator(hash)).toBeInViewport();
    await expectNoHorizontalOverflow(page);
  });
}
