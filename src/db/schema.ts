/**
 * Drizzle ORM 스키마 정의
 *
 * 테이블:
 *   - users: Telegram 유저 정보 + 플랜
 *   - usage_logs: 커맨드 사용 로그 (Rate Limiting용)
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

/**
 * users 테이블
 * Telegram 유저 정보와 플랜 상태를 저장한다.
 */
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),

  // Telegram 유저 고유 ID (bigint이지만 SQLite에서는 integer로 저장)
  telegramId: integer('telegram_id').notNull().unique(),

  // Telegram 유저명 (@username, 없을 수 있음)
  username: text('username'),

  // 표시 이름 (first_name + last_name)
  displayName: text('display_name').notNull().default(''),

  // 구독 플랜
  // TODO: 필요 시 플랜 종류 추가 (예: 'team', 'enterprise')
  plan: text('plan', { enum: ['free', 'pro'] }).notNull().default('free'),

  // Lemon Squeezy 라이선스 키 (pro 플랜인 경우)
  licenseKey: text('license_key'),

  // 라이선스 만료일 (null이면 영구)
  licenseExpiresAt: text('license_expires_at'),

  // 계정 생성 시각
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),

  // 마지막 활동 시각
  lastSeenAt: text('last_seen_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

/**
 * usage_logs 테이블
 * 커맨드 사용 기록 — Rate Limiting 판단에 사용한다.
 */
export const usageLogs = sqliteTable('usage_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),

  // users.id 참조 (외래키 제약은 마이그레이션에서 처리)
  userId: integer('user_id').notNull(),

  // 실행된 커맨드 또는 액션
  // TODO: 커맨드 종류에 따라 가중치를 다르게 적용할 수 있음
  command: text('command').notNull(),

  // 사용 시각 (Rate Limiting 집계 기준)
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type UsageLog = typeof usageLogs.$inferSelect;
export type NewUsageLog = typeof usageLogs.$inferInsert;
