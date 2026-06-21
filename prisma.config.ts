// prisma.config.ts - Prisma 7 config (must be in project root)
import "dotenv/config";
import path from "path";
import { defineConfig, env } from "prisma/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const dbPath = path.join(process.cwd(), "dev.db");
const url = env("DATABASE_URL") || `file:${dbPath}`;

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url,
  },
  migrate: {
    adapter() {
      return new PrismaLibSql({ url });
    },
  },
});
