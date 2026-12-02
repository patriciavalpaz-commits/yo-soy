import path from "node:path";
import { defineConfig } from "vitest/config";

// Pruebas automáticas (06): lógica de dinero, acceso y hábito + rutas del servidor con la base simulada.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname),
      "server-only": path.resolve(__dirname, "tests/vacio.ts"),
    },
  },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
