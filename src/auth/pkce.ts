// PKCE (RFC 7636) for the OAuth authorization code flow.
// OAuth の PKCE。
import { createHash, randomBytes } from "node:crypto";

export function createVerifier(): string {
  return randomBytes(32).toString("base64url");
}

export function challengeOf(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function withPkce(authorizeUrl: URL, verifier: string): URL {
  const url = new URL(authorizeUrl);
  url.searchParams.set("code_challenge", challengeOf(verifier));
  url.searchParams.set("code_challenge_method", "S256");
  return url;
}
