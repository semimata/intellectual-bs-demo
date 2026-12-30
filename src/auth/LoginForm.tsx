// Login form. Shows a generic error so that it does not reveal whether the email exists.
// ログインフォーム。
import { useState } from "react";

type Props = { onSubmit: (email: string, password: string) => Promise<boolean> };

export function LoginForm({ onSubmit }: Props) {
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const ok = await onSubmit(String(data.get("email")), String(data.get("password")));
        setError(ok ? null : "The email or password is incorrect.");
      }}
    >
      <input type="email" name="email" autoComplete="email" required />
      <input type="password" name="password" autoComplete="current-password" required />
      {error ? <p role="alert">{error}</p> : null}
      <button type="submit">Log in</button>
    </form>
  );
}
