import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ledger, type AccountType } from './ledger.ts';
import { Engine, ClockDriver } from './engine.ts';
import { Country, calculateTax, loadSeedGBR, toScaled, toMinor, type CountrySeed } from './country.ts';

function world(seedOverride?: Partial<CountrySeed>) {
  const engine = new Engine({ seed: 7, base: 'GBP' });
  const seed = { ...loadSeedGBR(), ...(seedOverride ?? {}) };
  const country = Country.create(seed, engine);
  return { engine, country, ledger: engine.ledger };
}

function taxpayer(ledger: Ledger, id: string, cash: bigint = 100000n) {
  ledger.openAccount({ id: `${id}.cash`, owner: id, type: 'asset', currency: 'GBP', money: true });
  ledger.openAccount({ id: `${id}.expense`, owner: id, type: 'expense', currency: 'GBP', money: false });
  ledger.openAccount({ id: `${id}.revenue`, owner: id, type: 'revenue', currency: 'GBP', money: false });
  ledger.openAccount({ id: `${id}.equity`, owner: id, type: 'equity', currency: 'GBP', money: false });
  if (cash > 0n) {
    ledger.record({
      description: 'opening',
      monetary: 'create',
      lines: [
        { account: `${id}.cash`, side: 'debit', amount: cash },
        { account: `${id}.equity`, side: 'credit', amount: cash },
      ],
    });
  }
  return id;
}

function run(engine: Engine, ticks: number, secondsPerTick = 30): void {
  const driver = new ClockDriver(engine, secondsPerTick);
  let safety = 0;
  while (engine.tick < ticks && safety++ < 100000) driver.advance(997);
  assert.equal(engine.tick, ticks, `did not reach tick ${ticks}`);
}

function checkIdentity(ledger: Ledger, owners: string[]): void {
  for (const owner of owners) {
    const sum = (type: AccountType) => ledger.accounts()
      .filter(a => a.owner === owner && a.type === type)
      .reduce((s, a) => s + ledger.balance(a.id), 0n);
    assert.equal(
      sum('asset'),
      sum('liability') + sum('equity') + sum('revenue') - sum('expense'),
      `identity failed for ${owner}`,
    );
  }
}

test('1: Taylor rule response', () => {
  { const { engine, country } = world({ inflation: 0.04 }); run(engine, 2);
    assert.equal(country.policyRate(), toScaled(0.0375)); }
  { const { engine, country } = world({ inflation: 0.06 }); run(engine, 2);
    assert.equal(country.policyRate(), toScaled(0.0475)); }
  { const { engine, country } = world({ inflation: 0.01 }); run(engine, 2);
    assert.equal(country.policyRate(), toScaled(0.0225)); }
  { const { engine, country } = world({ inflation: -0.10 }); run(engine, 2);
    assert.equal(country.policyRate(), 0n); }
});

test('2: Corporation tax', () => {
  const { country } = world();
  const rule = country.taxRule('gbr.corporationTax');
  assert.equal(calculateTax(rule, toMinor(40000)), toMinor(7600));
  assert.equal(calculateTax(rule, toMinor(300000)), toMinor(75000));
  assert.equal(calculateTax(rule, toMinor(100000)), toMinor(22750));
});

test('3: VAT — eat-in and cold takeaway', () => {
  const { country, ledger } = world();
  taxpayer(ledger, 'tp', 100000n);
  const eatIn = country.taxRule('gbr.vat.restaurant.eatIn');
  const cold = country.taxRule('gbr.vat.restaurant.coldTakeaway');
  const eatInVat = calculateTax(eatIn, toMinor(100));
  assert.equal(eatInVat, toMinor(20));
  assert.equal(calculateTax(cold, toMinor(100)), 0n);
  const before = ledger.log().length;
  country.collectTax(eatInVat, 'tp.expense', 'tp.cash', 'VAT eat-in');
  assert.equal(ledger.log().length, before + 1);
  checkIdentity(ledger, ['gov', 'tp']);
  assert.equal(ledger.balance('gov.revenue'), toMinor(20));
  assert.equal(ledger.balance('gov.cash'), toMinor(20));
});

