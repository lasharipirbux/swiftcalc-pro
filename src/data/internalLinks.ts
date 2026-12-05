import type { CalculatorItem, Category } from '../types.ts';

export const HOME_POPULAR_CALCULATOR_IDS: string[] = [
  'basic-calc',
  'loan-calc',
  'business-profit-margin-calc',
  'constr-house-cost-pk',
  'health-bmi-calc',
  'dt-age-calc',
  'elec-bill-calc',
  'edu-gpa-calc',
  'plot-area-converter',
  'auto-fuel-mileage',
  'recipe-scaler',
  'tech-download-time',
];

const CATEGORY_POPULAR_CALCULATOR_IDS: Record<string, string[]> = {
  math: [
    'basic-calc',
    'scientific-calc',
    'percentage-calc',
    'fraction-calc',
    'average-calc',
    'ratio-calc',
    'quadratic-solver',
    'math-pythagorean',
  ],
  finance: [
    'loan-calc',
    'compound-interest',
    'mortgage-calc',
    'salary-breakdown-calc',
    'finance-fbr-tax',
    'fin-usa-401k',
    'fin-usa-student-loan',
    'roi-calc',
  ],
  business: [
    'business-profit-margin-calc',
    'product-markup-calc',
    'business-break-even',
    'business-roi-calc',
    'business-sales-tax-calc',
    'business-net-profit',
    'business-cash-flow',
    'biz-ebitda',
  ],
  construction: [
    'constr-house-cost-pk',
    'constr-brick-calc',
    'constr-concrete-calc',
    'constr-paint-calc',
    'constr-tile-calc',
    'constr-steel-weight',
    'constr-marla-to-sqft',
    'const-drywall',
  ],
  health: [
    'health-bmi-calc',
    'health-calorie-needs',
    'health-bmr-calc',
    'health-body-fat',
    'health-ideal-weight',
    'health-water-calc',
    'health-macros',
    'health-due-date',
  ],
  datetime: [
    'dt-age-calc',
    'dt-date-diff',
    'dt-working-days',
    'dt-add-sub-days',
    'dt-countdown',
    'dt-time-duration',
    'dt-timezone-conv',
    'dt-unix-timestamp',
  ],
  electrical: [
    'elec-bill-calc',
    'elec-ohms-law',
    'elec-solar-estimator',
    'elec-battery-backup',
    'elec-watts-to-amps',
    'elec-kwh-cost',
    'elec-appliance-cost',
    'elec-resistor-calc',
  ],
  education: [
    'edu-gpa-calc',
    'edu-cgpa-calc',
    'edu-marks-percentage',
    'edu-grade-calc',
    'edu-final-exam-marks',
    'edu-attendance-calc',
    'edu-tuition-installment',
    'edu-weighted-grade',
  ],
  engineering: [
    'physics-velocity',
    'eng-newton-force',
    'eng-kinetic-energy',
    'eng-potential-energy',
    'eng-ideal-gas',
    'eng-torque',
    'eng-density',
    'eng-reynolds',
  ],
  realestate: [
    'plot-area-converter',
    'plot-price-calc',
    'marla-to-sqft-price',
    're-fbr-property-tax',
    're-usa-home-affordability',
    're-usa-rent-vs-buy',
    'rental-yield',
    'down-payment-calc',
  ],
  automotive: [
    'auto-fuel-mileage',
    'auto-trip-fuel-cost',
    'auto-token-tax',
    'auto-motorway-toll',
    'auto-usa-loan',
    'auto-finance-emi',
    'auto-ev-charging',
    'auto-depreciation',
  ],
  cooking: [
    'recipe-scaler',
    'cooking-measurement-conv',
    'oven-temp-conv',
    'meat-cooking-time',
    'rice-water-ratio',
    'pizza-dough-calc',
    'baking-pan-conv',
    'food-cost-serving',
  ],
  statistics: [
    'stats-summary',
    'stats-stddev',
    'stats-variance',
    'stats-median',
    'stats-zscore',
    'stats-confidence-interval',
    'stats-sample-size',
    'stats-linear-regression',
  ],
  tech: [
    'tech-download-time',
    'tech-mbps-mbs',
    'tech-file-size-conv',
    'tech-password-strength',
    'tech-subnet-hosts',
    'tech-pixel-density',
    'tech-aspect-ratio',
    'tech-data-usage',
  ],
};

