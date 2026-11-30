import type { HTMLAttributes, ReactNode } from "react";
import { Button } from "./primitives.js";

export type DescriptionItem = { label: ReactNode; value: ReactNode };

export function DescriptionList({
  items,
  className = "",
  ...props
}: Omit<HTMLAttributes<HTMLDListElement>, "children"> & {
  items: DescriptionItem[];
}) {
  return (
    <dl className={`pf-description-list ${className}`.trim()} {...props}>
      {items.map((item, index) => (
        <div className="pf-description-item" key={index}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type PaginationProps = {
  /** Current page, starting at 1. */
  page: number;
  /** Total pages, when known. Without it, Next is enabled while `hasNext` is true. */
  pageCount?: number;
  hasNext?: boolean;
  onPageChange: (page: number) => void;
  label?: string;
  className?: string;
};

export function Pagination({
  page,
  pageCount,
  hasNext,
  onPageChange,
  label = "Pagination",
  className = "",
}: PaginationProps) {
  const canGoNext =
    pageCount !== undefined ? page < pageCount : Boolean(hasNext);
  return (
    <nav aria-label={label} className={`pf-pagination ${className}`.trim()}>
      <Button
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <span className="pf-pagination-status" aria-live="polite">
        {pageCount !== undefined
          ? `Page ${page} of ${pageCount}`
          : `Page ${page}`}
      </span>
      <Button
        variant="secondary"
        disabled={!canGoNext}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
