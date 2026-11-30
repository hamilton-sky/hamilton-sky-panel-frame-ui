import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, Table, type TableColumn } from "../src/index.js";

type Item = { id: string; name: string; stock: number; active: boolean };

const columns: TableColumn<Item>[] = [
  { key: "name", header: "Name" },
  { key: "stock", header: "Stock", align: "end" },
  { key: "active", header: "Active" },
];

describe("Table", () => {
  it("renders a named table with column headers and one row per item", () => {
    render(
      <Table
        caption="Inventory"
        columns={columns}
        rows={[
          { id: "1", name: "Bolt", stock: 4, active: true },
          { id: "2", name: "Nut", stock: 0, active: false },
        ]}
        rowKey={(row) => row.id}
      />,
    );

    const table = screen.getByRole("table", { name: "Inventory" });
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual([
      "Name",
      "Stock",
      "Active",
    ]);
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);
    expect(
      within(rows[1])
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["Bolt", "4", "Yes"]);
    expect(within(rows[2]).getAllByRole("cell")[2].textContent).toBe("No");
    expect(headers[1].getAttribute("data-align")).toBe("end");
  });

  it("uses custom cells and shows the empty message when there are no rows", () => {
    const { rerender } = render(
      <Table
        caption="Inventory"
        hideCaption
        columns={[
          ...columns,
          {
            key: "actions",
            header: "Actions",
            cell: (row) => <button type="button">Edit {row.name}</button>,
          },
        ]}
        rows={[{ id: "1", name: "Bolt", stock: 4, active: true }]}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.getByRole("button", { name: "Edit Bolt" })).toBeTruthy();
    expect(screen.getByText("Inventory").className).toBe("pf-visually-hidden");

    rerender(
      <Table
        caption="Inventory"
        columns={columns}
        rows={[]}
        rowKey={(row: Item) => row.id}
        empty="No items yet."
      />,
    );
    const cell = screen.getByRole("cell", { name: "No items yet." });
    expect(cell.getAttribute("colspan")).toBe("3");
  });
});

describe("Checkbox", () => {
  it("is labelled, toggles, and reports changes", () => {
    const onChange = vi.fn();
    render(<Checkbox label="Done" name="done" onChange={onChange} />);
    const box = screen.getByRole("checkbox", {
      name: "Done",
    }) as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("links hint and error text and marks the box invalid", () => {
    render(
      <Checkbox
        label="Agree"
        hint="Required to continue"
        error="Please agree"
      />,
    );
    const box = screen.getByRole("checkbox", { name: "Agree" });
    expect(box.getAttribute("aria-invalid")).toBe("true");
    const describedBy = box.getAttribute("aria-describedby")?.split(" ") ?? [];
    const texts = describedBy.map(
      (id) => document.getElementById(id)?.textContent,
    );
    expect(texts).toEqual(["Required to continue", "Please agree"]);
  });
});
