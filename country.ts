// Brief 02 — Country Level 1 (UK). No Node built-in imports.
// Runs in any JS runtime (Node tests, WebView, React Native).
import { Ledger, SCALE } from './ledger.ts';
import { Engine, type TickContext } from './engine.ts';
import { SEED_GBR, type CountrySeed } from './seed.gbr.ts';

export interface TaxRuleFlat {
  id: string; appliesTo: 'transaction'; kind: 'flat'; rate: bigint;
}
export interface TaxRuleThreshold {
  id: string; appliesTo: 'company'; kind: 'threshold';
  threshold: bigint; belowRate: bigint; aboveRate: bigint;
}
export interface TaxRuleRelief {
  id: string; appliesTo: 'company'; kind: 'relief';
  smallRate: bigint; mainRate: bigint;
  smallThreshold: bigint; mainThreshold: bigint;
}
export interface TaxBand { upTo: bigint | null; rate: bigint }
export interface TaxRuleBanded {
  id: string; appliesTo: 'individual'; kind: 'banded';
  personalAllowance: bigint; taperStart: bigint; bands: readonly TaxBand[];
}
export type TaxRule = TaxRuleFlat | TaxRuleThreshold | TaxRuleRelief | TaxRuleBanded;

export interface CountryQuery {
  policyRate(): bigint;
  inflation(): bigint;
  cpiIndex(): bigint;
  unemployment(): bigint;
  governmentBudgetBalance(): bigint;
  taxRule(id: string): TaxRule;
  taxRules(): readonly TaxRule[];
  policyRateHistory(): readonly bigint[];
  cpiHistory(): readonly bigint[];
  inflationHistory(): readonly bigint[];
}

export function toScaled(rate: number): bigint {
  return BigInt(Math.round(rate * 1e12));
}
export function toMinor(pounds: number): bigint {
  return BigInt(Math.round(pounds * 100));
}
function mulRate(amount: bigint, rate: bigint): bigint {
  return (amount * rate) / SCALE;
}

const PERIODS_PER_YEAR = 8760n;
const MAX_HISTORY = Number(2n * PERIODS_PER_YEAR);
const BP = 100_000_000n;

export function loadSeedGBR(): CountrySeed {
  return SEED_GBR;
}

const REQUIRED_FIELDS = [
  'id', 'name', 'region', 'city', 'currency', 'currencySymbol',
  'population', 'gdpNominalMinor', 'gdpGrowth', 'cpiIndex', 'inflation',
  'unemployment', 'policyRate', 'neutralRate', 'taylorAlpha', 'taylorBeta',
  'inflationTarget', 'govtDebtGdpRatio', 'govtPrimaryDeficitGdpRatio',
  'giltYield10y', 'taxRules', 'minimumWage', 'industryShares',
  'restaurantBenchmarks', 'london',
] as const;

function validateSeed(raw: unknown): CountrySeed {
  if (typeof raw !== 'object' || raw === null) throw new Error('Seed must be an object');
  const seed = raw as Record<string, unknown>;
  for (const field of REQUIRED_FIELDS) {
    if (seed[field] === undefined) throw new Error(`Missing seed field: ${field}`);
  }
  return raw as CountrySeed;
}

