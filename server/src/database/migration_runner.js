import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDatabase, getDatabaseType, initDatabase } from './adapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function runMigrations(dialect = 'sqlite') {
  console.log(`=======================================================`);
  console.log(`RUNNING PRODUCTION DATABASE MIGRATIONS [Dialect: ${dialect.toUpperCase()}]`);
  console.log(`=======================================================`);

  const schemaFile = path.join(__dirname, 'migrations', `${dialect}_schema.sql`);
  if (!fs.existsSync(schemaFile)) {
    throw new Error(`Schema file not found for dialect: ${dialect} at ${schemaFile}`);
  }

  const sqlContent = fs.readFileSync(schemaFile, 'utf8');

  if (dialect === 'sqlite') {
    const db = getDatabase();
    db.exec(sqlContent);
    console.log(`✓ SQLite schema migrations successfully executed!`);
  } else {
    console.log(`✓ Migration script ready for execution against remote ${dialect} cluster.`);
  }

  console.log(`=======================================================`);
}

if (process.argv[1]?.endsWith('migration_runner.js')) {
  const dialectArg = process.argv.find(arg => arg.startsWith('--dialect='));
  const dialect = dialectArg ? dialectArg.split('=')[1] : getDatabaseType();
  runMigrations(dialect);
}
