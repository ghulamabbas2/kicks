// Runs before the server's config/env.ts, which throws unless these are present.
// Values are dummy — unit tests never open a real DB connection or trust the secret.
process.env.MONGODB_URI ??= 'mongodb://127.0.0.1:27017/kicks-test';
process.env.JWT_SECRET ??= 'test-jwt-secret-do-not-use-in-prod';
process.env.STRIPE_SECRET_KEY ??= 'sk_test_dummy';
process.env.STRIPE_WEBHOOK_SECRET ??= 'whsec_dummy';
process.env.CLOUDINARY_CLOUD_NAME ??= 'test-cloud';
process.env.CLOUDINARY_API_KEY ??= 'test-key';
process.env.CLOUDINARY_API_SECRET ??= 'test-secret';
process.env.NODE_ENV ??= 'test';