function buildTaxRules(seed: CountrySeed): TaxRule[] {
  const vat = seed.taxRules.vat;
  const nic = seed.taxRules.employerNic;
  const ct = seed.taxRules.corporationTax;
  const it = seed.taxRules.incomeTax;
  return [
    { id: 'gbr.vat.standard', appliesTo: 'transaction', kind: 'flat', rate: toScaled(vat.standard) },
    { id: 'gbr.vat.reduced', appliesTo: 'transaction', kind: 'flat', rate: toScaled(vat.reduced) },
    { id: 'gbr.vat.zero', appliesTo: 'transaction', kind: 'flat', rate: toScaled(vat.zero) },
    { id: 'gbr.vat.restaurant.eatIn', appliesTo: 'transaction', kind: 'flat', rate: toScaled(vat.restaurantEatIn) },
    { id: 'gbr.vat.restaurant.coldTakeaway', appliesTo: 'transaction', kind: 'flat', rate: toScaled(vat.restaurantColdTakeaway) },
    { id: 'gbr.employerNic', appliesTo: 'company', kind: 'threshold',
      threshold: toMinor(nic.threshold), belowRate: 0n, aboveRate: toScaled(nic.rate) },
    { id: 'gbr.corporationTax', appliesTo: 'company', kind: 'relief',
      smallRate: toScaled(ct.small), mainRate: toScaled(ct.main),
      smallThreshold: toMinor(ct.smallThreshold), mainThreshold: toMinor(ct.mainThreshold) },
    { id: 'gbr.incomeTax', appliesTo: 'individual', kind: 'banded',
      personalAllowance: toMinor(it.personalAllowance),
      taperStart: toMinor(it.allowanceTaperStart),
      bands: it.bands.map(b => ({
        upTo: b.upTo === null ? null : toMinor(b.upTo),
        rate: toScaled(b.rate),
      })) },
  ];
}

export function calculateTax(rule: TaxRule, base: bigint): bigint {
  switch (rule.kind) {
    case 'flat':
      return mulRate(base, rule.rate);

    case 'threshold': {
      if (base <= rule.threshold) {
        return rule.belowRate > 0n ? mulRate(base, rule.belowRate) : 0n;
      }
      const belowTax = rule.belowRate > 0n ? mulRate(rule.threshold, rule.belowRate) : 0n;
      const aboveTax = mulRate(base - rule.threshold, rule.aboveRate);
      return belowTax + aboveTax;
    }

    case 'relief': {
      if (base <= rule.smallThreshold) return mulRate(base, rule.smallRate);
      if (base >= rule.mainThreshold) return mulRate(base, rule.mainRate);
      const smallTax = mulRate(rule.smallThreshold, rule.smallRate);
      const mainTax = mulRate(rule.mainThreshold, rule.mainRate);
      const marginalRate = ((mainTax - smallTax) * SCALE) / (rule.mainThreshold - rule.smallThreshold);
      return smallTax + mulRate(base - rule.smallThreshold, marginalRate);
    }

    case 'banded': {
      let allowance = rule.personalAllowance;
      if (base > rule.taperStart) {
        const reduction = (base - rule.taperStart) / 2n;
        allowance = allowance > reduction ? allowance - reduction : 0n;
      }
      const taxable = base > allowance ? base - allowance : 0n;
      if (taxable === 0n) return 0n;

      let tax = 0n;
      let prevLimit = 0n;
      for (const band of rule.bands) {
        const taxableLimit = band.upTo === null
          ? taxable
          : band.upTo - rule.personalAllowance;
        const bandTop = taxableLimit < taxable ? taxableLimit : taxable;
        const bandWidth = bandTop > prevLimit ? bandTop - prevLimit : 0n;
        if (bandWidth === 0n) continue;
        tax += mulRate(bandWidth, band.rate);
        prevLimit = bandTop;
        if (taxableLimit >= taxable) break;
      }
      return tax;
    }
  }
}

export class Country implements CountryQuery {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly city: string;
  readonly currency: string;
  readonly currencySymbol: string;
  readonly population: number;
  readonly populationEngland: number;
  readonly populationLondon: number;
  readonly gdpNominalMinor: bigint;
  readonly gdpGrowth: bigint;
  readonly minimumWage: {
    nationalLivingWage21Plus: bigint;
    age18to20: bigint;
    age16to17: bigint;
    apprentice: bigint;
  };

  private _policyRate: bigint;
  private _pendingPolicyRate: bigint | null = null;
  private _inflation: bigint;
  private _cpiIndex: bigint;
  private _unemployment: bigint;
  private _govtDebtGdpRatio: bigint;
  private _govtPrimaryDeficitGdpRatio: bigint;
  private _giltYield10y: bigint;

  private _policyRateHistory: bigint[] = [];
  private _cpiHistory: bigint[] = [];
  private _inflationHistory: bigint[] = [];

