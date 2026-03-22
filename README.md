# template-bot

grammY 기반 Telegram 봇 템플릿. 결제(Lemon Squeezy), SQLite DB, Fly.io 배포가 포함되어 있어 솔로 개발자가 빠르게 봇을 출시할 수 있습니다.

## 빠른 시작

```bash
# 1. 레포 클론 후 의존성 설치
pnpm install

# 2. 환경변수 설정
cp .env.example .env
# .env 파일에서 BOT_TOKEN 입력

# 3. DB 초기화
pnpm db:generate
pnpm db:migrate

# 4. 개발 서버 실행
pnpm dev
```

## 커스터마이징

모든 `TODO:` 주석을 검색하면 커스터마이징 포인트를 찾을 수 있습니다.

```bash
grep -r "TODO:" src/ shared/
```

## Fly.io 배포

```bash
# Fly CLI 설치 후
fly launch        # 최초 설정
fly secrets set BOT_TOKEN=xxx
fly deploy
```

## 기술 스택

- **봇**: grammY (TypeScript)
- **DB**: SQLite + Drizzle ORM
- **결제**: Lemon Squeezy (선택)
- **분석**: Umami (선택)
- **알림**: Discord Webhook (선택)
- **배포**: Fly.io + Docker
