// Runs before the server's config/env.ts, which throws unless these are present.
// Values are dummy — unit tests never open a real DB connection or trust the secret.
process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/kicks-test';
process.env.JWT_SECRET ??= 'test-jwt-secret-do-not-use-in-prod';
process.env.NODE_ENV ??= 'test';
