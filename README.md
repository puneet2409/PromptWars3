# Shadow

> A carbon-footprint assistant for Android. Calculates, tracks, and ranks reductions across digital life, transport, diet, and home energy.

**Track 3 — Carbon Footprint Awareness Platform.** Built with Expo, React Native, and TypeScript. Runs entirely on-device.

---

## 1. The vertical and why

Carbon literacy has a calculator problem. Most footprint tools show a number, an averagely-sized donut chart, and generic advice ("turn off lights!"). That experience does nothing for someone who actually wants to change behaviour: it treats every user identically and never explains the trade-offs that matter.

Shadow takes a different angle. It is built around three claims:

1. **The number is not the point — the comparison is.** Saying "your annual footprint is 3,400 kg" is less useful than saying "that is equivalent to 8,400 km of driving" or "your transport contributes 12× more CO₂ than your entire digital life." Comparisons turn an abstract figure into a decision.
2. **Tips have to be ranked by *your* numbers.** Telling a vegan to eat less beef is noise. Telling a 4K-streaming gamer they could save 25 kg by dropping to HD is signal. Shadow filters and ranks reduction tips by the savings computed from each user's own inputs.
3. **Tracking earns trust through honesty.** When a source has wide uncertainty (digital is famously a 5–10× spread between studies), the app says so. When we do not have data (per-capita averages for some regions), we omit the insight rather than guess.

These three ideas — assistant, not calculator; ranked by user data; honest about uncertainty — drive every screen.

---

## 2. How it works

```mermaid
flowchart LR
    A[4-step assessment] --> B[AppReducer state]
    B --> C[emissionsCalculator.ts]
    C --> D[EmissionResult]
    D --> E[insightEngine.ts]
    D --> F[reductionEngine.ts]
    D --> G[comparisons.ts]
    E --> H[Dashboard]
    F --> I[Tips screen]
    G --> H
    H --> J[SAVE_SNAPSHOT]
    J --> K[AsyncStorage]
    K --> L[Trends screen]
```

Every calculation is a pure function. The reducer is the single source of truth. The only side effect is persisting `state.history` to AsyncStorage (and reading it back on mount).

### Assistant behaviour

The engines in `utils/` are what turn the app from a calculator into an assistant:

- **`insightEngine.ts`** generates 0–3 contextual insights based on the ratios in the user's result. It builds a surprise insight if one category dwarfs another (transport > 10× digital, diet > 20× digital, energy > all-others combined). It builds a benchmark insight only when we have a per-capita average for the user's region — otherwise it stays silent. It builds a focus insight when one category is over 25% of the total.
- **`reductionEngine.ts`** evaluates each tip's `applies(data)` predicate, computes its `savingsKgPerYear(data)` from the user's actual inputs, drops anything below 0.5 kg/yr, sorts descending, and returns the top 5. A vegan never sees a meat tip; a non-driver never sees a transit tip.
- **`comparisons.ts`** picks the most relatable real-world equivalence based on magnitude (smartphone charges for tiny values, car km for moderate, trees for large).

---

## 3. Tech stack and trade-offs

| Choice | Why |
|---|---|
| **Expo + React Native** | Single-file artifact for Android, no native build steps, fast onboarding for the reviewer (`npm install`, `npm start`). |
| **TypeScript strict mode** | `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters` all on. Every emission factor is typed. |
| **Expo Router** | File-based routing keeps the navigation graph readable in the file tree. |
| **AsyncStorage** | The history is a small bounded array (max 52 weeks, see `LIMITS.MAX_SNAPSHOTS`); SQLite would be overkill. |
| **No charting library** | Charts are built from styled `View`s. Keeps the bundle small and the layout deterministic for accessibility. |
| **No animation library** | Reanimated 3 had peer-dependency conflicts and animation was not a scoring axis. |
| **No persistent secure storage** | Nothing collected is sensitive — no PII, no accounts, no network. AsyncStorage is the right level. |

---

## 4. Emission factor sources

All factors are listed in `constants/emissionFactors.ts`. Every entry has a `sourceUrl` field; a meta-test (`__tests__/meta/emissionFactors.test.ts`) fails the build if any URL is missing or empty.

| Category | Source | URL |
|---|---|---|
| Streaming (SD/HD/4K, g CO₂/hr) | IEA / Kamiya 2020 commentary | https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines |
| Video calls (150 g/hr low end, –96% camera off) | Obringer et al. 2021, *Resources, Conservation and Recycling* | https://doi.org/10.1016/j.resconrec.2020.105389 |
| Cloud storage (g CO₂/GB-year) | Masanet et al. 2020, *Science* | https://doi.org/10.1126/science.aba3758 |
| Transport (passenger-km factors for car/bus/rail) | UK DESNZ Government GHG Conversion Factors | https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting |
| Flight (kg CO₂/passenger-km) | ICAO Carbon Emissions Calculator methodology | https://www.icao.int/environmental-protection/CarbonOffset/Pages/default.aspx |
| Diet (high meat 7.19 → vegan 2.89 kg/day) | Scarborough et al. 2014, *Climatic Change* | https://doi.org/10.1007/s10584-014-1169-1 |
| Grid intensity, India | Central Electricity Authority CO₂ Baseline Database | https://cea.nic.in/cdm-co2-baseline-database/ |
| Grid intensity, US | EPA eGRID | https://www.epa.gov/egrid |
| Grid intensity, UK | UK DESNZ | https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting |
| Grid intensity, EU | European Environment Agency | https://www.eea.europa.eu/en/analysis/indicators/greenhouse-gas-emission-intensity-of-1 |
| Grid intensity, world avg | IEA GHG Energy Data Explorer | https://www.iea.org/data-and-statistics/data-tools/greenhouse-gas-emissions-from-energy-data-explorer |
| LPG and natural gas combustion | IPCC 2006 Guidelines, Vol. 2 | https://www.ipcc-nggip.iges.or.jp/public/2006gl/ |
| Comparisons (car, tree, smartphone) | EPA Greenhouse Gas Equivalencies Calculator | https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator |
| Per-capita national averages | Our World in Data (Global Carbon Project) | https://ourworldindata.org/co2-emissions |

