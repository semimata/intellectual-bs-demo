// マージされた PR に、サーベイ入力（S-02）のリンクをコメントする（UC-01、T11、2026-12-27）。
// GitHub Actions（.github/workflows/bs-survey-link.yml）から `node scripts/survey-link.ts` で実行する。
// 推定は、診断待ちのPR一覧（T13）と同じ処理（src/lib/bs-rules.ts）で行う。
//
// 環境変数：
// - GITHUB_TOKEN：GitHub Actions 標準のトークン（PR を読み、コメントする）
// - GITHUB_REPOSITORY、GITHUB_EVENT_PATH、GITHUB_WORKSPACE：GitHub Actions が設定する
// - BS_APP_URL：アプリの URL（Actions の変数。いまは preview の URL）
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { BS_RULES_PATH, EMPTY_RULES, inferFromPr, parseBsRules, type BsRules } from "../src/lib/bs-rules.ts";

const API = "https://api.github.com";
const MAX_FILE_PAGES = 3;

export type SurveyTarget = {
  repo: string;
  pr: number;
  title: string;
  mergedAt: string;
  module: string | null;
  techs: string[];
};

/** サーベイ入力の URL（クエリは決定事項2のとおり。サーベイ入力の画面が GitHub で確かめ直す） */
export function surveyUrl(appUrl: string, t: SurveyTarget): string {
  const q = new URLSearchParams({ repo: t.repo, pr: String(t.pr), title: t.title, merged: t.mergedAt });
  if (t.module) q.set("module", t.module);
  if (t.techs.length > 0) q.set("tech", t.techs.join(","));
  return `${appUrl.replace(/\/+$/, "")}/survey?${q}`;
}

/** コメントの本文（T11 の決定の文面） */
export function commentBody(author: string, url: string, module: string | null, techs: string[]): string {
  return [
    `@${author} マージお疲れさまでした。変更した内容を覚えているうちに、知的B/S診断に回答してください（3分ほど）。`,
    "",
    `👉 [診断する](${url})`,
    "",
    `- モジュール（推定）：${module ?? "（推定できませんでした。回答の画面で入力してください）"}`,
    `- 技術要素の候補：${techs.length > 0 ? techs.join("、") : "（なし）"}`,
    "",
    `推定は ${BS_RULES_PATH} から行っています。違っていれば、回答の画面で直せます。`,
    "回答は個人の育成とタスクの割り振りに使い、評価・査定には使いません。",
  ].join("\n");
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`環境変数 ${name} が設定されていません`);
  return value;
}

async function github(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${required("GITHUB_TOKEN")}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "intellectual-bs-actions",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!res.ok) throw new Error(`GitHub API が ${res.status} を返しました（${path}）：${await res.text()}`);
  return res;
}

async function changedFiles(repo: string, pr: number): Promise<string[]> {
  const files: string[] = [];
  for (let page = 1; page <= MAX_FILE_PAGES; page++) {
    const list = (await (await github(`/repos/${repo}/pulls/${pr}/files?per_page=100&page=${page}`)).json()) as {
      filename: string;
    }[];
    files.push(...list.map((f) => f.filename));
    if (list.length < 100) break;
  }
  return files;
}

/** チェックアウトしたリポジトリ（マージ後）の推定ルール。ない、または誤りがあれば空のルール */
function localRules(workspace: string): BsRules {
  const path = join(workspace, BS_RULES_PATH);
  if (!existsSync(path)) return EMPTY_RULES;
  const parsed = parseBsRules(readFileSync(path, "utf8"));
  if (!parsed.ok) {
    console.warn(`::warning::${BS_RULES_PATH} に誤りがあるため、推定しません：${parsed.errors.join(" / ")}`);
    return EMPTY_RULES;
  }
  return parsed.rules;
}

type PullEvent = {
  pull_request: {
    number: number;
    title: string;
    merged: boolean;
    merged_at: string | null;
    user: { login: string; type: string };
    labels: { name: string }[];
  };
};

async function main(): Promise<void> {
  const repo = required("GITHUB_REPOSITORY");
  const appUrl = required("BS_APP_URL");
  const event = JSON.parse(readFileSync(required("GITHUB_EVENT_PATH"), "utf8")) as PullEvent;
  const pr = event.pull_request;

  // マージされずに閉じた PR と、ボットの PR は何もしない（UC-01 の拡張 2a）
  if (!pr?.merged || !pr.merged_at) return console.log("マージされていないので、何もしません");
  if (pr.user.type === "Bot") return console.log(`${pr.user.login} はボットなので、何もしません`);

  const files = await changedFiles(repo, pr.number);
  const rules = localRules(process.env.GITHUB_WORKSPACE ?? process.cwd());
  const inferred = inferFromPr(
    rules,
    files,
    pr.labels.map((l) => l.name),
  );
  const url = surveyUrl(appUrl, {
    repo,
    pr: pr.number,
    title: pr.title,
    mergedAt: pr.merged_at,
    module: inferred.module,
    techs: inferred.techs,
  });
  const body = commentBody(pr.user.login, url, inferred.module, inferred.techs);

  await github(`/repos/${repo}/issues/${pr.number}/comments`, { method: "POST", body: JSON.stringify({ body }) });
  console.log(`#${pr.number} にコメントしました（モジュール：${inferred.module ?? "なし"}、候補：${inferred.techs.join(",") || "なし"}）`);
}

// テストから読み込んだときは実行しない
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    // 失敗はワークフローの失敗として記録する（UC-01 の拡張 5a）。マージには影響しない
    console.error(`::error::${(e as Error).message}`);
    process.exit(1);
  });
}
