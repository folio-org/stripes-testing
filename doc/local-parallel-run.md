# Running Cypress Tests Locally in Parallel (Docker)

This workflow lets you run a subset of Cypress tests, selected by tag, split across
multiple local Docker containers — each opened in its own terminal window.

It uses three pieces:

1. A Cypress Docker image, built from a `DockerfileCypressLocal_*` file.
2. `scripts/parallel-run.js` — selects tests by tag and splits them into chunks,
   writing the result to `parallelWorkers.json`.
3. `scripts/run-workers-macos.sh` (macOS) or `scripts/run-workers.ps1` (Windows) —
   reads `parallelWorkers.json` and launches one `docker run` per chunk, each in
   its own terminal window.

## Prerequisites

- Docker installed and running.
- **macOS**: Bash 4+. macOS ships with bash 3.2, which is too old for
  `run-workers-macos.sh`. Install a newer version with `brew install bash`
  (commonly installed at `/opt/homebrew/bin/bash`), and invoke the script with
  that binary explicitly (see step 4).
- **Windows**: PowerShell 5.1+ (ships with Windows) or PowerShell 7+ (`pwsh`).
  No extra install needed for `run-workers.ps1`.

## 1. Build the Docker image

```bash
docker build -f DockerfileCypressLocal_12 -t stripes-testing-cypress-local:12 .
```

- `-f DockerfileCypressLocal_12` — the Dockerfile to build (adjust the name/version
  as needed; there may be more than one `DockerfileCypressLocal_*` in the repo).
- `-t stripes-testing-cypress-local:12` — the image name:tag. Use whatever name you
  like, but remember it for step 3 (`IMAGE_NAME`).

This installs project dependencies and Cypress inside the image, so it can take a
few minutes. Rebuild it whenever `package.json`/`yarn.lock` or the Dockerfile change.

## 2. Select and chunk tests: `parallel-run.js`

Run from the **repo root** (it resolves test specs via a relative glob, so running
it from inside `scripts/` will fail with "No tests found").

```bash
node scripts/parallel-run.js threads=<N> tags='<tag expression>' [env=<KEY=VALUE,...>] [useOriginalTags]
```

Arguments:

| Arg | Required | Meaning |
|---|---|---|
| `threads=<N>` | no (default `1`) | Number of chunks/workers to split the matched tests into. |
| `tags='<expr>'` | **yes** | Tag filter, using `@cypress/grep` syntax (see below). |
| `env=<KEY=VALUE,...>` | no | Extra Cypress env vars passed through to every worker. |
| `useOriginalTags` | no | Skip chunking — produce a single worker that runs with the tag expression passed through unchanged. Useful for a single-threaded/non-parallel run. |

### Tag expression syntax (`@cypress/grep`)

- Space or comma between tags = **OR**.
- `+` between tags = **AND**.
- A leading `-` on a tag, or `--tag` on its own, = **NOT** that tag.

Examples:

```bash
# tests tagged "smoke" AND NOT "nonParallel", split into 5 chunks
node scripts/parallel-run.js threads=5 tags='smoke --nonParallel'

# equivalent, using the + / - AND/NOT syntax
node scripts/parallel-run.js threads=5 tags='smoke+-nonParallel'

# tests tagged "smoke" OR "criticalPath", single worker, tags passed through as-is
node scripts/parallel-run.js threads=1 tags='smoke criticalPath' useOriginalTags
```

This writes `parallelWorkers.json` to the repo root, containing a `workers` array
(one `--env grepTags='...'` string per chunk) and a `specs` array (the same chunks,
expressed as spec file lists).

> Note: with `useOriginalTags`, `workers` always has exactly **one** entry
> regardless of `threads` — chunking is intentionally skipped.

## 3. Configure `.local/localrun.env`

Both `run-workers-macos.sh` and `run-workers.ps1` read their settings from
`.local/localrun.env` (create it if it doesn't exist — it's git-ignored,
machine-specific config):

```
ENGINE=docker
IMAGE_NAME=stripes-testing-cypress-local:12

# Only required if NOT using --no-testrail:
TESTRAIL_HOST=
TESTRAIL_USERNAME=
TESTRAIL_PASSWORD=
TESTRAIL_PROJECTID=
TESTRAIL_RUN_ID=
```

- `IMAGE_NAME` must match the tag you built in step 1.
- Leave the `TESTRAIL_*` fields blank (or omit them) if you'll always pass
  `--no-testrail`; otherwise fill them in and drop that flag.

## 4. Launch the workers: `run-workers-macos.sh` (macOS) / `run-workers.ps1` (Windows)

Both scripts read the same `.local/localrun.env`, accept equivalent flags, and
open one window per entry in `parallelWorkers.json`'s `workers` array — so the
number of windows always matches the number of chunks you generated in step 2
(`threads=<N>`, without `useOriginalTags`).

### macOS

```bash
/opt/homebrew/bin/bash scripts/run-workers-macos.sh [--dry-run] [--no-testrail] [--env-file <path>]
```

