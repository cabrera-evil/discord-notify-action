# Discord Notify Action

Send a deployment or workflow notification to a Discord channel through a webhook. It runs as a Docker action or as a standalone container.

![Illustration of a successful and a failed deployment notification in Discord](docs/preview.svg)

<sub>Illustration of the message layout, not a screenshot.</sub>

- The title and bar color follow the job status
- Links to the workflow run and to your deployment
- Author avatar, short commit SHA and commit subject
- Long values are cut to Discord's limits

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

| Input              | Description                                                    | Default                  |
| ------------------ | -------------------------------------------------------------- | ------------------------ |
| `webhook_url`      | Discord webhook URL (**required**)                             |                          |
| `description`      | Text of the message (**required** by the action)               |                          |
| `status`           | `success`, `failure` or `cancelled`; pass `${{ job.status }}`  |                          |
| `environment`      | Environment name, shown in the title and as a field            |                          |
| `title`            | Title of the message                                           | from status and environment |
| `color`            | Bar color as a six-digit hex value                             | from status              |
| `url`              | Deployment URL, shown as a link                                |                          |
| `author`           | GitHub login, shown with its avatar                            |                          |
| `repo_name`        | Repository name (needs `repo_url`)                             |                          |
| `repo_url`         | Repository URL                                                 |                          |
| `commit_sha`       | Commit SHA (needs `repo_url`)                                  |                          |
| `commit_message`   | Commit message; only the first line is shown                   |                          |
| `include_image`    | `true` to attach an image                                      | `false`                  |
| `custom_image_url` | Image to attach; on pull requests the default is their preview |                          |
| `username`         | Name the message is posted as                                  | `GitHub`                 |
| `avatar_url`       | Avatar the message is posted with                              | GitHub mark              |

| `status`    | Title                  | Bar color |
| ----------- | ---------------------- | --------- |
| `success`   | `Deployment succeeded` | Green     |
| `failure`   | `Deployment failed`    | Red       |
| `cancelled` | `Deployment cancelled` | Grey      |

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

## Development

Requires Node 26 and pnpm.

```bash
pnpm install
pnpm test
pnpm lint:check && pnpm check-types && pnpm build
cp .env.example .env && docker compose up --build # sends a real message
```

After changing the message layout, run `pnpm preview` to redraw `docs/preview.svg`.

## Support

Report problems in [GitHub Issues](https://github.com/cabrera-evil/discord-notify-action/issues).

## License

This project is released under the [MIT License](LICENSE).
