import type { HTMLAttributes, Key, ReactNode } from "react";

export type TableColumn<Row> = {
  /** Stable id for the column. Also the default property read from each row. */
  key: string;
  header: ReactNode;
  /** Renders the cell. Defaults to `String(row[key] ?? "")`. */
  cell?: (row: Row) => ReactNode;
  align?: "start" | "end";
};

export type TableProps<Row> = Omit<
  HTMLAttributes<HTMLTableElement>,
  "children"
> & {
  columns: TableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => Key;
  /** Accessible name for the table. Shown above it unless `hideCaption` is set. */
  caption: string;
  hideCaption?: boolean;
  /** Shown in a single full-width row when `rows` is empty. */
  empty?: ReactNode;
};

function defaultCell<Row>(row: Row, key: string): ReactNode {
  const value = (row as Record<string, unknown>)[key];
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export function Table<Row>({
  columns,
  rows,
  rowKey,
  caption,
  hideCaption = false,
  empty = "Nothing here yet.",
  className = "",
  ...tableProps
}: TableProps<Row>) {
  return (
    <div className="pf-table-wrap">
      <table className={`pf-table ${className}`.trim()} {...tableProps}>
        <caption
          className={hideCaption ? "pf-visually-hidden" : "pf-table-caption"}
        >
          {caption}
        </caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                data-align={column.align ?? "start"}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr className="pf-table-empty">
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} data-align={column.align ?? "start"}>
                    {column.cell
                      ? column.cell(row)
                      : defaultCell(row, column.key)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
