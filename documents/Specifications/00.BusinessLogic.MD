# Business Logic

## 기본 사양

- Restfull API
- JWT 인증
- 외부에서 엑셀로 요청 처리 가능
- Better Auth로 구현
- DB는 PostgresSQL 사용 Neon 사용

## Project Management

### 영업

- 킥오프 미팅
- 계약
- 매출정산

### 생산

- 생산
- 생산일정조율
- 작업지시서

### 영업지원

- 판매처리
- 매출정산
- 월마감

### 공무

- 현장시공일정관리
- 현장지원 위평
- 외주시공정산

### 구매자재

- 구매
- 자재관리
- 출하관리

### 회계

- 계약 관리
- 결산 관리
- 시공비 정산관리

### 설계

- 자재 관리 (코드, 형상도, 도면, 가공)
- BOM 관리 (코드, 자재, 도면, 수량)
- 현장별 도면 관리

## Background Management

### 작업지시서 생성모듈

- 작지생성 모듈 (BOM 토대로 생성)

### 출하 지시서 관리 모듈

- 부자재 및 완제품 출하 지시서 관리 모듈

### 발주관리 모듈

- 발주 관리 모듈 (BOM 및 계약서 토대로 자재 산출)

### 유저 관리 모듈

- 권한별 유저 접근 페이지 및 내역 조회 모듈
- 관한별 권한 설정 모듈

## Detail Implementation

### 1. API Architecture

#### 1.1 Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Authentication**: Better Auth with JWT
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM or Prisma
- **File Processing**: xlsx, exceljs
- **Validation**: Zod
- **API Documentation**: OpenAPI/Swagger

#### 1.2 API Structure

```markdown
/api/
├── auth/
│ ├── login/route.ts
│ ├── register/route.ts
│ ├── refresh/route.ts
│ └── logout/route.ts
├── sales/
│ ├── kickoff/route.ts
│ ├── contract/route.ts
│ ├── settlement/route.ts
│ └── upload/route.ts
├── production/
│ ├── schedule/route.ts
│ ├── work-order/route.ts
│ └── upload/route.ts
├── purchasing/
│ ├── purchase/route.ts
│ ├── material/route.ts
│ ├── shipment/route.ts
│ └── upload/route.ts
├── design/
│ ├── material/route.ts
│ ├── bom/route.ts
│ ├── drawing/route.ts
│ └── upload/route.ts
├── accounting/
│ ├── contract/route.ts
│ ├── settlement/route.ts
│ └── upload/route.ts
├── construction/
│ ├── schedule/route.ts
│ ├── support/route.ts
│ ├── outsourcing/route.ts
│ └── upload/route.ts
└── admin/
├── users/route.ts
├── roles/route.ts
└── permissions/route.ts
```

### 2. Excel Upload API Implementation

#### 2.1 Excel Upload Endpoint Pattern

각 모듈별로 Excel 업로드 엔드포인트를 제공합니다.

**Endpoint**: `POST /api/{module}/upload`

**Request**:

```typescript
// Content-Type: multipart/form-data
{
  file: File,           // Excel file (.xlsx, .xls)
  type: string,         // 'create' | 'update' | 'delete'
  options?: {
    sheetName?: string,
    startRow?: number,
    validate?: boolean,
    dryRun?: boolean    // 검증만 수행, 실제 저장 안함
  }
}
```

**Response**:

```typescript
{
  success: boolean,
  data?: {
    processed: number,
    created: number,
    updated: number,
    deleted: number,
    failed: number,
    results: Array<{
      row: number,
      status: 'success' | 'error',
      data?: any,
      error?: string
    }>
  },
  error?: string,
  validationErrors?: Array<{
    row: number,
    field: string,
    message: string
  }>
}
```

#### 2.2 Excel Processing Flow

```typescript
// /src/lib/excel-processor.ts
export class ExcelProcessor {
  // 1. 파일 검증
  async validateFile(file: File): Promise<ValidationResult> {
    // - 파일 크기 제한 (최대 10MB)
    // - 파일 형식 검증 (.xlsx, .xls)
    // - MIME 타입 검증
  }

  // 2. 엑셀 파싱
  async parseExcel(file: File, options: ParseOptions): Promise<ParsedData> {
    // - 시트 선택
    // - 헤더 행 매핑
    // - 데이터 행 추출
    // - 타입 변환
  }

  // 3. 데이터 검증
  async validateData(
    data: any[],
    schema: ZodSchema
  ): Promise<ValidationResult> {
    // - 필수 필드 검증
    // - 데이터 타입 검증
    // - 비즈니스 룰 검증
    // - 중복 데이터 검사
  }

  // 4. 데이터 처리
  async processData(
    data: ValidatedData[],
    operation: "create" | "update" | "delete"
  ): Promise<ProcessResult> {
    // - 트랜잭션 시작
    // - 배치 처리
    // - 에러 핸들링
    // - 롤백 처리
  }

  // 5. 결과 리포트 생성
  async generateReport(result: ProcessResult): Promise<Report> {
    // - 성공/실패 통계
    // - 상세 에러 메시지
    // - 처리 시간
  }
}
```

