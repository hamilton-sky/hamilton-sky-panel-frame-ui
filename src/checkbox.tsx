import { useId, type InputHTMLAttributes } from "react";
import { mergeAriaDescriptionIds } from "./aria.js";
import { FieldMessages } from "./primitives.js";

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "type"
> & {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
};

export function Checkbox({
  label,
  hint,
  error,
  id,
  className = "",
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...inputProps
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={`pf-checkbox-field ${className}`.trim()}>
      <label className="pf-checkbox" htmlFor={inputId}>
        <input
          {...inputProps}
          id={inputId}
          type="checkbox"
          className="pf-checkbox-input"
          aria-describedby={mergeAriaDescriptionIds(
            hintId,
            errorId,
            ariaDescribedBy,
          )}
          aria-invalid={error ? true : ariaInvalid}
        />
        <span className="pf-checkbox-label">{label}</span>
      </label>
      <FieldMessages
        hint={hint}
        hintId={hintId}
        error={error}
        errorId={errorId}
      />
    </div>
  );
}
