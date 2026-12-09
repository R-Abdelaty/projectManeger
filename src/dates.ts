// Due dates are stored as local "YYYY-MM-DD" strings (never via toISOString).
export function parseLocal(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayLocal() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export function dueLabel(s: string) {
  const days = Math.round((parseLocal(s).getTime() - todayLocal().getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return parseLocal(s).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export const isOverdue = (s: string) => parseLocal(s) < todayLocal();
