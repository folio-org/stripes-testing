<#
.SYNOPSIS
  Runs every command from parallelWorkers.json "workers" in its own window, inside docker or podman.

.DESCRIPTION
  All settings are read from .local\localrun.env (gitignored), one KEY=value per line, without quotes:
    ENGINE (docker or podman), IMAGE_NAME
    TESTRAIL_HOST, TESTRAIL_USERNAME, TESTRAIL_PASSWORD, TESTRAIL_PROJECTID, TESTRAIL_RUN_ID  (optional, only needed without -NoTestRail)

  Example .local\localrun.env:
    IMAGE_NAME=image_node_25_chrome_150_cypress_15
    ENGINE=podman
    TESTRAIL_HOST=https://foliotest.testrail.io
    TESTRAIL_USERNAME=username
    TESTRAIL_PASSWORD=password
    TESTRAIL_PROJECTID=project_id
    TESTRAIL_RUN_ID=run_id

.EXAMPLE
  Run from the ROOT of the project (not from .\scripts dir):
  powershell -ExecutionPolicy Bypass -File scripts\run-workers.ps1

.EXAMPLE
  Run without posting results to TestRail:
  powershell -ExecutionPolicy Bypass -File scripts\run-workers.ps1 -NoTestRail

.EXAMPLE
  Preview commands without starting anything:
  powershell -ExecutionPolicy Bypass -File scripts\run-workers.ps1 -DryRun
  powershell -ExecutionPolicy Bypass -File scripts\run-workers.ps1 -NoTestRail -DryRun
#>
param(
  [string]$EnvFile,
  [switch]$DryRun,
  [switch]$NoTestRail,
  # used internally by the opened windows
  [int]$Worker = 0
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if (-not $EnvFile) { $EnvFile = Join-Path $root '.local\localrun.env' }
if (-not (Test-Path $EnvFile)) { throw "Settings file not found: $EnvFile" }

$settings = @{}
foreach ($line in Get-Content -Path $EnvFile) {
  if ($line -match '^\s*([^#=\s]+)\s*=(.*)$') { $settings[$Matches[1]] = $Matches[2].Trim() }
}

$requiredAlways = 'ENGINE', 'IMAGE_NAME'
$requiredForTestRail = 'TESTRAIL_HOST', 'TESTRAIL_USERNAME', 'TESTRAIL_PASSWORD', 'TESTRAIL_PROJECTID', 'TESTRAIL_RUN_ID'

$missing = @($requiredAlways | Where-Object { -not $settings[$_] })
if (-not $NoTestRail) {
  $missing += @($requiredForTestRail | Where-Object { -not $settings[$_] })
}
if ($missing.Count -gt 0) { throw "Missing in ${EnvFile}: $($missing -join ', ')" }

$engine = $settings['ENGINE']
$image  = $settings['IMAGE_NAME']
$runId  = $settings['TESTRAIL_RUN_ID']

$json = Get-Content -Raw -Path (Join-Path $root 'parallelWorkers.json') | ConvertFrom-Json
$workers = @($json.workers)
if ($workers.Count -eq 0) { throw 'parallelWorkers.json has no workers.' }

# Returns the value of --env without the single quotes used in parallelWorkers.json
function Get-EnvValue([string]$command) {
  if ($command -notmatch '^--env\s+(.+)$') { throw "Unexpected worker command: $command" }
  return $Matches[1].Replace("'", '')
}

$testRailArgs = @()
if (-not $NoTestRail) {
  foreach ($key in $requiredForTestRail) {
    $testRailArgs += '-e', "$key=$($settings[$key])"
  }
}

if (-not $DryRun -and -not (Get-Command $engine -ErrorAction SilentlyContinue)) { throw "'$engine' (ENGINE) was not found." }

$trLabel = if ($NoTestRail) { 'TestRail disabled' } else { "TestRail run $runId" }

if ($Worker -gt 0) {
  $Host.UI.RawUI.WindowTitle = "Worker $Worker of $($workers.Count) - $trLabel"
  $envValue = Get-EnvValue $workers[$Worker - 1]
  & $engine run -it --rm -v "$($root):/e2e" -w /e2e @testRailArgs $image cypress run --browser chrome --env $envValue
  return
}

$commands = for ($i = 1; $i -le $workers.Count; $i++) {
  $shown = (Get-EnvValue $workers[$i - 1]) -replace 'grepTags=(.*)$', 'grepTags="$1"'
  "--- Worker $i of $($workers.Count), $trLabel ---"
  "$engine run -it --rm -v `"$($root):/e2e`" -w /e2e $($testRailArgs -join ' ') $image cypress run --browser chrome --env $shown"
}

# Every run, dry or real, is saved for audit. Written before the windows open.
$logDir = Join-Path $root '.local\run-logs'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$suffix = (@($(if ($NoTestRail) { 'no-testrail' }), $(if ($DryRun) { 'dry-run' })) | Where-Object { $_ }) -join '_'
$logFile = Join-Path $logDir "$(Get-Date -Format 'yyyy-MM-dd_HH-mm-ss')$(if ($suffix) { "_$suffix" }).txt"
Set-Content -Path $logFile -Value $commands -Encoding utf8

if ($DryRun) {
  Write-Output $commands
  Write-Output "Saved to $logFile"
  return
}

$noTestRailArg = if ($NoTestRail) { @('-NoTestRail') } else { @() }
for ($i = 1; $i -le $workers.Count; $i++) {
  $workerArgs = @(
    '-NoExit', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"",
    '-EnvFile', "`"$EnvFile`"", '-Worker', $i
  ) + $noTestRailArg
  Start-Process powershell.exe -ArgumentList $workerArgs
}
Write-Output "Started $($workers.Count) window(s) with $engine, $trLabel."
Write-Output "Commands saved to $logFile"
