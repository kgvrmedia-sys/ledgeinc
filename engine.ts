// Clock, scheduler and per-tick loop. Order: time, phase, dependency, event key.
import { Ledger, type SimTime } from './ledger.ts';

export const TICK_SECONDS = 3600;
export const PHASES = ['intake', 'scheduled', 'markets', 'production', 'prices', 'government', 'reporting', 'events'] as const;
export type Phase = (typeof PHASES)[number];

export interface SimEvent {
  key: string; at: SimTime; phase: Phase; type: string; payload: unknown; after?: string[];
}
export interface TickContext {
  now: SimTime; tick: number; ledger: Ledger;
  schedule(e: SimEvent): void;
  random(stream: string): () => number;
}
export interface SimSystem {
  id: string;
  onPhase?: Partial<Record<Phase, (ctx: TickContext) => void>>;
  onEvent?: Record<string, (e: SimEvent, ctx: TickContext) => void>;
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0); // never locale-based

function seeded(text: string): () => number {
  let a = 2166136261;
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 16777619);
  return () => { // mulberry32
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Engine {
  readonly ledger: Ledger;
  #seed: number;
  #systems: SimSystem[] = [];
  #pending = new Map<string, SimEvent>();
  #keys = new Set<string>();
  #done = new Set<string>();
  #eventLog: (SimEvent & { tick: number })[] = [];
  #streams = new Map<string, () => number>();
  #tick = 0;
  #now = 0;
  #cursor: { at: number; phase: number } | null = null;
  #stepping = false;
  #failed = false;

  constructor(options: { seed: number; base: string }) {
    this.#seed = options.seed;
    this.ledger = new Ledger(options.base, () => this.#now);
  }

  get tick() { return this.#tick; }
  get now() { return this.#now; }
  eventLog() { return this.#eventLog.slice(); }

  register(system: SimSystem): void {
    if (this.#systems.some(s => s.id === system.id)) throw new Error(`Duplicate system: ${system.id}`);
    this.#systems.push(system);
    this.#systems.sort((a, b) => compare(a.id, b.id));
  }

  schedule(e: SimEvent): void {
    const phase = PHASES.indexOf(e.phase);
    if (!e.key || phase < 0 || !Number.isSafeInteger(e.at)) throw new Error(`Invalid event: ${e.key}`);
    if (this.#keys.has(e.key)) throw new Error(`Duplicate event key: ${e.key}`);
    const c = this.#cursor;
    const later = c ? e.at > c.at || (e.at === c.at && phase > c.phase) : e.at > this.#now;
    if (!later) throw new Error(`Event is not in the future: ${e.key}`);
    this.#pending.set(e.key, structuredClone(e));
    this.#keys.add(e.key);
  }

  step(): void {
    if (this.#failed) throw new Error('Engine stopped after an earlier error');
    if (this.#stepping) throw new Error('step() cannot be called from inside a tick');
    this.#stepping = true;
    const end = (this.#tick + 1) * TICK_SECONDS;
    try {
      this.#streams.clear();
      for (let next = this.#earliest(end); next; next = this.#earliest(end)) this.#runBatch(next.at, next.phase);
      PHASES.forEach((name, phase) => {
        this.#runBatch(end, phase);
        for (const s of this.#systems) s.onPhase?.[name]?.(this.#context());
      });
      this.#tick++;
    } catch (error) {
      this.#failed = true; // a half-finished tick must not continue
      throw error;
    } finally {
      this.#cursor = null;
      this.#stepping = false;
    }
  }

  #earliest(before: number) {
    let best: { at: number; phase: number } | null = null;
    for (const e of this.#pending.values()) {
      const phase = PHASES.indexOf(e.phase);
      if (e.at < before && (!best || e.at < best.at || (e.at === best.at && phase < best.phase))) best = { at: e.at, phase };
    }
    return best;
  }

  #context(): TickContext {
    const tick = this.#tick + 1;
    return {
      now: this.#now, tick, ledger: this.ledger,
      schedule: e => this.schedule(e),
      random: stream => {
        let g = this.#streams.get(stream);
        if (!g) this.#streams.set(stream, (g = seeded(JSON.stringify([this.#seed, tick, stream]))));
        return g;
      },
    };
  }

  #runBatch(at: number, phase: number): void {
    this.#cursor = { at, phase };
    this.#now = at;
    const waiting = [...this.#pending.values()]
      .filter(e => e.at === at && e.phase === PHASES[phase])
      .sort((a, b) => compare(a.key, b.key));
    const inBatch = new Set(waiting.map(e => e.key));
    for (const e of waiting) {
      for (const d of e.after ?? []) {
        if (!this.#done.has(d) && !inBatch.has(d)) throw new Error(`${e.key} depends on ${d}, which has not run`);
      }
    }
    while (waiting.length) {
      const i = waiting.findIndex(e => (e.after ?? []).every(d => this.#done.has(d)));
      if (i < 0) throw new Error('Dependency loop');
      const e = waiting.splice(i, 1)[0]!;
      this.#pending.delete(e.key);
      const handlers = this.#systems.filter(s => s.onEvent && Object.hasOwn(s.onEvent, e.type));
      if (!handlers.length) throw new Error(`No handler for event type: ${e.type}`);
      for (const s of handlers) s.onEvent![e.type]!(structuredClone(e), this.#context());
      this.#done.add(e.key);
      this.#eventLog.push({ ...e, tick: this.#tick + 1 });
    }
  }
}

/** The only part that knows about real time. Speed changes when step() runs, never what it does. */
export class ClockDriver {
  #engine: Engine;
  #msPerTick: number;
  #saved = 0;
  #paused = false;

  constructor(engine: Engine, secondsPerTick = 30) {
    this.#engine = engine;
    this.#msPerTick = 0;
    this.setSecondsPerTick(secondsPerTick);
  }

  setSecondsPerTick(s: number): void {
    if (!(s > 0)) throw new Error('Seconds per tick must be positive');
    this.#msPerTick = s * 1000;
  }
  pause(): void { this.#paused = true; }
  resume(): void { this.#paused = false; }

  advance(elapsedMs: number, maxTicks = 24): number {
    if (this.#paused) return 0;
    this.#saved += elapsedMs;
    let ran = 0;
    for (; this.#saved >= this.#msPerTick && ran < maxTicks; ran++) {
      this.#engine.step();
      this.#saved -= this.#msPerTick;
    }
    return ran;
  }
}