  private readonly _taxRules: readonly TaxRule[];
  private readonly _taxRulesById: Map<string, TaxRule>;

  private readonly _neutralRate: bigint;
  private readonly _taylorAlpha: bigint;
  private readonly _taylorBeta: bigint;
  private readonly _inflationTarget: bigint;
  private readonly _inflationAnnualPlaceholder: bigint;
  private readonly _outputGap: bigint = 0n;

  private readonly _ledger: Ledger;

  private constructor(seed: CountrySeed, engine: Engine) {
    this._ledger = engine.ledger;

    this.id = seed.id;
    this.name = seed.name;
    this.region = seed.region;
    this.city = seed.city;
    this.currency = seed.currency;
    this.currencySymbol = seed.currencySymbol;
    this.population = seed.population;
    this.populationEngland = seed.populationEngland;
    this.populationLondon = seed.populationLondon;
    this.gdpNominalMinor = BigInt(seed.gdpNominalMinor);
    this.gdpGrowth = toScaled(seed.gdpGrowth);
    this.minimumWage = {
      nationalLivingWage21Plus: toMinor(seed.minimumWage.nationalLivingWage21Plus),
      age18to20: toMinor(seed.minimumWage.age18to20),
      age16to17: toMinor(seed.minimumWage.age16to17),
      apprentice: toMinor(seed.minimumWage.apprentice),
    };

    this._policyRate = toScaled(seed.policyRate);
    this._inflation = toScaled(seed.inflation);
    this._cpiIndex = toScaled(seed.cpiIndex);
    this._unemployment = toScaled(seed.unemployment);
    this._govtDebtGdpRatio = toScaled(seed.govtDebtGdpRatio);
    this._govtPrimaryDeficitGdpRatio = toScaled(seed.govtPrimaryDeficitGdpRatio);
    this._giltYield10y = toScaled(seed.giltYield10y);

    this._cpiHistory = [this._cpiIndex];

    this._neutralRate = toScaled(seed.neutralRate);
    this._taylorAlpha = toScaled(seed.taylorAlpha);
    this._taylorBeta = toScaled(seed.taylorBeta);
    this._inflationTarget = toScaled(seed.inflationTarget);
    this._inflationAnnualPlaceholder = toScaled(seed.inflation);

    this._taxRules = buildTaxRules(seed);
    this._taxRulesById = new Map(this._taxRules.map(r => [r.id, r]));

    const currency = seed.currency;
    this._ledger.openAccount({ id: 'gov.revenue', owner: 'gov', type: 'revenue', currency, money: false });
    this._ledger.openAccount({ id: 'gov.spending', owner: 'gov', type: 'expense', currency, money: false });
    this._ledger.openAccount({ id: 'gov.cash', owner: 'gov', type: 'asset', currency, money: true });
    this._ledger.openAccount({ id: 'gov.debt', owner: 'gov', type: 'liability', currency, money: false });
    this._ledger.openAccount({ id: 'cb.cash', owner: 'cb', type: 'asset', currency, money: true });
  }

  static create(seedInput: unknown, engine: Engine): Country {
    const seed = validateSeed(seedInput);
    const country = new Country(seed, engine);
    engine.register({
      id: `country.${seed.id.toLowerCase()}`,
      onPhase: {
        government: (ctx: TickContext) => country._onGovernmentPhase(ctx),
        reporting: (ctx: TickContext) => country._onReportingPhase(ctx),
      },
    });
    return country;
  }

  policyRate(): bigint { return this._policyRate; }
  inflation(): bigint { return this._inflation; }
  cpiIndex(): bigint { return this._cpiIndex; }
  unemployment(): bigint { return this._unemployment; }

  governmentBudgetBalance(): bigint {
    return this._ledger.balance('gov.revenue') - this._ledger.balance('gov.spending');
  }

  taxRule(id: string): TaxRule {
    const rule = this._taxRulesById.get(id);
    if (!rule) throw new Error(`Unknown tax rule: ${id}`);
    return rule;
  }

