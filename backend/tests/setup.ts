// Ensures src/config/env.ts's zod validation passes when tests import
// modules that transitively depend on it (authService, etc.), without
// requiring a real .env file in CI or local test runs.
process.env.MONGO_URI ??= "mongodb://localhost:27017/reai-test";
process.env.JWT_ACCESS_SECRET ??= "test-access-secret-do-not-use-in-prod";
process.env.JWT_REFRESH_SECRET ??= "test-refresh-secret-do-not-use-in-prod";
