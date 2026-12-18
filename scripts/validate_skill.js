#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
