import fs from "fs";
import path from "path";

const schemaPath = path.resolve("schema.sql");
const d1DumpPath = path.resolve("data/d1-backup.sql");
const outPath = path.resolve("data/neon-import.sql");

if (!fs.existsSync(d1DumpPath)) {
  console.error("Missing data/d1-backup.sql");
  process.exit(1);
}

const schemaSql = fs.readFileSync(schemaPath, "utf-8");
const d1Lines = fs.readFileSync(d1DumpPath, "utf-8").split(/\r?\n/);

// D1 exports `INSERT INTO "table" VALUES(...)` with standard SQL single-quote escaping ('')
// and char(10)/char(13) concatenations for newlines. Convert those into PostgreSQL-compatible
// statements with explicit column lists (skipping expired pending registrations).
const TABLE_COLUMNS = {
  hiphim_users: "(email, id, data, updated_at)",
  hiphim_pending_registrations: "(email, data, expires_at)",
  hiphim_ratings: "(slug, total_score, total_votes, updated_at, data)",
  hiphim_rating_votes: "(slug, voter, score, updated_at)",
  hiphim_reports:
    "(id, movie_slug, movie_name, episode_name, server_name, issue_type, description, status, created_at, user_id, user_email, user_name, resolved_at, data)",
  hiphim_system_notifications: "(id, title, content, type, link, created_at, author, data)",
  hiphim_site_config: "(key, data, updated_at)",
  hiphim_rate_limits: "(key, count, reset_at, lock_until)",
  hiphim_ads_stats: "(id, date, placement, impressions, clicks, updated_at)",
};

const inserts = [];
let convertedCount = 0;

for (const rawLine of d1Lines) {
  const line = rawLine.trim();
  const match = line.match(/^INSERT INTO "?([a-zA-Z0-9_]+)"?\s*(\([^)]+\))?\s*VALUES\s*\((.*)\);$/);
  if (!match) continue;
  const [, table, explicitCols, rawValues] = match;
  const cols = explicitCols ? explicitCols.replace(/"/g, "") : TABLE_COLUMNS[table];
  if (!cols) continue;

  // Replace SQLite `char(10)` / `char(13)` string concatenation if present
  const pgValues = rawValues
    .replace(/'\s*\|\|\s*char\(10\)\s*\|\|\s*'/g, "\n")
    .replace(/'\s*\|\|\s*char\(13\)\s*\|\|\s*'/g, "\r");

  inserts.push(`INSERT INTO ${table} ${cols} VALUES (${pgValues}) ON CONFLICT DO NOTHING;`);
  convertedCount++;
}

const output = [
  "-- Generated from Cloudflare D1 export for Neon PostgreSQL (Vercel)",
  `-- Converted ${convertedCount} rows`,
  "",
  "BEGIN;",
  schemaSql.trim(),
  "",
  ...inserts,
  "COMMIT;",
  "",
].join("\n");

fs.writeFileSync(outPath, output, "utf-8");
console.log(`Wrote ${convertedCount} INSERT statements to ${outPath}`);
