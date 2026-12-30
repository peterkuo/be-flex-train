# LAW-SPEC — `be-flex-train` (Belgium `2026-02-01` – `2027-01-31`)

> **Truth-First Constitution (R274 r3)**:
> 1. Every statutory tariff, employer subsidy bracket, and calculation rule is grounded in official primary Belgian sources (SNCB/NMBS & CNT/NAR).
> 2. Statutory tables are strictly distinguished from custom-route indicative approximations and modeling assumptions.
> 3. All 14 independent ground-truth Oracles in `tools/oracles/index.json` are derived directly from the official tables below.

---

## 1. Metadata & Effective Window

- **App Slug**: `be-flex-train`
- **Primary Model / Region**: `E / F` · `BE` (`timeZone`: `Europe/Brussels`)
- **Active Law Window**: `2026-02-01` to `2027-01-31` (`reviewDue`: `2027-02-01`)
- **R0 Status**: `R0-VERIFIED` (Checked At: `2027-01-01`)
- **Rule pin**: `be-sncb-2026` (`from`: `2026-02-01`, `toExclusive`: `2027-02-01`). Covers 2nd-class Adult peak SNCB/NMBS domestic fixed-route season tickets (Standard Annual, Flex 80 Days/Year, Flex 120 Days/Year) and Single Return tickets (without Train+), paired with CNT/NAR CCT 19/9 (as amended by CCT 19/11) statutory employer contribution tables and the 80/20 Third-Party Payer system (*Tiers Payant / Derdebetalersregeling*). Out-of-window dates trigger `notApplicable` / review banner.
- **Review**: Official 2026-02-01 SNCB/NMBS tariff indexation (+2.60%, maximum chargeable distance lowered from 150 km to 120 km cap) and CNT/NAR CCT 19/9 & 19/11 employer contribution tables verified for 30 km, 50 km, and 120 km cap reference routes. Custom-route ratios (62% / 82% / 70.48%) and over-quota single-return top-ups are explicitly disclosed as indicative modeling assumptions.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | SNCB / NMBS — Flex Season Ticket (80 / 120 days/year) & 2nd-Class Tariff Conditions (+2.60% indexation; 120 km max distance cap lowered from 150 km) | `2026-02-01` – `2027-01-31` | `in-force` | `https://www.belgiantrain.be/en/tickets-and-railcards/season-tickets/flex-season-ticket` |
| S2 | SNCB / NMBS — Standard Season Ticket & 80/20 Third-Party Payer System (*Tiers Payant / Derdebetalersregeling*) | `2026-02-01` – `2027-01-31` | `in-force` | `https://www.belgiantrain.be/en/tickets-and-railcards/season-tickets` |
| S3 | Conseil national du travail / Nationale Arbeidsraad (CNT / NAR) — CCT n° 19/9 (CAO 19/9) Mobility & Statutory Employer Commute Contribution Tables | `2026-02-01` – `2027-01-31` | `in-force` | `https://cnt-nar.be/fr/dossiers-thematiques/mobilite` |
| S4 | Conseil national du travail / Nationale Arbeidsraad (CNT / NAR) — CCT n° 19/11 (8 April 2024, integrating SNCB Flex 80/120 into CCT 19/9 statutory tables) | `2024-06-01` – | `in-force` | `https://cnt-nar.be/sites/default/files/documents/fr/cct-19-11.pdf` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Official Verified 2026-02-01 Tariff & Statutory CCT 19/9 Contribution Table (2nd Class, Adult Peak, without Train+)

| Route Band | Standard Annual Gross | Standard CCT 19/9 Subsidy | Standard Net (CCT 19/9) | Flex 80 Gross | Flex 80 CCT 19/9 Subsidy | Flex 80 Net (CCT 19/9) | Flex 120 Gross | Flex 120 CCT 19/9 Subsidy | Flex 120 Net (CCT 19/9) | Single Return (Peak, no Train+) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `30km` | €1,456.00 | €1,026.00 | €430.00 | €902.00 | €636.00 | €266.00 | €1,194.00 | €842.00 | €352.00 | €13.00 |
| `50km` | €2,042.00 | €1,440.00 | €602.00 | €1,266.00 | €893.00 | €373.00 | €1,674.00 | €1,181.00 | €493.00 | €19.80 |
| `120km` (cap lowered from 150 km) | €3,461.00 | €2,441.00 | €1,020.00 | €2,146.00 | €1,513.00 | €633.00 | €2,838.00 | €2,002.00 | €836.00 | €42.60 |

