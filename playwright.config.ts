import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: "npm --workspace=server run dev",
      url: "http://localhost:3000/api/health",
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        PORT: "3000",
        NODE_ENV: "test",
        DATABASE_URL: "file:./e2e.db",
        JWT_SECRET: "e2e-test-secret",
        CORS_ORIGIN: "http://localhost:5173",
      },
    },
    {
      command: "npm --workspace=client run dev",
      url: "http://localhost:5173",
      reuseExistingServer: false,
      timeout: 30_000,
      env: {
        VITE_API_URL: "http://localhost:3000",
      },
    },
  ],
});

