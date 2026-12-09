import { execSync } from "node:child_process";
import path from "node:path";

export default function globalSetup() {
  const serverDir = path.resolve(__dirname, "..", "server");
  execSync("npx prisma db push --force-reset --skip-generate", {
    cwd: serverDir,
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: "file:./e2e.db",
    },
  });
}

