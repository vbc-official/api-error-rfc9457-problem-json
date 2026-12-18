<#
.SYNOPSIS
PowerShell runner for standalone skill repository api-error-rfc9457-problem-json.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/api-error-rfc9457-problem-json'
)

$ErrorActionPreference = 'Stop'
$SkillId = '044'
$SkillSlug = 'api-error-rfc9457-problem-json'
$RepoUrl = 'https://github.com/vbc-official/api-error-rfc9457-problem-json.git'

$RequiredInputs = @(
    @{ Field = 'Error Taxonomy'; Detail = 'Domain error categories (validation, auth, conflict, rate_limit, not_found, internal).' },
    @{ Field = 'Type URI Base'; Detail = 'Canonical error documentation base URL (for example, https://api.example.com/errors/...).' },
    @{ Field = 'Tracing Fields'; Detail = 'Correlation fields to include (trace_id, request_id, timestamp) for supportability.' },
    @{ Field = 'Framework Handler'; Detail = 'Global exception/error middleware in Fastify, Express, FastAPI, or Go.' }
)
$Checklist = @(
    'RFC 9457 ProblemDetails builder and validation-error formatter.',
    'Centralized global error handler setting application/problem+json.',
    'OpenAPI ProblemDetails component schema.',
    'Tests verifying safe 500 redaction and uniform 4xx payloads.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Standardized API Error Responses Using RFC 9457 Problem Details'
            Category = 'Backend & API Architecture'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
