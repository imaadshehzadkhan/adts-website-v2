-- ADTS Leads Dashboard — database schema
-- MySQL 5.7+ / 8.x and MariaDB 10.4+ (Hostinger). Import once in phpMyAdmin, then import seed_assistant.sql.
-- All times are stored in UTC.

SET NAMES utf8mb4;

-- Anonymous browsing sessions. Only created for visitors who accepted analytics.
-- `visitor_id` is a random ID kept in the visitor's browser; it never identifies a person.
CREATE TABLE IF NOT EXISTS sessions (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id    CHAR(36)        NOT NULL,
  visitor_id    CHAR(36)        NOT NULL,
  started_at    DATETIME        NOT NULL,
  last_seen_at  DATETIME        NOT NULL,
  landing_page  VARCHAR(255)    NOT NULL DEFAULT '/',
  referrer_host VARCHAR(190)    NULL,
  utm_source    VARCHAR(100)    NULL,
  utm_medium    VARCHAR(100)    NULL,
  utm_campaign  VARCHAR(100)    NULL,
  device        VARCHAR(10)     NOT NULL DEFAULT 'desktop',
  browser       VARCHAR(30)     NULL,
  os            VARCHAR(30)     NULL,
  page_views    INT UNSIGNED    NOT NULL DEFAULT 0,
  event_count   INT UNSIGNED    NOT NULL DEFAULT 0,
  lead_id       BIGINT UNSIGNED NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_session (session_id),
  KEY idx_started (started_at),
  KEY idx_visitor (visitor_id),
  KEY idx_lead (lead_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- What happened in a session. No form field values are ever stored here.
CREATE TABLE IF NOT EXISTS events (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  session_id  CHAR(36)        NOT NULL,
  occurred_at DATETIME(3)     NOT NULL,
  type        VARCHAR(32)     NOT NULL,
  name        VARCHAR(160)    NULL,
  path        VARCHAR(255)    NULL,
  meta        TEXT            NULL,
  PRIMARY KEY (id),
  KEY idx_session_time (session_id, occurred_at),
  KEY idx_type_time (type, occurred_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Team members who can sign in to the dashboard.
CREATE TABLE IF NOT EXISTS admin_users (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(190)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          VARCHAR(10)   NOT NULL DEFAULT 'member',  -- admin | member
  active        TINYINT(1)    NOT NULL DEFAULT 1,
  created_at    DATETIME      NOT NULL,
  last_login_at DATETIME      NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Enquiries people chose to send us.
CREATE TABLE IF NOT EXISTS leads (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at      DATETIME        NOT NULL,
  updated_at      DATETIME        NOT NULL,
  name            VARCHAR(100)    NOT NULL,
  email           VARCHAR(190)    NULL,
  phone           VARCHAR(32)     NULL,
  organisation    VARCHAR(150)    NULL,
  audience        VARCHAR(40)     NULL,
  services        VARCHAR(500)    NULL,
  message         TEXT            NOT NULL,
  source          VARCHAR(30)     NOT NULL DEFAULT 'contact_form',
  page            VARCHAR(255)    NULL,
  session_id      CHAR(36)        NULL,
  status          VARCHAR(20)     NOT NULL DEFAULT 'new',  -- new | contacted | qualified | proposal | won | lost | spam
  assigned_to     INT UNSIGNED    NULL,
  follow_up_at    DATE            NULL,
  spam_score      TINYINT UNSIGNED NOT NULL DEFAULT 0,
  consent_version VARCHAR(20)     NOT NULL,
  ip_hash         CHAR(64)        NULL,
  PRIMARY KEY (id),
  KEY idx_created (created_at),
  KEY idx_status (status),
  KEY idx_assigned (assigned_to),
  KEY idx_follow (follow_up_at),
  KEY idx_session (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Notes, status changes and assignments on a lead.
CREATE TABLE IF NOT EXISTS lead_activity (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  lead_id    BIGINT UNSIGNED NOT NULL,
  admin_id   INT UNSIGNED    NULL,
  created_at DATETIME        NOT NULL,
  kind       VARCHAR(20)     NOT NULL,  -- created | note | status | assign | follow_up
  body       TEXT            NULL,
  PRIMARY KEY (id),
  KEY idx_lead (lead_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ADTS Assistant knowledge base (no paid AI: keyword + phrase matching).
CREATE TABLE IF NOT EXISTS assistant_qa (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  question     VARCHAR(255) NOT NULL,
  answer       TEXT         NOT NULL,
  keywords     VARCHAR(500) NOT NULL DEFAULT '',  -- comma separated; multi-word allowed
  alternatives TEXT         NULL,                 -- one alternative phrasing per line
  recommend    VARCHAR(100) NOT NULL DEFAULT '',  -- comma separated service keys
  cta_label    VARCHAR(60)  NULL,
  cta_href     VARCHAR(190) NULL,
  active       TINYINT(1)   NOT NULL DEFAULT 1,
  sort_order   INT          NOT NULL DEFAULT 100,
  hits         INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at   DATETIME     NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Questions asked to the assistant (text only kept when the visitor accepted analytics).
CREATE TABLE IF NOT EXISTS assistant_logs (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at DATETIME        NOT NULL,
  session_id CHAR(36)        NULL,
  source     VARCHAR(30)     NULL,
  query      VARCHAR(300)    NOT NULL,
  qa_id      INT UNSIGNED    NULL,
  score      SMALLINT        NOT NULL DEFAULT 0,
  answered   TINYINT(1)      NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_created (created_at),
  KEY idx_answered (answered, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Fixed-window rate limiting keyed by a daily-rotating hash of the IP address.
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket       VARCHAR(40) NOT NULL,
  key_hash     CHAR(64)    NOT NULL,
  window_start INT UNSIGNED NOT NULL,
  hits         INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, key_hash, window_start),
  KEY idx_window (window_start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dashboard sign-in attempts (for brute-force throttling).
CREATE TABLE IF NOT EXISTS login_attempts (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  key_hash     CHAR(64)   NOT NULL,
  email_hash   CHAR(64)   NOT NULL,
  attempted_at DATETIME   NOT NULL,
  success      TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_key (key_hash, attempted_at),
  KEY idx_email (email_hash, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
