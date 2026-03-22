# Multi-stage build — 빌드 아티팩트만 최종 이미지에 포함

FROM node:20-alpine AS builder

WORKDIR /app

# pnpm 활성화
RUN corepack enable && corepack prepare pnpm@latest --activate

# 의존성 파일만 먼저 복사 (레이어 캐시 최적화)
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# 소스 복사 및 빌드
COPY . .
RUN pnpm run build

# ─────────────────────────────────────
# 최종 런타임 이미지
FROM node:20-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

# 빌드 결과물과 런타임 의존성만 복사
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/shared ./shared
COPY package.json ./

# DB 파일 저장용 디렉토리 (Fly.io Volume 마운트 포인트)
RUN mkdir -p data

# non-root 유저로 실행 (보안)
RUN addgroup -S botgroup && adduser -S botuser -G botgroup
RUN chown -R botuser:botgroup /app
USER botuser

EXPOSE 8080

CMD ["node", "dist/index.js"]
