import fs from "node:fs";
import path from "node:path";

const workerId = process.env.JEST_WORKER_ID ?? "1";
const testDatabasePath = path.resolve(process.cwd(), `test-${workerId}.db`);

process.env.DB_PATH = testDatabasePath;
fs.rmSync(testDatabasePath, { force: true });