const CATEGORY_CLUSTERS: Record<string, string[][]> = {
  math: [
    ['basic-calc', 'scientific-calc', 'percentage-calc', 'ratio-calc', 'average-calc', 'fraction-calc', 'decimal-calc', 'math-fraction-arithmetic'],
    ['fraction-calc', 'decimal-calc', 'math-fraction-arithmetic', 'percentage-calc', 'ratio-calc', 'lcm-gcd', 'basic-calc'],
    ['square-root', 'power-exponent', 'math-log-custom', 'scientific-calc', 'quadratic-solver', 'math-ap-series', 'math-gp-series'],
    ['lcm-gcd', 'prime-number', 'math-prime-factor', 'factorial-calc', 'math-perm-comb', 'math-base-conv', 'fraction-calc'],
    ['quadratic-solver', 'matrix-calc', 'scientific-calc', 'math-ap-series', 'math-gp-series', 'math-log-custom', 'power-exponent'],
    ['math-pythagorean', 'math-circle-area', 'math-triangle-area', 'math-rectangle', 'math-sphere', 'math-cylinder', 'math-cone'],
    ['math-sphere', 'math-cylinder', 'math-cone', 'math-circle-area', 'math-rectangle', 'math-triangle-area', 'math-pythagorean'],
  ],
  finance: [
    ['loan-calc', 'loan-emi-months', 'mortgage-calc', 'finance-home-loan', 'finance-car-lease', 'fin-debt-payoff', 'fin-usa-student-loan', 'fin-usa-credit-card'],
    ['compound-interest', 'compound-interest-freq', 'simple-interest', 'savings-goal-calc', 'finance-cagr', 'finance-mutual-fund', 'finance-fixed-deposit', 'finance-national-savings'],
    ['roi-calc', 'finance-cagr', 'finance-mutual-fund', 'compound-interest', 'profit-margin-calc', 'finance-inflation', 'fin-dividend-yield'],
    ['sales-tax', 'discount-sale-calc', 'tip-calc', 'profit-margin-calc', 'salary-breakdown-calc', 'manual-currency-conv', 'finance-cash-counter'],
    ['finance-fbr-tax', 'salary-breakdown-calc', 'finance-national-savings', 'finance-fixed-deposit', 'finance-gold-val', 'finance-cash-counter', 'finance-home-loan', 'finance-car-lease'],
    ['fin-usa-401k', 'fin-usa-roth-vs-trad-ira', 'finance-retirement', 'fin-usa-529-college-savings', 'fin-usa-emergency-fund', 'fin-net-worth', 'fin-dividend-yield', 'fin-usa-student-loan'],
    ['fin-usa-student-loan', 'fin-usa-credit-card', 'fin-debt-payoff', 'loan-calc', 'loan-emi-months', 'fin-usa-emergency-fund', 'fin-net-worth'],
    ['finance-inflation', 'savings-goal-calc', 'finance-retirement', 'fin-net-worth', 'compound-interest', 'finance-gold-val', 'manual-currency-conv'],
  ],
  business: [
    ['business-profit-margin-calc', 'product-markup-calc', 'business-net-profit', 'biz-operating-margin', 'biz-ebitda', 'business-break-even', 'cost-per-unit-calc'],
    ['business-break-even', 'cost-per-unit-calc', 'sales-target-calc', 'biz-payback-period', 'business-roi-calc', 'business-cash-flow', 'business-net-profit'],
    ['business-discount-calc', 'business-sales-tax-calc', 'business-invoice-total', 'product-markup-calc', 'sales-commission-calc', 'business-profit-margin-calc', 'sales-target-calc'],
    ['overtime-pay-calc', 'business-salary-to-hourly', 'sales-commission-calc', 'biz-employee-turnover', 'business-cash-flow', 'business-net-profit', 'business-invoice-total'],
    ['inventory-reorder-calc', 'biz-eoq', 'biz-inventory-turnover', 'cost-per-unit-calc', 'business-break-even', 'biz-working-capital', 'business-cash-flow'],
    ['biz-cac', 'biz-ltv', 'biz-clv', 'biz-churn-rate', 'business-roi-calc', 'biz-payback-period', 'sales-target-calc'],
    ['biz-working-capital', 'biz-quick-ratio', 'biz-debt-to-equity', 'biz-ebitda', 'business-cash-flow', 'business-net-profit', 'biz-operating-margin'],
  ],
  construction: [
    ['constr-brick-calc', 'constr-concrete-calc', 'constr-plaster-calc', 'constr-sand-crush-ratio', 'constr-boundary-wall', 'constr-compound-pillar', 'constr-retaining-wall'],
    ['constr-concrete-calc', 'constr-slab-volume', 'constr-steel-weight', 'constr-column-steel', 'constr-roof-slab-steel', 'constr-sand-crush-ratio', 'constr-retaining-wall'],
    ['constr-excavation-calc', 'constr-foundation-earthwork', 'constr-water-tank', 'constr-septic-tank', 'constr-slab-volume', 'constr-retaining-wall', 'constr-boundary-wall'],
    ['constr-paint-calc', 'constr-tile-calc', 'constr-skirting', 'constr-terrazzo-flooring', 'constr-false-ceiling', 'const-drywall', 'constr-plaster-calc'],
    ['constr-marla-to-sqft', 'constr-sqft-to-marla', 'constr-house-cost-pk', 'constr-foundation-earthwork', 'constr-boundary-wall', 'constr-slab-volume', 'constr-brick-calc'],
    ['constr-roof-waterproofing', 'const-roof-pitch', 'constr-roof-slab-steel', 'constr-slab-volume', 'constr-false-ceiling', 'const-stair', 'constr-door-window'],
    ['constr-door-window', 'const-drywall', 'const-stair', 'const-roof-pitch', 'constr-false-ceiling', 'constr-skirting', 'constr-paint-calc'],
  ],
  health: [
    ['health-bmi-calc', 'health-ideal-weight', 'health-body-fat', 'health-whtr', 'health-whr', 'health-lean-body-mass', 'health-body-fat-mass', 'health-bsa'],
    ['health-calorie-needs', 'health-bmr-calc', 'health-calorie-deficit', 'health-target-weight-timeline', 'health-macros', 'health-protein-intake', 'health-steps-calories'],
    ['health-hr-zone', 'health-fat-burn-hr', 'health-karvonen-hr', 'health-running-pace', 'health-steps-calories', 'health-one-rep-max', 'health-blood-pressure'],
    ['health-water-calc', 'health-water-target', 'health-sleep-calc', 'health-caffeine-limit', 'health-blood-pressure', 'health-bac-estimator', 'health-smoking-cost'],
    ['health-due-date', 'health-water-calc', 'health-calorie-needs', 'health-protein-intake', 'health-bmi-calc', 'health-sleep-calc', 'health-blood-pressure'],
    ['health-one-rep-max', 'health-protein-intake', 'health-lean-body-mass', 'health-body-fat-mass', 'health-macros', 'health-body-fat', 'health-bmr-calc'],
  ],
  datetime: [
    ['dt-age-calc', 'dt-age-detailed', 'dt-zodiac-age', 'dt-event-countdown', 'dt-retirement-countdown', 'dt-date-diff', 'dt-leap-year'],
    ['dt-date-diff', 'dt-weeks-diff', 'dt-working-days', 'dt-add-sub-days', 'dt-add-business-days', 'dt-countdown', 'dt-days-passed-year'],
    ['dt-working-days', 'dt-add-business-days', 'dt-work-hours-year', 'dt-hourly-to-annual', 'dt-week-day-finder', 'dt-quarter-year', 'dt-date-diff'],
    ['dt-time-duration', 'dt-time-add', 'dt-time-subtract', 'dt-seconds-to-time', 'dt-stopwatch-split', 'dt-work-hours-year', 'dt-age-detailed'],
    ['dt-timezone-conv', 'dt-meeting-planner', 'dt-dst-checker', 'dt-unix-timestamp', 'dt-unix-epoch-convert', 'dt-time-duration', 'dt-time-add'],
    ['dt-leap-year', 'dt-week-day-finder', 'dt-quarter-year', 'dt-days-passed-year', 'dt-century-calc', 'dt-countdown', 'dt-event-countdown'],
  ],
  electrical: [
    ['elec-ohms-law', 'elec-watts-to-amps', 'elec-charge-current', 'elec-voltage-drop', 'elec-voltage-divider', 'elec-max-power', 'elec-three-phase'],
    ['elec-bill-calc', 'elec-kwh-cost', 'elec-appliance-cost', 'elec-water-heater', 'elec-ac-power', 'elec-solar-estimator', 'elec-battery-backup'],
    ['elec-solar-estimator', 'elec-battery-backup', 'elec-inverter-load', 'elec-battery-charge-time', 'elec-battery-charge', 'elec-bill-calc', 'elec-kwh-cost'],
    ['elec-resistor-calc', 'elec-resistor-color', 'elec-led-resistor', 'elec-led-series', 'elec-voltage-divider', 'elec-ohms-law', 'elec-max-power'],
    ['elec-rectifier-v', 'elec-transformer-turns', 'elec-capacitive-reactance', 'elec-inductive-reactance', 'elec-rc-time-constant', 'elec-frequency-wavelength', 'elec-power-factor'],
    ['elec-motor-hp', 'elec-three-phase', 'elec-power-factor', 'elec-watts-to-amps', 'elec-voltage-drop', 'elec-inverter-load', 'elec-ohms-law'],
  ],
  education: [
    ['edu-gpa-calc', 'edu-cgpa-calc', 'edu-cgpa-semesters', 'edu-sgpa-to-pct', 'edu-pct-to-gpa', 'edu-scholarship-check', 'edu-grade-deficit', 'edu-gpa-difference'],
    ['edu-marks-percentage', 'edu-grade-calc', 'edu-grade-letter', 'edu-average-marks', 'edu-weighted-grade', 'edu-final-exam-marks', 'edu-final-exam-weight', 'edu-assignment-contrib'],
    ['edu-quiz-score', 'edu-score-std-dev', 'edu-class-percentile', 'edu-average-marks', 'edu-marks-percentage', 'edu-grade-calc', 'edu-weighted-grade'],
    ['edu-attendance-calc', 'edu-study-planner', 'edu-pomodoro-planner', 'edu-textbook-planner', 'edu-reading-speed', 'edu-reading-time-essay', 'edu-flashcard-intervals', 'edu-flashcard-timer'],
    ['edu-tuition-installment', 'edu-credit-cost', 'edu-scholarship-check', 'edu-cgpa-calc', 'edu-gpa-calc', 'edu-cgpa-semesters', 'edu-attendance-calc'],
  ],
  engineering: [
    ['physics-velocity', 'eng-newton-force', 'eng-kinetic-energy', 'eng-potential-energy', 'eng-momentum', 'eng-projectile-range', 'eng-centripetal-force', 'eng-gravity'],
    ['eng-torque', 'eng-torque-power', 'eng-hookes-law', 'eng-stress-strain', 'eng-density', 'eng-newton-force', 'eng-centripetal-force'],
    ['eng-ideal-gas', 'eng-thermal-expansion', 'eng-linear-thermal-expansion', 'eng-specific-heat', 'eng-thermal-conductivity', 'eng-density'],
    ['eng-reynolds', 'eng-reynolds-kinematic', 'eng-bernoulli', 'eng-density', 'eng-ideal-gas', 'physics-velocity', 'eng-torque-power'],
    ['eng-frequency-period', 'eng-wave-speed', 'eng-decibel', 'eng-pendulum', 'eng-refractive-index', 'eng-doppler-effect', 'eng-radioactive-decay'],
    ['eng-coulomb', 'eng-gravity', 'eng-radioactive-decay', 'eng-refractive-index', 'eng-wave-speed', 'eng-kinetic-energy', 'eng-potential-energy'],
  ],
  realestate: [
    ['plot-area-converter', 'plot-price-calc', 'marla-to-sqft-price', 're-plot-split', 're-fbr-property-tax', 're-stamp-duty', 're-cgt-property', 'construction-cost-est'],
    ['rental-yield', 're-cap-rate', 're-property-cap-rate', 're-grm', 're-noi', 're-cash-on-cash', 're-commercial-valuation', 're-apartment-maintenance'],
    ['property-profit-calc', 're-flipping-profit', 're-remodeling-roi', 're-appreciation', 're-agent-commission', 're-cgt-property', 're-cash-on-cash'],
    ['re-mortgage-affordability', 'down-payment-calc', 'property-installment', 're-payoff-acceleration', 're-home-equity', 're-refinance-breakeven', 're-equity-loan-limit', 're-insurance-cost'],
    ['re-usa-home-affordability', 're-usa-rent-vs-buy', 're-usa-down-payment-savings', 're-mortgage-affordability', 'down-payment-calc', 're-home-equity', 're-refinance-breakeven', 're-insurance-cost'],
  ],
  automotive: [
    ['auto-fuel-mileage', 'auto-trip-fuel-cost', 'auto-cost-per-km', 'auto-tank-range', 'auto-fuel-budget', 'auto-cost-sharing', 'auto-road-trip-planner', 'auto-carbon-footprint'],
    ['auto-speed-dist-time', 'auto-average-speed', 'auto-braking-distance', 'auto-road-trip-planner', 'auto-speeding-fine', 'auto-motorway-toll', 'auto-rpm-speed'],
    ['auto-token-tax', 'auto-motorway-toll', 'auto-speeding-fine', 'auto-insurance-cost', 'auto-fuel-budget', 'auto-ev-charging', 'auto-depreciation'],
    ['auto-finance-emi', 'auto-loan-emi', 'auto-usa-loan', 'auto-depreciation', 'auto-monthly-value-loss', 'auto-insurance-cost', 'auto-cost-per-km'],
    ['auto-cc-to-hp', 'auto-hp-to-kw', 'auto-hp-torque', 'auto-rpm-speed', 'auto-tire-profile', 'auto-braking-distance', 'auto-oil-change', 'auto-oil-consumption'],
    ['auto-oil-change', 'auto-oil-consumption', 'auto-battery-health', 'auto-ev-charging', 'auto-parking-fee', 'auto-tire-profile', 'auto-depreciation'],
  ],
  cooking: [
    ['recipe-scaler', 'cooking-measurement-conv', 'baking-pan-conv', 'cook-pan-volume', 'food-cost-serving', 'party-food-qty', 'potluck-organizer'],
    ['oven-temp-conv', 'meat-cooking-time', 'slow-cooker-conv', 'marinade-time-calc', 'deep-fry-oil-calc', 'cook-french-fry', 'chocolate-melting'],
    ['baking-powder-yeast', 'sugar-honey-sub', 'egg-substitute-calc', 'pizza-dough-calc', 'dough-rising-time', 'cook-sourdough', 'cook-pan-volume'],
    ['rice-water-ratio', 'pasta-portion-calc', 'spice-blend-ratio', 'salad-dressing-ratio', 'fruit-jam-sugar', 'ice-cream-base', 'chocolate-melting'],
    ['tea-coffee-cups', 'coffee-brew-ratio', 'cook-cocktail-dilution', 'party-food-qty', 'potluck-organizer', 'food-cost-serving', 'ice-cream-base'],
  ],
  statistics: [
    ['stats-summary', 'stats-median', 'stats-mode', 'stats-range-iqr', 'stats-iqr', 'stats-mad', 'stats-geometric-mean', 'stats-harmonic-mean', 'stats-root-mean-square'],
    ['stats-variance', 'stats-stddev', 'stats-coef-variation', 'stats-zscore', 'stats-percentile', 'stats-pooling-variance', 'stats-kurtosis-skew', 'stats-mad'],
    ['stats-probability', 'stats-combinatorics-ncr', 'stats-permutations-npr', 'stats-expected-value', 'stats-poisson', 'stats-binomial', 'stats-relative-risk'],
    ['stats-confidence-interval', 'stats-sample-size', 'stats-pooling-variance', 'stats-zscore', 'stats-relative-risk', 'stats-stddev', 'stats-summary'],
    ['stats-linear-regression', 'stats-correlation-coef', 'stats-spearman', 'stats-mape', 'stats-expected-value', 'stats-kurtosis-skew', 'stats-variance'],
  ],
  tech: [
    ['tech-download-time', 'tech-mbps-mbs', 'tech-bandwidth', 'tech-ssd-transfer', 'tech-load-budget', 'tech-ping-latency', 'tech-wifi-range'],
    ['tech-data-usage', 'tech-mobile-data-limit', 'tech-video-bitrate', 'tech-audio-file-size', 'tech-file-size-conv', 'tech-cloud-storage-cost', 'tech-download-time'],
    ['tech-aspect-ratio', 'tech-image-resize', 'tech-pixel-density', 'tech-rgb-hex', 'tech-video-bitrate', 'tech-load-budget'],
    ['tech-password-strength', 'tech-brute-force', 'tech-ssl-expiry', 'tech-qr-code-capacity', 'tech-base64', 'tech-json-payload'],
    ['tech-subnet-hosts', 'tech-dns-prop', 'tech-server-uptime', 'tech-api-rate-limit', 'tech-ping-latency', 'tech-wifi-range', 'tech-ssl-expiry'],
    ['tech-ram-bandwidth', 'tech-ssd-transfer', 'tech-battery-drain', 'tech-file-size-conv', 'tech-json-payload', 'tech-base64', 'tech-cloud-storage-cost'],
  ],
};