### 3. Module-Specific Excel Templates

#### 3.1 Sales Module - Contract Upload

**Excel Template Columns**:

```text
계약번호 | 계약명 | 고객사 | 계약금액 | 계약일자 | 납품일자 | 담당자 | 비고
```

**Validation Rules**:

```typescript
const contractSchema = z.object({
  contractNumber: z.string().regex(/^CT-\d{6}$/),
  contractName: z.string().min(1).max(200),
  customer: z.string().min(1),
  amount: z.number().positive(),
  contractDate: z.date(),
  deliveryDate: z.date(),
  manager: z.string(),
  notes: z.string().optional(),
});
```

**API Implementation**:

```typescript
// /src/app/api/sales/contract/upload/route.ts
export async POST(req: Request) {
  try {
    // 1. 인증 확인
    const user = await authMiddleware(req);
    checkPermission(user, 'sales:contract:write');

    // 2. 파일 추출
    const formData = await req.formData();
    const file = formData.get('file') as File;

    // 3. 엑셀 처리
    const processor = new ExcelProcessor();
    const parsed = await processor.parseExcel(file, {
      sheetName: '계약정보',
      startRow: 2
    });

    // 4. 데이터 검증
    const validated = await processor.validateData(
      parsed.data,
      contractSchema
    );

    if (!validated.success) {
      return Response.json({
        success: false,
        validationErrors: validated.errors
      }, { status: 400 });
    }

    // 5. DB 저장 (트랜잭션)
    const result = await db.transaction(async (tx) => {
      const results = [];

      for (const row of validated.data) {
        try {
          const contract = await tx.insert(contracts).values({
            ...row,
            createdBy: user.id,
            createdAt: new Date()
          }).returning();

          results.push({
            row: row._rowNumber,
            status: 'success',
            data: contract
          });
        } catch (error) {
          results.push({
            row: row._rowNumber,
            status: 'error',
            error: error.message
          });
        }
      }

      return results;
    });

    // 6. 결과 반환
    return Response.json({
      success: true,
      data: {
        processed: result.length,
        created: result.filter(r => r.status === 'success').length,
        failed: result.filter(r => r.status === 'error').length,
        results: result
      }
    });

  } catch (error) {
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
```

#### 3.2 Design Module - BOM Upload

**Excel Template Columns**:

```text
BOM코드 | 품목코드 | 품목명 | 규격 | 단위 | 수량 | 단가 | 도면번호 | 비고
```

**Validation Rules**:

```typescript
const bomSchema = z.object({
  bomCode: z.string().regex(/^BOM-\d{6}$/),
  itemCode: z.string().min(1),
  itemName: z.string().min(1),
  specification: z.string(),
  unit: z.enum(["EA", "M", "KG", "SET"]),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
  drawingNumber: z.string().optional(),
  notes: z.string().optional(),
});
```

#### 3.3 Production Module - Work Order Upload

**Excel Template Columns**:

```text
작지번호 | BOM코드 | 품목코드 | 작업명 | 수량 | 시작일 | 완료일 | 담당자 | 상태
```

#### 3.4 Purchasing Module - Purchase Order Upload

**Excel Template Columns**:

```text
발주번호 | 공급업체 | 품목코드 | 품목명 | 수량 | 단가 | 발주일자 | 납기일자 | 담당자
```

#### 3.5 Construction Module - Schedule Upload

**Excel Template Columns**:

```text
현장코드 | 현장명 | 공정명 | 시작일 | 종료일 | 진행률 | 담당자 | 비고
```

### 4. Database Schema

#### 4.1 Core Tables

