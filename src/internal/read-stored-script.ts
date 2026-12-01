/**
 * Script text, for the before-paint scripts, that sets `stored` to the choice saved under
 * `config.persistence` (localStorage or a cookie), or null when there is none or storage is
 * blocked. It reads the same places as `readStoredChoice`.
 */
export const readStoredScript = `let stored = null;
  try {
    if (config.persistence.type === "localStorage") {
      stored = localStorage.getItem(config.persistence.key);
    } else if (config.persistence.type === "cookie") {
      const prefix = encodeURIComponent(config.persistence.name) + "=";
      const entry = document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
      stored = entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
    }
  } catch {}`;
