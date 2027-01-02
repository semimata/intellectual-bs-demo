# Intellectual B/S — Demo Repository

This is a **demo repository for [Intellectual B/S](#about-intellectual-bs)**, an app that turns developers' self-assessments of merged pull requests into a team-wide "balance sheet" of code understanding in the AI era.

The code here is a small, **fictional online shop**. It is not meant to run as a product: it exists so that its pull requests can be diagnosed in the app.

> 知的B/S診断のデモ用リポジトリです。架空のネットショップのコードで、PR を診断するために置いています。

## How it is used

1. A pull request is merged in this repository.
2. GitHub Actions comments a link to the Intellectual B/S survey on the PR, with the module and technologies inferred from the changed files.
3. The author answers three questions (what / how / why) in the app, and the answers are aggregated on the manager's dashboard.

## Modules

| Path | Module (モジュール) | Technologies (技術要素) |
|---|---|---|
| `src/search/` | 注文検索 (order search) | SQL, React |
| `src/auth/` | 認証 (authentication) | 認証・認可 (authN/authZ), React |
| `src/payment/` | 決済 (payment) | 外部API連携 (external API) |
| `src/notification/` | 通知 (notification) | 非同期処理 (async processing) |

Module and technology names are in Japanese to match the app's screens. The rules are in [`.github/bs-rules.yml`](.github/bs-rules.yml).

## Files

- `.github/bs-rules.yml` — inference rules (path → module / technologies)
- `.github/workflows/bs-survey-link.yml` — comments the survey link when a PR is merged
- `.github/bs-survey/` — the comment script and the inference logic, copied without changes from the Intellectual B/S repository

## About Intellectual B/S

Intellectual B/S was built for the AWS Amplify your Ideas Competition. See the main repository for the app, how to try it with the demo accounts, and how to run it.

## License

[MIT](LICENSE)

<!-- T36 B-02 確認用 --> 