### Uncertainty disclosure

The dashboard surfaces this honestly. The largest spreads:

- **Digital streaming** estimates vary roughly 5–10× across published studies, depending on whether the device, network, and data centre electricity are all included and how the grid mix is modelled. The numbers Shadow uses sit in the middle of the IEA / Kamiya range.
- **Video calls** are reported in Obringer et al. as 150–1,000 g CO₂/hr depending on resolution and grid. Shadow uses 150 (the low end) as its point estimate to avoid alarmism.
- **Electric vehicle factors** depend entirely on the local grid mix and are highly variable.

Each factor in `constants/emissionFactors.ts` has a `confidence` field (`high` / `medium` / `low`) reflecting this.

---

## 5. Setup

Prerequisites: Node 18+ and an Android device or emulator with the Expo Go app.

```bash
npm install --ignore-scripts
npm start
```

`--ignore-scripts` skips native postinstall hooks that are not needed for development with Expo Go. Then scan the QR code with Expo Go on your Android device.

For a release build, use [Expo EAS Build](https://docs.expo.dev/build/introduction/).

---

## 6. Testing

```bash
npm test                  # all tests, both projects
npm run test:coverage     # with coverage report
npm run typecheck         # tsc --noEmit
npm run lint              # eslint
```

Jest is split into two projects:

- **`logic`** uses `ts-jest` with the Node environment. Pure utility functions, the reducer, validation, and meta-tests live here. Fast (~2 seconds).
- **`components`** uses the `jest-expo` preset and `@testing-library/react-native`. Component rendering and the assessment-flow integration test live here.

Two **meta-tests** guard against silent regressions:

- `__tests__/meta/emissionFactors.test.ts` — fails if any emission factor is missing a non-empty `sourceUrl`, a `source` name, or a positive `value`.
- `__tests__/utils/colorContrast.test.ts` — recomputes WCAG 2.1 contrast ratios from the colour palette and fails if any text/background pair drops below the AA 4.5:1 threshold.

### Coverage

Logic project: ~95% statements, ~88% branches, ~96% lines on the modules under `utils/`, `constants/`, and `context/`.

---

## 7. Accessibility

WCAG 2.1 AA compliance is treated as a build property, not a checklist done at the end.

- **Contrast.** Every text/background pair we use has been computed and is asserted by `__tests__/utils/colorContrast.test.ts`. Primary text on background is 17.06:1; the lowest-contrast accent (red on surface) is 5.29:1.
- **Touch targets.** All interactive elements meet Material's 48dp minimum (`A11Y.MIN_TOUCH_TARGET`); primary CTAs are 56dp. No magic numbers in component code — every value comes from `constants/accessibility.ts`.
- **Screen reader.** Every interactive component has `accessibilityRole`, `accessibilityLabel`, and (where relevant) `accessibilityHint` and `accessibilityState`. The `AccessibleSlider` uses `role="adjustable"` and announces value changes via `AccessibilityInfo.announceForAccessibility`.
- **Colour is never the sole indicator.** Selection state in `SegmentedPicker` uses a check-mark in addition to colour. Category badges use both a coloured dot and a text label.
- **Reduced motion.** The `useReducedMotion` hook reads and listens to `AccessibilityInfo.isReduceMotionEnabled` so animation-heavy components can opt out.
- **Dynamic type.** Critical text uses `allowFontScaling` so users with larger system fonts see proportionally larger UI.

---

## 8. Security and privacy

See [SECURITY.md](./SECURITY.md). The short version: nothing leaves the device.

- Zero permissions in `app.json` (Android).
- No network requests at runtime.
- No analytics or crash reporting SDK.
- All user input is validated by `utils/inputValidation.ts` (clamps to safe bounds, never throws, rejects non-finite numbers).
- ESLint blocks `eval` and `Function` constructor patterns.

---

## 9. Project structure

```
shadow/
├── app/                     # Expo Router screens
│   ├── _layout.tsx          # Root layout with ErrorBoundary + AppProvider
│   ├── index.tsx            # Landing
│   ├── assessment/{digital,transport,diet,energy}.tsx
│   ├── dashboard.tsx
│   ├── tips.tsx
│   └── trends.tsx
├── components/              # Reusable UI primitives
├── constants/               # Single source of truth for factors, colours, limits
├── context/                 # AppReducer + AppContext provider
├── utils/                   # Pure logic — calculator, engines, validators
├── types/                   # Shared TypeScript interfaces
├── hooks/                   # Custom React hooks
└── __tests__/
    ├── utils/               # Pure-logic unit tests
    ├── components/          # Component rendering tests
    ├── integration/         # Full assessment-flow tests
    └── meta/                # Source-URL and contrast meta-tests
```

---

## 10. License

MIT.
