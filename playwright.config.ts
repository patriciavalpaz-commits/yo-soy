import { defineConfig, devices } from "@playwright/test";

// Pruebas de punta a punta (06 / 61 Gate 9) SOLO DE LECTURA: no crean cuentas, no compran, no escriben datos.
// Local:      npm run e2e                                  (levanta el servidor de desarrollo en el puerto 3100)
// Producción: E2E_BASE_URL=https://yosoycondios.com npm run e2e
const base = process.env.E2E_BASE_URL ?? "http://localhost:3100";
const local = base.startsWith("http://localhost");

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: 1,
  reporter: "list",
  use: { baseURL: base, trace: "retain-on-failure" },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"] } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: local ? { command: "npm run dev -- --port 3100", url: base, reuseExistingServer: true, timeout: 180_000 } : undefined,
});
