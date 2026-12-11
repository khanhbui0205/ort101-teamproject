import "dotenv/config";
import { validateEnv } from "./config/env";
import { logger } from "./logger";
import { prisma } from "./prisma";
import { app } from "./app";

validateEnv();

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    logger.info("Connected to Supabase PostgreSQL database successfully");

    app.listen(port, () => {
      logger.info({ port }, "Server listening");
    });
  } catch (err) {
    logger.error({ err }, "Failed to connect to Supabase PostgreSQL database");
    process.exit(1);
  }
}

void startServer();
