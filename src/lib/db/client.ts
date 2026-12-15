import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { applySchema } from "@/lib/db/schema";

function isReadOnlyServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT
  );
}

function getTmpDatabasePath(fileName = "shifacare.db"): string {
  return path.join(os.tmpdir(), "shifacare", path.basename(fileName));
}

export function resolveDatabasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();

  // On Vercel / AWS Lambda, /var/task (process.cwd()) is read-only; only /tmp is writable.
  if (isReadOnlyServerlessRuntime()) {
    if (configured && path.isAbsolute(configured) && !configured.startsWith("/var/task")) {
      return configured;
    }
    return getTmpDatabasePath(configured || "shifacare.db");
  }

  if (!configured) {
    return path.join(process.cwd(), "data", "shifacare.db");
  }
  if (path.isAbsolute(configured)) {
    return configured;
  }
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), configured);
}

function ensureWritableDatabasePath(preferredPath: string): string {
  const dir = path.dirname(preferredPath);
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return preferredPath;
  } catch {
    // Fallback cleanly to OS temp directory if target path is on a read-only filesystem
    const fallbackPath = getTmpDatabasePath(path.basename(preferredPath));
    const fallbackDir = path.dirname(fallbackPath);
    if (!fs.existsSync(fallbackDir)) {
      fs.mkdirSync(fallbackDir, { recursive: true });
    }
    return fallbackPath;
  }
}

interface GlobalDbHolder {
  __shifaCareDb?: DatabaseSync;
  __shifaCareDbPath?: string;
}

const globalForDb = globalThis as unknown as GlobalDbHolder;

export function getRawDatabase(): DatabaseSync {
  const preferredPath = resolveDatabasePath();

  if (
    globalForDb.__shifaCareDb &&
    globalForDb.__shifaCareDbPath === preferredPath
  ) {
    return globalForDb.__shifaCareDb;
  }

  if (globalForDb.__shifaCareDb) {
    try {
      globalForDb.__shifaCareDb.close();
    } catch {
      // Ignore close errors if already closed
    }
  }

  const dbPath = ensureWritableDatabasePath(preferredPath);
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  applySchema(db);

  globalForDb.__shifaCareDb = db;
  globalForDb.__shifaCareDbPath = preferredPath;
  return db;
}

export function closeDatabase(): void {
  if (globalForDb.__shifaCareDb) {
    globalForDb.__shifaCareDb.close();
    globalForDb.__shifaCareDb = undefined;
    globalForDb.__shifaCareDbPath = undefined;
  }
}
