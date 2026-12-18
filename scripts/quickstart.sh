#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="044"
SKILL_SLUG="api-error-rfc9457-problem-json"
REPO_URL="https://github.com/vbc-official/api-error-rfc9457-problem-json.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Error Taxonomy" "Domain error categories (validation, auth, conflict, rate_limit, not_found, internal)."
  printf '  - %s: %s\n' "Type URI Base" "Canonical error documentation base URL (for example, https://api.example.com/errors/...)."
  printf '  - %s: %s\n' "Tracing Fields" "Correlation fields to include (trace_id, request_id, timestamp) for supportability."
  printf '  - %s: %s\n' "Framework Handler" "Global exception/error middleware in Fastify, Express, FastAPI, or Go."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] RFC 9457 ProblemDetails builder and validation-error formatter."
  printf '%s\n' "2. [ ] Centralized global error handler setting application/problem+json."
  printf '%s\n' "3. [ ] OpenAPI ProblemDetails component schema."
  printf '%s\n' "4. [ ] Tests verifying safe 500 redaction and uniform 4xx payloads."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Define the Problem Details Schema"
  printf '   - %s\n' "Include standard RFC 9457 members: type (URI), title (short summary), status (HTTP code), detail (instance-specific explanation), and instance (request path/ID)."
  printf '   - %s\n' "Add standard extension members: code (stable enum), trace_id, and errors (array of { field, code, message } for 400/422 validation failures)."
  printf '%s\n' "2. Build Typed Domain Error Hierarchy"
  printf '   - %s\n' "Create a base AppError / ProblemError class carrying internal cause, public detail, stable code, and HTTP status mapping."
  printf '   - %s\n' "Map validation library errors (Zod, AJV, Pydantic) into normalized RFC 9457 errors[] arrays."
  printf '%s\n' "3. Wire Global Error Middleware & Content-Type"
  printf '   - %s\n' "Catch all unhandled and domain errors in one central handler and respond with Content-Type: application/problem+json."
  printf '   - %s\n' "For unexpected 500 errors, log the full internal error + stack trace with trace_id, and return a generic safe Problem Details body with trace_id."
  printf '%s\n' "4. Document Error Schemas in OpenAPI"
  printf '   - %s\n' "Define ProblemDetails and ValidationProblemDetails in OpenAPI components/schemas."
  printf '   - %s\n' "Reference them across 4xx/5xx responses so generated SDKs type error payloads accurately."
  printf '%s\n' "5. Verify Error Consistency and Redaction"
  printf '   - %s\n' "Test 400/422, 401, 403, 404, 409, 429, and simulated 500 DB errors to verify Content-Type and required fields."
  printf '   - %s\n' "Assert production-mode 500 responses contain zero stack traces or SQL snippets."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "Always set Content-Type: application/problem+json; charset=utf-8."
  printf '  * %s\n' "The status member in the JSON body MUST match the HTTP response status code."
  printf '  * %s\n' "Include trace_id/request_id in every error response so users can reference it in support tickets."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
