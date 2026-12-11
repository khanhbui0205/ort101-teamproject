export function validateEnv(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV !== "production") {
    return;
  }

  const required = ["DATABASE_URL", "JWT_SECRET", "CORS_ORIGIN"] as const;
  const missing = required.filter((key) => !env[key] || env[key]!.trim().length === 0);

  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(", ")}`);
  }
}

export function getAllowedOrigins(env: NodeJS.ProcessEnv = process.env): string[] {
  const raw = env.CORS_ORIGIN || "http://localhost:5173";
  const configured = raw
    .split(",")
    .map((item) => item.trim().replace(/\/$/, ""))
    .filter(Boolean);

  if (env.NODE_ENV !== "production") {
    const devDefaults = [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:5174",
      "http://127.0.0.1:5174",
    ];
    return Array.from(new Set([...configured, ...devDefaults]));
  }

  return configured;
}

