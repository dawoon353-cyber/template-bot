/**
 * Rate Limiting 미들웨어
 *
 * 무료 플랜 유저의 일일 커맨드 사용 횟수를 제한한다.
 * Pro 플랜 유저는 제한 없이 사용 가능하다.
 *
 * 사용 기록은 usage_logs 테이블에 저장한다.
 */

import type { Context, NextFunction } from 'grammy';
import { and, eq, gte, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { usageLogs } from '../db/schema.js';
import { config } from '../config.js';

/**
 * 오늘 자정(UTC) 기준 ISO 문자열 반환
 */
function getTodayStart(): string {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  return now.toISOString();
}

export async function rateLimitMiddleware(
  ctx: Context,
  next: NextFunction
): Promise<void> {
  const user = ctx.user;

  // 유저 정보 없으면 (auth 미들웨어 누락 등) 패스
  if (!user) {
    await next();
    return;
  }

  // Pro 플랜은 Rate Limit 없음
  if (user.plan === 'pro') {
    await recordUsage(user.id, ctx);
    await next();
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

  if (currentCount >= config.freeLimit) {
    // TODO: LEMONSQUEEZY_STORE_ID 설정 시 실제 결제 링크로 교체
    const upgradeMessage =
      `⚠️ 오늘 무료 사용 한도(${config.freeLimit}회)를 초과했습니다.\n\n` +
      `Pro 플랜으로 업그레이드하면 무제한으로 사용할 수 있습니다.\n` +
      `👉 /upgrade 명령어로 업그레이드하세요.`;

    await ctx.reply(upgradeMessage);
    return; // next() 호출 안 함 — 핸들러 실행 차단
  }

  // 사용량 기록 후 다음 미들웨어로
  await recordUsage(user.id, ctx);
  await next();
}

/**
 * usage_logs에 현재 커맨드 기록
 */
async function recordUsage(userId: number, ctx: Context): Promise<void> {
  const command =
    ctx.message?.text?.split(' ')[0] ??
    ctx.callbackQuery?.data ??
    ctx.updateType;

  db.insert(usageLogs)
    .values({ userId, command })
    .run();
}
