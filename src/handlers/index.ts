/**
 * 핸들러 등록 모듈
 *
 * 새 커맨드 핸들러 추가 시 이 파일에서 등록한다.
 * TODO: 커맨드 추가 시 Telegram에 setMyCommands()도 업데이트한다.
 */

import type { Bot, Context } from 'grammy';
import { startHandler } from './start.js';
import { helpHandler } from './help.js';
import { upgradeHandler } from './upgrade.js';
import { statusHandler } from './status.js';

export function registerHandlers(bot: Bot<Context>): void {
  bot.command('start', startHandler);
  bot.command('help', helpHandler);
  bot.command('status', statusHandler);
  bot.command('upgrade', upgradeHandler);

  // TODO: 커맨드 추가 시 여기에 등록
  // bot.command('mycommand', myCommandHandler);

  // 처리되지 않은 메시지에 대한 기본 응답
  bot.on('message:text', async (ctx) => {
    // TODO: 필요 시 처리 로직 추가
    // 아무것도 매칭되지 않은 일반 텍스트 메시지
    await ctx.reply('이해할 수 없는 명령어입니다. /help 를 입력해보세요.');
  });
}
