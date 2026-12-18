import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "044",
  "slug": "api-error-rfc9457-problem-json",
  "title": "Standardized API Error Responses Using RFC 9457 Problem Details",
  "description": "Implements consistent, machine-readable HTTP error responses following RFC 9457 (application/problem+json) with typed error codes, field-level validation details, and safe production redaction.",
  "category": "Backend & API Architecture",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Error Taxonomy",
      "detail": "Domain error categories (validation, auth, conflict, rate_limit, not_found, internal)."
    },
    {
      "field": "Type URI Base",
      "detail": "Canonical error documentation base URL (for example, https://api.example.com/errors/...)."
    },
    {
      "field": "Tracing Fields",
      "detail": "Correlation fields to include (trace_id, request_id, timestamp) for supportability."
    },
    {
      "field": "Framework Handler",
      "detail": "Global exception/error middleware in Fastify, Express, FastAPI, or Go."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Define the Problem Details Schema",
      "actions": [
        "Include standard RFC 9457 members: type (URI), title (short summary), status (HTTP code), detail (instance-specific explanation), and instance (request path/ID).",
        "Add standard extension members: code (stable enum), trace_id, and errors (array of { field, code, message } for 400/422 validation failures)."
      ]
    },
    {
      "stepTitle": "Build Typed Domain Error Hierarchy",
      "actions": [
        "Create a base AppError / ProblemError class carrying internal cause, public detail, stable code, and HTTP status mapping.",
        "Map validation library errors (Zod, AJV, Pydantic) into normalized RFC 9457 errors[] arrays."
      ]
    },
    {
      "stepTitle": "Wire Global Error Middleware & Content-Type",
      "actions": [
        "Catch all unhandled and domain errors in one central handler and respond with Content-Type: application/problem+json.",
        "For unexpected 500 errors, log the full internal error + stack trace with trace_id, and return a generic safe Problem Details body with trace_id."
      ]
    },
    {
      "stepTitle": "Document Error Schemas in OpenAPI",
      "actions": [
        "Define ProblemDetails and ValidationProblemDetails in OpenAPI components/schemas.",
        "Reference them across 4xx/5xx responses so generated SDKs type error payloads accurately."
      ]
    },
    {
      "stepTitle": "Verify Error Consistency and Redaction",
      "actions": [
        "Test 400/422, 401, 403, 404, 409, 429, and simulated 500 DB errors to verify Content-Type and required fields.",
        "Assert production-mode 500 responses contain zero stack traces or SQL snippets."
      ]
    }
  ],
  "rules": [
    "Always set Content-Type: application/problem+json; charset=utf-8.",
    "The status member in the JSON body MUST match the HTTP response status code.",
    "Include trace_id/request_id in every error response so users can reference it in support tickets."
  ],
  "pitfalls": [
    "Returning 200 OK with an error body, or returning text/plain on 404/500 from reverse proxies while app routes return JSON.",
    "Exposing raw PostgreSQL/Prisma/SQLAlchemy exception messages in 400/500 responses, revealing table and column names.",
    "Changing human-readable detail wording and breaking frontend clients that were matching on message strings instead of error codes."
  ],
  "checklist": [
    "RFC 9457 ProblemDetails builder and validation-error formatter.",
    "Centralized global error handler setting application/problem+json.",
    "OpenAPI ProblemDetails component schema.",
    "Tests verifying safe 500 redaction and uniform 4xx payloads."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
