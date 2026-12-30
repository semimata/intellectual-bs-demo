// Session handling: issues and refreshes access tokens.
// セッションの管理（アクセストークンの発行と更新）。
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

export type Session = { userId: string; accessToken: string; refreshToken: string; expiresAt: Date };

export type TokenSigner = { sign: (payload: object, ttlSeconds: number) => Promise<string> };

export async function issueSession(signer: TokenSigner, userId: string, now = new Date()): Promise<Session> {
  const accessToken = await signer.sign({ sub: userId, typ: "access" }, ACCESS_TOKEN_TTL_SECONDS);
  const refreshToken = await signer.sign({ sub: userId, typ: "refresh" }, REFRESH_TOKEN_TTL_SECONDS);
  return { userId, accessToken, refreshToken, expiresAt: new Date(now.getTime() + ACCESS_TOKEN_TTL_SECONDS * 1000) };
}
