/**
 * 예시 서비스 모듈
 *
 * 비즈니스 로직은 services/ 디렉토리에 모듈 단위로 작성한다.
 * 핸들러에서 직접 DB를 쿼리하는 대신 서비스를 통해 호출한다.
 *
 * TODO: 이 파일을 실제 서비스 로직으로 교체하거나 삭제한다.
 */

import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

/**
 * 예시: 유저를 Pro 플랜으로 업그레이드
 *
 * TODO: 실제 결제 검증 로직과 연결한다.
 */
export async function upgradeToPro(
  userId: number,
  licenseKey: string
): Promise<ServiceResult<{ plan: string }>> {
  try {
    // TODO: verifyLicense(licenseKey)로 실제 라이선스 검증 추가
    // const { verifyLicense } = await import('../../shared/payment.js');
    // const licenseStatus = await verifyLicense(licenseKey);
    // if (!licenseStatus.valid) return { ok: false, error: '유효하지 않은 라이선스 키입니다.' };

    db.update(users)
      .set({
        plan: 'pro',
        licenseKey,
      })
      .where(eq(users.id, userId))
      .run();

    return { ok: true, data: { plan: 'pro' } };
  } catch (err) {
    const message = err instanceof Error ? err.message : '알 수 없는 오류';
    return { ok: false, error: message };
  }
}

/**
 * 예시: TODO 비즈니스 로직
 *
 * TODO: 실제 기능으로 교체한다.
 */
export async function doSomething(
  input: string
): Promise<ServiceResult<string>> {
  // TODO: 실제 로직 구현
  return {
    ok: true,
    data: `Processed: ${input}`,
  };
}
