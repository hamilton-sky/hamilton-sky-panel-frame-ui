import { render, screen } from "@testing-library/react";
import { Calendar, Plus } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Button, EmptyState, Icon, iconSizes } from "../src/index.js";

describe("Icon", () => {
  it("is decoration by default: hidden from assistive technology, 16px", () => {
    const { container } = render(<Icon icon={Calendar} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("role")).toBeNull();
    expect(svg.getAttribute("width")).toBe(String(iconSizes.md));
    expect(svg.getAttribute("class")).toContain("pf-icon");
  });

  it("is an image named by its label when it has one", () => {
    render(<Icon icon={Calendar} label="Due date" size="lg" />);
    const img = screen.getByRole("img", { name: "Due date" });
    expect(img.getAttribute("aria-hidden")).toBeNull();
    expect(img.getAttribute("width")).toBe("20");
  });

  it("takes a size in px", () => {
    const { container } = render(<Icon icon={Calendar} size={24} />);
    expect(container.querySelector("svg")!.getAttribute("height")).toBe("24");
  });
});

describe("icons in Button and EmptyState", () => {
  it("keeps the button's name its text", () => {
    render(<Button icon={Plus}>New order</Button>);
    const button = screen.getByRole("button", { name: "New order" });
    expect(button.textContent).toBe("New order");
    expect(button.querySelector("svg.pf-icon")).not.toBeNull();
  });

  it("draws no icon without one", () => {
    render(<Button>Save</Button>);
    expect(
      screen.getByRole("button", { name: "Save" }).querySelector("svg"),
    ).toBeNull();
  });

  it("puts the empty state's icon above its h2 title", () => {
    const { container } = render(
      <EmptyState icon={Calendar} title="No bookings yet" />,
    );
    const icon = container.querySelector(".pf-empty-icon svg")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(
      screen.getByRole("heading", { level: 2, name: "No bookings yet" }),
    ).toBeTruthy();
  });
});
