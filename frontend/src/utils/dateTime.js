export function formatComplaintDateTime(value) {
  if (!value) return "—";

  const timestamp = typeof value === "string" ? value.trim().replace(" ", "T") : value;
  const hasTimezone = typeof timestamp === "string"
    && /(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp);
  const parsed = typeof timestamp === "string"
    ? new Date(hasTimezone ? timestamp : `${timestamp}Z`)
    : new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