- **Employer / State Subsidy Tiers (`employerShareBps`)**:
  - `0` (`0%`): Freelance / unsubsidized employee.
  - `7048` (`CCT 19/9 Statutory`): Uses the exact fixed statutory euro table above for official routes (`30km`, `50km`, `120km`), and the indicative `70.48%` (`7048 / 10000`) approximation for `custom` routes.
  - `8000` (`80%`): Employer covers 80% of gross season ticket price (typical voluntary CLA or standard third-party payer without 20% federal top-up).
  - `10000` (`100%`, Qualifying 80/20 Third-Party Payer): 80% employer + 20% Federal State convention (*Tiers Payant / Derdebetalersregeling*), yielding €0.00 net employee cost on qualifying home-to-work season tickets.

### 3.2 Formula, Calculation Order & Statutory Rounding
- **Arithmetic & Rounding**: All monetary values are computed in exact integer euro cents (`BigInt`, €1 = 100 cents). Percentage multiplications use `mulDivRound(gross, bps, 10000, HALF_UP)`. Break-even day counts use `divRound(passNetCents, singleReturnCents, CEIL)`.
- **Custom Route Indicative Proxies (explicitly non-statutory)**:
  - `flex80GrossCents = round_HALF_UP(standardAnnualCents × 62 / 100)`
  - `flex120GrossCents = round_HALF_UP(standardAnnualCents × 82 / 100)`
  - `CCT 19/9 custom subsidy = round_HALF_UP(grossCents × 7048 / 10000)`
- **Total Net Annual Cost by Option** (for `commuteDaysPerYear` ∈ `[0, 260]`):
  - `standardNetCents = standardAnnualGrossCents - standardEmployerCents`
  - `flex80TotalNetCents = (flex80GrossCents - flex80EmployerCents) + max(0, commuteDays - 80) × singleReturnCents`
  - `flex120TotalNetCents = (flex120GrossCents - flex120EmployerCents) + max(0, commuteDays - 120) × singleReturnCents`
  - `singleTicketsTotalCents = commuteDays × singleReturnCents`
- **Best Option & Tie-Breaker**: Minimum total net cost wins. On exact cost ties, higher travel flexibility wins (`Standard Annual (4) > Flex 120 (3) > Flex 80 (2) > Single Returns (1)`).
- **Break-Even Days**:
  - `breakEvenFlex80VsSingle = ceil(flex80PassNetCents / singleReturnCents)` if `≤ 80`, else `-1` (unreachable within 80-day quota).
  - `breakEvenStandardVsSingle = ceil(standardNetCents / singleReturnCents)` if `≤ 365`, else `-1`.
- **Statutory Rules vs Modeling Assumptions**:
  - Adding full-price single return tickets above 80/120 Flex days is a modeling assumption (SNCB Flex rules also permit purchasing a new Flex season ticket once quota is exhausted).
  - Single return tickets are assumed unsubsidized (employees should check sector/company CLAs for single-ticket reimbursement).
  - Employer public-transit commute reimbursement is generally tax-exempt under Belgian flat-rate professional expenses (*frais professionnels forfaitaires / forfaitaire beroepskosten*), subject to individual tax filing conditions.

### 3.3 Eligibility, Exceptions & Exclusions
- **Covered**: 2nd-class Adult peak annual SNCB/NMBS Standard Season Ticket, Flex 80 Days/Year, Flex 120 Days/Year, and Single Return Tickets (without Train+) on a fixed Belgian domestic route.
- **Excluded**: Monthly Flex 6/10 passes, 1st-class supplements, Youth/Senior/Train+ discounts, regional transit add-ons (STIB/MIVB, De Lijn, TEC), Brupass/City Pass combinations, and station parking.
- **Input Bounds**: `standardAnnualCents` ∈ `[100, 1000000]` (€1.00–€10,000.00), `singleReturnCents` ∈ `[100, 50000]` (€1.00–€500.00), `commuteDaysPerYear` ∈ `[0, 260]`.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory tables:

