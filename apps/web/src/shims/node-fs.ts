export function existsSync(_path?: string): boolean {
  return false;
}

export function readdirSync(_path?: string): string[] {
  return [];
}

export function readFileSync(_path?: string): string {
  return "";
}

export function statSync(_path?: string): { size: number; mtimeMs: number } {
  return { size: 0, mtimeMs: 0 };
}
