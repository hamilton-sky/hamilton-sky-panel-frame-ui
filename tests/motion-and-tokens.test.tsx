import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Alert,
  ConfirmDialog,
  MotionProvider,
  PageTransition,
  Pagination,
  Table,
  enterMotion,
  useMotionLevel,
  type MotionLevel,
} from "../src/index.js";

type Row = { id: string; name: string };
const rows: Row[] = [
  { id: "a", name: "Ada" },
  { id: "b", name: "Bea" },
];
const table = () => (
  <Table<Row>
    caption="People"
    columns={[{ key: "name", header: "Name" }]}
    rowKey={(row) => row.id}
    rows={rows}
  />
);

function Level() {
  return <output>{useMotionLevel()}</output>;
}

describe("MotionProvider", () => {
  it("is off without a provider, so existing apps render exactly as before", () => {
    const html = renderToStaticMarkup(
      <>
        <Level />
        {table()}
        <Alert tone="error">Nope</Alert>
        <PageTransition transitionKey="x">
          <p>page</p>
        </PageTransition>
      </>,
    );
    expect(html).toContain("<output>none</output>");
    expect(html).not.toContain("opacity");
  });

  it("passes its level down", () => {
    for (const level of ["none", "subtle", "full"] as MotionLevel[]) {
      const { unmount } = render(
        <MotionProvider level={level}>
          <Level />
        </MotionProvider>,
      );
      expect(screen.getByText(level)).toBeTruthy();
      unmount();
    }
  });

  it("starts pages, alerts and, at full, table rows transparent so they fade in", () => {
    const html = renderToStaticMarkup(
      <MotionProvider level="full">
        <PageTransition transitionKey="x">
          {table()}
          <Alert tone="error">Nope</Alert>
        </PageTransition>
      </MotionProvider>,
    );
    expect(html.match(/opacity:0/g)?.length).toBe(4);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Ada");
  });

  it("does not animate table rows at subtle", () => {
    const html = renderToStaticMarkup(
      <MotionProvider level="subtle">{table()}</MotionProvider>,
    );
    expect(html).not.toContain("opacity");
  });

  it("caps the row stagger so long tables do not wait on their tail", () => {
    expect(enterMotion("full", "item", 100)?.transition.delay).toBe(
      enterMotion("full", "item", 12)?.transition.delay,
    );
    expect(enterMotion("none", "page")).toBeNull();
  });
});

describe("theme hooks for other kits and tests", () => {
  it("gives the confirm button the attributes an app passes", () => {
    render(
      <ConfirmDialog
        confirmButtonProps={{ "data-testid": "teams-confirm-delete" }}
        confirmLabel="Delete"
        onConfirm={() => undefined}
        onOpenChange={() => undefined}
        open={false}
        title="Delete?"
      />,
    );
    expect(
      document.querySelector("[data-testid='teams-confirm-delete']")
        ?.textContent,
    ).toBe("Delete");
  });

  it("marks the pagination status for selectors that do not know its class", () => {
    render(<Pagination hasNext onPageChange={() => undefined} page={3} />);
    expect(
      document.querySelector("[data-pagination-status]")?.textContent,
    ).toContain("3");
  });

  it("scales spacing with --pf-density and ships density, shape and font presets", () => {
    const tokens = readFileSync("styles/tokens.css", "utf8");
    expect(tokens).toContain("--pf-density: 1;");
    for (const preset of [
      '[data-pf-density="compact"]',
      '[data-pf-density="spacious"]',
      '[data-pf-shape="sharp"]',
      '[data-pf-shape="pill"]',
      '[data-pf-font="serif"]',
      '[data-pf-font="mono"]',
    ])
      expect(tokens).toContain(preset);
    const table = readFileSync("styles/table.css", "utf8");
    expect(table).toContain("calc(11px * var(--pf-density, 1))");
  });
});