const STOP_WORDS = new Set([
  'calculator',
  'converter',
  'estimator',
  'calculate',
  'find',
  'for',
  'and',
  'the',
  'from',
  'with',
]);

function tokenize(calc: CalculatorItem): Set<string> {
  return new Set(
    `${calc.name} ${calc.description}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  );
}

let cachedRelatedById: Map<string, CalculatorItem[]> | null = null;

function buildRelatedMap(categories: Category[]): Map<string, CalculatorItem[]> {
  const result = new Map<string, CalculatorItem[]>();

  for (const cat of categories) {
    const calcs = cat.calculators;
    const ids = calcs.map((c) => c.id);
    const calcById = new Map(calcs.map((c) => [c.id, c]));
    const tokById = new Map(calcs.map((c) => [c.id, tokenize(c)]));
    const clusters = CATEGORY_CLUSTERS[cat.id] || [];
    const incoming = new Map<string, number>(ids.map((id) => [id, 0]));

    const baseScores = new Map<string, Map<string, number>>();
    for (const a of ids) {
      const m = new Map<string, number>();
      const tokA = tokById.get(a)!;
      for (const b of ids) {
        if (a === b) continue;
        let score = 0;
        for (const cl of clusters) {
          const idxA = cl.indexOf(a);
          const idxB = cl.indexOf(b);
          if (idxA !== -1 && idxB !== -1) {
            score += 50 - Math.abs(idxA - idxB);
          }
        }
        const tokB = tokById.get(b)!;
        for (const t of tokA) {
          if (tokB.has(t)) score += 6;
        }
        m.set(b, score);
      }
      baseScores.set(a, m);
    }

    for (const a of ids) {
      const m = baseScores.get(a)!;
      const pickedIds = ids
        .filter((b) => b !== a)
        .sort((b1, b2) => {
          const s1 = (m.get(b1) || 0) - (incoming.get(b1) || 0) * 6;
          const s2 = (m.get(b2) || 0) - (incoming.get(b2) || 0) * 6;
          return s2 - s1;
        })
        .slice(0, 6);

      pickedIds.forEach((p) => incoming.set(p, (incoming.get(p) || 0) + 1));
      result.set(
        a,
        pickedIds.map((id) => calcById.get(id)!).filter(Boolean)
      );
    }
  }

  return result;
}

export function getRelatedCalculators(
  calculator: CalculatorItem,
  allCategories: Category[]
): CalculatorItem[] {
  if (!cachedRelatedById) {
    cachedRelatedById = buildRelatedMap(allCategories);
  }
  return cachedRelatedById.get(calculator.id) || [];
}

export function getCategoryPopularCalculators(
  categoryId: string,
  allCalculators: CalculatorItem[]
): CalculatorItem[] {
  const ids = CATEGORY_POPULAR_CALCULATOR_IDS[categoryId] || [];
  const byId = new Map(allCalculators.map((c) => [c.id, c]));
  const curated = ids
    .map((id) => byId.get(id))
    .filter((c): c is CalculatorItem => Boolean(c && c.categoryId === categoryId));

  if (curated.length >= 8) return curated.slice(0, 8);

  const seen = new Set(curated.map((c) => c.id));
  const extras = allCalculators.filter((c) => c.categoryId === categoryId && !seen.has(c.id));
  return [...curated, ...extras].slice(0, 8);
}

const PAIR_PARTNER_ID: Record<string, string> = {
  'biz-ltv': 'biz-clv',
  'biz-clv': 'biz-ltv',
  'elec-led-resistor': 'elec-led-series',
  'elec-led-series': 'elec-led-resistor',
  'eng-thermal-expansion': 'eng-linear-thermal-expansion',
  'eng-linear-thermal-expansion': 'eng-thermal-expansion',
  're-cap-rate': 're-property-cap-rate',
  're-property-cap-rate': 're-cap-rate',
  'auto-finance-emi': 'auto-loan-emi',
  'auto-loan-emi': 'auto-finance-emi',
  'profit-margin-calc': 'business-profit-margin-calc',
  'business-profit-margin-calc': 'profit-margin-calc',
  'health-water-calc': 'health-water-target',
  'health-water-target': 'health-water-calc',
  'elec-bill-calc': 'elec-kwh-cost',
  'elec-kwh-cost': 'elec-bill-calc',
  'fraction-calc': 'math-fraction-arithmetic',
  'math-fraction-arithmetic': 'fraction-calc',
  'edu-final-exam-marks': 'edu-final-exam-weight',
  'edu-final-exam-weight': 'edu-final-exam-marks',
};

export function getCompanionCalculator(
  calculatorId: string,
  allCalculators: CalculatorItem[]
): CalculatorItem | undefined {
  const partnerId = PAIR_PARTNER_ID[calculatorId];
  if (!partnerId) return undefined;
  return allCalculators.find((c) => c.id === partnerId);
}

