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
- [TestRail MCP server](#testrail-mcp-server-optional)
- [Atlassian MCP server](#atlassian-mcp-server-optional)

## Running

First, install dependencies with npm or yarn.
* To run all Cypress tests at the CLI, run `npx cypress run`.
* To run a specific Cypress test at the CLI, run `npx cypress run --spec ./path/to/spec.cy.js`
* To open the Cypress test-runner in a browser, run `npx cypress open`.

## Prerequisites

- [Node.js](https://nodejs.org/) with an [active LTS version](https://github.com/nodejs/Release#release-schedule)
- [Yarn](https://yarnpkg.com/) JavaScript package manager

## TestRail MCP server (optional)

Needed only if you want an AI assistant such as Claude Code to read TestRail cases, sections and
attachments. The server is already defined in `.mcp.json` as `testrail` (TestRail's hosted MCP
server). Each person signs in with their own TestRail account in the browser. No API key or
environment variable is needed.

1. Start Claude Code in the repository root. The first time, it asks whether to use the servers from
   `.mcp.json`: approve them.
2. Run `/mcp`, select `testrail` and choose **Authenticate**. Sign in to TestRail in the browser
   window that opens.
3. Run `/mcp` again: `testrail` should show as connected.

The server acts with your own TestRail permissions, so it can also change cases, runs and results.
The skills in `.claude/skills/` only read.

## Atlassian MCP server (optional)

Needed only if you want an AI assistant such as Claude Code to read Jira and Confluence. The server is
already defined in `.mcp.json` as `atlassian`. Each person signs in with their own Atlassian account
in the browser. No token or environment variable is needed.

1. Start Claude Code in the repository root. The first time, it asks whether to use the servers from
   `.mcp.json`: approve them.
2. Run `/mcp`, select `atlassian` and choose **Authenticate**. Sign in to Atlassian in the browser
   window that opens and allow access to `folio-org.atlassian.net`.
3. Run `/mcp` again: `atlassian` should show as connected.

Claude Code keeps the sign-in on your computer, outside the repository. To sign out, run `/mcp`,
select `atlassian` and choose **Clear authentication**.

The server acts with your own Jira and Confluence permissions, so it can also change issues and pages.
The skills in `.claude/skills/` only read.

API tokens don't work here. FOLIO's Atlassian organization doesn't allow API-token access to this
server, so every Jira or Confluence call made with a token is refused with "You don't have permission
to connect via API token". If you set `ATLASSIAN_MCP_AUTH` for the earlier token-based setup, delete
that variable and revoke the token in your
[Atlassian API tokens](https://id.atlassian.com/manage-profile/security/api-tokens) list.

## Additional information

See project [UITEST](https://issues.folio.org/browse/UITEST)
at the [FOLIO issue tracker](https://dev.folio.org/guidelines/issue-tracker).

Other FOLIO Developer documentation is at [dev.folio.org](https://dev.folio.org/)
