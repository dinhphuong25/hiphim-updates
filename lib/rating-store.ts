import fs from "fs";
import path from "path";
import { ensureVercelDatabase, vercelSql } from "@/lib/vercel-db";
import { getD1Database } from "@/lib/d1-db";

export interface MovieRatingSummary {
  slug: string;
  averageScore: number;
  totalVotes: number;
  distribution?: Record<number, number>;
}

interface StoredRatingData {
  [slug: string]: {
    totalScore: number;
    totalVotes: number;
    userVotes?: Record<string, number>;
  };
}

const RATINGS_FILE_PATH = path.join(process.cwd(), "data", "ratings.json");

const IS_READONLY_FS = Boolean(process.env.VERCEL);

function ensureFileExists() {
  if (IS_READONLY_FS) return;
  const dir = path.dirname(RATINGS_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(RATINGS_FILE_PATH)) {
    fs.writeFileSync(RATINGS_FILE_PATH, JSON.stringify({}, null, 2), "utf-8");
  }
}

function readRatingsFromFile(): StoredRatingData {
  if (IS_READONLY_FS) return {};
  try {
    ensureFileExists();
    const data = fs.readFileSync(RATINGS_FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading ratings file:", error);
    return {};
  }
}

function writeRatingsToFile(data: StoredRatingData): void {
  if (IS_READONLY_FS) return;
  try {
    ensureFileExists();
    fs.writeFileSync(RATINGS_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing ratings file:", error);
  }
}

let ratingsTableEnsured = false;

async function ensureRatingsTable() {
  if (ratingsTableEnsured) return true;
  if (!(await ensureVercelDatabase()) || !vercelSql) return false;
  try {
    await vercelSql`
      CREATE TABLE IF NOT EXISTS hiphim_ratings (
        slug TEXT PRIMARY KEY,
        total_score DOUBLE PRECISION NOT NULL DEFAULT 0,
        total_votes INT NOT NULL DEFAULT 0,
        updated_at BIGINT NOT NULL,
        data JSONB
      )
    `;
    ratingsTableEnsured = true;
    return true;
  } catch (err) {
    console.error("Error ensuring ratings table:", err);
    return false;
  }
}

// Generate realistic deterministic seed rating for new movies based on slug hash
function getInitialSeedRating(slug: string): { score: number; votes: number } {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash << 5) - hash + slug.charCodeAt(i);
    hash |= 0;
  }
  const positiveHash = Math.abs(hash);
  const score = 8.0 + (positiveHash % 19) / 10; // 8.0 to 9.8
  const votes = 40 + (positiveHash % 160); // 40 to 200 votes
  return { score: parseFloat(score.toFixed(1)), votes };
}

export async function getMovieRating(slug: string): Promise<MovieRatingSummary> {
  const seed = getInitialSeedRating(slug);

  const d1 = await getD1Database();
  if (d1) {
    try {
      const row = await d1
        .prepare("SELECT total_score, total_votes FROM hiphim_ratings WHERE slug = ?")
        .bind(slug)
        .first<{ total_score: number; total_votes: number }>();
      if (row) {
        const totalScore = (seed.score * seed.votes) + Number(row.total_score);
        const totalVotes = seed.votes + Number(row.total_votes);
        const average = totalVotes > 0 ? parseFloat((totalScore / totalVotes).toFixed(1)) : seed.score;
        return {
          slug,
          averageScore: average,
          totalVotes,
        };
      }
    } catch (err) {
      console.warn("[D1] Failed to query rating from D1:", err);
    }
  }

  const hasDb = await ensureRatingsTable();
  if (hasDb && vercelSql) {
    try {
      const rows = await vercelSql`
        SELECT total_score, total_votes FROM hiphim_ratings WHERE slug = ${slug}
      `;
      if (rows && rows.length > 0) {
        const row = rows[0] as any;
        const totalScore = (seed.score * seed.votes) + Number(row.total_score);
        const totalVotes = seed.votes + Number(row.total_votes);
        const average = totalVotes > 0 ? parseFloat((totalScore / totalVotes).toFixed(1)) : seed.score;
        return {
          slug,
          averageScore: average,
          totalVotes,
        };
      }
    } catch (err) {
      console.error("Failed to query rating from DB:", err);
    }
  }

  const fileData = readRatingsFromFile();
  const entry = fileData[slug];
  if (entry) {
    const totalScore = (seed.score * seed.votes) + entry.totalScore;
    const totalVotes = seed.votes + entry.totalVotes;
    const average = totalVotes > 0 ? parseFloat((totalScore / totalVotes).toFixed(1)) : seed.score;
    return {
      slug,
      averageScore: average,
      totalVotes,
    };
  }

  return {
    slug,
    averageScore: seed.score,
    totalVotes: seed.votes,
  };
}

function buildSummary(slug: string, storedScore: number, storedVotes: number): MovieRatingSummary {
  const seed = getInitialSeedRating(slug);
  const totalScore = seed.score * seed.votes + storedScore;
  const totalVotes = seed.votes + storedVotes;
  return {
    slug,
    averageScore: totalVotes > 0 ? parseFloat((totalScore / totalVotes).toFixed(1)) : seed.score,
    totalVotes,
  };
}

let d1VotesTableEnsured = false;
let pgVotesTableEnsured = false;

/**
 * Stores one vote per (slug, voter) and applies the score delta atomically to the
 * aggregate row, so existing totals are preserved and repeat votes only replace.
 */
