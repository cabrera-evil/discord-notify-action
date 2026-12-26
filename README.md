<div align="center">

# Discord Notify Action

Deployment and workflow notifications in Discord, sent through a webhook.

[![Release](https://img.shields.io/github/v/release/cabrera-evil/discord-notify-action)](https://github.com/cabrera-evil/discord-notify-action/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/cabrera-evil/discord-notify-action/semantic-release.yaml?branch=master)](https://github.com/cabrera-evil/discord-notify-action/actions)
[![Docker pulls](https://img.shields.io/docker/pulls/cabreraevil/discord-notify-action)](https://hub.docker.com/r/cabreraevil/discord-notify-action)
[![License](https://img.shields.io/github/license/cabrera-evil/discord-notify-action)](LICENSE)

<img src="docs/preview.svg" alt="A successful and a failed deployment notification in Discord" width="640">

<sub>Illustration generated from the action's own message builder.</sub>

</div>

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Inputs](#inputs)
- [Status](#status)
- [Examples](#examples)
- [Run with Docker](#run-with-docker)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

- Title and bar color that follow the job status
- Links to the workflow run and to your deployment
- Author with avatar, short commit SHA and commit subject
- Long values cut to Discord's limits, so large commit messages are not rejected
- Errors that include Discord's own explanation

## Quick start

1. In Discord, open **Channel settings → Integrations → Webhooks** and copy the webhook URL.
2. Save it as a repository secret named `DISCORD_WEBHOOK`.
3. Add this as the last step of your job:

```yaml
- name: Notify Discord
  if: always() # report failed runs too
  uses: cabrera-evil/discord-notify-action@v1.1.0
  with:
    webhook_url: ${{ secrets.DISCORD_WEBHOOK }}
    description: 'Version ${{ github.ref_name }} finished deploying.'
    status: ${{ job.status }}
    environment: production
    url: https://example.com
    author: ${{ github.actor }}
    repo_name: ${{ github.repository }}
    repo_url: ${{ github.event.repository.html_url }}
    commit_sha: ${{ github.sha }}
    commit_message: ${{ github.event.head_commit.message }}
```

The action is built from its `Dockerfile` when your workflow runs, so it needs a runner with Docker (Linux).

## Inputs

<!-- inputs:start -->

| Input | Description | Required | Default |
| --- | --- | --- | --- |
| `description` | Text of the message | Yes |  |
| `webhook_url` | Discord webhook URL | Yes |  |
| `author` | GitHub login, shown with its avatar | No |  |
| `avatar_url` | Avatar the message is posted with | No | `https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png` |
| `color` | Bar color as a six-digit hex value; follows `status` when empty | No |  |
| `commit_message` | Commit message; only the first line is shown | No |  |
| `commit_sha` | Commit SHA; needs `repo_url` | No |  |
| `custom_image_url` | Image to attach when `include_image` is true; pull requests default to their preview | No |  |
| `environment` | Environment name, shown in the title and as a field | No |  |
| `include_image` | Set to `true` to attach an image | No | `false` |
| `repo_name` | Repository name; needs `repo_url` | No |  |
| `repo_url` | Repository URL | No |  |
| `status` | `success`, `failure` or `cancelled`; pass the job status | No |  |
| `title` | Title; built from `status` and `environment` when empty | No |  |
| `username` | Name the message is posted as | No | `GitHub` |
| `url` | Deployment URL, shown as a link | No |  |

<!-- inputs:end -->

## Status

<!-- status:start -->

| `status` | Title | Bar color |
| --- | --- | --- |
| `success` | Deployment succeeded | `#17c964` |
| `failure` | Deployment failed | `#f31260` |
| `cancelled` | Deployment cancelled | `#808080` |

<!-- status:end -->

Any other value keeps a neutral color and is shown in a `Status` field.

## Examples

Attach the pull request preview image:

```yaml
- name: Notify Discord
  uses: cabrera-evil/discord-notify-action@v1.1.0
  with:
    webhook_url: ${{ secrets.DISCORD_WEBHOOK }}
    title: 'Pull request ready for review'
    description: ${{ github.event.pull_request.title }}
    include_image: 'true'
```

Report a deployment that runs in an earlier job:

```yaml
notify:
  needs: deploy
  if: always()
  runs-on: ubuntu-latest
  steps:
    - uses: cabrera-evil/discord-notify-action@v1.1.0
      with:
        webhook_url: ${{ secrets.DISCORD_WEBHOOK }}
        description: 'Deployment of ${{ github.ref_name }}.'
        status: ${{ needs.deploy.result }}
        environment: production
```

## Run with Docker

Each input is an `INPUT_<NAME>` variable. A bare `-e NAME` passes your exported value through unchanged.

```bash
export INPUT_WEBHOOK_URL='https://discord.com/api/webhooks/...'
export INPUT_DESCRIPTION='Backup finished.'
export INPUT_STATUS='success'

docker run --rm \
  -e INPUT_WEBHOOK_URL \
  -e INPUT_DESCRIPTION \
  -e INPUT_STATUS \
  cabreraevil/discord-notify-action
```

Images are published to [Docker Hub](https://hub.docker.com/r/cabreraevil/discord-notify-action) for `linux/amd64` and `linux/arm64`. A Compose example is in [`docker-compose.yml`](docker-compose.yml).

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Input required and not supplied: webhook_url` | The secret is missing. Secrets are not passed to pull requests from forks. |
| `Request failed with status code 401` or `404` | The webhook URL is wrong or was deleted. Create a new one. |
| `Request failed with status code 400` | Discord rejected the message. The log shows its reason. |
| No notification when a job fails | Add `if: always()` to the step. |

## Contributing

Issues and pull requests are welcome in [GitHub Issues](https://github.com/cabrera-evil/discord-notify-action/issues). Open pull requests against `develop` and use [Conventional Commits](https://www.conventionalcommits.org), which drive the releases.

Development requires Node 26 and pnpm:

```bash
pnpm install
pnpm test
pnpm lint:check && pnpm check-types && pnpm build
cp .env.example .env && docker compose up --build # sends a real message
```

The inputs table, the status table and `docs/preview.svg` are generated. The pre-commit hook regenerates them when `action.yml` or the code changes; `pnpm docs:generate` does it by hand. CI fails if they are out of date.

## License

This project is released under the [MIT License](LICENSE).
