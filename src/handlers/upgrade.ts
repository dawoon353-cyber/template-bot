/**
 * /upgrade 커맨드 핸들러
 *
 * Lemon Squeezy 결제 링크를 생성하여 사용자에게 전송한다.
 * LEMONSQUEEZY_API_KEY가 없으면 플레이스홀더 메시지를 표시한다.
 */

import type { CommandContext, Context } from 'grammy';
import { config } from '../config.js';

// TODO: Lemon Squeezy 상품 Variant ID로 교체
const PRO_VARIANT_ID = process.env.LEMONSQUEEZY_VARIANT_ID || '';

export async function upgradeHandler(
  ctx: CommandContext<Context>
): Promise<void> {
  const user = ctx.user;

  if (user?.plan === 'pro') {
    await ctx.reply('✅ 이미 Pro 플랜을 사용 중입니다!');
    return;
  }

  // Lemon Squeezy 미설정 시 안내 메시지
  if (!config.lemonSqueezyApiKey || !PRO_VARIANT_ID) {
    await ctx.reply(
      '💳 *Pro 플랜 업그레이드*\n\n' +
        'TODO: 결제 시스템이 아직 설정되지 않았습니다.\n' +
        '관리자에게 문의하세요.',
      { parse_mode: 'Markdown' }
    );
    return;
  }

  try {
    // 동적 import로 payment 모듈 사용 (선택적 의존성)
    const { createCheckout } = await import('../../shared/payment.js');

    const checkoutUrl = await createCheckout({
      variantId: PRO_VARIANT_ID,
      email: undefined, // Telegram에서는 이메일 직접 수집 불가
      customData: {
        telegram_id: String(ctx.from?.id ?? ''),
        username: ctx.from?.username ?? '',
      },
    });

    await ctx.reply(
      `💳 *Pro 플랜 업그레이드*\n\n` +
        `아래 링크에서 결제를 완료하세요:\n${checkoutUrl}\n\n` +
        `결제 완료 후 라이선스 키를 /activate <키> 로 입력하면 자동 활성화됩니다.`,
      { parse_mode: 'Markdown' }
    );
  } catch (err) {
    console.error('[upgrade] Failed to create checkout:', err);
    await ctx.reply('결제 링크 생성에 실패했습니다. 잠시 후 다시 시도해주세요.');
  }
}
