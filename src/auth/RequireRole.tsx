// Renders children only for users with the required role.
// 必要な役割を持つユーザーにだけ中身を表示する。
import type { ReactNode } from "react";
import { hasRole, type Role } from "./roles";

export function RequireRole({ role, userRole, children }: { role: Role; userRole?: Role; children: ReactNode }) {
  if (!hasRole(userRole, role)) {
    return (
      <section role="alert">
        <h1>403</h1>
        <p>You do not have permission to view this page.</p>
      </section>
    );
  }
  return <>{children}</>;
}
