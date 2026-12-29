process.env.DATABASE_URL ??= "postgres://postgres:postgres@127.0.0.1:5432/news_portal_test";
process.env.TEST_DATABASE_URL ??= process.env.DATABASE_URL;
process.env.ADMIN_API_KEY ??= "test-admin-key-at-least-32-characters";
process.env.NODE_ENV = "test";
