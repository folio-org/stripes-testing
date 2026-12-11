<#
    Requires Windows PowerShell 5.1+ or PowerShell 7+ (pwsh).

    Runs every command from parallelWorkers.json "workers" in its own PowerShell window.

    Usage:
      powershell -File scripts\run-workers.ps1
      powershell -File scripts\run-workers.ps1 -NoTestrail
      powershell -File scripts\run-workers.ps1 -DryRun
      powershell -File scripts\run-workers.ps1 -NoTestrail -DryRun
      powershell -File scripts\run-workers.ps1 -EnvFile .local\localrun.env

    All settings are read from .local/localrun.env — same file as the bash version
    (scripts/run-workers-macos.sh).
#>

param(
    [switch]$DryRun,
    [switch]$NoTestrail,
    [string]$EnvFile
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Root = Split-Path -Parent $ScriptDir

if (-not $EnvFile) {
    $EnvFile = Join-Path $Root ".local\localrun.env"
}

if (-not (Test-Path $EnvFile)) {
    Write-Error "Settings file not found: $EnvFile"
    exit 1
}

function Get-Setting([string]$Key) {
    $line = Get-Content $EnvFile | Where-Object { $_ -match "^\s*$Key\s*=" } | Select-Object -First 1
    if (-not $line) { return "" }
    $value = $line -replace "^\s*$Key\s*=", ""
    return $value.Trim()
}

$Engine = Get-Setting "ENGINE"
$Image  = Get-Setting "IMAGE_NAME"
$RunId  = Get-Setting "TESTRAIL_RUN_ID"
$TrHost = Get-Setting "TESTRAIL_HOST"
$TrUser = Get-Setting "TESTRAIL_USERNAME"
$TrPass = Get-Setting "TESTRAIL_PASSWORD"
$TrProj = Get-Setting "TESTRAIL_PROJECTID"

$missing = @()
if (-not $Engine) { $missing += "ENGINE" }
if (-not $Image)  { $missing += "IMAGE_NAME" }
if (-not $NoTestrail) {
    if (-not $TrHost) { $missing += "TESTRAIL_HOST" }
    if (-not $TrUser) { $missing += "TESTRAIL_USERNAME" }
    if (-not $TrPass) { $missing += "TESTRAIL_PASSWORD" }
    if (-not $TrProj) { $missing += "TESTRAIL_PROJECTID" }
    if (-not $RunId)  { $missing += "TESTRAIL_RUN_ID" }
}
if ($missing.Count -gt 0) {
    Write-Error "Missing in ${EnvFile}: $($missing -join ', ')"
    exit 1
}

# Parse workers array
$WorkersFile = Join-Path $Root "parallelWorkers.json"
if (-not (Test-Path $WorkersFile)) {
    Write-Error "parallelWorkers.json not found"
    exit 1
}

$Json = Get-Content $WorkersFile -Raw | ConvertFrom-Json
if (-not $Json.workers -or $Json.workers.Count -eq 0) {
    Write-Error "No workers found"
    exit 1
}
$Workers = @($Json.workers)
$Total = $Workers.Count

# Build TestRail -e args (empty string when -NoTestrail)
$TestrailArgs = ""
if (-not $NoTestrail) {
    $TestrailArgs = "-e TESTRAIL_HOST=$TrHost -e TESTRAIL_USERNAME=$TrUser -e TESTRAIL_PASSWORD=$TrPass -e TESTRAIL_PROJECTID=$TrProj -e TESTRAIL_RUN_ID=$RunId"
}
$TrLabel = if ($NoTestrail) { "TestRail disabled" } else { "TestRail run $RunId" }

# Strip leading '--env ' and remove single quotes (same logic as the bash version)
function Get-EnvValue([string]$Worker) {
    $val = $Worker -replace "^--env ", ""
    return $val -replace "'", ""
}

# Build all commands
$Headers = @()
$Cmds = @()
for ($i = 0; $i -lt $Total; $i++) {
    $num = $i + 1
    $envVal = Get-EnvValue $Workers[$i]
    $Headers += "--- Worker $num of $Total, $TrLabel ---"
    $Cmds += "$Engine run -it --rm -v `"${Root}:/e2e`" -w /e2e $TestrailArgs $Image cypress run --browser chrome --env `"$envVal`""
}

# Save audit log (same folder as the bash version)
$LogDir = Join-Path $Root ".local\run-logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$suffixParts = @()
if ($NoTestrail) { $suffixParts += "no-testrail" }
if ($DryRun)     { $suffixParts += "dry-run" }
$suffix = if ($suffixParts.Count -gt 0) { "_" + ($suffixParts -join "_") } else { "" }
$LogFile = Join-Path $LogDir ("{0}{1}.txt" -f (Get-Date -Format "yyyy-MM-dd_HH-mm-ss"), $suffix)
for ($i = 0; $i -lt $Total; $i++) {
    "$($Headers[$i])`n$($Cmds[$i])" | Add-Content $LogFile
}

if ($DryRun) {
    for ($i = 0; $i -lt $Total; $i++) {
        Write-Host $Headers[$i]
        Write-Host $Cmds[$i]
    }
    Write-Host "Saved to $LogFile"
    exit 0
}

# Write each worker to a small script file and open it in a new PowerShell window.
$ScriptsDir = Join-Path $Root ".local\worker-scripts"
New-Item -ItemType Directory -Force -Path $ScriptsDir | Out-Null

for ($i = 0; $i -lt $Total; $i++) {
    $num = $i + 1
    $scriptFile = Join-Path $ScriptsDir "worker_$num.ps1"
    @(
        "# Worker $num of $Total — $TrLabel"
        $Cmds[$i]
    ) | Set-Content $scriptFile

    Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-File", "`"$scriptFile`""
}

Write-Host "Started $Total window(s) with $Engine, $TrLabel."
Write-Host "Commands saved to $LogFile"
