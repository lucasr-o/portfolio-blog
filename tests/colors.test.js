import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = fs.readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");

function tokens(selector) {
  const block = css.split(selector + " {")[1].split("}")[0];
  return Object.fromEntries([...block.matchAll(/--color-([\w-]+):\s*([^;]+);/g)]
    .map(([, name, value]) => [name, value]));
}

const light = tokens(":root");
const dark = { ...light, ...tokens(':root[data-theme="dark"]') };

function channels(hex) {
  return hex.slice(1).match(/.{2}/g).map((channel) => Number.parseInt(channel, 16) / 255);
}

function overlay(background, foreground, opacity) {
  const ink = channels(foreground);
  return background.map((v, i) => v * (1 - opacity) + ink[i] * opacity);
}

function luminance(rgb) {
  const linear = rgb.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((left, right) => right - left);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

for (const [theme, colors] of Object.entries({ light, dark })) {
  const surface = channels(colors.surface);
  const grid = overlay(surface, colors.text, 0.045);
  const glow = overlay(grid, colors.glow, 0.14);
  const raised = channels(colors["surface-raised"]);

  describe(theme + " palette", () => {
    it.each(["text", "copy", "text-muted", "tertiary", "control-border", "focus"])(
      "keeps %s readable on the surface, fields and brightest glow over the grid", (name) => {
        const token = colors[name].replace(/^var\(--color-(.+)\)$/, (_, ref) => colors[ref]);
        const minimum = ["focus", "control-border"].includes(name) ? 3 : 4.5;
        for (const background of [surface, raised, glow]) {
          expect(contrast(channels(token), background)).toBeGreaterThanOrEqual(minimum);
        }
      });
  });
}

it("keeps terminal text readable", () => {
  for (const name of ["terminal-text", "terminal-muted"]) {
    expect(contrast(channels(light[name]), channels(light.terminal))).toBeGreaterThanOrEqual(4.5);
  }
});

it("keeps highlighted code legible on dark blocks", () => {
  for (const name of ["code-keyword", "code-string", "text-muted", "tertiary"]) {
    expect(contrast(channels(dark[name]), channels(dark["surface-raised"]))).toBeGreaterThanOrEqual(4.5);
  }
});
