import dns from "node:dns";

dns.setServers([
  "8.8.8.8",
  "1.1.1.1"
]);


import { createApp } from "@/app";
import { env } from "@/config/env";
import { connectDatabase } from "@/config/database";
import { logger } from "@/utils/logger";

async function main() {
  await connectDatabase();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    logger.info(`REAI backend listening on port ${env.PORT} (${env.NODE_ENV})`);
    logger.info(`Swagger docs: http://localhost:${env.PORT}/api/docs`);
  });

  const shutdown = () => {
    logger.info("Shutting down gracefully...");
    server.close(() => process.exit(0));
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

main().catch((err) => {
  logger.error({ err }, "Failed to start server");
  process.exit(1);
});
