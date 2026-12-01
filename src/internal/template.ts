export type TemplateValues = Readonly<Record<string, string | number>>;

/**
 * Fills `{name}` slots from `values`. Numbers are written in the language's digits and
 * separators; a slot with no value stays as written, so a missing value is visible.
 */
export function fillTemplate(
  template: string,
  values: TemplateValues | undefined,
  language: string,
): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => {
    const value = values[name];
    if (value === undefined) return slot;
    if (typeof value === "number") {
      try {
        return new Intl.NumberFormat(language).format(value);
      } catch {
        return String(value);
      }
    }
    return value;
  });
}