async function submitRatingToD1(
  d1: NonNullable<Awaited<ReturnType<typeof getD1Database>>>,
  slug: string,
  score: number,
  voter: string
): Promise<MovieRatingSummary> {
  if (!d1VotesTableEnsured) {
    await d1
      .prepare(
        "CREATE TABLE IF NOT EXISTS hiphim_rating_votes (slug TEXT NOT NULL, voter TEXT NOT NULL, score INTEGER NOT NULL, updated_at INTEGER NOT NULL, PRIMARY KEY (slug, voter))"
      )
      .run();
    d1VotesTableEnsured = true;
  }

  const prev = await d1
    .prepare("SELECT score FROM hiphim_rating_votes WHERE slug = ? AND voter = ?")
    .bind(slug, voter)
    .first<{ score: number }>();
  const scoreDelta = score - (prev ? Number(prev.score) : 0);
  const votesDelta = prev ? 0 : 1;
  const now = Date.now();

  await d1.batch([
    d1
      .prepare(
        "INSERT INTO hiphim_rating_votes (slug, voter, score, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(slug, voter) DO UPDATE SET score = excluded.score, updated_at = excluded.updated_at"
      )
      .bind(slug, voter, score, now),
    d1
      .prepare(
        "INSERT INTO hiphim_ratings (slug, total_score, total_votes, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(slug) DO UPDATE SET total_score = total_score + ?, total_votes = total_votes + ?, updated_at = ?"
      )
      .bind(slug, scoreDelta, votesDelta, now, scoreDelta, votesDelta, now),
  ]);

  const row = await d1
    .prepare("SELECT total_score, total_votes FROM hiphim_ratings WHERE slug = ?")
    .bind(slug)
    .first<{ total_score: number; total_votes: number }>();
  return buildSummary(slug, Number(row?.total_score ?? scoreDelta), Number(row?.total_votes ?? votesDelta));
}

async function submitRatingToPostgres(slug: string, score: number, voter: string): Promise<MovieRatingSummary> {
  const sql = vercelSql!;
  if (!pgVotesTableEnsured) {
    await sql`
      CREATE TABLE IF NOT EXISTS hiphim_rating_votes (
        slug TEXT NOT NULL,
        voter TEXT NOT NULL,
        score INT NOT NULL,
        updated_at BIGINT NOT NULL,
        PRIMARY KEY (slug, voter)
      )
    `;
    pgVotesTableEnsured = true;
  }

  const now = Date.now();
  // Single atomic CTE prevents double-counting total_votes or drifting total_score under concurrent votes
  const rows = await sql`
    WITH prev AS (
      SELECT score FROM hiphim_rating_votes WHERE slug = ${slug} AND voter = ${voter}
    ),
    upserted_vote AS (
      INSERT INTO hiphim_rating_votes (slug, voter, score, updated_at)
      VALUES (${slug}, ${voter}, ${score}, ${now})
      ON CONFLICT (slug, voter) DO UPDATE
      SET score = EXCLUDED.score, updated_at = EXCLUDED.updated_at
      RETURNING score
    ),
    delta AS (
      SELECT
        (${score}::double precision - COALESCE((SELECT score FROM prev), 0)::double precision) AS score_delta,
        CASE WHEN EXISTS (SELECT 1 FROM prev) THEN 0 ELSE 1 END AS votes_delta
    )
    INSERT INTO hiphim_ratings (slug, total_score, total_votes, updated_at)
    SELECT ${slug}, delta.score_delta, delta.votes_delta, ${now}
    FROM delta
    ON CONFLICT (slug) DO UPDATE
    SET total_score = hiphim_ratings.total_score + EXCLUDED.total_score,
        total_votes = hiphim_ratings.total_votes + EXCLUDED.total_votes,
        updated_at = EXCLUDED.updated_at
    RETURNING total_score, total_votes
  `;
  const row = rows[0] as { total_score: number; total_votes: number } | undefined;
  return buildSummary(slug, Number(row?.total_score ?? score), Number(row?.total_votes ?? 1));
}

export async function submitMovieRating(
  slug: string,
  score: number,
  userIdOrIp: string
): Promise<MovieRatingSummary> {
  const clampedScore = Math.max(1, Math.min(10, Math.round(score)));

  const d1 = await getD1Database();
  if (d1) {
    try {
      return await submitRatingToD1(d1, slug, clampedScore, userIdOrIp);
    } catch (err) {
      console.warn("[D1] Failed to save rating to D1:", err);
    }
  }

  if ((await ensureRatingsTable()) && vercelSql) {
    try {
      return await submitRatingToPostgres(slug, clampedScore, userIdOrIp);
    } catch (err) {
      console.error("Failed to save rating to DB:", err);
    }
  }

  // Local development fallback (file storage)
  const fileData = readRatingsFromFile();
  if (!fileData[slug]) {
    fileData[slug] = { totalScore: 0, totalVotes: 0, userVotes: {} };
  }

  const movieEntry = fileData[slug];
  if (!movieEntry.userVotes) movieEntry.userVotes = {};

  const previousUserScore = movieEntry.userVotes[userIdOrIp];
  if (previousUserScore !== undefined) {
    movieEntry.totalScore = movieEntry.totalScore - previousUserScore + clampedScore;
  } else {
    movieEntry.totalScore += clampedScore;
    movieEntry.totalVotes += 1;
  }
  movieEntry.userVotes[userIdOrIp] = clampedScore;

  writeRatingsToFile(fileData);
  return buildSummary(slug, movieEntry.totalScore, movieEntry.totalVotes);
}
