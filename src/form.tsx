import type { FormHTMLAttributes, ReactNode } from "react";
import { useLocale } from "./locale-provider.js";
import { Alert } from "./primitives.js";

export type FormProps = FormHTMLAttributes<HTMLFormElement> & {
  /** A form-level error, for example the message from a 400 or 409 response. */
  error?: ReactNode;
  /** The submit row: usually a primary Button and a cancel action. */
  actions?: ReactNode;
  /** Marks the form busy while a request is in flight. */
  busy?: boolean;
};

export function Form({
  error,
  actions,
  busy,
  className = "",
  children,
  ...props
}: FormProps) {
  return (
    <form
      className={`pf-form ${className}`.trim()}
      aria-busy={busy || undefined}
      {...props}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <div className="pf-form-fields">{children}</div>
      {actions ? <div className="pf-form-actions">{actions}</div> : null}
    </form>
  );
}

export type FilterBarProps = FormHTMLAttributes<HTMLFormElement> & {
  /** Accessible name for the search region. */
  label?: string;
  actions?: ReactNode;
};

export function FilterBar({
  label,
  actions,
  className = "",
  children,
  ...props
}: FilterBarProps) {
  const { labels } = useLocale();
  return (
    <search
      className={`pf-filter-bar ${className}`.trim()}
      aria-label={label ?? labels.filters}
    >
      <form className="pf-filter-bar-form" {...props}>
        <div className="pf-filter-bar-fields">{children}</div>
        {actions ? (
          <div className="pf-filter-bar-actions">{actions}</div>
        ) : null}
      </form>
    </search>
  );
}
