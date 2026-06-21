// prisma/config.ts - Prisma 7 database configuration

import path from "path";
import { defineConfig } from "prisma/config";
import { PrismaBetterSQLite3 } from "@prisma/adapter-better-sqlite3";
import Database from "better-sqlite3";

const dbPath = path.join(process.cwd(), "dev.db");

export default defineConfig({
  schema: path.join(__dirname, "schema.prisma"),
  datasource: {
    url: `file:${dbPath}`,
  },
  migrate: {
    adapter() {
      const db = new Database(dbPath);
      return new PrismaBetterSQLite3(db);
    },
  },
});
