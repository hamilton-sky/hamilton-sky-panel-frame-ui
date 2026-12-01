import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createMessages,
  DashboardShell,
  directionOf,
  getLanguageBootstrapScript,
  labelsFor,
  LocaleProvider,
  matchLanguage,
  type LocaleContextValue,
  type MessageCatalog,
  Pagination,
  Table,
  useLocale,
  useMessages,
} from "../src/index.js";

const probe: { api: LocaleContextValue | null } = { api: null };

function Probe() {
  probe.api = useLocale();
  return <span>{probe.api.language}</span>;
}

const en = {
  "board.title": "Board",
  "board.greeting": "Hello, {name}",
  "board.tasks": { one: "{count} task", other: "{count} tasks" },
} as const satisfies MessageCatalog;
type Key = keyof typeof en;
const he: MessageCatalog<Key> = {
  "board.title": "לוח",
  "board.greeting": "שלום, {name}",
  "board.tasks": {
    one: "משימה אחת",
    two: "שתי משימות",
    other: "{count} משימות",
  },
};
const ru: Partial<MessageCatalog<Key>> = { "board.title": "Доска" };
const messages = createMessages<Key>({ en, he, ru });

function Title() {
  const t = useMessages(messages);
  probe.api = useLocale();
  return <h1>{t("board.title")}</h1>;
}

function setBrowserLanguages(languages: string[]) {
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.removeAttribute("lang");
  document.documentElement.removeAttribute("dir");
});

afterEach(() => {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    // biome-ignore lint/suspicious/noDocumentCookie: jsdom has no Cookie Store API; this clears test cookies.
    if (name) document.cookie = `${name}=; Max-Age=0; Path=/`;
  }
});

describe("languages", () => {
  it("knows which languages run right to left", () => {
    expect(directionOf("he")).toBe("rtl");
    expect(directionOf("ar-EG")).toBe("rtl");
    expect(directionOf("ru")).toBe("ltr");
    expect(directionOf("es-MX")).toBe("ltr");
  });

  it("matches the browser's languages to the offered ones", () => {
    expect(matchLanguage(["he-IL", "en"], ["en", "he"])).toBe("he");
    expect(matchLanguage(["es"], ["en", "es"])).toBe("es");
    expect(matchLanguage(["fr"], ["en", "he"])).toBeNull();
  });

  it("falls back to the base language, then English, and lets the app override", () => {
    expect(labelsFor("he").cancel).toBe("ביטול");
    expect(labelsFor("ar-EG").cancel).toBe("إلغاء");
    expect(labelsFor("pt-BR").cancel).toBe("Cancel");
    expect(labelsFor("he", { he: { cancel: "לבטל" } }).cancel).toBe("לבטל");
  });
});

