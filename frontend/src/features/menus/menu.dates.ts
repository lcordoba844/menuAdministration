export function toLocalDateTime(value: string): string {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 19);
}

export function formatMenuDate(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString();
}
