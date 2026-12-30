// 推定ルールの設定ファイル（.github/bs-rules.yml）の読み取りと、モジュール名・技術要素の推定（T10、2026-12-27）。
// GitHub Actions（T11）と診断待ちのPR一覧のサーバー側の処理（T13）の両方から使う。
// 画面・GitHub・データベースに依存しない関数だけを置く。
//
// 決まり（idea.md「推定ルールの設定ファイル」、決定事項7）：
// - モジュール名は変更ファイルのパスで判定する。PR に `module:<名前>` のラベルがあれば、ラベルを優先する
// - 複数のモジュールにまたがる PR は、変更ファイルが最も多いモジュールにする（同数なら設定ファイルで上にあるほう）
// - 1つのファイルが複数のパターンに当てはまるときは、設定ファイルで上に書いたパターンを使う
// - 技術要素の候補は、変更ファイルに当てはまるものをすべて返す（設定ファイルの順）
// - 判定できなければ、モジュール名は null、技術要素は空
import picomatch from "picomatch";
import { parse } from "yaml";

/** 設定ファイルを置く場所（対象リポジトリの中のパス） */
export const BS_RULES_PATH = ".github/bs-rules.yml";

/** モジュールを指定するラベルの接頭辞 */
export const MODULE_LABEL_PREFIX = "module:";

const MAX_RULES = 500;
const MAX_MODULE_NAME = 100; // diagnoses.module と同じ
const MAX_TECH_NAME = 50; // サーベイ入力の候補と同じ
const RESERVED_TECH = "その他"; // サーベイ入力で自由記述に使う

type Matcher = (path: string) => boolean;
type ModuleRule = { pattern: string; module: string; match: Matcher };
type TechRule = { pattern: string; techs: string[]; match: Matcher };

export type BsRules = { modules: ModuleRule[]; techs: TechRule[] };

export type ParseResult = { ok: true; rules: BsRules } | { ok: false; errors: string[] };

export type Inference = {
  /** 入力済みにするモジュール名。判定できなければ null */
  module: string | null;
  /** モジュール名をどう決めたか */
  moduleSource: "label" | "files" | null;
  /** 技術要素の候補 */
  techs: string[];
};

/** 設定ファイルがないリポジトリで使う、空のルール */
export const EMPTY_RULES: BsRules = { modules: [], techs: [] };

