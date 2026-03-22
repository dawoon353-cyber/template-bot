/**
 * /start 커맨드 핸들러
 *
 * 봇 첫 진입 시 웰컴 메시지와 사용 방법을 안내한다.
 */

import type { CommandContext, Context } from 'grammy';

// TODO: 봇 설명과 기능 목록을 실제 서비스에 맞게 수정한다
const WELCOME_MESSAGE = (name: string) => `
👋 안녕하세요, ${name}님!

*MyBot*에 오신 것을 환영합니다.

이 봇이 하는 일:
• TODO: 주요 기능 1
• TODO: 주요 기능 2
• TODO: 주요 기능 3

📋 *빠른 시작*
/help — 전체 명령어 목록 보기
/status — 현재 플랜 및 사용량 확인

무료 플랜은 하루 5회 사용 가능합니다.
더 많이 사용하려면 /upgrade 로 Pro 플랜을 확인하세요.
`.trim();

export async function startHandler(
  ctx: CommandContext<Context>
): Promise<void> {
  const name =
    ctx.from?.first_name ?? ctx.user?.displayName ?? '사용자';

  await ctx.reply(WELCOME_MESSAGE(name), { parse_mode: 'Markdown' });
}
