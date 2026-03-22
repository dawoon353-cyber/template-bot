/**
 * Rate Limiting 미들웨어 테스트
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// DB와 config를 mock으로 대체
vi.mock('../db/index.js', () => ({
  db: {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    get: vi.fn().mockReturnValue({ count: 0 }),
    insert: vi.fn().mockReturnThis(),
    values: vi.fn().mockReturnThis(),
    run: vi.fn(),
  },
}));

vi.mock('../config.js', () => ({
  config: {
    freeLimit: 5,
    botToken: 'test-token',
    dbPath: ':memory:',
    botName: 'TestBot',
    isProd: false,
    lemonSqueezyApiKey: '',
    lemonSqueezyStoreId: '',
    lemonSqueezyWebhookSecret: '',
  },
}));

vi.mock('../db/schema.js', () => ({
  usageLogs: { userId: 'user_id', createdAt: 'created_at' },
}));

describe('rate-limit middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('pro 유저는 Rate Limit를 받지 않는다', async () => {
    const { rateLimitMiddleware } = await import('../middleware/rate-limit.js');
    const { db } = await import('../db/index.js');

    const ctx = {
      user: { id: 1, plan: 'pro' },
      message: { text: '/test' },
      updateType: 'message',
      reply: vi.fn(),
    } as any;

    const next = vi.fn();

    await rateLimitMiddleware(ctx, next);

    expect(next).toHaveBeenCalled();
    expect(ctx.reply).not.toHaveBeenCalled();
  });

  it('무료 유저가 한도 초과 시 응답을 차단한다', async () => {
    const { db } = await import('../db/index.js');
    // 사용량이 5회(한도)인 상태로 mock
    vi.mocked(db.get as any).mockReturnValue({ count: 5 });

    const { rateLimitMiddleware } = await import('../middleware/rate-limit.js');

    const ctx = {
      user: { id: 2, plan: 'free' },
      message: { text: '/test' },
      updateType: 'message',
      reply: vi.fn(),
      from: { id: 2 },
    } as any;

    const next = vi.fn();

    await rateLimitMiddleware(ctx, next);

    expect(next).not.toHaveBeenCalled();
    expect(ctx.reply).toHaveBeenCalledWith(
      expect.stringContaining('한도')
    );
  });

  it('user가 없으면 그냥 통과한다', async () => {
    const { rateLimitMiddleware } = await import('../middleware/rate-limit.js');

    const ctx = {
      user: undefined,
      updateType: 'message',
      reply: vi.fn(),
    } as any;

    const next = vi.fn();

    await rateLimitMiddleware(ctx, next);

    expect(next).toHaveBeenCalled();
  });
});
