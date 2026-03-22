/**
 * grammY 봇 인스턴스 + 미들웨어 체인 설정
 *
 * 미들웨어 실행 순서:
 *   logger → auth → rate-limit → handlers
 */

import { Bot } from 'grammy';
import { config } from './config.js';
import { loggerMiddleware } from './middleware/logger.js';
import { authMiddleware } from './middleware/auth.js';
import { rateLimitMiddleware } from './middleware/rate-limit.js';
import { registerHandlers } from './handlers/index.js';

export function createBot(): Bot {
  const bot = new Bot(config.botToken);

  // 미들웨어 등록 (순서 중요)
  bot.use(loggerMiddleware);
  bot.use(authMiddleware);
  bot.use(rateLimitMiddleware);

  // 커맨드 핸들러 등록
  registerHandlers(bot);

  // 에러 핸들러 — 미처리 에러가 봇을 멈추지 않도록
  bot.catch((err) => {
    console.error('[bot] Unhandled error:', err.error);
    console.error('[bot] Update that caused the error:', err.ctx.update);
  });

  return bot;
}
