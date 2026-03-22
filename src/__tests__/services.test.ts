/**
 * services/example.ts 테스트
 */

import { describe, it, expect, vi } from 'vitest';

vi.mock('../db/index.js', () => ({
  db: {
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    run: vi.fn(),
  },
}));

vi.mock('../db/schema.js', () => ({
  users: {},
}));

describe('services/example', () => {
  it('upgradeToPro — 성공 케이스', async () => {
    const { upgradeToPro } = await import('../services/example.js');

    const result = await upgradeToPro(1, 'LICENSE-KEY-123');

    expect(result.ok).toBe(true);
    expect(result.data?.plan).toBe('pro');
  });

  it('doSomething — 입력값을 처리 결과로 반환한다', async () => {
    const { doSomething } = await import('../services/example.js');

    const result = await doSomething('hello');

    expect(result.ok).toBe(true);
    expect(result.data).toContain('hello');
  });
});
