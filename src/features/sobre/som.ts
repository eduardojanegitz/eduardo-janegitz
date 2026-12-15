/** Afinação padrão: Mi, Lá, Ré, Sol, Si, Mi. */
const FREQUENCIES = [82.41, 110, 146.83, 196, 246.94, 329.63];

/**
 * Som de corda por síntese Karplus-Strong.
 * O AudioContext só nasce quando a pessoa liga o som.
 */
export class StringSound {
  private context: AudioContext | null = null;
  private buffers = new Map<number, AudioBuffer>();
  enabled = false;

  async toggle(): Promise<boolean> {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.context ??= new AudioContext();
      await this.context.resume();
    }
    return this.enabled;
  }

  pluck(index: number): void {
    if (!this.enabled || !this.context) return;
    const gain = this.context.createGain();
    const filter = this.context.createBiquadFilter();
    const source = this.context.createBufferSource();
    filter.type = 'lowpass';
    filter.frequency.value = 2600;
    gain.gain.value = 0.2;
    source.buffer = this.bufferFor(index, this.context);
    source.connect(filter).connect(gain).connect(this.context.destination);
    source.start();
  }

  dispose(): void {
    this.enabled = false;
    void this.context?.close();
    this.context = null;
    this.buffers.clear();
  }

  private bufferFor(index: number, context: AudioContext): AudioBuffer {
    const cached = this.buffers.get(index);
    if (cached) return cached;
    const length = Math.floor(context.sampleRate * 2.4);
    const period = Math.round(context.sampleRate / (FREQUENCIES[index] ?? 110));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1;
    for (let i = period; i < length; i++) {
      data[i] = 0.4985 * ((data[i - period] ?? 0) + (data[i - period - 1] ?? 0));
    }
    this.buffers.set(index, buffer);
    return buffer;
  }
}
