import "dotenv/config";
import { validateEnv } from "./config/env";
import { logger } from "./logger";
import { app } from "./app";

validateEnv();

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  logger.info({ port }, "Server listening");
});
