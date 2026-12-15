export type Tier = 'completo' | 'leve' | 'calmo';

export interface Signals {
  reducedMotion: boolean;
  webgl2: boolean;
  saveData: boolean;
  /** Memória em GB, ausente fora do Chromium. */
  memory: number | undefined;
}

export function tierFor({ reducedMotion, webgl2, saveData, memory }: Signals): Tier {
  if (reducedMotion) return 'calmo';
  if (!webgl2 || saveData || (memory !== undefined && memory <= 2)) return 'leve';
  return 'completo';
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectTier(): Tier {
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const context = document.createElement('canvas').getContext('webgl2');
  const webgl2 = context !== null;
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return tierFor({
    reducedMotion: prefersReducedMotion(),
    webgl2,
    saveData: device.connection?.saveData ?? false,
    memory: device.deviceMemory,
  });
}
