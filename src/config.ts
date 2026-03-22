/**
 * 환경변수 설정 모듈
 * 앱 시작 시 필수 환경변수를 검증하고 config 객체로 export한다.
 */

import 'dotenv/config';

/**
 * 필수 환경변수가 없으면 즉시 프로세스를 종료한다.
 */
function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  // Telegram Bot Token — @BotFather에서 발급
  botToken: requireEnv('BOT_TOKEN'),

  // SQLite DB 파일 경로
  dbPath: process.env.DB_PATH || './data/bot.db',

  // 무료 플랜 일일 사용 제한
  freeLimit: parseInt(process.env.FREE_DAILY_LIMIT || '5', 10),

  // Lemon Squeezy 결제 (선택)
  // TODO: 유료 기능 활성화 시 .env에 값 입력
  lemonSqueezyApiKey: process.env.LEMONSQUEEZY_API_KEY || '',
  lemonSqueezyStoreId: process.env.LEMONSQUEEZY_STORE_ID || '',
  lemonSqueezyWebhookSecret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET || '',

  // TODO: 봇 이름 변경 (Discord 알림에 표시됨)
  botName: process.env.BOT_NAME || 'MyBot',

  // 운영 환경 여부
  isProd: process.env.NODE_ENV === 'production',
} as const;

export type Config = typeof config;
