'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.resolve(process.cwd(), process.env.DB_PATH || './data/consultations.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS consultations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    company_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT DEFAULT '',
    monthly_budget TEXT DEFAULT '',
    team_size TEXT NOT NULL,
    industry TEXT DEFAULT '',
    areas_json TEXT NOT NULL DEFAULT '[]',
    biggest_time_sink TEXT DEFAULT '',
    consent INTEGER NOT NULL DEFAULT 1,
    ip_address TEXT DEFAULT '',
    user_agent TEXT DEFAULT '',
    notification_status TEXT DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );

  CREATE INDEX IF NOT EXISTS idx_consultations_created_at
    ON consultations (created_at DESC);
`);

// Bezpieczna migracja dla istniejących baz na VPS (dodaje kolumnę monthly_budget bez utraty danych)
const existingColumns = db.prepare('PRAGMA table_info(consultations)').all().map((c) => c.name);
if (!existingColumns.includes('monthly_budget')) {
  db.exec("ALTER TABLE consultations ADD COLUMN monthly_budget TEXT DEFAULT ''");
}

const insertStmt = db.prepare(`
  INSERT INTO consultations (
    full_name,
    company_name,
    email,
    phone,
    monthly_budget,
    team_size,
    industry,
    areas_json,
    biggest_time_sink,
    consent,
    ip_address,
    user_agent
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const updateStatusStmt = db.prepare(`
  UPDATE consultations
  SET notification_status = ?
  WHERE id = ?
`);

const listStmt = db.prepare(`
  SELECT
    id,
    full_name,
    company_name,
    email,
    phone,
    monthly_budget,
    team_size,
    industry,
    areas_json,
    biggest_time_sink,
    consent,
    notification_status,
    created_at
  FROM consultations
  ORDER BY id DESC
  LIMIT ?
`);

function formatRow(row) {
  let areas = [];
  try {
    areas = JSON.parse(row.areas_json || '[]');
  } catch {
    areas = [];
  }

  return {
    id: row.id,
    fullName: row.full_name,
    companyName: row.company_name,
    email: row.email,
    phone: row.phone,
    monthlyBudget: row.monthly_budget || 'Nie podano',
    teamSize: row.team_size,
    industry: row.industry,
    areas,
    biggestTimeSink: row.biggest_time_sink,
    consent: Boolean(row.consent),
    notificationStatus: row.notification_status,
    createdAt: row.created_at,
  };
}

function insertConsultation(record) {
  const result = insertStmt.run(
    record.fullName,
    record.companyName,
    record.email,
    record.phone || '',
    record.monthlyBudget || 'Nie podano',
    record.teamSize,
    record.industry || '',
    JSON.stringify(record.areas || []),
    record.biggestTimeSink || '',
    record.consent ? 1 : 0,
    record.ipAddress || '',
    record.userAgent || ''
  );

  return {
    id: Number(result.lastInsertRowid),
    fullName: record.fullName,
    companyName: record.companyName,
    email: record.email,
    phone: record.phone || '',
    monthlyBudget: record.monthlyBudget || 'Nie podano',
    teamSize: record.teamSize,
    industry: record.industry || '',
    areas: record.areas || [],
    biggestTimeSink: record.biggestTimeSink || '',
    consent: Boolean(record.consent),
    createdAt: new Date().toISOString(),
  };
}

function updateNotificationStatus(id, status) {
  updateStatusStmt.run(status, id);
}

function listConsultations(limit = 200) {
  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 1000);
  return listStmt.all(safeLimit).map(formatRow);
}

function closeDatabase() {
  try {
    db.close();
  } catch {
    // ignore close errors on shutdown
  }
}

module.exports = {
  dbPath,
  insertConsultation,
  updateNotificationStatus,
  listConsultations,
  closeDatabase,
};
