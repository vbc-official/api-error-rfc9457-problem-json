# Standardized API Error Responses Using RFC 9457 Problem Details (Chuẩn hóa Phản hồi Lỗi API theo RFC 9457 Problem Details)

> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-error-rfc9457-problem-json` | **License:** MIT

- **EN:** Implements consistent, machine-readable HTTP error responses following RFC 9457 (application/problem+json) with typed error codes, field-level validation details, and safe production redaction.
- **VI:** **Chuẩn hóa Phản hồi Lỗi API theo RFC 9457 Problem Details** - Triển khai phản hồi lỗi HTTP nhất quán và dễ đọc cho máy theo chuẩn RFC 9457 (application/problem+json) với mã lỗi phân kiểu, chi tiết kiểm tra từng trường và ẩn thông tin nhạy cảm.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Standardized API Error Responses Using RFC 9457 Problem Details** (**Chuẩn hóa Phản hồi Lỗi API theo RFC 9457 Problem Details**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Standardizing error payloads across one or more REST/HTTP microservices so frontend and SDK clients parse errors uniformly.
- Replacing inconsistent { error: '...' } or raw stack-trace responses with an industry-standard contract.
- Designing rich validation error reporting (field paths, error codes) without leaking internal details.

**Sample Prompts (EN / VI):**
- *"Use `api-error-rfc9457-problem-json` to execute Standardized API Error Responses Using RFC 9457 Problem Details for my current project."*
- *"Áp dụng skill `api-error-rfc9457-problem-json` (Chuẩn hóa Phản hồi Lỗi API theo RFC 9457 Problem Details) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Standardized API Error Responses Using RFC 9457 Problem Details."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- RFC 9457 compliance: return Content-Type: application/problem+json with type, title, status, detail, and instance fields.
- Stable machine-readable codes: clients should switch on type URI or an extension error_code, never on human-readable detail strings.
- Zero internal leakage: never expose stack traces, SQL errors, file paths, or internal hostnames in production 5xx responses.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Error Taxonomy** | Domain error categories (validation, auth, conflict, rate_limit, not_found, internal). |
| **Type URI Base** | Canonical error documentation base URL (for example, https://api.example.com/errors/...). |
| **Tracing Fields** | Correlation fields to include (trace_id, request_id, timestamp) for supportability. |
| **Framework Handler** | Global exception/error middleware in Fastify, Express, FastAPI, or Go. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Error Taxonomy": "<Domain error categories (validation, auth, confl>",
  "Type URI Base": "<Canonical error documentation base URL (for exam>",
  "Tracing Fields": "<Correlation fields to include (trace_id, request>",
  "Framework Handler": "<Global exception/error middleware in Fastify, Ex>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Always set Content-Type: application/problem+json; charset=utf-8.
- The status member in the JSON body MUST match the HTTP response status code.
- Include trace_id/request_id in every error response so users can reference it in support tickets.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Returning 200 OK with an error body, or returning text/plain on 404/500 from reverse proxies while app routes return JSON.
- [!] Exposing raw PostgreSQL/Prisma/SQLAlchemy exception messages in 400/500 responses, revealing table and column names.
- [!] Changing human-readable detail wording and breaking frontend clients that were matching on message strings instead of error codes.

### Verification Checklist
- [ ] RFC 9457 ProblemDetails builder and validation-error formatter.
- [ ] Centralized global error handler setting application/problem+json.
- [ ] OpenAPI ProblemDetails component schema.
- [ ] Tests verifying safe 500 redaction and uniform 4xx payloads.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/api-error-rfc9457-problem-json.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\api-error-rfc9457-problem-json` (Windows) or `~/.gemini/config/plugins/api-error-rfc9457-problem-json` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/api-error-rfc9457-problem-json/` into `.agents/skills/api-error-rfc9457-problem-json` or `.claude/skills/api-error-rfc9457-problem-json`.

### Repository Layout / Cấu trúc tệp
```text
api-error-rfc9457-problem-json/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/api-error-rfc9457-problem-json/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
