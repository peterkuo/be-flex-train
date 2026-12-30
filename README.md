# be-flex-train — Belgium SNCB/NMBS Flex Season Ticket 2026 Calculator

100% offline-capable calculator comparing Belgium **SNCB/NMBS 2026** (2nd class, Adult peak return without Train+) annual net out-of-pocket costs across:
- **Flex Season Ticket 80 Days/Year** (exact 2026-02-01 SNCB table for 30/50/120 km; ~62% indicative approximation for custom routes)
- **Flex Season Ticket 120 Days/Year** (exact 2026-02-01 SNCB table for 30/50/120 km; ~82% indicative approximation for custom routes)
- **Standard Annual Season Ticket** (unlimited travel on a fixed route)
- **Single Return Tickets** (Adult full-fare peak returns without Train+, assumed unsubsidized)

### Official 2026-02-01 SNCB & CNT CCT 19/9 Tables Built In
- **30 km**: Standard Annual €1,456 (CCT 19/9 €1,026), Flex 80 €902 (CCT €636), Flex 120 €1,194 (CCT €842), Return €13.00.
- **50 km**: Standard Annual €2,042 (CCT 19/9 €1,440), Flex 80 €1,266 (CCT €893), Flex 120 €1,674 (CCT €1,181), Return €19.80.
- **120 km (cap from 116 km)**: Standard Annual €3,461 (CCT 19/9 €2,441), Flex 80 €2,146 (CCT €1,513), Flex 120 €2,838 (CCT €2,002), Return €42.60.
- **Subsidy Tiers**: `0%` Freelance, exact **CCT 19/9 / CAO 19/9** statutory table (70.48% indicative average on custom routes), `80%` Employer / enhanced sector CLA, and `100% (80/20 Third-Party Payer)` (80% employer + 20% Federal State = €0.00 net; standard third-party payer agreements without the 80/20 federal top-up are not automatically free).

### Modeling Assumptions & Tax Note
- Adding full-price single return tickets above 80/120 Flex days is a modeling assumption (SNCB Flex rules also allow purchasing a new Flex season ticket once quota is exhausted).
- Single return tickets are assumed unsubsidized (check your sector/company CLA for any single-ticket reimbursement).
- Employer public-transit commute reimbursement is generally tax-exempt under standard flat-rate professional expenses (`frais professionnels forfaitaires` / `forfaitaire beroepskosten`), subject to Belgian tax filing conditions.
- Trilingual Belgium UI: **Français / Nederlands / English** (`[fr, nl, en]`, `data-region="BE"`), exact `BigInt` euro-cent arithmetic (`HALF_UP` / `CEIL`), default-deny Share privacy, MIT © 2026 TaiOne.
