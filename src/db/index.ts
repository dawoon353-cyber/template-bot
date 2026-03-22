/**
 * DB 연결 모듈
 *
 * better-sqlite3 + Drizzle ORM으로 SQLite에 연결한다.
 * 앱 전역에서 이 모듈의 db 인스턴스를 import해서 사용한다.
 */

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema.js';
import { config } from '../config.js';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// DB 파일 디렉토리가 없으면 자동 생성
mkdirSync(dirname(config.dbPath), { recursive: true });

const sqlite = new Database(config.dbPath);

// WAL 모드 활성화 — 동시 읽기 성능 향상
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });

export type DB = typeof db;
