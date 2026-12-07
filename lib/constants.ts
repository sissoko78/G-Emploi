export const SUPER_ADMIN_EMAIL = "sissoko7809@gmail.com";
export const SUPER_ADMIN_NAME = "Super administrateur";

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}
