#!/usr/bin/env bash
# Requires bash 4.0+ (macOS ships with 3.2 — install with: brew install bash)
#
# Runs every command from parallelWorkers.json "workers" in its own Terminal window.
#
# Usage:
#   bash scripts/run-workers.sh
#   bash scripts/run-workers.sh --no-testrail
#   bash scripts/run-workers.sh --dry-run
#   bash scripts/run-workers.sh --no-testrail --dry-run
#
# All settings are read from .local/localrun.env — same file as the PowerShell version.

set -euo pipefail

if [[ "${BASH_VERSINFO[0]}" -lt 4 ]]; then
  echo "bash 4+ is required. Install with: brew install bash" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$ROOT/.local/localrun.env"
DRY_RUN=false
NO_TESTRAIL=false

while [[ $# -gt 0 ]]; do
  case $1 in
    --dry-run|-d)     DRY_RUN=true;     shift ;;
    --no-testrail|-n) NO_TESTRAIL=true; shift ;;
    --env-file)       ENV_FILE="$2";    shift 2 ;;
    -h|--help)
      echo "Usage: bash scripts/run-workers.sh [--dry-run] [--no-testrail] [--env-file <path>]"
      exit 0 ;;
    *) echo "Unknown argument: $1" >&2; exit 1 ;;
  esac
done

[[ ! -f "$ENV_FILE" ]] && { echo "Settings file not found: $ENV_FILE" >&2; exit 1; }

# Read a single value from the env file (KEY=value, # comments ignored)
get_setting() {
  grep -E "^[[:space:]]*$1[[:space:]]*=" "$ENV_FILE" 2>/dev/null \
    | head -1 | cut -d'=' -f2- | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' || echo ""
}

ENGINE=$(get_setting ENGINE)
IMAGE=$(get_setting IMAGE_NAME)
RUN_ID=$(get_setting TESTRAIL_RUN_ID)
TR_HOST=$(get_setting TESTRAIL_HOST)
TR_USER=$(get_setting TESTRAIL_USERNAME)
TR_PASS=$(get_setting TESTRAIL_PASSWORD)
TR_PROJ=$(get_setting TESTRAIL_PROJECTID)

# Validate required settings
missing=()
[[ -z "$ENGINE" ]] && missing+=(ENGINE)
[[ -z "$IMAGE"  ]] && missing+=(IMAGE_NAME)
if [[ "$NO_TESTRAIL" == false ]]; then
  [[ -z "$TR_HOST" ]] && missing+=(TESTRAIL_HOST)
  [[ -z "$TR_USER" ]] && missing+=(TESTRAIL_USERNAME)
  [[ -z "$TR_PASS" ]] && missing+=(TESTRAIL_PASSWORD)
  [[ -z "$TR_PROJ" ]] && missing+=(TESTRAIL_PROJECTID)
  [[ -z "$RUN_ID"  ]] && missing+=(TESTRAIL_RUN_ID)
fi
if [[ ${#missing[@]} -gt 0 ]]; then
  echo "Missing in $ENV_FILE: ${missing[*]}" >&2; exit 1
fi

# Parse workers array — node is guaranteed available in this project
WORKERS_FILE="$ROOT/parallelWorkers.json"
[[ ! -f "$WORKERS_FILE" ]] && { echo "parallelWorkers.json not found" >&2; exit 1; }

declare -a WORKERS=()
while IFS= read -r line; do
  WORKERS+=("$line")
done < <(node -e "
  const j = require('$WORKERS_FILE');
  if (!j.workers || j.workers.length === 0) { process.stderr.write('No workers found\n'); process.exit(1); }
  j.workers.forEach(w => process.stdout.write(w + '\n'));
")

TOTAL=${#WORKERS[@]}
[[ $TOTAL -eq 0 ]] && { echo "parallelWorkers.json has no workers." >&2; exit 1; }

# Build TestRail -e args (empty string when --no-testrail)
testrail_args=""
if [[ "$NO_TESTRAIL" == false ]]; then
  testrail_args="-e TESTRAIL_HOST=$TR_HOST -e TESTRAIL_USERNAME=$TR_USER -e TESTRAIL_PASSWORD=$TR_PASS -e TESTRAIL_PROJECTID=$TR_PROJ -e TESTRAIL_RUN_ID=$RUN_ID"
fi

TR_LABEL=$([[ "$NO_TESTRAIL" == true ]] && echo "TestRail disabled" || echo "TestRail run $RUN_ID")

# Strip leading '--env ' and remove single quotes (same logic as the .ps1)
get_env_value() {
  local val="${1#--env }"
  echo "${val//\'/}"
}

# Build all commands
declare -a HEADERS=()
declare -a CMDS=()
for i in "${!WORKERS[@]}"; do
  num=$((i + 1))
  env_val=$(get_env_value "${WORKERS[$i]}")
  HEADERS[$i]="--- Worker $num of $TOTAL, $TR_LABEL ---"
  CMDS[$i]="$ENGINE run -it --rm -v \"$ROOT:/e2e\" -w /e2e $testrail_args $IMAGE cypress run --browser chrome --env \"$env_val\""
done

# Save audit log (same folder as the .ps1)
LOG_DIR="$ROOT/.local/run-logs"
mkdir -p "$LOG_DIR"
suffix_parts=()
[[ "$NO_TESTRAIL" == true ]] && suffix_parts+=(no-testrail)
[[ "$DRY_RUN"     == true ]] && suffix_parts+=(dry-run)
suffix=$(IFS=_; echo "${suffix_parts[*]+"${suffix_parts[*]}"}")
LOG_FILE="$LOG_DIR/$(date '+%Y-%m-%d_%H-%M-%S')${suffix:+_$suffix}.txt"
for i in "${!CMDS[@]}"; do
  printf '%s\n%s\n' "${HEADERS[$i]}" "${CMDS[$i]}" >> "$LOG_FILE"
done

if [[ "$DRY_RUN" == true ]]; then
  for i in "${!CMDS[@]}"; do
    echo "${HEADERS[$i]}"
    echo "${CMDS[$i]}"
  done
  echo "Saved to $LOG_FILE"
  exit 0
fi

# Write each worker to a small script file and open it in a new terminal window.
# A script file avoids osascript quoting issues with long grepTags strings.
SCRIPTS_DIR="$ROOT/.local/worker-scripts"
mkdir -p "$SCRIPTS_DIR"

# Detect iTerm2 (preferred) or fall back to Terminal.app
use_iterm=false
[[ -d "/Applications/iTerm.app" || -d "$HOME/Applications/iTerm.app" ]] && use_iterm=true

for i in "${!WORKERS[@]}"; do
  num=$((i + 1))
  script="$SCRIPTS_DIR/worker_${num}.sh"
  {
    echo "#!/bin/bash"
    echo "# Worker $num of $TOTAL — $TR_LABEL"
    echo "${CMDS[$i]}"
  } > "$script"
  chmod +x "$script"

  if [[ "$use_iterm" == true ]]; then
    osascript <<EOF
tell application "iTerm"
  create window with default profile
  tell current session of current window
    write text "bash '$script'; exec bash"
  end tell
end tell
EOF
  else
    osascript -e "tell application \"Terminal\" to do script \"bash '$script'; exec bash\""
  fi
done

echo "Started $TOTAL window(s) with $ENGINE, $TR_LABEL."
echo "Commands saved to $LOG_FILE"
