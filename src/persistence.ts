/** Where a provider keeps a person's choice (theme, language) between visits. */
export type ChoicePersistence =
  | {
      type: "localStorage";
      key: string;
      /** Also writes a cookie of this name, so a server can render the choice on first paint. */
      cookie?: string;
    }
  | { type: "cookie"; name: string; maxAge?: number }
  | { type: "none" };
