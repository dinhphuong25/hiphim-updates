-- PostgreSQL (Neon / Vercel) Schema for Hi Phim

CREATE TABLE IF NOT EXISTS hiphim_users (
  email TEXT PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  data JSONB NOT NULL,
  updated_at BIGINT
);
CREATE INDEX IF NOT EXISTS hiphim_users_id_idx ON hiphim_users (id);
CREATE INDEX IF NOT EXISTS idx_hiphim_users_updated ON hiphim_users (updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_hiphim_users_created ON hiphim_users ((data->>'createdAt') DESC);

CREATE TABLE IF NOT EXISTS hiphim_pending_registrations (
  email TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_hiphim_pending_expires ON hiphim_pending_registrations (expires_at);

CREATE TABLE IF NOT EXISTS hiphim_ratings (
  slug TEXT PRIMARY KEY,
  total_score DOUBLE PRECISION NOT NULL DEFAULT 0,
  total_votes INT NOT NULL DEFAULT 0,
  updated_at BIGINT NOT NULL DEFAULT 0,
  data JSONB
);
CREATE INDEX IF NOT EXISTS idx_hiphim_ratings_updated ON hiphim_ratings (updated_at DESC);

CREATE TABLE IF NOT EXISTS hiphim_rating_votes (
  slug TEXT NOT NULL,
  voter TEXT NOT NULL,
  score INT NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (slug, voter)
);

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
);
CREATE INDEX IF NOT EXISTS idx_hiphim_reports_created ON hiphim_reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hiphim_reports_status ON hiphim_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hiphim_reports_slug ON hiphim_reports (movie_slug);
CREATE INDEX IF NOT EXISTS idx_hiphim_reports_user_email ON hiphim_reports (user_email, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hiphim_reports_user_id ON hiphim_reports (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS hiphim_system_notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT NOT NULL,
  link TEXT,
  created_at BIGINT NOT NULL,
  author TEXT,
  data JSONB
);
CREATE INDEX IF NOT EXISTS idx_hiphim_notif_created ON hiphim_system_notifications (created_at DESC);

CREATE TABLE IF NOT EXISTS hiphim_site_config (
  key TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at BIGINT
);

CREATE TABLE IF NOT EXISTS hiphim_rate_limits (
  key TEXT PRIMARY KEY,
  count INT NOT NULL DEFAULT 0,
  reset_at BIGINT NOT NULL DEFAULT 0,
  lock_until BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_hiphim_rate_limits_reset ON hiphim_rate_limits (reset_at);

CREATE TABLE IF NOT EXISTS hiphim_ads_stats (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  placement TEXT NOT NULL,
  impressions INT NOT NULL DEFAULT 0,
  clicks INT NOT NULL DEFAULT 0,
  updated_at BIGINT
);
CREATE INDEX IF NOT EXISTS idx_hiphim_ads_stats_date ON hiphim_ads_stats (date);