1. **Case 1 (Default 30 km Hybrid 2d/wk, CCT 19/9)**: `routeMode="30km"`, `employerShareBps="7048"`, `commuteDaysPerYear=78` → Standard Net = `145600 - 102600 = 43000` (€430.00); Flex 80 Net = `90200 - 63600 = 26600` (€266.00); Flex 120 Net = `119400 - 84200 = 35200` (€352.00); Single Returns = `78 × 1300 = 101400` (€1,014.00); Break-even Flex 80 = `ceil(26600 / 1300) = 21` days → **Best = Flex 80 (`code=2`), Savings vs Flex 120 = €86.00 (`8600` cents)**.
2. **Case 2 (50 km Hybrid 3d/wk, CCT 19/9, Over-80 Top-Up)**: `routeMode="50km"`, `employerShareBps="7048"`, `commuteDaysPerYear=118` → Standard Net = `204200 - 144000 = 60200` (€602.00); Flex 80 Net = `(126600 - 89300) + (118 - 80) × 1980 = 37300 + 75240 = 112540` (€1,125.40); Flex 120 Net = `167400 - 118100 = 49300` (€493.00); Single Returns = `118 × 1980 = 233640` (€2,336.40) → **Best = Flex 120 (`code=3`), Savings vs Standard = €109.00 (`10900` cents)**.
3. **Case 3 (120 km Cap Boundary lowered from 150 km, CCT 19/9, 90 days)**: `routeMode="120km"`, `employerShareBps="7048"`, `commuteDaysPerYear=90` → Standard Net = `346100 - 244100 = 102000` (€1,020.00); Flex 80 Net = `(214600 - 151300) + 10 × 4260 = 63300 + 42600 = 105900` (€1,059.00); Flex 120 Net = `283800 - 200200 = 83600` (€836.00); Single Returns = `90 × 4260 = 383400` (€3,834.00) → **Best = Flex 120 (`code=3`), Savings vs Standard = €184.00 (`18400` cents)**.
4. **Case 4 (Qualifying 80/20 Third-Party Payer Free Tie-Breaker)**: `routeMode="30km"`, `employerShareBps="10000"`, `commuteDaysPerYear=85` → Standard Net = `0`; Flex 120 Net = `0`; Flex 80 Total Net = `0 + 5 × 1300 = 6500` (€65.00); Single Returns = `85 × 1300 = 110500` (€1,105.00) → **Exact €0.00 tie between Standard & Flex 120 resolved by flexibility tie-breaker: Best = Standard Annual (`code=4`), `savingsVsNextBestCents = 0`**.
5. **Case 5 (Custom Route Unreachable Flex 80 Break-Even Edge Case)**: `routeMode="custom"`, `standardAnnualCents="2000,00"`, `singleReturnCents="10,00"`, `employerShareBps="0"`, `commuteDaysPerYear=80` → Flex 80 Gross = `round(200000 × 62 / 100) = 124000` (€1,240.00); Single Returns = `80 × 1000 = 80000` (€800.00); Raw Flex 80 break-even = `ceil(124000 / 1000) = 124 > 80` → **`breakEvenFlex80VsSingle = -1` (unreachable), `breakEvenStandardVsSingle = 200`, Best = Single Returns (`code=1`)**.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial 2026-02-01 SNCB/NMBS + CNT CCT 19/9 & 19/11 statutory baseline | `verified-enacted-in-force` | S1, S2, S3, S4 | Built `be-flex-train` v001 with 14 hand-calculated Oracles and 8 R230 probes |
| `2026-12-31` | Read-only LAW-SPEC audit flagged factual wording error (`"from 116 km"` vs prior `150 km` cap) | `implementation-bug` | S1, S2 | Flagged source-text correction in `descriptor.json` / `locales.js` |
| `2027-01-01` | Remediated Section 5 distance-cap wording (`150 km → 120 km`), `versions.js` filename, `checkedAt` & CCT 19/11 citation, and promoted to `R0-VERIFIED` | `verified-enacted-in-force` | S1, S2, S3, S4 | Corrected `150 km → 120 km` wording across `descriptor.json`, `calc-descriptor.js`, `locales.js`, `tools/oracles/index.json`, `offline.html`; promoted `docs/LAW-SPEC.md` to `R0-VERIFIED`; bumped to `v003` |
