/**
 * /status 커맨드 핸들러
 *
 * 현재 플랜, 오늘 사용량, 계정 정보를 표시한다.
 */

import type { CommandContext, Context } from 'grammy';
import { and, eq, gte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { usageLogs } from '../db/schema.js';
import { config } from '../config.js';

function getTodayStart(): string {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  return now.toISOString();
}

export async function statusHandler(
  ctx: CommandContext<Context>
): Promise<void> {
  const user = ctx.user;

  if (!user) {
    await ctx.reply('유저 정보를 찾을 수 없습니다. /start 를 먼저 입력해주세요.');
    return;
  }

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

  const planEmoji = user.plan === 'pro' ? '✅' : '🆓';
  const planLabel = user.plan === 'pro' ? 'Pro (무제한)' : `무료`;

  const usageBar =
    user.plan === 'pro'
      ? '무제한'
      : `${currentCount}/${config.freeLimit}회 (오늘)`;

  const licenseInfo =
    user.plan === 'pro' && user.licenseKey
      ? `\n🔑 *라이선스*: \`${user.licenseKey.slice(0, 8)}...\``
      : '';

  const message =
    `👤 *계정 정보*\n\n` +
    `${planEmoji} *플랜*: ${planLabel}\n` +
    `📊 *사용량*: ${usageBar}\n` +
    `📅 *가입일*: ${user.createdAt.split('T')[0]}` +
    licenseInfo;

  await ctx.reply(message, { parse_mode: 'Markdown' });
}
