/** Message transmis à la page liste via `navigate(..., { state })` après une création ou modification. */
export interface FlashState {
  flash: string;
}

export function readFlash(state: unknown): string | null {
  if (typeof state === "object" && state !== null && "flash" in state) {
    const { flash } = state as { flash: unknown };
    return typeof flash === "string" ? flash : null;
  }
  return null;
}
