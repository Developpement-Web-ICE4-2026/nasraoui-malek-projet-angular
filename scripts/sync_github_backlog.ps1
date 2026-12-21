param(
  [switch]$Apply,
  [ValidateSet('maleknas/SelmiDental', 'Developpement-Web-ICE4-2026/nasraoui-malek-projet-angular')]
  [string]$Repository = 'maleknas/SelmiDental'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$items = Get-Content (Join-Path $root 'docs/agile/backlog.json') -Raw -Encoding UTF8 | ConvertFrom-Json
if ($items.Count -ne 44 -or @($items.id | Sort-Object -Unique).Count -ne 44) {
  throw 'Expected 44 unique backlog IDs.'
}

$env:GIT_TERMINAL_PROMPT = '0'
$credential = "protocol=https`nhost=github.com`n`n" | git credential fill 2>$null
$passwordLine = @($credential | Where-Object { $_ -like 'password=*' } | Select-Object -First 1)
if ($passwordLine.Count -ne 1) { throw 'No existing GitHub credential is available.' }
$token = $passwordLine[0].Substring(9)
$headers = @{
  Authorization = "Bearer $token"
  Accept = 'application/vnd.github+json'
  'User-Agent' = 'SelmiDental-backlog-sync'
  'X-GitHub-Api-Version' = '2022-11-28'
}
$base = "https://api.github.com/repos/$Repository"

function Invoke-GitHub([string]$method, [string]$path, $data = $null) {
  $params = @{ Uri = "$base$path"; Method = $method; Headers = $headers; TimeoutSec = 30 }
  if ($null -ne $data) {
    $params.ContentType = 'application/json; charset=utf-8'
    $params.Body = [System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json -InputObject $data -Depth 12 -Compress))
  }
  return Invoke-RestMethod @params
}

try {
  $repo = Invoke-GitHub GET ''
  if ($repo.full_name -ne $Repository -or -not $repo.permissions.admin) {
    throw 'Authenticated account lacks repository administration permission.'
  }
  $issueResponse = Invoke-GitHub GET '/issues?state=all&per_page=100'
  $existingIssues = @($issueResponse) | Where-Object { $null -ne $_ -and -not $_.pull_request }
  $issuesById = @{}
  foreach ($issue in $existingIssues) {
    if ($issue.title -and $issue.title -match '^(SD-\d{3})\b') { $issuesById[$Matches[1]] = $issue }
  }
  $labelResponse = Invoke-GitHub GET '/labels?per_page=100'
  $existingLabels = @($labelResponse) | Where-Object { $null -ne $_ }
  $labelNames = @{}; foreach ($label in $existingLabels) { if ($label.name) { $labelNames[$label.name] = $true } }
  $milestoneResponse = Invoke-GitHub GET '/milestones?state=all&per_page=100'
  $existingMilestones = @($milestoneResponse) | Where-Object { $null -ne $_ }
  $milestones = @{}; foreach ($milestone in $existingMilestones) { if ($milestone.title) { $milestones[$milestone.title] = $milestone.number } }

  $desiredLabels = @{}
  foreach ($item in $items) {
    $desiredLabels["priority:$($item.priority)"] = 'Priority from the reviewed backlog.'
    $desiredLabels["epic:$($item.epic)"] = 'Epic from the reviewed backlog.'
  }
  foreach ($name in @($desiredLabels.Keys | Sort-Object)) {
    if (-not $labelNames.ContainsKey($name)) {
      if ($Apply) { $null = Invoke-GitHub POST '/labels' @{ name = $name; color = '0E6B50'; description = $desiredLabels[$name] } }
      Write-Output "label: $name"
    }
  }
  foreach ($sprint in @(($items.sprint | Sort-Object -Unique))) {
    $title = "Sprint $sprint"
    if (-not $milestones.ContainsKey($title)) {
      if ($Apply) {
        $created = Invoke-GitHub POST '/milestones' @{ title = $title; description = "Planned Sprint $sprint; due date not confirmed." }
        $milestones[$title] = $created.number
      }
      Write-Output "milestone: $title"
    }
  }

  $createdCount = 0; $updatedCount = 0
  foreach ($item in $items) {
    $title = "$($item.id) - $($item.title)"
    $body = @(
      $item.description,
      '',
      "**User story:** $($item.user_story)",
      '',
      "**Acceptance criteria:** $($item.acceptance_criteria)",
      '',
      "**Current status:** $($item.status)",
      "**Priority:** $($item.priority)",
      "**Sprint:** $($item.sprint)",
      "**Epic:** $($item.epic)",
      "**Dependencies:** $(if (@($item.dependencies).Count) { $item.dependencies -join ', ' } else { 'None' })",
      '**Due date:** Unconfirmed; intentionally unset.',
      '',
      "**Evidence:** $(if ($item.evidence) { $item.evidence } else { 'Pending.' })"
    ) -join "`n"
    $payload = @{
      title = $title
      body = $body
      assignees = @('maleknas')
      labels = @("priority:$($item.priority)", "epic:$($item.epic)")
    }
    $milestoneTitle = "Sprint $($item.sprint)"
    if ($milestones.ContainsKey($milestoneTitle)) { $payload.milestone = $milestones[$milestoneTitle] }
    if ($issuesById.ContainsKey($item.id)) {
      $current = $issuesById[$item.id]
      if ($current.title -ne $title -or $current.body -ne $body) {
        if ($Apply) { $null = Invoke-GitHub PATCH "/issues/$($current.number)" $payload }
        $updatedCount++
        Write-Output "update: $($item.id) #$($current.number)"
      }
    } else {
      if ($Apply) {
        $created = Invoke-GitHub POST '/issues' $payload
        $issuesById[$item.id] = $created
      }
      $createdCount++
      Write-Output "create: $($item.id)"
    }
  }
  Write-Output "apply=$Apply; created=$createdCount; updated=$updatedCount; matched=$($issuesById.Count)"
} finally {
  $headers.Authorization = $null
  $token = $null
  $credential = $null
}
