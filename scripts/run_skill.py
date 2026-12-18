#!/usr/bin/env python3
"""Python runner and input validator for api-error-rfc9457-problem-json."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
