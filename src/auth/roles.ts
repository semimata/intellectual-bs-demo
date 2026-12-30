// Roles and permission checks.
// 役割と権限の確認。
export type Role = "customer" | "staff" | "admin";

const RANK: Record<Role, number> = { customer: 0, staff: 1, admin: 2 };

export function hasRole(userRole: Role | undefined, required: Role): boolean {
  return userRole !== undefined && RANK[userRole] >= RANK[required];
}
