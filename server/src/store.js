// Tiny JSON-file data store. No external database required.
//  - Seeds itself on first run.
//  - Keeps data in memory for fast reads.
//  - Persists writes to disk atomically (write temp file, then rename),
//    serialised through a promise queue so concurrent requests never corrupt the file.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSeed } from "./seed.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
// On Vercel the project folder is read-only; only the OS temp dir is writable, and it is
// ephemeral (cleared on cold starts and not shared between instances). Use a real database
// (Vercel Postgres / Upstash Redis / MongoDB Atlas) if you need data to persist in production.
const DB_FILE =
  process.env.DB_FILE ||
  (process.env.VERCEL
    ? path.join(os.tmpdir(), "food-rescue-db.json")
    : path.join(DATA_DIR, "db.json"));

let db = load();
let writeQueue = Promise.resolve();

function load() {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.records) || !Array.isArray(parsed.feedback)) {
      throw new Error("db.json has an unexpected shape");
    }
    return parsed;
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.warn(`[store] Could not read ${DB_FILE} (${err.message}). Re-seeding.`);
    }
    const seeded = buildSeed();
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2));
    return seeded;
  }
}

function persist() {
  const snapshot = JSON.stringify(db, null, 2);
  writeQueue = writeQueue
    .then(async () => {
      const tmp = `${DB_FILE}.tmp`;
      await fs.promises.writeFile(tmp, snapshot);
      await fs.promises.rename(tmp, DB_FILE);
    })
    .catch((err) => console.error("[store] Failed to persist data:", err));
  return writeQueue;
}

export const store = {
  // ---- records ----
  listRecords() {
    return db.records;
  },
  getRecord(id) {
    return db.records.find((r) => r.id === id);
  },
  async createRecord(data) {
    const now = new Date().toISOString();
    const record = {
      id: db.nextRecordId++,
      ...data,
      status: "pending",
      supportCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    db.records.push(record);
    await persist();
    return record;
  },
  async updateRecord(id, patch) {
    const record = db.records.find((r) => r.id === id);
    if (!record) return null;
    Object.assign(record, patch, { updatedAt: new Date().toISOString() });
    await persist();
    return record;
  },

  // ---- feedback ----
  listFeedback() {
    return db.feedback;
  },
  async createFeedback(data) {
    const entry = {
      id: db.nextFeedbackId++,
      ...data,
      createdAt: new Date().toISOString(),
    };
    db.feedback.push(entry);
    await persist();
    return entry;
  },
};
