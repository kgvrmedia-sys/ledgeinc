import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ledger, SCALE, type Line, type AccountType } from './ledger.ts';
import { Engine, ClockDriver, type SimEvent, type Phase } from './engine.ts';

const open = (l: Ledger, id: string, type: AccountType, money = false, currency = 'GBP') =>
  l.openAccount({ id, owner: id.split('.')[0]!, type, currency, money });
const dr = (account: string, amount: bigint): Line => ({ account, side: 'debit', amount });
const cr = (account: string, amount: bigint): Line => ({ account, side: 'credit', amount });
const pay = (from: string, to: string, amount: bigint) => ({
  description: `${from} pays ${to}`,
  lines: [dr(`${from}.expense`, amount), cr(`${from}.cash`, amount), dr(`${to}.cash`, amount), cr(`${to}.revenue`, amount)],
});
const loan = (who: string, amount: bigint, back = false) => {
  const lines = [dr(`${who}.cash`, amount), cr(`${who}.loan`, amount), dr('bank.loans', amount), cr('bank.deposits', amount)];
  return {
    description: back ? 'repay' : 'lend',
    monetary: back ? ('destroy' as const) : ('create' as const),
    lines: back ? lines.map((x): Line => ({ ...x, side: x.side === 'debit' ? 'credit' : 'debit' })) : lines,
  };
};

function world() {
  const engine = new Engine({ seed: 7, base: 'GBP' });
  const l = engine.ledger;
  for (const who of ['alice', 'bob']) {
    open(l, `${who}.cash`, 'asset', true);
    open(l, `${who}.equity`, 'equity');
    open(l, `${who}.revenue`, 'revenue');
    open(l, `${who}.expense`, 'expense');
    open(l, `${who}.loan`, 'liability');
    l.record({ description: 'opening', monetary: 'create', lines: [dr(`${who}.cash`, 100000n), cr(`${who}.equity`, 100000n)] });
  }
  open(l, 'bank.loans', 'asset');
  open(l, 'bank.deposits', 'liability');
  engine.register({
    id: 'fixture',
    onEvent: {
      pay: (e, ctx) => { const p = e.payload as { from: string; to: string; amount: bigint }; ctx.ledger.record(pay(p.from, p.to, p.amount)); },
      lend: (_, ctx) => { ctx.ledger.record(loan('alice', 5000n)); },
      repay: (_, ctx) => { ctx.ledger.record(loan('alice', 5000n, true)); },
    },
    onPhase: {
      markets: ctx => { ctx.ledger.record(pay('bob', 'alice', BigInt(1 + Math.floor(ctx.random('demand')() * 100)))); },
    },
  });
  return engine;
}

const ev = (key: string, at: number, type: string, extra: Partial<SimEvent> = {}): SimEvent =>
  ({ key, at, phase: 'scheduled' as Phase, type, payload: { from: 'alice', to: 'bob', amount: 250n }, ...extra });
const script = (): SimEvent[] => [
  ev('a-after-z', 3600, 'pay', { after: ['z-first'] }),
  ev('z-first', 3600, 'pay'),
  ev('lend', 3900, 'lend'),
  ev('mid-hour', 3900, 'pay', { phase: 'production' }),
  ev('later', 40000, 'pay'),
  ev('repay', 90000, 'repay'),
];

const identity = (l: Ledger) => {
  for (const owner of new Set(l.accounts().map(a => a.owner))) {
    const total = (type: AccountType) => l.accounts()
      .filter(a => a.owner === owner && a.type === type)
      .reduce((s, a) => s + l.balance(a.id), 0n);
    assert.equal(total('asset'), total('liability') + total('equity') + total('revenue') - total('expense'), owner);
  }
};

function run(events = script(), secondsPerTick = 30, ticks = 48) {
  const engine = world();
  events.forEach(e => engine.schedule(e));
  const driver = new ClockDriver(engine, secondsPerTick);
  while (engine.tick < ticks) {
    if (driver.advance(997)) identity(engine.ledger); // uneven real-time frames
  }
  return engine;
}
const result = (e: Engine) => ({
  events: e.eventLog(), log: e.ledger.log(),
  balances: e.ledger.accounts().map(a => [a.id, e.ledger.balance(a.id)]),
});

test('1: every transaction balances per owner and currency', () => {
  const l = run().ledger;
  const owner = new Map(l.accounts().map(a => [a.id, a.owner]));
  for (const tx of l.log()) {
    const net = new Map<string, bigint>();
    for (const e of tx.entries) {
      const k = `${owner.get(e.account)} ${e.currency}`;
      net.set(k, (net.get(k) ?? 0n) + (e.side === 'debit' ? e.baseAmount : -e.baseAmount));
    }
    assert.ok([...net.values()].every(n => n === 0n));
  }
  const before = l.log().length;
  assert.throws(() => l.record({ description: 'one-sided', lines: [dr('alice.cash', 1n), cr('bob.cash', 1n)] }));
  assert.equal(l.log().length, before);
});

test('2: money only changes through flagged transactions', () => {
  const e = world();
  const stock = () => e.ledger.moneyStock('GBP');
  e.ledger.record(pay('alice', 'bob', 500n));
  assert.equal(stock(), 200000n);
  const lent = e.ledger.record(loan('alice', 700n));
  assert.equal(stock(), 200700n);
  e.ledger.record(loan('alice', 700n, true));
  assert.equal(stock(), 200000n);
  assert.throws(() => e.ledger.record({ ...loan('alice', 1n), monetary: undefined }));
  e.ledger.reverse(lent.id, 'undo');
  assert.equal(stock(), 199300n);
  assert.throws(() => e.ledger.reverse(lent.id, 'again'));
});

test('3: speed does not change the result', () => {
  assert.deepEqual(result(run(script(), 30)), result(run(script(), 7.5)));
});

test('4: accounting identity holds after every tick', () => { identity(run().ledger); });

test('5: insertion order does not matter', () => {
  const s = script();
  const expected = result(run(s));
  for (const order of [[...s].reverse(), [...s.slice(3), ...s.slice(0, 3)]]) {
    assert.deepEqual(result(run(order)), expected);
  }
  assert.deepEqual(expected.events.slice(0, 2).map(e => e.key), ['z-first', 'a-after-z']);
});

test('currency conversion rounds without losing a penny', () => {
  const l = new Ledger('GBP', () => 0);
  for (const id of ['a.cash', 'a.fees', 'a.tips']) open(l, id, 'asset', false, 'USD');
  open(l, 'a.equity', 'equity', false, 'USD');
  const tx = l.record({
    description: 'split', rates: { USD: (SCALE * 8n) / 10n },
    lines: [dr('a.cash', 33n), dr('a.fees', 33n), dr('a.tips', 34n), cr('a.equity', 100n)],
  });
  const total = (side: string) => tx.entries.filter(e => e.side === side).reduce((s, e) => s + e.baseAmount, 0n);
  assert.equal(total('debit'), 80n);
  assert.equal(total('credit'), 80n);
});
