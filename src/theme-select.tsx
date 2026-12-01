import { useLocale } from "./locale-provider.js";
import { Select } from "./select.js";

export type ThemeChoice = "system" | "light" | "dark";

type ThemeSelectProps = {
  value: ThemeChoice;
  onChange: (value: ThemeChoice) => void;
  label?: string;
  className?: string;
  disabled?: boolean;
  form?: string;
  id?: string;
  name?: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling";
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export function ThemeSelect({
  value,
  onChange,
  label,
  className = "",
  disabled,
  form,
  id,
  name,
  required,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ThemeSelectProps) {
  const { labels } = useLocale();
  return (
    <Select
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      aria-label={ariaLabel ?? labels.colorTheme}
      aria-labelledby={ariaLabelledBy}
      className={`pf-component pf-theme-select ${className}`.trim()}
      disabled={disabled}
      form={form}
      id={id}
      label={label ?? labels.theme}
      name={name}
      onValueChange={(nextValue) => onChange(nextValue as ThemeChoice)}
      options={[
        { value: "system", label: labels.themeSystem },
        { value: "light", label: labels.themeLight },
        { value: "dark", label: labels.themeDark },
      ]}
      required={required}
      value={value}
      variant="compact"
    />
  );
}
