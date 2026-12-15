import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { applySchema } from "@/lib/db/schema";

export function resolveDatabasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (!configured) {
    return path.join(process.cwd(), "data", "shifacare.db");
  }
  if (path.isAbsolute(configured)) {
    return configured;
  }
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), configured);
}

interface GlobalDbHolder {
  __shifaCareDb?: DatabaseSync;
  __shifaCareDbPath?: string;
}

const globalForDb = globalThis as unknown as GlobalDbHolder;

export function getRawDatabase(): DatabaseSync {
  const dbPath = resolveDatabasePath();

  if (globalForDb.__shifaCareDb && globalForDb.__shifaCareDbPath === dbPath) {
    return globalForDb.__shifaCareDb;
  }

  if (globalForDb.__shifaCareDb) {
    try {
      globalForDb.__shifaCareDb.close();
    } catch {
      // Ignore close errors if already closed
    }
  }

  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  applySchema(db);

  globalForDb.__shifaCareDb = db;
  globalForDb.__shifaCareDbPath = dbPath;
  return db;
}

export function closeDatabase(): void {
  if (globalForDb.__shifaCareDb) {
    globalForDb.__shifaCareDb.close();
    globalForDb.__shifaCareDb = undefined;
    globalForDb.__shifaCareDbPath = undefined;
  }
}
