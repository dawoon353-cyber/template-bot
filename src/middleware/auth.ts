/**
 * 유저 인증/등록 미들웨어
 *
 * 모든 메시지에서 Telegram 유저를 DB에서 찾거나 신규 생성한다.
 * ctx.user에 현재 유저를 attach하여 이후 핸들러에서 사용 가능하게 한다.
 */

import type { Context, NextFunction } from 'grammy';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users, type User } from '../db/schema.js';

// grammY Context에 user 프로퍼티 추가
declare module 'grammy' {
  interface Context {
    user?: User;
  }
}

export async function authMiddleware(
  ctx: Context,
  next: NextFunction
): Promise<void> {
  const from = ctx.from;

  // 봇 메시지나 from이 없는 업데이트는 건너뜀
  if (!from || from.is_bot) {
    await next();
    return;
  }

  const telegramId = from.id;
  const displayName = [from.first_name, from.last_name]
    .filter(Boolean)
    .join(' ');

  // 기존 유저 조회
  let user = db
    .select()
    .from(users)
    .where(eq(users.telegramId, telegramId))
    .get();

  if (!user) {
    // 신규 유저 등록
    db.insert(users)
      .values({
        telegramId,
        username: from.username ?? null,
        displayName,
        plan: 'free',
      })
      .run();

    user = db
      .select()
      .from(users)
      .where(eq(users.telegramId, telegramId))
      .get();

    console.log(`[auth] New user registered: ${telegramId} (${displayName})`);
  } else {
    // 마지막 활동 시각 갱신
    db.update(users)
      .set({
        lastSeenAt: new Date().toISOString(),
        username: from.username ?? user.username,
        displayName,
      })
      .where(eq(users.telegramId, telegramId))
      .run();
  }

  ctx.user = user;
  await next();
}
