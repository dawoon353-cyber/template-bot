/**
 * 엔트리포인트
 *
 * 1. 환경변수 로드 및 검증
 * 2. DB 마이그레이션 (자동)
 * 3. 알림 / 애널리틱스 초기화
 * 4. 봇 시작 (Long Polling)
 *
 * TODO: 웹훅 방식으로 전환 시 startWebhook()으로 교체한다.
 */

import 'dotenv/config';
import { config } from './config.js';
import { createBot } from './bot.js';
import { initAnalytics } from '../shared/analytics.js';
import { initNotify, notifyDeploy } from '../shared/notify.js';

// 애널리틱스 초기화 (선택적 — env 없으면 조용히 비활성화)
// TODO: productId를 실제 봇 이름으로 변경
initAnalytics('template-bot');

// Discord 알림 초기화 (선택적)
// TODO: productName을 실제 봇 이름으로 변경
initNotify(config.botName);

async function main(): Promise<void> {
  console.log(`[app] Starting ${config.botName} (env: ${config.isProd ? 'production' : 'development'})`);

  const bot = createBot();

  // 봇 커맨드 목록을 Telegram에 등록
  // TODO: 커맨드 추가/수정 시 이 목록도 업데이트한다
  await bot.api.setMyCommands([
    { command: 'start', description: '봇 시작 및 소개' },
    { command: 'help', description: '도움말 보기' },
    { command: 'status', description: '플랜 및 사용량 확인' },
    { command: 'upgrade', description: 'Pro 플랜 업그레이드' },
    // TODO: 커맨드 추가
  ]);

  // 프로세스 종료 시 안전하게 봇 중단
  const shutdown = async (signal: string): Promise<void> => {
    console.log(`[app] Received ${signal}, shutting down...`);
    await bot.stop();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  // 봇 시작
  await bot.start({
    onStart: async (botInfo) => {
      console.log(`[app] Bot started: @${botInfo.username}`);

      // 프로덕션에서 배포 완료 알림 전송
      if (config.isProd) {
        await notifyDeploy(process.env.npm_package_version);
      }
    },
  });
}

main().catch((err) => {
  console.error('[app] Fatal error:', err);
  process.exit(1);
});
