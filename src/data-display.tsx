import type { HTMLAttributes, ReactNode } from "react";
import { fillTemplate } from "./internal/template.js";
import { useLocale } from "./locale-provider.js";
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
  label,
  className = "",
}: PaginationProps) {
  const { labels, language } = useLocale();
  const canGoNext =
    pageCount !== undefined ? page < pageCount : Boolean(hasNext);
  return (
    <nav
      aria-label={label ?? labels.pagination}
      className={`pf-pagination ${className}`.trim()}
    >
      <Button
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {labels.previousPage}
      </Button>
      <span
        className="pf-pagination-status"
        aria-live="polite"
        data-pagination-status=""
      >
        {pageCount !== undefined
          ? fillTemplate(
              labels.pageStatus,
              { page, count: pageCount },
              language,
            )
          : fillTemplate(labels.pageNumber, { page }, language)}
      </span>
      <Button
        variant="secondary"
        disabled={!canGoNext}
        onClick={() => onPageChange(page + 1)}
      >
        {labels.nextPage}
      </Button>
    </nav>
  );
}
