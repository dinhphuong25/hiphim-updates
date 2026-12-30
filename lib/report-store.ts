import fs from "fs";
import path from "path";
import { ensureVercelDatabase, vercelSql } from "@/lib/vercel-db";
import { getD1Database } from "@/lib/d1-db";

export interface MovieReport {
  id: string;
  movieSlug: string;
  movieName: string;
  episodeName?: string;
  serverName?: string;
  issueType: string;
  description?: string;
  status: "pending" | "resolved";
  createdAt: number;
  ip?: string;
  userId?: string;
  userEmail?: string;
  userName?: string;
  resolvedAt?: number;
}

const REPORTS_FILE_PATH = path.join(process.cwd(), "data", "reports.json");

const IS_READONLY_FS = Boolean(process.env.VERCEL);

function ensureFileExists() {
  if (IS_READONLY_FS) return;
  const dir = path.dirname(REPORTS_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(REPORTS_FILE_PATH)) {
    fs.writeFileSync(REPORTS_FILE_PATH, JSON.stringify([], null, 2), "utf-8");
  }
}

function readReportsFromFile(): MovieReport[] {
  if (IS_READONLY_FS) return [];
  try {
    ensureFileExists();
    const data = fs.readFileSync(REPORTS_FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading reports file:", error);
    return [];
  }
}

function writeReportsToFile(reports: MovieReport[]): void {
  if (IS_READONLY_FS) return;
  try {
    ensureFileExists();
    fs.writeFileSync(REPORTS_FILE_PATH, JSON.stringify(reports, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing reports file:", error);
  }
}

let reportsTableEnsured = false;

async function ensureReportsTable() {
  if (reportsTableEnsured) return true;
  if (!(await ensureVercelDatabase()) || !vercelSql) return false;
  try {
    await vercelSql`
      CREATE TABLE IF NOT EXISTS hiphim_reports (
        id TEXT PRIMARY KEY,
        movie_slug TEXT NOT NULL,
        movie_name TEXT NOT NULL,
        episode_name TEXT,
        server_name TEXT,
        issue_type TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'pending',
        created_at BIGINT NOT NULL,
        user_id TEXT,
        user_email TEXT,
        user_name TEXT,
        resolved_at BIGINT,
        data JSONB
      )
    `;

    reportsTableEnsured = true;
    return true;
  } catch (err) {
    console.error("Error ensuring reports table:", err);
    return false;
  }
}

export async function createReport(
  reportData: Omit<MovieReport, "id" | "status" | "createdAt">
): Promise<MovieReport> {
  const newReport: MovieReport = {
    id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    ...reportData,
    status: "pending",
    createdAt: Date.now(),
  };

  const d1 = await getD1Database();
  if (d1) {
    try {
      await d1
        .prepare(
          "INSERT INTO hiphim_reports (id, movie_slug, movie_name, episode_name, server_name, issue_type, description, status, created_at, user_id, user_email, user_name, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        )
        .bind(
          newReport.id,
          newReport.movieSlug,
          newReport.movieName,
          newReport.episodeName || "",
          newReport.serverName || "",
          newReport.issueType,
          newReport.description || "",
          newReport.status,
          newReport.createdAt,
          newReport.userId || null,
          newReport.userEmail || null,
          newReport.userName || null,
          JSON.stringify(newReport)
        )
        .run();
    } catch (err) {
      console.warn("[D1] Failed to insert report into D1:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      await vercelSql`
        INSERT INTO hiphim_reports (
          id, movie_slug, movie_name, episode_name, server_name, issue_type, description, status, created_at, user_id, user_email, user_name, data
        ) VALUES (
          ${newReport.id},
          ${newReport.movieSlug},
          ${newReport.movieName},
          ${newReport.episodeName || ""},
          ${newReport.serverName || ""},
          ${newReport.issueType},
          ${newReport.description || ""},
          ${newReport.status},
          ${newReport.createdAt},
          ${newReport.userId || null},
          ${newReport.userEmail || null},
          ${newReport.userName || null},
          ${JSON.stringify(newReport)}::jsonb
        )
      `;
    } catch (err) {
      console.error("Failed to insert report into DB, falling back to file:", err);
    }
  }

  // Always write to file as fallback/sync
  const reports = readReportsFromFile();
  reports.unshift(newReport);
  // Cap at 1000 reports to avoid unlimited growth
  writeReportsToFile(reports.slice(0, 1000));

  return newReport;
}

export async function getReports(limit = 100): Promise<MovieReport[]> {
  const d1 = await getD1Database();
  if (d1) {
    try {
      const { results } = await d1
        .prepare("SELECT data FROM hiphim_reports ORDER BY created_at DESC LIMIT ?")
        .bind(limit)
        .all<{ data: string }>();
      if (results && results.length > 0) {
        return results.map((r) => JSON.parse(r.data) as MovieReport);
      }
    } catch (err) {
      console.warn("[D1] Failed to fetch reports from D1:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = await vercelSql`
        SELECT data FROM hiphim_reports ORDER BY created_at DESC LIMIT ${limit}
      `;
      if (rows && rows.length > 0) {
        return rows.map((r: any) => r.data as MovieReport);
      }
    } catch (err) {
      console.error("Failed to fetch reports from DB, falling back to file:", err);
    }
  }

  return readReportsFromFile().slice(0, limit);
}

export async function getUserReports(userEmail: string, userId?: string, limit = 50): Promise<MovieReport[]> {
  const normalizedEmail = (userEmail || "").trim().toLowerCase();

  const d1 = await getD1Database();
  if (d1) {
    try {
      const { results } = userId
        ? await d1
            .prepare(
              "SELECT data FROM hiphim_reports WHERE LOWER(user_email) = ? OR user_id = ? ORDER BY created_at DESC LIMIT ?"
            )
            .bind(normalizedEmail, userId, limit)
            .all<{ data: string }>()
        : await d1
            .prepare("SELECT data FROM hiphim_reports WHERE LOWER(user_email) = ? ORDER BY created_at DESC LIMIT ?")
            .bind(normalizedEmail, limit)
            .all<{ data: string }>();
      if (results) {
        return results.map((r) => JSON.parse(r.data) as MovieReport);
      }
    } catch (err) {
      console.warn("[D1] Failed to fetch user reports from D1:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = userId
        ? await vercelSql`
            SELECT data FROM hiphim_reports
            WHERE LOWER(user_email) = ${normalizedEmail} OR user_id = ${userId}
            ORDER BY created_at DESC
            LIMIT ${limit}
          `
        : await vercelSql`
            SELECT data FROM hiphim_reports
            WHERE LOWER(user_email) = ${normalizedEmail}
            ORDER BY created_at DESC
            LIMIT ${limit}
          `;
      if (rows) {
        return rows.map((r: { data: MovieReport }) => r.data);
      }
    } catch (err) {
      console.error("Failed to fetch user reports from DB:", err);
    }
  }

  return readReportsFromFile()
    .filter((r) => {
      const emailMatch = r.userEmail && r.userEmail.trim().toLowerCase() === normalizedEmail;
      const idMatch = userId && r.userId === userId;
      return emailMatch || idMatch;
    })
    .slice(0, limit);
}

export async function getPendingReportsCount(): Promise<number> {
  const d1 = await getD1Database();
  if (d1) {
    try {
      const row = await d1
        .prepare("SELECT COUNT(*) as count FROM hiphim_reports WHERE status = 'pending'")
        .first<{ count: number }>();
      if (row) return Number(row.count) || 0;
    } catch (err) {
      console.warn("[D1] Failed to count pending reports from D1:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = await vercelSql`
        SELECT COUNT(*)::int as count FROM hiphim_reports WHERE status = 'pending'
      `;
      if (rows && rows.length > 0) {
        return Number(rows[0].count) || 0;
      }
    } catch (err) {
      console.error("Failed to count pending reports from DB, falling back to file:", err);
    }
  }

  return readReportsFromFile().filter((r) => r.status === "pending").length;
}

export async function updateReportStatus(id: string, status: "pending" | "resolved"): Promise<boolean> {
  const resolvedAt = status === "resolved" ? Date.now() : null;
  let updatedInDb = false;

  const d1 = await getD1Database();
  if (d1) {
    try {
      const row = await d1.prepare("SELECT data FROM hiphim_reports WHERE id = ?").bind(id).first<{ data: string }>();
      if (row?.data) {
        const report = JSON.parse(row.data) as MovieReport;
        report.status = status;
        if (resolvedAt) report.resolvedAt = resolvedAt;
        else delete report.resolvedAt;
        await d1
          .prepare("UPDATE hiphim_reports SET status = ?, resolved_at = ?, data = ? WHERE id = ?")
          .bind(status, resolvedAt, JSON.stringify(report), id)
          .run();
        updatedInDb = true;
      }
    } catch (err) {
      console.warn("[D1] Failed to update report status in D1:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = resolvedAt
        ? await vercelSql`
            UPDATE hiphim_reports 
            SET status = ${status},
                resolved_at = ${resolvedAt},
                data = jsonb_set(
                  jsonb_set(data, '{status}', to_jsonb(${status}::text)),
                  '{resolvedAt}', to_jsonb(${resolvedAt}::bigint)
                )
            WHERE id = ${id}
            RETURNING id
          `
        : await vercelSql`
            UPDATE hiphim_reports 
            SET status = ${status}, 
                resolved_at = NULL,
                data = jsonb_set(data, '{status}', to_jsonb(${status}::text)) - 'resolvedAt'
            WHERE id = ${id}
            RETURNING id
          `;
      if (Array.isArray(rows) && rows.length > 0) updatedInDb = true;
    } catch (err) {
      console.error("Failed to update report status in DB:", err);
    }
  }

  if (IS_READONLY_FS) return updatedInDb;

  const reports = readReportsFromFile();
  const target = reports.find((r) => r.id === id);
  if (target) {
    target.status = status;
    if (resolvedAt) {
      target.resolvedAt = resolvedAt;
    } else {
      delete target.resolvedAt;
    }
    writeReportsToFile(reports);
    return true;
  }
  return updatedInDb;
}

export async function deleteReport(id: string): Promise<boolean> {
  let deletedInDb = false;
  const d1 = await getD1Database();
  if (d1) {
    try {
      const res = await d1.prepare("DELETE FROM hiphim_reports WHERE id = ?").bind(id).run();
      if ((res as { meta?: { changes?: number } })?.meta?.changes) deletedInDb = true;
    } catch (err) {
      console.warn("[D1] Failed to delete report from D1:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = await vercelSql`DELETE FROM hiphim_reports WHERE id = ${id} RETURNING id`;
      if (Array.isArray(rows) && rows.length > 0) deletedInDb = true;
    } catch (err) {
      console.error("Failed to delete report from DB:", err);
    }
  }

  if (IS_READONLY_FS) return deletedInDb;

  const reports = readReportsFromFile();
  const filtered = reports.filter((r) => r.id !== id);
  if (filtered.length !== reports.length) {
    writeReportsToFile(filtered);
    return true;
  }
  return deletedInDb;
}

export async function resolveAllPendingReportsPersistent(): Promise<number> {
  const resolvedAt = Date.now();
  const d1 = await getD1Database();
  if (d1) {
    try {
      const { results } = await d1
        .prepare("SELECT id, data FROM hiphim_reports WHERE status = 'pending'")
        .all<{ id: string; data: string }>();
      if (results && results.length > 0) {
        const stmts = results.map((row) => {
          const parsed = JSON.parse(row.data) as MovieReport;
          parsed.status = "resolved";
          parsed.resolvedAt = resolvedAt;
          return d1
            .prepare("UPDATE hiphim_reports SET status = 'resolved', resolved_at = ?, data = ? WHERE id = ?")
            .bind(resolvedAt, JSON.stringify(parsed), row.id);
        });
        await d1.batch(stmts);
        return results.length;
      }
    } catch (err) {
      console.warn("[D1] Batch resolve pending reports failed:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = await vercelSql`
        UPDATE hiphim_reports
        SET status = 'resolved',
            resolved_at = ${resolvedAt},
            data = jsonb_set(
              jsonb_set(data, '{status}', '"resolved"'::jsonb),
              '{resolvedAt}', to_jsonb(${resolvedAt}::bigint)
            )
        WHERE status = 'pending'
        RETURNING id
      `;
      return Array.isArray(rows) ? rows.length : 0;
    } catch (err) {
      console.error("Batch resolve pending reports failed:", err);
    }
  }

  if (IS_READONLY_FS) return 0;
  const reports = readReportsFromFile();
  let count = 0;
  for (const r of reports) {
    if (r.status === "pending") {
      r.status = "resolved";
      r.resolvedAt = resolvedAt;
      count++;
    }
  }
  if (count > 0) writeReportsToFile(reports);
  return count;
}

export async function clearAllResolvedReportsPersistent(): Promise<number> {
  const d1 = await getD1Database();
  if (d1) {
    try {
      const res = await d1.prepare("DELETE FROM hiphim_reports WHERE status = 'resolved'").run();
      return Number((res as { meta?: { changes?: number } })?.meta?.changes || 0);
    } catch (err) {
      console.warn("[D1] Batch delete resolved reports failed:", err);
    }
  }

  const hasDb = await ensureReportsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = await vercelSql`DELETE FROM hiphim_reports WHERE status = 'resolved' RETURNING id`;
      return Array.isArray(rows) ? rows.length : 0;
    } catch (err) {
      console.error("Batch delete resolved reports failed:", err);
    }
  }

  if (IS_READONLY_FS) return 0;
  const reports = readReportsFromFile();
  const remaining = reports.filter((r) => r.status !== "resolved");
  const removed = reports.length - remaining.length;
  if (removed > 0) writeReportsToFile(remaining);
  return removed;
}
