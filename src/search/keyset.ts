// Cursor encoding for keyset pagination.
// キーセット方式のカーソル。
export type Cursor = { orderedAt: string; id: string };

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify(c)).toString("base64url");
}

export function decodeCursor(value: string | null): Cursor | null {
  if (!value) return null;
  try {
    const c = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    return typeof c.orderedAt === "string" && typeof c.id === "string" ? c : null;
  } catch {
    return null;
  }
}
