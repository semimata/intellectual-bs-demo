// Refresh token rotation with reuse detection.
// リフレッシュトークンのローテーション（再利用の検知つき）。
import { randomBytes, createHash } from "node:crypto";

export type StoredToken = { familyId: string; hash: string; usedAt: Date | null; expiresAt: Date };
export type TokenStore = {
  find: (hash: string) => Promise<StoredToken | null>;
  save: (token: StoredToken) => Promise<void>;
  markUsed: (hash: string, at: Date) => Promise<void>;
  revokeFamily: (familyId: string) => Promise<void>;
};

const REFRESH_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const hashOf = (token: string) => createHash("sha256").update(token).digest("hex");

export async function rotate(store: TokenStore, presented: string, now = new Date()): Promise<string | null> {
  const current = await store.find(hashOf(presented));
  if (!current || current.expiresAt <= now) return null;
  if (current.usedAt) {
    // A used token came back: assume it was stolen and revoke every token in the family.
    await store.revokeFamily(current.familyId);
    return null;
  }
  await store.markUsed(current.hash, now);
  const next = randomBytes(32).toString("base64url");
  await store.save({ familyId: current.familyId, hash: hashOf(next), usedAt: null, expiresAt: new Date(now.getTime() + REFRESH_TTL_MS) });
  return next;
}
