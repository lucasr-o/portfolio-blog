import { expect, test } from "@playwright/test";

for (const path of ["/", "/pt/blog/"]) {
  const pt = path === "/pt/blog/";
  for (const width of [1440, 641, 640, 390, 375, 320]) {
    test(`header matches visual keyboard order on ${path} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);

      const brand = page.getByRole("link", { name: pt ? "lucas-reis — início em inglês" : "lucas-reis — home" });
      const contact = page.getByRole("link", { name: pt ? "Contato" : "Contact", exact: true });
      const primary = page.getByRole("navigation", { name: pt ? "Navegação principal" : "Primary navigation" });
      const work = primary.getByRole("link", { name: pt ? "Experiência" : "Work" });
      const blog = primary.getByRole("link", { name: "Blog" });
      const about = primary.getByRole("link", { name: pt ? "Sobre" : "About" });
      const toggle = page.getByRole("switch", { name: pt ? "Modo escuro" : "Dark mode" });

      await expect(contact).toHaveCount(1);
      await expect(work).toHaveAttribute("href", "/#work");
      await expect(blog).toHaveAttribute("href", pt ? "/pt/blog/" : /^\/blog\/?$/);
      await expect(about).toHaveAttribute("href", "/#about");
      await expect(contact).toHaveAttribute("href", "/#contact");
      await expect(toggle).toBeVisible();
      const toggleBox = await toggle.boundingBox();
      const contactBox = await contact.boundingBox();
      const track = await toggle.locator(":scope > span").boundingBox();
      const face = await contact.locator(":scope > span").boundingBox();
      const lastLink = await about.boundingBox();
      expect(toggleBox).toMatchObject({ width: 56, height: 44 });
      expect(contactBox.height).toBeGreaterThanOrEqual(44);
      expect(track.height).toBe(30);
      expect(face.height).toBe(track.height);
      expect(toggleBox.x).toBeGreaterThan(lastLink.x + lastLink.width);
      expect(Math.abs(lastLink.y - toggleBox.y)).toBeLessThanOrEqual(2);

      if (width <= 640) {
        const [brandBox, navBox] = await Promise.all([brand.boundingBox(), primary.boundingBox()]);
        expect(Math.abs((brandBox.y + brandBox.height / 2) - (contactBox.y + contactBox.height / 2))).toBeLessThanOrEqual(2);
        expect(navBox.y).toBeGreaterThan(brandBox.y + brandBox.height);
      } else {
        expect(contactBox.x).toBeGreaterThan(toggleBox.x + toggleBox.width);
        expect(face.y).toBe(track.y);
      }

      const expectedOrder = width <= 640
        ? [brand, contact, work, blog, about, toggle]
        : [brand, work, blog, about, toggle, contact];
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: pt ? "Ir para o conteúdo" : "Skip to content" })).toBeFocused();
      for (const link of expectedOrder) {
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
}

test("header reflows in reading order under extreme zoom-equivalent width", async ({ page }) => {
  await page.setViewportSize({ width: 160, height: 800 });
  await page.goto("/");

  const brand = page.getByRole("link", { name: "lucas-reis — home" });
  const contact = page.getByRole("link", { name: "Contact" });
  const primary = page.getByRole("navigation", { name: "Primary navigation" });
  const [brandBox, contactBox, navBox] = await Promise.all([
    brand.boundingBox(), contact.boundingBox(), primary.boundingBox(),
  ]);

  await expect(contact).toHaveCount(1);
  expect(contactBox.y).toBeGreaterThan(brandBox.y + brandBox.height);
  expect(navBox.y).toBeGreaterThan(contactBox.y + contactBox.height);
  const headerOverflow = await page.locator("header").evaluate((header) => header.scrollWidth - header.clientWidth);
  expect(headerOverflow).toBeLessThanOrEqual(1);
});
