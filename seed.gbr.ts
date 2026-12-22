export type CountrySeed = {
  id: string; name: string; region: string; city: string;
  currency: string; currencySymbol: string;
  minorUnit: string; minorDivisor: number;
  startDate: string;
  population: number; populationEngland: number; populationLondon: number;
  gdpNominalMinor: number; gdpGrowth: number;
  cpiIndex: number; inflation: number; foodCpiInflation: number;
  unemployment: number;
  policyRate: number; neutralRate: number; taylorAlpha: number;
  taylorBeta: number; inflationTarget: number;
  govtDebtGdpRatio: number; govtPrimaryDeficitGdpRatio: number; giltYield10y: number;
  exchangeRates: Record<string, number>;
  taxRules: {
    corporationTax: { main: number; small: number; smallThreshold: number; mainThreshold: number };
    incomeTax: { personalAllowance: number; allowanceTaperStart: number;
      bands: Array<{ rate: number; upTo: number | null }> };
    vat: { standard: number; reduced: number; zero: number;
      restaurantEatIn: number; restaurantColdTakeaway: number };
    employerNic: { rate: number; threshold: number };
    employeeNic: { mainRate: number; upperRate: number; upperLimit: number };
    businessRates: { smallMultiplier: number; standardMultiplier: number;
      reliefFullUpTo: number; reliefTaperTo: number };
  };
  minimumWage: { nationalLivingWage21Plus: number; age18to20: number;
    age16to17: number; apprentice: number };
  industryShares: Record<string, number>;
  restaurantBenchmarks: Record<string, unknown>;
  london: Record<string, unknown>;
};

export const SEED_META = {
  country: 'GBR',
  region: 'England',
  city: 'London',
  startDate: '2026-01-01',
  phase: 'MVP',
} as const;

export const SEED_VERIFY: readonly string[] = [
  'policyRate: working 4.0% at 2026-01-01 — verify BoE',
  'inflation, foodCpiInflation, unemployment: working 3.2%, 4.8%, 4.4% — verify ONS current',
  'employerNic, employeeNic: April 2025 changes — verify HMRC',
  'minimumWage: April 2025/26 rates — verify gov.uk',
  'businessRates: 2025/26 multipliers — verify gov.uk',
  'neutralRate, taylorAlpha, taylorBeta: calibration placeholders — verify BoE empirical literature',
];

export const SEED_GBR: CountrySeed = {
  id: 'GBR',
  name: 'United Kingdom',
  region: 'England',
  city: 'London',
  currency: 'GBP',
  currencySymbol: '£',
  minorUnit: 'penny',
  minorDivisor: 100,
  startDate: '2026-01-01',

  population: 69000000,
  populationEngland: 57000000,
  populationLondon: 9000000,

  gdpNominalMinor: 350000000000000,
  gdpGrowth: 0.015,
  cpiIndex: 100.0,
  inflation: 0.032,
  foodCpiInflation: 0.048,
  unemployment: 0.044,

  policyRate: 0.040,
  neutralRate: 0.0275,
  taylorAlpha: 0.5,
  taylorBeta: 0.5,
  inflationTarget: 0.020,

  govtDebtGdpRatio: 1.00,
  govtPrimaryDeficitGdpRatio: 0.035,
  giltYield10y: 0.0539,

  exchangeRates: { USD: 1.27, EUR: 1.17 },

  taxRules: {
    corporationTax: {
      main: 0.25,
      small: 0.19,
      smallThreshold: 50000,
      mainThreshold: 250000,
    },
    incomeTax: {
      personalAllowance: 12570,
      allowanceTaperStart: 100000,
      bands: [
        { rate: 0.20, upTo: 50270 },
        { rate: 0.40, upTo: 125140 },
        { rate: 0.45, upTo: null },
      ],
    },
    vat: {
      standard: 0.20,
      reduced: 0.05,
      zero: 0.00,
      restaurantEatIn: 0.20,
      restaurantColdTakeaway: 0.00,
    },
    employerNic: { rate: 0.15, threshold: 5000 },
    employeeNic: { mainRate: 0.08, upperRate: 0.02, upperLimit: 50270 },
    businessRates: {
      smallMultiplier: 0.499,
      standardMultiplier: 0.555,
      reliefFullUpTo: 12000,
      reliefTaperTo: 15000,
    },
  },

  minimumWage: {
    nationalLivingWage21Plus: 12.21,
    age18to20: 10.00,
    age16to17: 7.55,
    apprentice: 7.55,
  },

  industryShares: {
    services: 0.80,
    manufacturing: 0.10,
    construction: 0.06,
    agriculture: 0.01,
    energyMining: 0.02,
  },

  restaurantBenchmarks: {
    foodCostPct: [0.25, 0.35],
    labourCostPct: [0.25, 0.30],
    rentCostPct: [0.05, 0.10],
    operatingMarginPct: [0.03, 0.10],
    firstYearFailureRate: 0.30,
    threeYearFailureRate: 0.55,
  },

  london: {
    commercialRentPerSqftCentral: [40, 80],
    commercialRentPerSqftOuter: [20, 40],
    typicalUnitSqft: [1000, 2500],
    typicalTurnoverMinor: [50000000, 150000000],
    restaurantCount: [15000, 20000],
    households: 3500000,
  },
};
