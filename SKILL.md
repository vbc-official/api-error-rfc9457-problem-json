---
name: api-error-rfc9457-problem-json
description: >-
  Use when: Standardizing error payloads across one or more REST/HTTP microservices so frontend and SDK clients parse errors uniformly. Implements consistent, machine-readable HTTP error responses following RFC 9457 (application/problem+json) with typed error codes, field-level validation details, and safe production redaction. Produces: RFC 9457 ProblemDetails builder and validation-error formatter. | Kích hoạt khi cần: Chuẩn hóa Phản hồi Lỗi API theo RFC 9457 Problem Details - Triển khai phản hồi lỗi HTTP nhất quán và dễ đọc cho máy theo chuẩn RFC 9457 (application/problem+json) với mã lỗi phân kiểu, chi tiết kiểm tra từng trường và ẩn thông tin nhạy cảm..
---

# Standardized API Error Responses Using RFC 9457 Problem Details (Chuẩn hóa Phản hồi Lỗi API theo RFC 9457 Problem Details)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-error-rfc9457-problem-json`
> **VI Summary:** Triển khai phản hồi lỗi HTTP nhất quán và dễ đọc cho máy theo chuẩn RFC 9457 (application/problem+json) với mã lỗi phân kiểu, chi tiết kiểm tra từng trường và ẩn thông tin nhạy cảm.

## 1. When to Use / Khi nào kích hoạt
- Standardizing error payloads across one or more REST/HTTP microservices so frontend and SDK clients parse errors uniformly.
- Replacing inconsistent { error: '...' } or raw stack-trace responses with an industry-standard contract.
- Designing rich validation error reporting (field paths, error codes) without leaking internal details.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- RFC 9457 compliance: return Content-Type: application/problem+json with type, title, status, detail, and instance fields.
- Stable machine-readable codes: clients should switch on type URI or an extension error_code, never on human-readable detail strings.
- Zero internal leakage: never expose stack traces, SQL errors, file paths, or internal hostnames in production 5xx responses.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Error Taxonomy** | Domain error categories (validation, auth, conflict, rate_limit, not_found, internal). |
| **Type URI Base** | Canonical error documentation base URL (for example, https://api.example.com/errors/...). |
| **Tracing Fields** | Correlation fields to include (trace_id, request_id, timestamp) for supportability. |
| **Framework Handler** | Global exception/error middleware in Fastify, Express, FastAPI, or Go. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Define the Problem Details Schema
  - Include standard RFC 9457 members: type (URI), title (short summary), status (HTTP code), detail (instance-specific explanation), and instance (request path/ID).
  - Add standard extension members: code (stable enum), trace_id, and errors (array of { field, code, message } for 400/422 validation failures).

### Step 2: Build Typed Domain Error Hierarchy
  - Create a base AppError / ProblemError class carrying internal cause, public detail, stable code, and HTTP status mapping.
  - Map validation library errors (Zod, AJV, Pydantic) into normalized RFC 9457 errors[] arrays.

### Step 3: Wire Global Error Middleware & Content-Type
  - Catch all unhandled and domain errors in one central handler and respond with Content-Type: application/problem+json.
  - For unexpected 500 errors, log the full internal error + stack trace with trace_id, and return a generic safe Problem Details body with trace_id.

### Step 4: Document Error Schemas in OpenAPI
  - Define ProblemDetails and ValidationProblemDetails in OpenAPI components/schemas.
  - Reference them across 4xx/5xx responses so generated SDKs type error payloads accurately.

### Step 5: Verify Error Consistency and Redaction
  - Test 400/422, 401, 403, 404, 409, 429, and simulated 500 DB errors to verify Content-Type and required fields.
  - Assert production-mode 500 responses contain zero stack traces or SQL snippets.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Always set Content-Type: application/problem+json; charset=utf-8.
- The status member in the JSON body MUST match the HTTP response status code.
- Include trace_id/request_id in every error response so users can reference it in support tickets.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Returning 200 OK with an error body, or returning text/plain on 404/500 from reverse proxies while app routes return JSON.
- [!] Exposing raw PostgreSQL/Prisma/SQLAlchemy exception messages in 400/500 responses, revealing table and column names.
- [!] Changing human-readable detail wording and breaking frontend clients that were matching on message strings instead of error codes.

### Verification Checklist
- [ ] RFC 9457 ProblemDetails builder and validation-error formatter.
- [ ] Centralized global error handler setting application/problem+json.
- [ ] OpenAPI ProblemDetails component schema.
- [ ] Tests verifying safe 500 redaction and uniform 4xx payloads.
