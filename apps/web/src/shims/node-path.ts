export function dirname(_path?: string): string {
  return "/";
}

export function join(...parts: string[]): string {
  return parts.filter(Boolean).join("/");
}
