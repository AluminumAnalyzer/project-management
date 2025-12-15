# Project Setup Guide

## 필수 패키지 설치

```bash
# ORM 및 데이터베이스
yarn add prisma @prisma/client
yarn add -D prisma

# Better Auth
yarn add better-auth

# Excel 처리
yarn add xlsx exceljs
yarn add -D @types/node

# Neon Database (PostgreSQL)
yarn add @neondatabase/serverless

# 유효성 검증 (이미 설치됨)
# zod (v4.1.13)

# 기타 유틸리티
yarn add date-fns bcryptjs
yarn add -D @types/bcryptjs
```

## 환경 변수 설정

`.env.local` 파일 생성:

```env
DATABASE_URL="postgresql://username:password@host:5432/database?sslmode=require"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

## Prisma 설정

```bash
# Prisma Client 생성
yarn prisma generate

# 데이터베이스 마이그레이션
yarn prisma migrate dev --name init

# Prisma Studio 실행 (선택사항)
yarn prisma studio
```

## Next.js 16 참고사항

Next.js 16에서는 `middleware.ts` 대신 `proxy.ts`를 사용합니다:

- 파일명: `src/proxy.ts`
- 함수명: `export function proxy(request: NextRequest)`
- 나머지 로직은 동일

## 개발 서버 실행

```bash
yarn dev
```

## 주요 디렉토리 구조

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/         # 인증 관련
│   │   ├── projects/     # 프로젝트 관리
│   │   ├── materials/    # 자재 관리
│   │   ├── production/   # 생산 관리
│   │   └── shipments/    # 출하 관리
│   └── (dashboard)/      # 대시보드 페이지
├── components/            # React 컴포넌트
│   └── ui/               # shadcn/ui 컴포넌트
├── lib/                   # 유틸리티 함수
│   ├── db.ts             # Prisma Client
│   ├── auth.ts           # Better Auth 설정
│   ├── permissions.ts    # 권한 관리
│   └── excel-processor.ts # Excel 처리
└── types/                 # TypeScript 타입 정의

prisma/
└── schema.prisma          # 데이터베이스 스키마
```

## 권한 시스템

### 역할 (Role)

- **MASTER**: 최상위 권한 (모든 삭제 권한 포함)
- **ADMIN**: 시스템 관리자
- **SALES**: 영업
- **PRODUCTION**: 생산
- **DESIGN**: 설계
- **PURCHASING**: 구매
- **ACCOUNTING**: 회계
- **CONSTRUCTION**: 공무
- **SALES_SUPPORT**: 영업지원

### 권한 체계

모든 CRUD 작업은 역할 기반으로 제어되며, 삭제 권한은 MASTER만 가짐.
