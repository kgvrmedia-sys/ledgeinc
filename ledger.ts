// Append-only double-entry ledger. Money is bigint minor units, never floating point.
export type Money = bigint;
export type SimTime = number; // whole seconds from 2026-01-01T00:00Z
export type AccountType = 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
export type Side = 'debit' | 'credit';
export type Monetary = 'create' | 'destroy';
export const SCALE = 10n ** 12n; // rate precision

export interface Account { id: string; owner: string; type: AccountType; currency: string; money: boolean }
export interface Line { account: string; side: Side; amount: Money }
export interface Entry extends Line { currency: string; baseAmount: Money; rate: bigint }
export interface Transaction {
  id: number; time: SimTime; description: string; entries: readonly Entry[];
  monetary?: Monetary; reverses?: number;
}
export interface TransactionInput {
  description: string; lines: Line[]; rates?: Record<string, bigint>; monetary?: Monetary;
}

const divHalfEven = (n: bigint, d: bigint) => {
  const q = n / d, twice = (n % d) * 2n;
  return twice > d || (twice === d && q % 2n === 1n) ? q + 1n : q;
};

/** Converts a group of amounts so that their base values add up exactly (largest remainder). */
function convert(amounts: bigint[], rate: bigint): bigint[] {
  const total = divHalfEven(amounts.reduce((a, b) => a + b, 0n) * rate, SCALE);
  const out = amounts.map(a => (a * rate) / SCALE);
  let left = total - out.reduce((a, b) => a + b, 0n);
  const order = amounts.map((a, i) => ({ i, r: (a * rate) % SCALE }))
    .sort((x, y) => (x.r > y.r ? -1 : x.r < y.r ? 1 : x.i - y.i));
  for (const { i } of order) {
    if (left === 0n) break;
    out[i]! += 1n;
    left -= 1n;
  }
  return out;
}

export class Ledger {
  readonly base: string;
  #now: () => SimTime;
  #accounts = new Map<string, Account>();
  #log: Transaction[] = [];
  #index = new Map<string, { time: SimTime; entry: Entry }[]>();
  #current = new Map<string, Money>(); // cache, rebuildable from the log
  #reversed = new Set<number>();

  constructor(base: string, now: () => SimTime) {
    this.base = base;
    this.#now = now;
  }

  openAccount(a: Account): void {
    if (this.#accounts.has(a.id)) throw new Error(`Account exists: ${a.id}`);
    if (a.money && a.type !== 'asset') throw new Error('Only asset accounts can hold money');
    this.#accounts.set(a.id, Object.freeze({ ...a }));
  }

  accounts(): readonly Account[] { return [...this.#accounts.values()]; }

  #account(id: string): Account {
    const a = this.#accounts.get(id);
    if (!a) throw new Error(`Unknown account: ${id}`);
    return a;
  }

  record(t: TransactionInput): Transaction {
    if (t.lines.length < 2) throw new Error('A transaction needs at least two lines');
    const groups = new Map<string, { rate: bigint; debit: number[]; credit: number[] }>();
    t.lines.forEach((line, i) => {
      const { owner, currency } = this.#account(line.account);
      if (typeof line.amount !== 'bigint' || line.amount <= 0n) throw new Error('Amounts must be positive bigint');
      if (line.side !== 'debit' && line.side !== 'credit') throw new Error('Side must be debit or credit');
      const given = t.rates?.[currency];
      if (currency === this.base && given !== undefined && given !== SCALE) throw new Error('Base rate must be 1');
      const rate = currency === this.base ? SCALE : given;
      if (rate === undefined || rate <= 0n) throw new Error(`Missing rate for ${currency}`);
      const key = JSON.stringify([owner, currency]);
      const g = groups.get(key) ?? { rate, debit: [], credit: [] };
      g[line.side].push(i);
      groups.set(key, g);
    });

    const baseAmounts: bigint[] = [];
    for (const [key, g] of groups) {
      const sum = (ids: number[]) => ids.reduce((s, i) => s + t.lines[i]!.amount, 0n);
      if (sum(g.debit) !== sum(g.credit)) throw new Error(`Unbalanced for ${key}`);
      for (const ids of [g.debit, g.credit]) {
        convert(ids.map(i => t.lines[i]!.amount), g.rate).forEach((v, n) => { baseAmounts[ids[n]!] = v; });
      }
    }

    const entries = t.lines.map((line, i): Entry => {
      const { currency } = this.#account(line.account);
      return {
        account: line.account, side: line.side, amount: line.amount, currency,
        baseAmount: baseAmounts[i]!, rate: currency === this.base ? SCALE : t.rates![currency]!,
      };
    });
    return this.#commit(t.description, entries, t.monetary);
  }

  reverse(id: number, description: string): Transaction {
    const original = this.#log[id - 1];
    if (!original) throw new Error(`Unknown transaction: ${id}`);
    if (this.#reversed.has(id)) throw new Error(`Already reversed: ${id}`);
    const entries = original.entries.map((e): Entry => ({ ...e, side: e.side === 'debit' ? 'credit' : 'debit' }));
    const monetary = original.monetary && (original.monetary === 'create' ? 'destroy' : 'create');
    const tx = this.#commit(description, entries, monetary, id);
    this.#reversed.add(id);
    return tx;
  }

  #commit(description: string, entries: Entry[], monetary?: Monetary, reverses?: number): Transaction {
    const net = new Map<string, bigint>();
    for (const e of entries) {
      if (!this.#account(e.account).money) continue;
      net.set(e.currency, (net.get(e.currency) ?? 0n) + (e.side === 'debit' ? e.amount : -e.amount));
    }
    const nets = [...net.values()];
    const valid =
      monetary === undefined ? nets.every(n => n === 0n)
      : monetary === 'create' ? nets.every(n => n >= 0n) && nets.some(n => n > 0n)
      : nets.every(n => n <= 0n) && nets.some(n => n < 0n);
    if (!valid) throw new Error(`Money stock change does not match the monetary flag: ${description}`);

    const tx: Transaction = Object.freeze({
      id: this.#log.length + 1, time: this.#now(), description,
      entries: Object.freeze(entries.map(e => Object.freeze(e))),
      ...(monetary && { monetary }), ...(reverses !== undefined && { reverses }),
    });
    this.#log.push(tx);
    for (const entry of tx.entries) {
      const list = this.#index.get(entry.account) ?? [];
      list.push({ time: tx.time, entry });
      this.#index.set(entry.account, list);
      this.#current.set(entry.account, (this.#current.get(entry.account) ?? 0n) + this.#signed(entry));
    }
    return tx;
  }

  /** Positive means the account's normal side. */
  #signed(e: Entry): Money {
    const type = this.#account(e.account).type;
    const normal: Side = type === 'asset' || type === 'expense' ? 'debit' : 'credit';
    return e.side === normal ? e.amount : -e.amount;
  }

  balance(account: string, at?: SimTime): Money {
    this.#account(account);
    if (at === undefined) return this.#current.get(account) ?? 0n;
    return (this.#index.get(account) ?? [])
      .reduce((s, x) => (x.time <= at ? s + this.#signed(x.entry) : s), 0n);
  }

  entries(account: string, from: SimTime, to: SimTime): readonly Entry[] {
    this.#account(account);
    return (this.#index.get(account) ?? []).filter(x => x.time >= from && x.time <= to).map(x => x.entry);
  }

  moneyStock(currency: string): Money {
    return this.accounts().filter(a => a.money && a.currency === currency)
      .reduce((s, a) => s + this.balance(a.id), 0n);
  }

  log(): readonly Transaction[] { return this.#log.slice(); }
}
