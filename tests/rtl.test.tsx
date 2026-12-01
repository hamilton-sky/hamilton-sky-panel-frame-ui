import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tooltip } from "../src/index.js";
import { resolvePlacement } from "../src/internal/useFloatingPosition.js";

const stylesDir = join(__dirname, "..", "styles");

// Physical sides break right-to-left layouts; the stylesheets use logical properties instead.
const physicalRules: [string, RegExp][] = [
  [
    "a left or right margin, padding, border or inset",
    /\b(margin|padding|border|inset)-(left|right)\b/,
  ],
  ["a left or right offset", /(^|[\s;{])(left|right)\s*:/],
  ["text-align left or right", /text-align:\s*(left|right)\b/],
  ["float left or right", /float:\s*(left|right)\b/],
  [
    "a four-value inset, margin or padding",
    /(^|[\s;{])(inset|margin|padding):\s*[^\s;]+\s+[^\s;]+\s+[^\s;]+\s+[^\s;]+\s*;/,
  ],
];

function stylesheetFiles(): string[] {
  return [
    join(__dirname, "..", "styles.css"),
    ...readdirSync(stylesDir)
      .filter((name) => name.endsWith(".css"))
      .map((name) => join(stylesDir, name)),
  ];
}

describe("right-to-left layout", () => {
  it("keeps physical left and right out of every stylesheet", () => {
    const found: string[] = [];
    for (const file of stylesheetFiles()) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, index) => {
          // clamp(a, b, c) and other functions count as one value.
          const flat = line
            .replace(/\([^()]*\)/g, "()")
            .replace(/\([^()]*\)/g, "()");
          for (const [what, pattern] of physicalRules) {
            if (pattern.test(flat))
              found.push(`${file}:${index + 1} ${what}: ${line.trim()}`);
          }
        });
    }
    expect(found).toEqual([]);
  });

  it("turns start and end into the physical side for the text direction", () => {
    expect(resolvePlacement("start", false)).toBe("left");
    expect(resolvePlacement("end", false)).toBe("right");
    expect(resolvePlacement("start", true)).toBe("right");
    expect(resolvePlacement("end", true)).toBe("left");
    expect(resolvePlacement("top", true)).toBe("top");
  });

  it("places an end tooltip on the left of its trigger in right-to-left text", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 500,
      y: 300,
      left: 500,
      right: 540,
      top: 300,
      bottom: 330,
      width: 40,
      height: 30,
      toJSON: () => ({}),
    });
    const realStyle = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
      const style = realStyle(element);
      return new Proxy(style, {
        get: (target, key) => {
          if (key === "direction") return "rtl";
          const value = Reflect.get(target, key, target);
          return typeof value === "function" ? value.bind(target) : value;
        },
      });
    });

    render(
      <div dir="rtl">
        <Tooltip content="Fold the panel" placement="end">
          <button type="button">Panel</button>
        </Tooltip>
      </div>,
    );
    fireEvent.focus(screen.getByRole("button", { name: "Panel" }));
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip.getAttribute("data-placement")).toBe("left");
  });
});
