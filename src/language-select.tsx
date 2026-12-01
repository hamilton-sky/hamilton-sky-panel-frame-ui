import type { LanguageInfo } from "./languages.js";
import { useLocale } from "./locale-provider.js";
import { Select } from "./select.js";

export type LanguageSelectProps = {
  value: string;
  onChange: (language: string) => void;
  languages: readonly LanguageInfo[];
  label?: string;
  className?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  "aria-label"?: string;
};

/** A picker of languages, each shown in its own script and direction. */
export function LanguageSelect({
  value,
  onChange,
  languages,
  label,
  className = "",
  disabled,
  id,
  name,
  "aria-label": ariaLabel,
}: LanguageSelectProps) {
  const { labels } = useLocale();
  return (
    <Select
      aria-label={ariaLabel ?? label ?? labels.language}
      className={`pf-component pf-language-select ${className}`.trim()}
      disabled={disabled}
      id={id}
      label={label ?? labels.language}
      name={name}
      onValueChange={onChange}
      options={languages.map((language) => ({
        value: language.code,
        searchLabel: language.name,
        label: (
          <span dir={language.dir} lang={language.code}>
            {language.name}
          </span>
        ),
      }))}
      value={value}
      variant="compact"
    />
  );
}

/** The language picker wired to the nearest `LocaleProvider`. */
export function LanguageControl({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const { language, languages, setLanguage } = useLocale();
  return (
    <LanguageSelect
      className={className}
      label={label}
      languages={languages}
      onChange={setLanguage}
      value={language}
    />
  );
}
