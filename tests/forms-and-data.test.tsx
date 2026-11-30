import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  DescriptionList,
  FilterBar,
  Form,
  Pagination,
  TextArea,
  TextField,
} from "../src/index.js";

describe("TextArea", () => {
  it("is a labelled multi-line field that shows its error", () => {
    render(<TextArea label="Body" name="body" error="Body is required" />);
    const box = screen.getByRole("textbox", { name: /^Body/ });
    expect(box.tagName).toBe("TEXTAREA");
    expect(box.getAttribute("aria-invalid")).toBe("true");
    const describedBy = box.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toBe(
      "Body is required",
    );
  });
});

describe("DescriptionList", () => {
  it("pairs each label with its value", () => {
    render(
      <DescriptionList
        items={[
          { label: "SKU", value: "BOLT-1" },
          { label: "Stock", value: 4 },
        ]}
      />,
    );
    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    const values = screen.getAllByRole("definition").map((d) => d.textContent);
    expect(terms).toEqual(["SKU", "Stock"]);
    expect(values).toEqual(["BOLT-1", "4"]);
  });
});

describe("Pagination", () => {
  it("disables Previous on the first page and moves forward", () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />);
    const nav = screen.getByRole("navigation", { name: "Pagination" });
    expect(within(nav).getByText("Page 1 of 3")).toBeTruthy();
    expect(
      (
        within(nav).getByRole("button", {
          name: "Previous",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    fireEvent.click(within(nav).getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("uses hasNext when the page count is unknown", () => {
    const { rerender } = render(
      <Pagination page={2} hasNext onPageChange={() => {}} />,
    );
    expect(
      (screen.getByRole("button", { name: "Next" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
    rerender(<Pagination page={2} hasNext={false} onPageChange={() => {}} />);
    expect(
      (screen.getByRole("button", { name: "Next" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(screen.getByText("Page 2")).toBeTruthy();
  });
});

describe("Form", () => {
  it("shows a form-level error above the fields and submits", () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    );
    render(
      <Form
        aria-label="New item"
        error="SKU already exists"
        onSubmit={onSubmit}
        actions={<Button type="submit">Save</Button>}
      >
        <TextField label="SKU" name="sku" />
      </Form>,
    );
    const form = screen.getByRole("form", { name: "New item" });
    expect(within(form).getByRole("alert").textContent).toBe(
      "SKU already exists",
    );
    fireEvent.click(within(form).getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("marks itself busy while a request is in flight", () => {
    render(
      <Form aria-label="Edit" busy>
        <TextField label="Name" />
      </Form>,
    );
    expect(
      screen.getByRole("form", { name: "Edit" }).getAttribute("aria-busy"),
    ).toBe("true");
  });
});

describe("FilterBar", () => {
  it("is a named search region holding its fields and actions", () => {
    render(
      <FilterBar
        label="Filter items"
        actions={<Button type="submit">Apply</Button>}
      >
        <TextField label="Name contains" name="q" />
      </FilterBar>,
    );
    // <search> has the implicit "search" role in browsers; jsdom does not map it yet.
    const region = document.querySelector("search") as HTMLElement;
    expect(region.getAttribute("aria-label")).toBe("Filter items");
    expect(
      within(region).getByRole("textbox", { name: "Name contains" }),
    ).toBeTruthy();
    expect(within(region).getByRole("button", { name: "Apply" })).toBeTruthy();
  });
});
