/**
 * 요청 로깅 미들웨어
 *
 * 모든 수신 메시지/업데이트를 콘솔에 출력한다.
 * 프로덕션에서는 로그 레벨 조정이 필요할 수 있다.
 */

import type { Context, NextFunction } from 'grammy';

export async function loggerMiddleware(
  ctx: Context,
  next: NextFunction
): Promise<void> {
  const start = Date.now();

  const from = ctx.from;
  const updateType = ctx.updateType;
  const text =
    ctx.message?.text ?? ctx.callbackQuery?.data ?? '[no text]';

  await next();

  const elapsed = Date.now() - start;

  console.log(
    `[bot] ${updateType} | user=${from?.id}(${from?.username ?? 'anon'}) | "${text}" | ${elapsed}ms`
  );
}