function isMapping(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function matcher(pattern: string): Matcher {
  // dot: `.github/**` のような、ドットで始まるフォルダーにも当てはめる
  return picomatch(pattern, { dot: true });
}

/** 設定ファイル（YAML の文字列）を読む。書き方の誤りは、場所がわかる文言でまとめて返す */
export function parseBsRules(text: string): ParseResult {
  let doc: unknown;
  try {
    doc = parse(text);
  } catch (e) {
    return { ok: false, errors: [`YAML として読めません：${(e as Error).message.split("\n")[0]}`] };
  }
  if (doc === null || doc === undefined) return { ok: true, rules: EMPTY_RULES };
  if (!isMapping(doc)) return { ok: false, errors: ["一番上は `modules:` と `techs:` の対応表にしてください。"] };

  const errors: string[] = [];
  for (const key of Object.keys(doc)) {
    if (key !== "modules" && key !== "techs") errors.push(`\`${key}:\` は使えません。使えるのは \`modules:\` と \`techs:\` だけです。`);
  }

  const section = (name: "modules" | "techs"): [string, unknown][] => {
    const value = doc[name];
    if (value === undefined || value === null) return [];
    if (!isMapping(value)) {
      errors.push(`\`${name}:\` は「"パターン": 値」の対応表にしてください。`);
      return [];
    }
    const entries = Object.entries(value);
    if (entries.length > MAX_RULES) errors.push(`\`${name}:\` のパターンは${MAX_RULES}個までです。`);
    return entries.slice(0, MAX_RULES);
  };

  const pattern = (name: string, p: string): string | null => {
    const trimmed = p.trim();
    if (!trimmed) {
      errors.push(`\`${name}:\` に空のパターンがあります。`);
      return null;
    }
    return trimmed;
  };

  const modules: ModuleRule[] = [];
  for (const [p, value] of section("modules")) {
    const pat = pattern("modules", p);
    if (!pat) continue;
    const name = typeof value === "string" ? value.trim() : "";
    if (!name) {
      errors.push(`modules の "${pat}" に、モジュール名（文字列）を書いてください。`);
      continue;
    }
    if (name.length > MAX_MODULE_NAME) {
      errors.push(`modules の "${pat}" のモジュール名は${MAX_MODULE_NAME}文字以内にしてください。`);
      continue;
    }
    modules.push({ pattern: pat, module: name, match: matcher(pat) });
  }

  const techs: TechRule[] = [];
  for (const [p, value] of section("techs")) {
    const pat = pattern("techs", p);
    if (!pat) continue;
    const list = (Array.isArray(value) ? value : [value]).map((v) => (typeof v === "string" ? v.trim() : ""));
    if (list.length === 0 || list.some((t) => !t)) {
      errors.push(`techs の "${pat}" に、技術要素（文字列、または文字列のリスト）を書いてください。`);
      continue;
    }
    const tooLong = list.find((t) => t.length > MAX_TECH_NAME);
    if (tooLong) {
      errors.push(`techs の "${pat}" の「${tooLong}」は${MAX_TECH_NAME}文字以内にしてください。`);
      continue;
    }
    if (list.includes(RESERVED_TECH)) {
      errors.push(`techs の "${pat}"：「${RESERVED_TECH}」はサーベイ入力で使う名前なので、技術要素には使えません。`);
      continue;
    }
    techs.push({ pattern: pat, techs: [...new Set(list)], match: matcher(pat) });
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, rules: { modules, techs } };
}

/** PR のラベルから `module:<名前>` を探す（最初の1つ）。なければ null */
export function moduleFromLabels(labels: readonly string[]): string | null {
  for (const label of labels) {
    if (label.toLowerCase().startsWith(MODULE_LABEL_PREFIX)) {
      const name = label.slice(MODULE_LABEL_PREFIX.length).trim();
      if (name) return name.slice(0, MAX_MODULE_NAME);
    }
  }
  return null;
}

/** 変更ファイルのパスとラベルから、モジュール名と技術要素の候補を推定する */
export function inferFromPr(rules: BsRules, files: readonly string[], labels: readonly string[] = []): Inference {
  const paths = files.map((f) => f.replace(/^\.?\//, ""));

  // モジュール：ファイルごとに最初に当てはまったパターンで数え、最も多いものにする
  const counts = new Map<string, { count: number; order: number }>();
  for (const path of paths) {
    const index = rules.modules.findIndex((r) => r.match(path));
    if (index < 0) continue;
    const name = rules.modules[index].module;
    const current = counts.get(name);
    if (current) current.count += 1;
    // 同数のときは、そのモジュール名が設定ファイルで最初に出てくる位置で比べる
    // （同じ名前を複数のパターンに書いても、変更ファイルの並び順で結果が変わらないようにするため）
    else counts.set(name, { count: 1, order: rules.modules.findIndex((r) => r.module === name) });
  }
  let fromFiles: string | null = null;
  let best: { count: number; order: number } | null = null;
  for (const [name, c] of counts) {
    if (!best || c.count > best.count || (c.count === best.count && c.order < best.order)) {
      best = c;
      fromFiles = name;
    }
  }

  // 技術要素：当てはまるものをすべて、設定ファイルの順に
  const techs: string[] = [];
  for (const rule of rules.techs) {
    if (!paths.some((path) => rule.match(path))) continue;
    for (const t of rule.techs) if (!techs.includes(t)) techs.push(t);
  }

  const fromLabel = moduleFromLabels(labels);
  if (fromLabel) return { module: fromLabel, moduleSource: "label", techs };
  return { module: fromFiles, moduleSource: fromFiles ? "files" : null, techs };
}
