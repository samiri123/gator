export function firstOrUndefined<T>(items: T[]) {
  if (items.length === 0) {
    return;
  }
  return items[0];
}

export function parseDate(s?: string): Date | null {
  const d = new Date(s ?? "");
  return isNaN(d.getTime()) ? null : d;
}