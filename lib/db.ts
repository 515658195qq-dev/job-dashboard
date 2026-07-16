import Database from 'better-sqlite3';
import path from 'path';
import { randomUUID } from 'crypto';
import type { Job, Score, PipelineEntry, JobWithScore, PipelineStatus } from './types';

const DB_PATH = path.join(process.cwd(), 'interview.db');
let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma('journal_mode = WAL');
    initSchema(_db);
  }
  return _db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      salary TEXT,
      url TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'jsearch',
      raw_data TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS scores (
      job_id TEXT PRIMARY KEY,
      opportunity_score INTEGER NOT NULL,
      fit_score INTEGER NOT NULL,
      interview_probability INTEGER NOT NULL,
      ats_current INTEGER NOT NULL,
      ats_potential INTEGER NOT NULL,
      ats_gain INTEGER NOT NULL,
      sponsorship_score INTEGER NOT NULL,
      roi_score INTEGER NOT NULL,
      priority TEXT NOT NULL,
      strengths TEXT NOT NULL,
      risks TEXT NOT NULL,
      ats_keywords TEXT NOT NULL,
      portfolio_rec TEXT NOT NULL,
      reasoning TEXT NOT NULL,
      scored_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pipeline (
      id TEXT PRIMARY KEY,
      job_id TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'interested',
      notes TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );
  `);
}

// ── Jobs ──────────────────────────────────────────────

export function insertJob(job: Job): void {
  getDb().prepare(`
    INSERT OR IGNORE INTO jobs
      (id, title, company, location, salary, url, description, source, raw_data, created_at)
    VALUES
      (@id, @title, @company, @location, @salary, @url, @description, @source, @raw_data, @created_at)
  `).run(job);
}

export function jobExistsByUrl(url: string): boolean {
  const row = getDb().prepare('SELECT id FROM jobs WHERE url = ?').get(url) as { id: string } | undefined;
  return !!row;
}

export function getTopJobs(limit = 5): JobWithScore[] {
  const jobs = getDb().prepare(`
    SELECT j.* FROM jobs j
    INNER JOIN scores s ON j.id = s.job_id
    WHERE s.priority != 'avoid'
    ORDER BY s.opportunity_score DESC
    LIMIT ?
  `).all(limit) as Job[];
  return jobs.map(hydrate);
}

export function getAllJobs(): JobWithScore[] {
  const jobs = getDb().prepare('SELECT * FROM jobs ORDER BY created_at DESC').all() as Job[];
  return jobs.map(hydrate);
}

export function getJobById(id: string): JobWithScore | null {
  const job = getDb().prepare('SELECT * FROM jobs WHERE id = ?').get(id) as Job | undefined;
  return job ? hydrate(job) : null;
}

export function deleteJob(id: string): void {
  getDb().prepare('DELETE FROM jobs WHERE id = ?').run(id);
}

function hydrate(job: Job): JobWithScore {
  return {
    ...job,
    score: getScore(job.id),
    pipeline: getPipelineEntry(job.id),
  };
}

// ── Scores ────────────────────────────────────────────

export function insertScore(score: Score): void {
  getDb().prepare(`
    INSERT OR REPLACE INTO scores
      (job_id, opportunity_score, fit_score, interview_probability, ats_current, ats_potential,
       ats_gain, sponsorship_score, roi_score, priority, strengths, risks, ats_keywords,
       portfolio_rec, reasoning, scored_at)
    VALUES
      (@job_id, @opportunity_score, @fit_score, @interview_probability, @ats_current, @ats_potential,
       @ats_gain, @sponsorship_score, @roi_score, @priority, @strengths, @risks, @ats_keywords,
       @portfolio_rec, @reasoning, @scored_at)
  `).run({
    ...score,
    strengths: JSON.stringify(score.strengths),
    risks: JSON.stringify(score.risks),
    ats_keywords: JSON.stringify(score.ats_keywords),
    portfolio_rec: JSON.stringify(score.portfolio_rec),
  });
}

export function getScore(jobId: string): Score | null {
  const row = getDb().prepare('SELECT * FROM scores WHERE job_id = ?').get(jobId) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    ...(row as Omit<Score, 'strengths' | 'risks' | 'ats_keywords' | 'portfolio_rec'>),
    strengths: JSON.parse(row.strengths as string),
    risks: JSON.parse(row.risks as string),
    ats_keywords: JSON.parse(row.ats_keywords as string),
    portfolio_rec: JSON.parse(row.portfolio_rec as string),
  } as Score;
}

// ── Pipeline ──────────────────────────────────────────

export function getPipelineEntry(jobId: string): PipelineEntry | null {
  return getDb().prepare('SELECT * FROM pipeline WHERE job_id = ?').get(jobId) as PipelineEntry | null;
}

export function upsertPipeline(jobId: string, status: PipelineStatus, notes?: string): void {
  const existing = getPipelineEntry(jobId);
  if (existing) {
    getDb().prepare(`
      UPDATE pipeline SET status = ?, notes = ?, updated_at = datetime('now') WHERE job_id = ?
    `).run(status, notes ?? existing.notes, jobId);
  } else {
    getDb().prepare(`
      INSERT INTO pipeline (id, job_id, status, notes, updated_at)
      VALUES (?, ?, ?, ?, datetime('now'))
    `).run(randomUUID(), jobId, status, notes ?? null);
  }
}

export function getAllPipelineJobs(): JobWithScore[] {
  const entries = getDb().prepare(
    'SELECT job_id FROM pipeline ORDER BY updated_at DESC'
  ).all() as { job_id: string }[];
  return entries.map(e => getJobById(e.job_id)).filter(Boolean) as JobWithScore[];
}

// ── Stats ─────────────────────────────────────────────

export function getStats(): {
  todayCount: number;
  avgScore: number;
  predictedInterviews: number;
  appliedCount: number;
  activePipelines: number;
} {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];

  const todayCount = (db.prepare(
    `SELECT COUNT(*) as c FROM jobs WHERE created_at >= ?`
  ).get(`${today} 00:00:00`) as { c: number }).c;

  const scoreStats = db.prepare(`
    SELECT
      COALESCE(AVG(opportunity_score), 0) as avg,
      COALESCE(SUM(CASE WHEN interview_probability >= 70 THEN 1 ELSE 0 END), 0) as predicted
    FROM scores
  `).get() as { avg: number; predicted: number };

  const appliedCount = (db.prepare(
    `SELECT COUNT(*) as c FROM pipeline WHERE status NOT IN ('interested', 'rejected')`
  ).get() as { c: number }).c;

  const activePipelines = (db.prepare(
    `SELECT COUNT(*) as c FROM pipeline WHERE status NOT IN ('offer', 'rejected')`
  ).get() as { c: number }).c;

  return {
    todayCount,
    avgScore: Math.round(scoreStats.avg),
    predictedInterviews: scoreStats.predicted,
    appliedCount,
    activePipelines,
  };
}
