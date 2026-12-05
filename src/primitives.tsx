import {
  useId,
  type AriaAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { type HTMLMotionProps, motion } from "motion/react";
import { mergeAriaDescriptionIds } from "./aria.js";
import { Icon, type IconGlyph } from "./icon.js";
import { enterMotion, useMotionLevel } from "./motion.js";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  icon,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  /** A decorative icon before the text; the text stays the button's name. */
  icon?: IconGlyph;
}) {
  return (
    <button
      className={`pf-button pf-button-${variant} ${className}`.trim()}
      type={type}
      {...props}
    >
      {icon ? <Icon icon={icon} /> : null}
      {children}
    </button>
  );
}

export function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return <section className={`pf-card ${className}`.trim()} {...props} />;
}

export function Badge({
  tone = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
}) {
  return (
    <span
      className={`pf-badge pf-badge-${tone} ${className}`.trim()}
      {...props}
    />
  );
}

export function Alert({
  tone = "info",
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  tone?: "info" | "success" | "warning" | "error";
}) {
  const enter = enterMotion(useMotionLevel(), "item");
  const alertProps = {
    className: `pf-alert pf-alert-${tone} ${className}`.trim(),
    role: tone === "error" ? "alert" : "status",
    ...props,
  };
  if (!enter) return <div {...alertProps} />;
  return <motion.div {...(alertProps as HTMLMotionProps<"div">)} {...enter} />;
}

type FieldOwnProps = {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
};

/** Hint and error text under a field, with the ids its control points to. */
export function FieldMessages({
  hint,
  hintId,
  error,
  errorId,
}: {
  hint?: string;
  hintId?: string;
  error?: string;
  errorId?: string;
}) {
  return (
    <>
      {hint ? (
        <span className="pf-field-hint" id={hintId}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span className="pf-field-error" id={errorId}>
          {error}
        </span>
      ) : null}
    </>
  );
}

function controlAria(
  fieldProps: { "aria-describedby"?: string },
  ariaDescribedBy: string | undefined,
  error: string | undefined,
  ariaInvalid: AriaAttributes["aria-invalid"],
) {
  return {
    "aria-describedby": mergeAriaDescriptionIds(
      fieldProps["aria-describedby"],
      ariaDescribedBy,
    ),
    "aria-invalid": error ? true : ariaInvalid,
  };
}

export function Field({
  label,
  hint,
  error,
  id,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
  children: (props: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
  }) => ReactNode;
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <label className="pf-field" htmlFor={fieldId}>
      <span className="pf-field-label">{label}</span>
      {children({
        id: fieldId,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      <FieldMessages
        hint={hint}
        hintId={hintId}
        error={error}
        errorId={errorId}
      />
    </label>
  );
}

export function TextField({
  label,
  hint,
  error,
  id,
  className = "",
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...inputProps
}: Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & FieldOwnProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(fieldProps) => (
        <input
          {...fieldProps}
          {...inputProps}
          {...controlAria(fieldProps, ariaDescribedBy, error, ariaInvalid)}
          className={`pf-input ${className}`.trim()}
        />
      )}
    </Field>
  );
}

export function TextArea({
  label,
  hint,
  error,
  id,
  className = "",
  rows = 4,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...textareaProps
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & FieldOwnProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(fieldProps) => (
        <textarea
          {...fieldProps}
          {...textareaProps}
          rows={rows}
          {...controlAria(fieldProps, ariaDescribedBy, error, ariaInvalid)}
          className={`pf-input pf-textarea ${className}`.trim()}
        />
      )}
    </Field>
  );
}

export function SelectField({
  label,
  hint,
  error,
  id,
  children,
  className = "",
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...selectProps
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> &
  FieldOwnProps & { children: ReactNode }) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(fieldProps) => (
        <select
          {...fieldProps}
          {...selectProps}
          {...controlAria(fieldProps, ariaDescribedBy, error, ariaInvalid)}
          className={`pf-input pf-select ${className}`.trim()}
        >
          {children}
        </select>
      )}
    </Field>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** A decorative icon above the title. */
  icon?: IconGlyph;
}) {
  const enter = enterMotion(useMotionLevel(), "item");
  const content = (
    <>
      {icon ? (
        <span className="pf-empty-icon">
          <Icon icon={icon} size="xl" />
        </span>
      ) : null}
      <h2>{title}</h2>
      {description ? (
        <div className="pf-empty-description">{description}</div>
      ) : null}
      {action ? <div className="pf-empty-action">{action}</div> : null}
    </>
  );
  if (!enter) return <section className="pf-empty-state">{content}</section>;
  return (
    <motion.section className="pf-empty-state" {...enter}>
      {content}
    </motion.section>
  );
}

export function Skeleton({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={`pf-skeleton ${className}`.trim()}
      {...props}
    />
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="pf-page-header">
      <div className="pf-page-heading">
        {eyebrow ? <p className="pf-page-eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {description ? (
          <p className="pf-page-description">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="pf-page-actions">{actions}</div> : null}
    </header>
  );
}
