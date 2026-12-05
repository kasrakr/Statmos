# StatLab

An interactive statistics and probability visualiser. Pick a distribution, enter its parameters, and see the PMF/PDF, CDF, summary statistics and probabilities update immediately.

Frontend only: no backend, no accounts, no network requests at runtime. Fonts are bundled, and every calculation runs in the browser.

## Distributions

| Discrete | Continuous |
| --- | --- |
| Bernoulli(p) | Normal(μ, σ) |
| Binomial(n, p) | Uniform(a, b) |
| Poisson(λ) | Exponential(λ) |

## Run it

```bash
npm install
npm run dev      # development server
npm run build    # type-check and production build into dist/
npm test         # verify the mathematics (see below)
```

## What you get

- Parameter panel with validation (probabilities in [0, 1], σ > 0, n a whole number ≥ 0, λ > 0, a < b), formulas and per-parameter explanations.
- PMF bar chart or PDF curve, plus the CDF (a step chart for discrete distributions). Plot ranges are derived from the parameters.
- Mean, variance, standard deviation, mode, skewness and excess kurtosis. Statistics that are undefined (for example skewness when the variance is 0) are shown as undefined.
- Probability calculator for P(X = x), P(X < x), P(X ≤ x), P(X > x), P(X ≥ x) and P(a ≤ X ≤ b). The region it calculates is highlighted on the PMF/PDF chart.
- Light theme by default, dark theme in the sidebar. Responsive from phone to desktop.

## Mathematical notes

- Discrete boundaries are exact: for whole-number X, `P(X < x)` is `F(⌈x⌉ − 1)` and `P(X ≥ x)` is `1 − F(⌈x⌉ − 1)`. A non-integer `x` gives `P(X = x) = 0`.
- Continuous distributions give `P(X = x) = 0`; the calculator shows the density separately and says it is not a probability.
- Binomial and Poisson CDFs use the regularised incomplete beta and gamma functions, and the normal CDF uses the incomplete gamma function, so tails stay accurate. Upper-tail probabilities use survival functions instead of `1 − F`, which avoids cancellation.
- Kurtosis is reported as **excess** kurtosis (the normal distribution is 0).
- To keep charts readable, n is limited to 5,000 and the Poisson λ to 2,000.

## Verification

`npm test` runs `scripts/verify-math.ts`, which checks:

1. Textbook values worked out by hand.
2. Agreement with [jStat](https://github.com/jstat/jstat) (a dev dependency only, not shipped in the app).
3. Internal consistency: PMFs sum to 1, the CDF equals the running PMF sum, CDF + survival = 1.
4. Mean, variance, skewness and kurtosis recomputed by brute-force summation or numerical integration and compared with the closed forms.
5. The probability calculator against brute-force sums and CDF differences, including non-integer boundaries.
6. Validation rules, and chart data free of NaN and Infinity.

## Adding a distribution later

Create a file in `src/distributions/` that implements the `Distribution` interface (`types.ts`), then add it to the list in `src/distributions/index.ts`. The sidebar, parameter panel, charts, statistics and calculator all read from that registry.

## Structure

```
src/
  distributions/   one file per distribution, shared types, validation helpers
  lib/             special functions, probability calculator, chart data, formatting
  components/      sidebar, parameter panel, stat cards, chart, calculator
  hooks/           theme
scripts/verify-math.ts
```
