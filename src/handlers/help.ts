/**
 * /help 커맨드 핸들러
 *
 * 사용 가능한 커맨드 목록과 현재 플랜/사용량을 표시한다.
 */

import type { CommandContext, Context } from 'grammy';
import { and, eq, gte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { usageLogs } from '../db/schema.js';
import { config } from '../config.js';

// TODO: 실제 커맨드 목록으로 교체한다
const COMMAND_LIST = `
📖 *사용 가능한 명령어*

기본 명령어:
/start — 봇 시작 및 소개
/help — 이 도움말 보기
/status — 플랜 및 사용량 확인
/upgrade — Pro 플랜 업그레이드

TODO: 명령어:
/todo1 — TODO: 설명
/todo2 — TODO: 설명
`.trim();

function getTodayStart(): string {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  return now.toISOString();
}

export async function helpHandler(
  ctx: CommandContext<Context>
): Promise<void> {
  const user = ctx.user;

  if (!user) {
    await ctx.reply(COMMAND_LIST, { parse_mode: 'Markdown' });
    return;
  }

  // 오늘 사용량 조회
  const todayStart = getTodayStart();
  const todayCount = db
    .select({ count: sql<number>`count(*)` })
    .from(usageLogs)
    .where(
      and(
        eq(usageLogs.userId, user.id),
        gte(usageLogs.createdAt, todayStart)
      )
    )
    .get();

  const currentCount = todayCount?.count ?? 0;

  const planInfo =
    user.plan === 'pro'
      ? `✅ *플랜*: Pro (무제한)`
      : `📊 *플랜*: 무료 (오늘 ${currentCount}/${config.freeLimit}회 사용)`;

  await ctx.reply(`${COMMAND_LIST}\n\n${planInfo}`, {
    parse_mode: 'Markdown',
  });
}