  taxRules(): readonly TaxRule[] { return this._taxRules; }
  policyRateHistory(): readonly bigint[] { return [...this._policyRateHistory]; }
  cpiHistory(): readonly bigint[] { return [...this._cpiHistory]; }
  inflationHistory(): readonly bigint[] { return [...this._inflationHistory]; }

  collectTax(amount: bigint, taxpayerDebitAccount: string, taxpayerCashAccount: string, description: string): void {
    this._ledger.record({
      description,
      lines: [
        { account: 'gov.cash', side: 'debit', amount },
        { account: 'gov.revenue', side: 'credit', amount },
        { account: taxpayerDebitAccount, side: 'debit', amount },
        { account: taxpayerCashAccount, side: 'credit', amount },
      ],
    });
  }

  spend(params: {
    amount: bigint;
    recipientCashAccount: string;
    recipientRevenueAccount: string;
    description: string;
  }): void {
    const govCash = this._ledger.balance('gov.cash');
    if (govCash < params.amount) {
      throw new Error(
        `Insufficient government cash: have ${govCash}, need ${params.amount}. ` +
        `Issue debt via issueDebt() before spending.`
      );
    }
    this._ledger.record({
      description: params.description,
      lines: [
        { account: 'gov.spending', side: 'debit', amount: params.amount },
        { account: 'gov.cash', side: 'credit', amount: params.amount },
        { account: params.recipientCashAccount, side: 'debit', amount: params.amount },
        { account: params.recipientRevenueAccount, side: 'credit', amount: params.amount },
      ],
    });
  }

  issueDebt(amount: bigint): void {
    this._ledger.record({
      description: 'Government debt issuance',
      monetary: 'create',
      lines: [
        { account: 'gov.cash', side: 'debit', amount },
        { account: 'gov.debt', side: 'credit', amount },
      ],
    });
  }

  private _onGovernmentPhase(_ctx: TickContext): void {
    if (this._pendingPolicyRate !== null) {
      this._policyRate = this._pendingPolicyRate;
      this._pendingPolicyRate = null;
    }
    this._pendingPolicyRate = this._computeTaylor();
  }

  private _onReportingPhase(_ctx: TickContext): void {
    this._updateCpi();
    this._updateInflation();
    this._policyRateHistory.push(this._policyRate);
    if (this._policyRateHistory.length > MAX_HISTORY) {
      this._policyRateHistory = this._policyRateHistory.slice(-MAX_HISTORY);
    }
  }

  private _computeTaylor(): bigint {
    const inflationGap = this._inflation - this._inflationTarget;
    const raw = this._neutralRate
      + mulRate(this._taylorAlpha, inflationGap)
      + mulRate(this._taylorBeta, this._outputGap);
    const floored = raw < 0n ? 0n : raw;
    return ((floored + BP / 2n) / BP) * BP;
  }

  private _updateCpi(): void {
    const deltaPerPeriod = this._inflationAnnualPlaceholder / PERIODS_PER_YEAR;
    const newCpi = (this._cpiIndex * (SCALE + deltaPerPeriod)) / SCALE;
    this._cpiIndex = newCpi;
    this._cpiHistory.push(newCpi);
    if (this._cpiHistory.length > MAX_HISTORY) {
      this._cpiHistory = this._cpiHistory.slice(-MAX_HISTORY);
    }
  }

  private _updateInflation(): void {
    if (this._cpiHistory.length > Number(PERIODS_PER_YEAR)) {
      const prev = this._cpiHistory[this._cpiHistory.length - Number(PERIODS_PER_YEAR) - 1]!;
      this._inflation = ((this._cpiIndex - prev) * SCALE) / prev;
    } else {
      this._inflation = this._inflationAnnualPlaceholder;
    }
    this._inflationHistory.push(this._inflation);
    if (this._inflationHistory.length > MAX_HISTORY) {
      this._inflationHistory = this._inflationHistory.slice(-MAX_HISTORY);
    }
  }
}
