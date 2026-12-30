// OAuth 2.0 authorization code flow with PKCE for social sign-in.
// ソーシャルログイン（OAuth 2.0 の認可コードフローと PKCE）。
import { createHash, randomBytes } from "node:crypto";

export function createPkcePair(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function authorizeUrl(base: string, clientId: string, redirectUri: string, challenge: string, state: string): string {
  const q = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  });
  return `${base}/authorize?${q}`;
}