describe("LocaleProvider", () => {
  it("keeps the components in English, left to right, without a provider", () => {
    render(<Pagination page={2} pageCount={5} onPageChange={() => {}} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeTruthy();
    expect(screen.getByText("Page 2 of 5")).toBeTruthy();
  });

  it("starts from the saved choice and flips the page to right to left", () => {
    window.localStorage.setItem("app-lang", "he");
    render(
      <LocaleProvider
        languages={["en", "he"]}
        persistence={{ type: "localStorage", key: "app-lang" }}
      >
        <DashboardShell brand="App" navigation={<a href="/a">A</a>}>
          <p>Body</p>
        </DashboardShell>
      </LocaleProvider>,
    );
    expect(document.documentElement.lang).toBe("he");
    expect(document.documentElement.dir).toBe("rtl");
    expect(
      screen.getByRole("link", { name: "דילוג לתוכן הראשי" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("complementary", { name: "ניווט ראשי" }),
    ).toBeTruthy();
  });

  it("follows the browser's language until one is picked", () => {
    setBrowserLanguages(["ar-EG", "en"]);
    render(
      <LocaleProvider languages={["en", "ar"]}>
        <Pagination page={1} pageCount={3} onPageChange={() => {}} />
      </LocaleProvider>,
    );
    expect(document.documentElement.dir).toBe("rtl");
    expect(
      screen.getByRole("navigation", { name: "التنقل بين الصفحات" }),
    ).toBeTruthy();
  });

  it("uses the default when detection is off and nothing is saved", () => {
    setBrowserLanguages(["he"]);
    render(
      <LocaleProvider languages={["en", "he"]} detect={false}>
        <span />
      </LocaleProvider>,
    );
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
  });

  it("saves a new choice, mirrors it to a cookie, and refuses a language not offered", () => {
    const onLanguageChange = vi.fn();
    render(
      <LocaleProvider
        languages={["en", "es", "ru"]}
        detect={false}
        persistence={{
          type: "localStorage",
          key: "app-lang",
          cookie: "app-lang",
        }}
        onLanguageChange={onLanguageChange}
      >
        <Probe />
        <Table
          caption="Items"
          columns={[{ key: "on", header: "On" }]}
          rows={[{ on: true }]}
          rowKey={() => 1}
        />
      </LocaleProvider>,
    );
    act(() => probe.api?.setLanguage("ru"));
    expect(window.localStorage.getItem("app-lang")).toBe("ru");
    expect(document.cookie).toContain("app-lang=ru");
    expect(onLanguageChange).toHaveBeenCalledWith("ru");
    expect(screen.getByRole("cell", { name: "Да" })).toBeTruthy();

    act(() => probe.api?.setLanguage("fr"));
    expect(probe.api?.language).toBe("ru");
    expect(probe.api?.languages.map((item) => item.name)).toEqual([
      "English",
      "Español",
      "Русский",
    ]);
  });
});

describe("messages", () => {
  it("fills values and picks plural forms by language", () => {
    expect(messages.translate("en", "board.greeting", { name: "Dana" })).toBe(
      "Hello, Dana",
    );
    expect(messages.translate("en", "board.tasks", { count: 1 })).toBe(
      "1 task",
    );
    expect(messages.translate("en", "board.tasks", { count: 1200 })).toBe(
      "1,200 tasks",
    );
    expect(messages.translate("he", "board.tasks", { count: 2 })).toBe(
      "שתי משימות",
    );
    expect(messages.translate("he", "board.tasks", { count: 7 })).toBe(
      "7 משימות",
    );
  });

  it("shows the fallback's words where a translation is missing", () => {
    expect(messages.translate("ru", "board.title")).toBe("Доска");
    expect(messages.translate("ru", "board.greeting", { name: "Dana" })).toBe(
      "Hello, Dana",
    );
    expect(messages.translate("he-IL", "board.title")).toBe("לוח");
  });

  it("re-renders in the new language through useMessages", () => {
    render(
      <LocaleProvider languages={["en", "he"]} detect={false}>
        <Title />
      </LocaleProvider>,
    );
    expect(screen.getByRole("heading").textContent).toBe("Board");
    act(() => probe.api?.setLanguage("he"));
    expect(screen.getByRole("heading").textContent).toBe("לוח");
  });
});

describe("getLanguageBootstrapScript", () => {
  it("sets lang and dir before the app loads", () => {
    window.localStorage.setItem("app-lang", "ar");
    const script = getLanguageBootstrapScript(
      { type: "localStorage", key: "app-lang" },
      { languages: ["en", "ar"] },
    );
    new Function(script)();
    expect(document.documentElement.lang).toBe("ar");
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("ignores a saved language the app no longer offers", () => {
    window.localStorage.setItem("app-lang", "fr");
    setBrowserLanguages(["es-AR"]);
    const script = getLanguageBootstrapScript(
      { type: "localStorage", key: "app-lang" },
      { languages: ["en", "es"] },
    );
    new Function(script)();
    expect(document.documentElement.lang).toBe("es");
    expect(document.documentElement.dir).toBe("ltr");
  });
});
