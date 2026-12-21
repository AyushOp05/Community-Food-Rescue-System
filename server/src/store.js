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
    // Backfill newer collections and missing coordinates/timings if an older db.json exists.
    let migrated = false;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.eatingPlaces)) {
      const seeded = buildSeed();
      if (!Array.isArray(parsed.users)) {
        parsed.users = seeded.users;
        parsed.nextUserId = seeded.nextUserId;
        migrated = true;
      }
      if (!Array.isArray(parsed.eatingPlaces)) {
        parsed.eatingPlaces = seeded.eatingPlaces;
        parsed.nextPlaceId = seeded.nextPlaceId;
        migrated = true;
      }
    }
    for (const r of parsed.records) {
      if (typeof r.lat !== "number" || typeof r.lng !== "number") {
        const loc = String(r.location || "").toLowerCase();
        if (loc.includes("yelahanka") || loc.includes("avalahalli") || loc.includes("bms")) {
          r.lat = 13.1339;
          r.lng = 77.568;
          r.destinationPlaceId = r.destinationPlaceId || 5;
        } else {
          r.lat = 13.035;
          r.lng = 77.595;
          r.destinationPlaceId = r.destinationPlaceId || 1;
        }
        migrated = true;
      }
      if (!r.preparedAt) {
        r.preparedAt = r.createdAt || new Date().toISOString();
        migrated = true;
      }
      if (!r.expiresAt) {
        const base = new Date(r.preparedAt).getTime();
        const hours = r.category === "Cooked Meals" ? 4 : r.category === "Bakery" ? 12 : 24;
        r.expiresAt = new Date(base + hours * 3_600_000).toISOString();
        migrated = true;
      }
    }
    if (!Array.isArray(parsed.alerts) || !Array.isArray(parsed.recurring)) {
      const seeded = buildSeed();
      if (!Array.isArray(parsed.alerts)) {
        parsed.alerts = seeded.alerts;
        parsed.nextAlertId = seeded.nextAlertId;
        migrated = true;
      }
      if (!Array.isArray(parsed.recurring)) {
        parsed.recurring = seeded.recurring;
        parsed.nextRecurringId = seeded.nextRecurringId;
        migrated = true;
      }
    }
    if (migrated) {
      fs.writeFileSync(DB_FILE, JSON.stringify(parsed, null, 2));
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

  // ---- users ----
  findUserByEmail(email) {
    const needle = String(email || "").trim().toLowerCase();
    return db.users.find((u) => u.email.toLowerCase() === needle) || null;
  },
  findUserById(id) {
    return db.users.find((u) => u.id === id) || null;
  },
  async createUser(data) {
    const user = {
      id: db.nextUserId++,
      ...data,
      email: data.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    await persist();
    return user;
  },

  // ---- eating places ----
  listPlaces() {
    return db.eatingPlaces;
  },
  getPlace(id) {
    return db.eatingPlaces.find((p) => p.id === id) || null;
  },
  async createPlace(data) {
    const place = {
      id: db.nextPlaceId++,
      ...data,
    };
    db.eatingPlaces.push(place);
    await persist();
    return place;
  },

  // ---- alerts ----
  listAlerts() {
    return db.alerts || [];
  },
  async createAlert(message, kind = "info") {
    if (!Array.isArray(db.alerts)) db.alerts = [];
    if (!db.nextAlertId) db.nextAlertId = 1;
    const alert = {
      id: db.nextAlertId++,
      message,
      kind,
      createdAt: new Date().toISOString(),
    };
    db.alerts.unshift(alert);
    db.alerts = db.alerts.slice(0, 20);
    await persist();
    return alert;
  },

  // ---- recurring schedules ----
  listRecurring() {
    return db.recurring || [];
  },
  async createRecurring(data) {
    if (!Array.isArray(db.recurring)) db.recurring = [];
    if (!db.nextRecurringId) db.nextRecurringId = 1;
    const item = {
      id: db.nextRecurringId++,
      ...data,
      createdAt: new Date().toISOString(),
    };
    db.recurring.unshift(item);
    await persist();
    return item;
  },
};