```sql
-- 계약 관리
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_number VARCHAR(50) UNIQUE NOT NULL,
  contract_name VARCHAR(200) NOT NULL,
  customer VARCHAR(100) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  contract_date DATE NOT NULL,
  delivery_date DATE NOT NULL,
  manager_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'active',
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- BOM 관리
CREATE TABLE bom (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bom_code VARCHAR(50) UNIQUE NOT NULL,
  item_code VARCHAR(50) NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  specification TEXT,
  unit VARCHAR(10) NOT NULL,
  quantity DECIMAL(15,3) NOT NULL,
  unit_price DECIMAL(15,2),
  drawing_number VARCHAR(50),
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 작업지시서
CREATE TABLE work_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_number VARCHAR(50) UNIQUE NOT NULL,
  bom_id UUID REFERENCES bom(id),
  work_name VARCHAR(200) NOT NULL,
  quantity DECIMAL(15,3) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  manager_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'pending',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 발주 관리
CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number VARCHAR(50) UNIQUE NOT NULL,
  supplier VARCHAR(100) NOT NULL,
  item_code VARCHAR(50) NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  quantity DECIMAL(15,3) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  order_date DATE NOT NULL,
  delivery_date DATE NOT NULL,
  manager_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'ordered',
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 현장 일정 관리
CREATE TABLE site_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_code VARCHAR(50) NOT NULL,
  site_name VARCHAR(200) NOT NULL,
  process_name VARCHAR(200) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  progress_rate DECIMAL(5,2) DEFAULT 0,
  manager_id UUID REFERENCES users(id),
  notes TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 업로드 로그
CREATE TABLE upload_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  module VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_size INTEGER,
  rows_processed INTEGER,
  rows_success INTEGER,
  rows_failed INTEGER,
  processing_time INTEGER,
  status VARCHAR(20),
  error_log JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 4.2 Indexes

```sql
CREATE INDEX idx_contracts_number ON contracts(contract_number);
CREATE INDEX idx_contracts_customer ON contracts(customer);
CREATE INDEX idx_contracts_date ON contracts(contract_date);
CREATE INDEX idx_bom_code ON bom(bom_code);
CREATE INDEX idx_bom_item ON bom(item_code);
CREATE INDEX idx_work_orders_number ON work_orders(work_order_number);
CREATE INDEX idx_work_orders_status ON work_orders(status);
CREATE INDEX idx_purchase_orders_number ON purchase_orders(po_number);
CREATE INDEX idx_site_schedules_code ON site_schedules(site_code);
CREATE INDEX idx_upload_logs_user ON upload_logs(user_id);
CREATE INDEX idx_upload_logs_module ON upload_logs(module);
```

### 5. Authentication & Authorization

#### 5.1 JWT Token Structure

```typescript
interface JWTPayload {
  sub: string; // user id
  email: string;
  name: string;
  role: string;
  permissions: string[];
  iat: number;
  exp: number;
}
```

#### 5.2 Permission Matrix

```typescript
const PERMISSIONS = {
  // 영업
  "sales:contract:read": ["admin", "sales", "sales_support"],
  "sales:contract:write": ["admin", "sales"],
  "sales:settlement:read": ["admin", "sales", "accounting"],
  "sales:settlement:write": ["admin", "sales", "accounting"],

  // 생산
  "production:work_order:read": ["admin", "production", "design"],
  "production:work_order:write": ["admin", "production"],
  "production:schedule:read": ["admin", "production", "construction"],
  "production:schedule:write": ["admin", "production"],

  // 설계
  "design:bom:read": ["admin", "design", "production", "purchasing"],
  "design:bom:write": ["admin", "design"],
  "design:drawing:read": ["admin", "design", "production", "construction"],
  "design:drawing:write": ["admin", "design"],

  // 구매
  "purchasing:po:read": ["admin", "purchasing", "accounting"],
  "purchasing:po:write": ["admin", "purchasing"],
  "purchasing:material:read": ["admin", "purchasing", "production"],
  "purchasing:material:write": ["admin", "purchasing"],

  // 회계
  "accounting:settlement:read": ["admin", "accounting"],
  "accounting:settlement:write": ["admin", "accounting"],

  // 공무
  "construction:schedule:read": ["admin", "construction", "production"],
  "construction:schedule:write": ["admin", "construction"],

  // 관리자
  "admin:users:read": ["admin"],
  "admin:users:write": ["admin"],
  "admin:roles:write": ["admin"],
};
```

#### 5.3 Auth Middleware

```typescript
// /src/middleware/auth.ts
export async function authMiddleware(req: Request) {
  const token = req.headers.get("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new UnauthorizedError("No token provided");
  }

  try {
    const decoded = await verifyJWT(token);
    return decoded;
  } catch (error) {
    throw new UnauthorizedError("Invalid token");
  }
}