test('4: Employer NIC', () => {
  const { country } = world();
  const rule = country.taxRule('gbr.employerNic');
  assert.equal(calculateTax(rule, toMinor(30000)), toMinor(3750));
  assert.equal(calculateTax(rule, toMinor(5000)), 0n);
  assert.equal(calculateTax(rule, toMinor(4000)), 0n);
});

test('5: Government budget balance', () => {
  const { country, ledger } = world();
  taxpayer(ledger, 'tp', toMinor(100000));
  taxpayer(ledger, 'rcpt', 0n);
  country.collectTax(toMinor(50000), 'tp.expense', 'tp.cash', 'tax 1');
  country.collectTax(toMinor(30000), 'tp.expense', 'tp.cash', 'tax 2');
  country.spend({ amount: toMinor(40000), recipientCashAccount: 'rcpt.cash', recipientRevenueAccount: 'rcpt.revenue', description: 'spending' });
  assert.equal(country.governmentBudgetBalance(), toMinor(40000));
  assert.equal(ledger.balance('gov.cash'), toMinor(40000));
});

test('6: Government account floor', () => {
  const { country, ledger } = world();
  taxpayer(ledger, 'rcpt', 0n);
  assert.throws(
    () => country.spend({ amount: toMinor(50000), recipientCashAccount: 'rcpt.cash', recipientRevenueAccount: 'rcpt.revenue', description: 'spending' }),
    /Insufficient government cash/,
  );
  country.issueDebt(toMinor(50000));
  country.spend({ amount: toMinor(50000), recipientCashAccount: 'rcpt.cash', recipientRevenueAccount: 'rcpt.revenue', description: 'spending' });
  assert.equal(ledger.balance('gov.cash'), 0n);
  assert.equal(ledger.balance('gov.debt'), toMinor(50000));
});

test('7: Speed invariance', () => {
  function snapshot(speed: number) {
    const { engine, country } = world();
    run(engine, 48, speed);
    return {
      policyHistory: country.policyRateHistory(),
      cpiHistory: country.cpiHistory(),
      inflationHistory: country.inflationHistory(),
      logLength: engine.ledger.log().length,
    };
  }
  assert.deepEqual(snapshot(30), snapshot(7.5));
});

test('8: Money conservation', () => {
  const { country, ledger } = world();
  taxpayer(ledger, 'tp', 100000n);
  const before = ledger.moneyStock('GBP');
  country.collectTax(toMinor(50), 'tp.expense', 'tp.cash', 'tax');
  assert.equal(ledger.moneyStock('GBP'), before);
  country.issueDebt(toMinor(200));
  assert.equal(ledger.moneyStock('GBP'), before + toMinor(200));
});

test('9: Seed loading validation', () => {
  const engine1 = new Engine({ seed: 7, base: 'GBP' });
  const seed = loadSeedGBR();
  const bad = { ...seed } as Record<string, unknown>;
  delete bad.policyRate;
  assert.throws(() => Country.create(bad, engine1), /Missing seed field: policyRate/);

  const engine2 = new Engine({ seed: 7, base: 'GBP' });
  const country = Country.create(seed, engine2);
  assert.equal(country.name, 'United Kingdom');
  assert.equal(country.currency, 'GBP');
  assert.equal(country.policyRate(), toScaled(seed.policyRate));
});

test('10: Accounting identity per owner', () => {
  const { engine, country, ledger } = world();
  taxpayer(ledger, 'tp', toMinor(100000));
  taxpayer(ledger, 'rcpt', 0n);
  country.collectTax(toMinor(10000), 'tp.expense', 'tp.cash', 'tax');
  country.spend({ amount: toMinor(5000), recipientCashAccount: 'rcpt.cash', recipientRevenueAccount: 'rcpt.revenue', description: 'spend' });
  checkIdentity(ledger, ['gov', 'cb']);
  run(engine, 10);
  checkIdentity(ledger, ['gov', 'cb']);
});
