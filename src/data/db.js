'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const defaultPath = path.join(__dirname, '..', '..', 'data', 'campus-connect.db');
const databasePath = process.env.DB_PATH || defaultPath;
fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec('PRAGMA foreign_keys = ON;');

const migrationsDir = path.join(__dirname, '..', '..', 'migrations');
const migrations = fs.readdirSync(migrationsDir)
  .filter(file => file.endsWith('.sql'))
  .sort();

for (const migration of migrations) {
  const sql = fs.readFileSync(path.join(migrationsDir, migration), 'utf8');
  db.exec(sql);
}

function closeDatabase() {
  db.close();
}

module.exports = { db, databasePath, closeDatabase };
