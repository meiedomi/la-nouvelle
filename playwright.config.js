// Layout-Tests im Browser: jede Seite auf Handy und Desktop.
// Voraussetzung: «npm run build» wurde ausgeführt (prüft die Seiten in _site/).
import { defineConfig, devices } from "@playwright/test";
import { EINSTELLUNGEN } from "./eleventy.config.js";

const PORT = 4173;
// Auf GitHub den dort vorinstallierten Chrome verwenden (spart die Browser-Installation),
// lokal das Chromium von Playwright («npx playwright install chromium»).
const BROWSER = process.env.CI ? { browserName: "chromium", channel: "chrome" } : { browserName: "chromium" };

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}${EINSTELLUNGEN.pathPrefix}`,
  },
  projects: [
    { name: "handy-klein", use: { ...devices["iPhone SE"], ...BROWSER, viewport: { width: 320, height: 568 } } },
    { name: "handy", use: { ...devices["Pixel 7"], ...BROWSER } },
    { name: "tablet", use: { ...BROWSER, viewport: { width: 820, height: 1180 } } },
    { name: "desktop", use: { ...BROWSER, viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `node scripts/vorschau-server.js ${PORT}`,
    url: `http://localhost:${PORT}${EINSTELLUNGEN.pathPrefix}`,
    reuseExistingServer: !process.env.CI,
  },
});
