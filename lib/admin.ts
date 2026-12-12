export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const allowed = [
    ...(process.env.ADMIN_EMAILS || "").split(","),
    process.env.BUSINESS_EMAIL || "",
    "ptlcinnamon.k9@gmail.com",
  ]
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(normalized);
}