Flags:

- `--dry-run` (`-d`) — print the `docker run` command for every worker and save
  them to a log file under `.local/run-logs/`, without launching anything.
- `--no-testrail` (`-n`) — skip TestRail entirely; no `TESTRAIL_*` settings required
  and no `-e TESTRAIL_*` flags are passed to the containers.
- `--env-file <path>` — use a settings file other than `.local/localrun.env`.

Typical usage:

```bash
# 1. preview the commands first
/opt/homebrew/bin/bash scripts/run-workers-macos.sh --dry-run --no-testrail

# 2. actually run them — opens one Terminal/iTerm window per worker in parallelWorkers.json
/opt/homebrew/bin/bash scripts/run-workers-macos.sh --no-testrail
```

Windows are opened via `osascript`, preferring iTerm2 if it's installed and
falling back to Terminal.app otherwise.

### Windows

```powershell
powershell -File scripts\run-workers.ps1 [-DryRun] [-NoTestrail] [-EnvFile <path>]
```

Flags:

- `-DryRun` — print the `docker run` command for every worker and save them
  to a log file under `.local\run-logs\`, without launching anything.
- `-NoTestrail` — skip TestRail entirely; no `TESTRAIL_*` settings required
  and no `-e TESTRAIL_*` flags are passed to the containers.
- `-EnvFile <path>` — use a settings file other than `.local\localrun.env`.

Typical usage:

```powershell
# 1. preview the commands first
powershell -File scripts\run-workers.ps1 -DryRun -NoTestrail

# 2. actually run them — opens one PowerShell window per worker in parallelWorkers.json
powershell -File scripts\run-workers.ps1 -NoTestrail
```

Windows are opened via `Start-Process powershell.exe -NoExit`, one per worker.

### Resulting containers

Each window (on either platform) runs something like:

```bash
docker run -it --rm -v "<repo>:/e2e" -w /e2e <IMAGE_NAME> cypress run --browser chrome --env "grepTags='...'"
```

## 5. View the combined Allure report

Allure results are generated by `@shelex/cypress-allure-plugin` (wired up in
`cypress.config.js` via `allureWriter(on, config)`, with `allure: true` in `env`).
By default it writes raw result files to **`allure-results/`** at the repo root.

Because every worker container is started with `-v "<repo>:/e2e" -w /e2e` — i.e.
all of them mount the *same* host folder as their working directory — all 5 (or
however many) workers write into that **one shared `allure-results/` folder**
automatically. Result files are uniquely named per test, so concurrent writes
from parallel containers don't collide and nothing needs to be merged manually.

> Tip: delete any stale `allure-results/` (and `allure-report/`) folder **before**
> starting a new run, so you don't mix results from a previous run in with the
> current one:
> ```bash
> # macOS:
> rm -rf allure-results allure-report
> ```
> ```powershell
> # Windows:
> Remove-Item -Recurse -Force allure-results, allure-report -ErrorAction SilentlyContinue
> ```

Once **all** worker windows have finished (check each window — the container
exits and the window drops back to a shell prompt), generate and open the HTML
report from the repo root:

```bash
# one-time setup: Allure's CLI needs Java
brew install allure        # macOS
choco install allure       # Windows (or: scoop install allure)

# generate a static HTML report from allure-results/, then open it
allure generate allure-results --clean -o allure-report
allure open allure-report

# or, equivalently, in one step (serves it from a temp folder, Ctrl+C to stop)
allure serve allure-results
```

`allure open`/`allure serve` starts a small local web server and opens the report
in your browser — it only works from a local server, so don't try to open
`allure-report/index.html` directly as a file.

## End-to-end example

Steps 1-2 and the final Allure report are the same on both platforms; only the
worker-launch step (3) differs.

```bash
# build the image (once, or whenever deps/Dockerfile change) — same on both platforms
docker build -f DockerfileCypressLocal_12 -t stripes-testing-cypress-local:12 .

# select "smoke" tests that are NOT "nonParallel", split into 5 chunks — same on both platforms
node scripts/parallel-run.js threads=5 tags='smoke --nonParallel'
```

**macOS:**

```bash
# start clean so this run's Allure results aren't mixed with a previous run
rm -rf allure-results allure-report

# preview, then launch 5 parallel containers, no TestRail reporting
/opt/homebrew/bin/bash scripts/run-workers-macos.sh --dry-run --no-testrail
/opt/homebrew/bin/bash scripts/run-workers-macos.sh --no-testrail
```

**Windows:**

```powershell
# start clean so this run's Allure results aren't mixed with a previous run
Remove-Item -Recurse -Force allure-results, allure-report -ErrorAction SilentlyContinue

# preview, then launch 5 parallel containers, no TestRail reporting
powershell -File scripts\run-workers.ps1 -DryRun -NoTestrail
powershell -File scripts\run-workers.ps1 -NoTestrail
```

Once all 5 worker windows have finished, view the combined report (same on both platforms):

```bash
allure generate allure-results --clean -o allure-report && allure open allure-report
```
