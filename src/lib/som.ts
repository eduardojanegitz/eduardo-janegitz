import { useSyncExternalStore } from 'react';

/** Afinação padrão: Mi, Lá, Ré, Sol, Si, Mi. */
const STRINGS = [82.41, 110, 146.83, 196, 246.94, 329.63];
/** O acorde da janela: cada peça toca uma nota dele, e a última o completa. */
const CHORD = [98, 146.83, 196, 246.94, 293.66, 392];
const SECONDS = 2.4;

/**
 * Os sons do site, todos feitos por código. Começam desligados a cada visita, e o
 * AudioContext só nasce quando a pessoa liga. Um botão vale para todos.
 */
class Som {
  private context: AudioContext | null = null;
  private out: GainNode | null = null;
  private readonly notes = new Map<number, AudioBuffer>();
  private hiss: AudioBuffer | null = null;
  private readonly listeners = new Set<() => void>();
  private on = false;

  readonly isOn = (): boolean => this.on;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  async toggle(): Promise<boolean> {
    this.on = !this.on;
    this.listeners.forEach((listener) => listener());
    if (this.on) {
      if (!this.context) {
        this.context = new AudioContext();
        this.out = this.context.createGain();
        this.out.connect(this.context.destination);
      }
      await this.context.resume();
    } else await this.context?.suspend();
    return this.on;
  }

  /** Uma das seis cordas do violão de "Fora dele". */
  pluck(index: number): void {
    this.string(STRINGS[index] ?? 110, 0.2);
  }

  /** A peça de número `count` encaixou. Com a janela completa, o acorde inteiro responde. */
  fit(count: number, complete: boolean): void {
    this.string(CHORD[count] ?? 196, 0.29);
    this.knock(130, 100, 0.15, 0.06);
    if (complete) this.strum(0.28);
  }

  strum(late = 0): void {
    CHORD.forEach((frequency, i) => this.string(frequency, 0.18, late + i * 0.032));
  }

  /** O "toca aqui": uma palma, com o corpo do violão por baixo. */
  clap(): void {
    for (const late of [0, 0.009, 0.019]) this.noise(1150, 1.1, 0.37, 0.025, late);
    this.noise(1035, 0.8, 0.53, 0.12, 0.026);
    this.knock(118, 92, 0.35, 0.16);
  }

  private string(frequency: number, volume: number, late = 0): void {
    const { context, out } = this;
    if (!this.on || !context || !out) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = this.note(frequency, context);
    filter.type = 'lowpass';
    filter.frequency.value = 2600;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(out);
    source.start(context.currentTime + late);
  }

  /** Uma batida grave e curta, que desce de tom. */
  private knock(from: number, to: number, volume: number, seconds: number): void {
    const { context, out } = this;
    if (!this.on || !context || !out) return;
    const at = context.currentTime;
    const source = context.createOscillator();
    source.frequency.setValueAtTime(from, at);
    source.frequency.exponentialRampToValueAtTime(to, at + seconds / 2);
    source.connect(fade(context, at, volume, 0.003, seconds)).connect(out);
    source.start(at);
    source.stop(at + seconds + 0.05);
  }

  private noise(frequency: number, q: number, volume: number, seconds: number, late: number): void {
    const { context, out } = this;
    if (!this.on || !context || !out) return;
    if (!this.hiss) {
      this.hiss = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
      const data = this.hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const at = context.currentTime + late;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    source.buffer = this.hiss;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = q;
    source
      .connect(filter)
      .connect(fade(context, at, volume, 0.001, seconds))
      .connect(out);
    source.start(at);
    source.stop(at + seconds + 0.05);
  }

  /** Corda por síntese Karplus-Strong, calculada uma vez por nota. */
  private note(frequency: number, context: AudioContext): AudioBuffer {
    const cached = this.notes.get(frequency);
    if (cached) return cached;
    const length = Math.floor(context.sampleRate * SECONDS);
    const period = Math.round(context.sampleRate / frequency);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1;
    for (let i = period; i < length; i++) {
      data[i] = 0.4985 * ((data[i - period] ?? 0) + (data[i - period - 1] ?? 0));
    }
    // O fim some aos poucos, para a nota não acabar num estalo.
    const tail = Math.floor(length * 0.2);
    for (let i = 0; i < tail; i++) data[length - 1 - i]! *= i / tail;
    this.notes.set(frequency, buffer);
    return buffer;
  }
}

function fade(context: AudioContext, at: number, peak: number, attack: number, decay: number) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  return gain;
}

export const som = new Som();

export const useSom = (): boolean => useSyncExternalStore(som.subscribe, som.isOn, () => false);