export function checkPermission(user: User, permission: string) {
  const allowedRoles = PERMISSIONS[permission];

  if (!allowedRoles || !allowedRoles.includes(user.role)) {
    throw new ForbiddenError("Insufficient permissions");
  }
}
```

### 6. Error Handling

#### 6.1 Error Types

```typescript
class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
  }
}

class ValidationError extends ApiError {
  constructor(message: string, public errors: any[]) {
    super(400, message, "VALIDATION_ERROR");
  }
}

class UnauthorizedError extends ApiError {
  constructor(message: string) {
    super(401, message, "UNAUTHORIZED");
  }
}

class ForbiddenError extends ApiError {
  constructor(message: string) {
    super(403, message, "FORBIDDEN");
  }
}

class NotFoundError extends ApiError {
  constructor(message: string) {
    super(404, message, "NOT_FOUND");
  }
}
```

#### 6.2 Global Error Handler

```typescript
// /src/lib/error-handler.ts
export function handleApiError(error: Error) {
  if (error instanceof ApiError) {
    return Response.json(
      {
        success: false,
        error: error.message,
        code: error.code,
      },
      { status: error.statusCode }
    );
  }

  console.error("Unexpected error:", error);

  return Response.json(
    {
      success: false,
      error: "Internal server error",
    },
    { status: 500 }
  );
}
```

### 7. Rate Limiting & Security

#### 7.1 Rate Limiting

```typescript
// /src/middleware/rate-limit.ts
const rateLimits = {
  "/api/auth/*": { requests: 5, window: 60 * 1000 }, // 5 req/min
  "/api/*/upload": { requests: 10, window: 60 * 1000 }, // 10 req/min
  "/api/*": { requests: 100, window: 60 * 1000 }, // 100 req/min
};
```

#### 7.2 File Upload Security

```typescript
// /src/lib/upload-security.ts
export const uploadConfig = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedMimeTypes: [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ],
  allowedExtensions: [".xlsx", ".xls"],
  scanForMalware: true,
  sanitizeFilename: true,
};
```

### 8. API Testing

#### 8.1 Excel Upload Test Example

```typescript
// /tests/api/sales/contract-upload.test.ts
describe("Contract Excel Upload", () => {
  it("should upload valid contract excel", async () => {
    const file = new File([excelBuffer], "contracts.xlsx");
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/sales/contract/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.success).toBe(true);
    expect(result.data.created).toBeGreaterThan(0);
  });

  it("should reject invalid data", async () => {
    const file = new File([invalidExcelBuffer], "invalid.xlsx");
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/sales/contract/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    expect(response.status).toBe(400);
    const result = await response.json();
    expect(result.validationErrors).toBeDefined();
  });
});
```

### 9. API Documentation (OpenAPI)

```yaml
openapi: 3.0.0
info:
  title: Project Management API
  version: 1.0.0
  description: RESTful API for project management with Excel import support

paths:
  /api/sales/contract/upload:
    post:
      summary: Upload contract data via Excel
      tags: [Sales]
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                file:
                  type: string
                  format: binary
                type:
                  type: string
                  enum: [create, update, delete]
      responses:
        "200":
          description: Success
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/UploadResponse"
        "400":
          description: Validation error
        "401":
          description: Unauthorized
        "403":
          description: Forbidden

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```

### 10. Performance Optimization

#### 10.1 Batch Processing

```typescript
// 대용량 엑셀 처리시 배치 단위로 처리
const BATCH_SIZE = 100;

async function processBatch(data: any[]) {
  const batches = chunk(data, BATCH_SIZE);

  for (const batch of batches) {
    await db.transaction(async (tx) => {
      await tx.insert(table).values(batch);
    });
  }
}
```

#### 10.2 Async Processing

```typescript
// 대용량 파일은 비동기로 처리
async function processLargeFile(file: File) {
  const jobId = generateJobId();

  // 백그라운드 작업 큐에 추가
  await jobQueue.add("excel-import", {
    jobId,
    file,
    userId: user.id,
  });

  return {
    jobId,
    status: "processing",
    message: "File is being processed in background",
  };
}
```

### 11. Monitoring & Logging

```typescript
// /src/lib/logger.ts
export function logUpload(data: {
  userId: string;
  module: string;
  fileName: string;
  rowsProcessed: number;
  rowsSuccess: number;
  rowsFailed: number;
  processingTime: number;
  status: string;
  errors?: any[];
}) {
  // DB에 로그 저장
  await db.insert(uploadLogs).values(data);

  // 외부 모니터링 서비스에 메트릭 전송
  sendMetrics({
    metric: "excel_upload",
    ...data,
  });
}
```
