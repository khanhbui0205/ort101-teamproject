import { execSync } from "node:child_process";
import path from "node:path";

export default function globalSetup() {
  const serverDir = path.resolve(__dirname, "..");
  execSync("npx prisma db push --force-reset --skip-generate", {
    cwd: serverDir,
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: "file:./test.db",
    },
  });
}

