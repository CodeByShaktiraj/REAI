import "dotenv/config";
import { connectDatabase, disconnectDatabase } from "@/config/database";
import { User } from "@/models/User";
import { logger } from "@/utils/logger";

/**
 * Promotes an existing user to the admin role. There is intentionally no
 * API endpoint for this — admin promotion is an operator action, not
 * something reachable over HTTP.
 *
 * Usage: npm run admin:promote -- someone@example.com
 */
async function main() {
  const email = process.argv[2];
  if (!email) {
    logger.error("Usage: npm run admin:promote -- <email>");
    process.exit(1);
  }

  await connectDatabase();
  const result = await User.updateOne({ email: email.toLowerCase() }, { role: "admin" });

  if (result.matchedCount === 0) {
    logger.error({ email }, "No user found with that email");
  } else {
    logger.info({ email }, "User promoted to admin");
  }

  await disconnectDatabase();
}

main().catch((err) => {
  logger.error({ err }, "Failed to promote user");
  process.exit(1);
});
