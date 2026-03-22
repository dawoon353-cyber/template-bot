/**
 * 마이그레이션 실행기
 *
 * `pnpm db:migrate` 명령으로 실행한다.
 * Drizzle Kit이 생성한 SQL 마이그레이션 파일을 순서대로 적용한다.
 *
 * 최초 실행 시: pnpm db:generate → pnpm db:migrate
 */

import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from './index.js';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const migrationsFolder = join(__dirname, '../../drizzle');

console.log(`[migrate] Running migrations from: ${migrationsFolder}`);

try {
  migrate(db, { migrationsFolder });
  console.log('[migrate] All migrations applied successfully.');
  process.exit(0);
} catch (err) {
  console.error('[migrate] Migration failed:', err);
  process.exit(1);
}
