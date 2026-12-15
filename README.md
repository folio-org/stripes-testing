# stripes-testing

Copyright (C) 2017-2024 The Open Library Foundation

This software is distributed under the terms of the Apache License,
Version 2.0. See the file "[LICENSE](LICENSE)" for more information.

## Introduction

stripes-testing is a toolkit for building integration tests against Stripes
UI modules and platforms. This repository contains:

* `accessibility`: axe helper functions
* `bigtest`: BigTest helper functions, compatible with React >= 17
* `cypress`: end-to-end tests
* `interactors`: interactors provide "hooks" into components as rendered in the DOM,
  allowing tests written in BigTest, Cypress, etc. to use the interactor's consistent
  API regardless of how the component implementation changes.

- [Stripes Component Interactors](doc/interactors.md)
- [Prerequisites](#prerequisites)
- [Atlassian MCP server](#atlassian-mcp-server-optional)

## Running

First, install dependencies with npm or yarn.
* To run all Cypress tests at the CLI, run `npx cypress run`.
* To run a specific Cypress test at the CLI, run `npx cypress run --spec ./path/to/spec.cy.js`
* To open the Cypress test-runner in a browser, run `npx cypress open`.

## Prerequisites

- [Node.js](https://nodejs.org/) with an [active LTS version](https://github.com/nodejs/Release#release-schedule)
- [Yarn](https://yarnpkg.com/) JavaScript package manager

## Atlassian MCP server (optional)

Needed only if you want an AI assistant such as Claude Code to read Jira and Confluence. It signs in
with your personal API token, which is read from the `ATLASSIAN_MCP_AUTH` environment variable.

**Never write the token into `.mcp.json` or any other file in this repository. The repository is
public.** Base64 is an encoding, not encryption: treat the encoded value as a password.

### 1. Create an API token

[Create an API token with the MCP scopes preselected](https://id.atlassian.com/manage-profile/security/api-tokens?autofillToken&expiryDays=max&appId=mcp-v2&selectedScopes=all)
and copy it. Your organization admin must have enabled API token authentication for the Atlassian
MCP server. See [Atlassian's guide](https://developer.atlassian.com/cloud/rovo-mcp/guides/configuring-authentication-via-api-token/).

### 2. Encode the token and save it in `ATLASSIAN_MCP_AUTH`

The value is the Base64 encoding of `email:api_token` (your Atlassian account email, a colon and the
token), without the word `Basic`. The scripts below build it and save it for you. They ask for the
token with hidden input, so it does not end up in your shell history.

**Windows (PowerShell).** Paste the whole block. This saves a user environment variable.

```powershell
& {
  $email  = (Read-Host 'Atlassian account email').Trim()
  $secure = Read-Host 'API token' -AsSecureString
  $token  = [Net.NetworkCredential]::new('', $secure).Password.Trim()
  $auth   = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("${email}:${token}"))
  [Environment]::SetEnvironmentVariable('ATLASSIAN_MCP_AUTH', $auth, 'User')
  "Saved ATLASSIAN_MCP_AUTH ($($auth.Length) characters)"
}
```

From `cmd`, run `powershell` first. If `Ctrl+V` does not paste the token, right-click instead.

**macOS or Linux (bash, zsh).** This adds an `export` line to `~/.zshrc` or `~/.bashrc`. If you run
it again, the last line wins.

```bash
{
  printf 'Atlassian account email: '; read -r email
  printf 'API token: '; read -rs token; echo
  auth=$(printf '%s:%s' "$email" "$token" | base64 | tr -d '\n')
  profile="$HOME/.bashrc"; case "$SHELL" in *zsh) profile="$HOME/.zshrc" ;; esac
  printf "export ATLASSIAN_MCP_AUTH='%s'\n" "$auth" >> "$profile"
  echo "Saved ATLASSIAN_MCP_AUTH (${#auth} characters) to $profile"
  unset email token auth
}
```

### 3. Add the server to `.mcp.json`

Create `.mcp.json` in the repository root, or add the `atlassian` entry to yours:

```json
{
  "mcpServers": {
    "atlassian": {
      "type": "http",
      "url": "https://mcp.atlassian.com/v2/mcp",
      "headers": { "Authorization": "Basic ${ATLASSIAN_MCP_AUTH}" }
    }
  }
}
```

### 4. Restart and check

Close your terminal or IDE completely and open it again, because running programs do not see new
variables. Then check that the variable is loaded. These commands print its length, not its value:

```powershell
$env:ATLASSIAN_MCP_AUTH.Length   # PowerShell
```

```bash
echo ${#ATLASSIAN_MCP_AUTH}      # bash, zsh, Git Bash
```

Start Claude Code and run `/mcp`: `atlassian` should show as connected. If it does not, check the
token itself with the request below. `401` means the server rejected the token. With a good token,
expect `200` or `400` (this bare request is not a complete MCP call).

```powershell
curl.exe -I https://mcp.atlassian.com/v2/mcp -H "Authorization: Basic $env:ATLASSIAN_MCP_AUTH"   # PowerShell
```

```bash
curl -I https://mcp.atlassian.com/v2/mcp -H "Authorization: Basic $ATLASSIAN_MCP_AUTH"           # bash, zsh
```

## Additional information

See project [UITEST](https://issues.folio.org/browse/UITEST)
at the [FOLIO issue tracker](https://dev.folio.org/guidelines/issue-tracker).

Other FOLIO Developer documentation is at [dev.folio.org](https://dev.folio.org/)
