# template-bot — Telegram Bot GitHub Template

grammY 기반 Telegram 봇을 빠르게 시작하기 위한 템플릿.
결제(Lemon Squeezy), 분석(Umami), 알림(Discord), SQLite DB, Fly.io 배포 포함.

## 기술 스택

| 레이어 | 기술 |
|--------|------|
| 런타임 | Node.js 20, TypeScript |
| 봇 프레임워크 | grammY |
| DB | SQLite + Drizzle ORM |
| 결제 | Lemon Squeezy (선택) |
| 배포 | Fly.io + Docker |
| 테스트 | Vitest |

## 주요 명령어

```bash
pnpm install
cp .env.example .env         # BOT_TOKEN 입력

pnpm db:generate             # Drizzle 마이그레이션 파일 생성
pnpm db:migrate              # 마이그레이션 적용
pnpm dev                     # 개발 서버 (hot reload)
pnpm build && pnpm start     # 프로덕션 빌드 후 실행
pnpm test                    # 테스트 실행
```

## 프로젝트 구조

- `src/` — 메인 소스
  - `index.ts` — 엔트리포인트 (봇 시작, 초기화)
  - `bot.ts` — grammY 인스턴스 + 미들웨어 체인
  - `config.ts` — 환경변수 검증 및 export
  - `handlers/` — 커맨드 핸들러 (`/start`, `/help` 등)
  - `middleware/` — logger, auth, rate-limit
  - `services/` — 비즈니스 로직
  - `db/` — Drizzle 스키마, 마이그레이션, 연결
- `shared/` — 공유 모듈 (payment, analytics, notify)

## 커스터마이징 체크리스트

1. `fly.toml` — `app` 이름 변경
2. `src/index.ts` — `setMyCommands` 목록 업데이트
3. `src/handlers/start.ts` — 웰컴 메시지 수정
4. `src/handlers/help.ts` — 커맨드 목록 수정
5. `.env` — `BOT_NAME` 변경
6. 결제 사용 시: `LEMONSQUEEZY_*` 환경변수 설정
7. `src/services/example.ts` 삭제 후 실제 서비스 작성

## 절대 금지

- `.env` 커밋 금지
- API 키 하드코딩 금지
- `data/` 커밋 금지
