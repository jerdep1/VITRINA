export function isSuperAdminEmail(email?: string | null): boolean {
  const configured = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  if (!configured || !email) return false;
  return email.trim().toLowerCase() === configured;
}
