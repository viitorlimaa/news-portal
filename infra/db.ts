import Database, { type Database as DatabaseType } from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { Umzug } from "umzug";
import { env } from "../shared/env.js";

const projectRoot = process.cwd();
const migrationsDirectory = path.join(projectRoot, "migrations");

if (!fs.existsSync(migrationsDirectory)) {
  throw new Error(`Pasta migrations não encontrada em ${migrationsDirectory}`);
}

const db: DatabaseType = new Database(path.resolve(projectRoot, env.DB_PATH));

const umzug = new Umzug({
  migrations: {
    glob: ["*.sql", { cwd: migrationsDirectory }],
    resolve: ({ name, path: migrationPath }) => ({
      name,
      up: async () => {
        const sql = fs.readFileSync(migrationPath!, "utf-8");
        db.exec(sql);
      },
      down: async () => {},
    }),
  },
  storage: {
    async executed() {
      db.exec(`CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)`);
      return db
        .prepare("SELECT name FROM migrations")
        .all()
        .map((row) => (row as { name: string }).name);
    },
    async logMigration({ name }) {
      db.prepare("INSERT INTO migrations (name) VALUES (?)").run(name);
    },
    async unlogMigration({ name }) {
      db.prepare("DELETE FROM migrations WHERE name = ?").run(name);
    },
  },
  logger: console,
});

const executedMigrations = await umzug.up();

console.log(`${executedMigrations.length} migrações executadas!`);
export default db;
