'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-flex-train",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "BE",
    "taxYear": 2026,
    "effectiveFrom": "2026-02-01",
    "effectiveTo": "2027-01-31",
    "reviewDue": "2027-02-01",
    "authority": "SNCB / NMBS & Conseil national du travail (CCT 19/9 & 19/11 / CAO 19/9 & 19/11)",
    "officialUrl": "https://www.belgiantrain.be/en/tickets-and-railcards/season-tickets/flex-season-ticket",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/Brussels",
    "sources": [
      "SNCB / NMBS Official 2nd-Class Tariffs effective 1 February 2026 (belgiantrain.be / nmbs.be / sncb.be): +2.60% indexation on season tickets, max chargeable distance capped at 120 km (lowered from 150 km). Exact verified 2nd-class Adult peak tariffs (without Train+): 30 km (Standard Annual €1,456 / Flex 80 €902 / Flex 120 €1,194 / Single Return €13.00), 50 km (Standard Annual €2,042 / Flex 80 €1,266 / Flex 120 €1,674 / Single Return €19.80), 120 km cap (Standard Annual €3,461 / Flex 80 €2,146 / Flex 120 €2,838 / Single Return €42.60).",
      "CNT / NAR CCT 19/9 (CAO 19/9) Official Statutory Employer Commute Contribution Scale effective 1 February 2026: Exact fixed statutory subsidies for 30 km (Standard €1,026 / Flex 80 €636 / Flex 120 €842), 50 km (Standard €1,440 / Flex 80 €893 / Flex 120 €1,181), 120 km cap (Standard €2,441 / Flex 80 €1,513 / Flex 120 €2,002). For custom routes, 62% (Flex 80), 82% (Flex 120), and 70.48% average CCT 19/9 are indicative approximations.",
      "Belgian Third-Party Payer System (Tiers Payant / Derdebetalersregeling): Under a qualifying 80/20 Third-Party Payer convention (80% employer + 20% Federal State), qualifying home-to-work season tickets are €0.00 net for the employee (standard third-party payer agreements without the 80/20 federal top-up are not automatically free). Employer public-transit reimbursement is generally tax-exempt under standard flat-rate professional expenses, subject to Belgian tax filing conditions."
    ],
    "exclusions": [
      "Models 2nd-class Adult peak annual SNCB/NMBS Standard Season Ticket vs Flex 80 Days/Year, Flex 120 Days/Year, and Single Return Tickets (without Train+) on a fixed Belgian rail route. Excludes monthly Flex 6/10 passes, 1st-class supplements, youth/senior discounts, regional transit add-ons (STIB/MIVB, De Lijn, TEC), station parking, and Brupass/City Pass combinations."
    ],
    "assumptions": [
      "All amounts are computed in exact integer euro cents (1 € = 100 cents, BigInt) with HALF_UP rounding (and CEIL for break-even days). Adding full-price single return tickets above 80/120 Flex days is a modeling assumption (SNCB Flex rules also allow purchasing a new Flex season ticket once quota is exhausted). Single return tickets are assumed unsubsidized (check your sector/company CLA for any single-ticket reimbursement). If Flex 80 net cost exceeds 80 single returns, Flex 80 break-even is unreachable (-1)."
    ]
  },
  "ruleSets": [
    {
      "id": "be-sncb-2026",
      "from": "2026-02-01",
      "toExclusive": "2027-02-01",
      "paramsRef": "sncb2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": " ",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "routeMode",
      "type": "enum",
      "options": [
        "30km",
        "50km",
        "120km",
        "custom"
      ],
      "default": "30km",
      "privacy": "public",
      "required": true
    },
    {
      "id": "standardAnnualCents",
      "type": "money",
      "min": "100",
      "max": "1000000",
      "default": "1456,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "singleReturnCents",
      "type": "money",
      "min": "100",
      "max": "50000",
      "default": "13,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerShareBps",
      "type": "enum",
      "options": [
        "0",
        "7048",
        "8000",
        "10000"
      ],
      "default": "7048",
      "privacy": "public",
      "required": true
    },
    {
      "id": "commuteDaysPerYear",
      "type": "integer",
      "min": "0",
      "max": "260",
      "default": "78",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "hybrid-2d-brussels",
      "kind": "synthetic",
      "values": {
        "routeMode": "30km",
        "standardAnnualCents": "1456,00",
        "singleReturnCents": "13,00",
        "employerShareBps": "7048",
        "commuteDaysPerYear": "78"
      }
    },
    {
      "id": "hybrid-3d-antwerp",
      "kind": "synthetic",
      "values": {
        "routeMode": "50km",
        "standardAnnualCents": "2042,00",
        "singleReturnCents": "19,80",
        "employerShareBps": "7048",
        "commuteDaysPerYear": "118"
      }
    },
    {
      "id": "full-5d-commuter",
      "kind": "synthetic",
      "values": {
        "routeMode": "50km",
        "standardAnnualCents": "2042,00",
        "singleReturnCents": "19,80",
        "employerShareBps": "7048",
        "commuteDaysPerYear": "215"
      }
    },
    {
      "id": "freelance-1d",
      "kind": "synthetic",
      "values": {
        "routeMode": "30km",
        "standardAnnualCents": "1456,00",
        "singleReturnCents": "13,00",
        "employerShareBps": "0",
        "commuteDaysPerYear": "45"
      }
    }
  ],
  "params": {
    "sncb2026": {
      "maxStandardAnnualCents": "1000000",
      "minStandardAnnualCents": "100",
      "maxSingleReturnCents": "50000",
      "minSingleReturnCents": "100",
      "maxCommuteDays": "260",
      "flex80RatioPct": "62",
      "flex120RatioPct": "82",
      "flex80QuotaDays": "80",
      "flex120QuotaDays": "120",
      "maxYearDays": "365",
      "routeTable": {
        "30km": {
          "stdGross": "145600",
          "flex80Gross": "90200",
          "flex120Gross": "119400",
          "singleRet": "1300",
          "stdCctSub": "102600",
          "flex80CctSub": "63600",
          "flex120CctSub": "84200"
        },
        "50km": {
          "stdGross": "204200",
          "flex80Gross": "126600",
          "flex120Gross": "167400",
          "singleRet": "1980",
          "stdCctSub": "144000",
          "flex80CctSub": "89300",
          "flex120CctSub": "118100"
        },
        "120km": {
          "stdGross": "346100",
          "flex80Gross": "214600",
          "flex120Gross": "283800",
          "singleRet": "4260",
          "stdCctSub": "244100",
          "flex80CctSub": "151300",
          "flex120CctSub": "200200"
        },
        "custom": {
          "stdGross": "0",
          "flex80Gross": "0",
          "flex120Gross": "0",
          "singleRet": "0",
          "stdCctSub": "0",
          "flex80CctSub": "0",
          "flex120CctSub": "0"
        }
      },
      "employerShareLookup": {
        "0": {
          "bps": "0"
        },
        "7048": {
          "bps": "7048"
        },
        "8000": {
          "bps": "8000"
        },
        "10000": {
          "bps": "10000"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedStandardAnnualCents",
      "op": "round.clamp",
      "args": [
        "$in.standardAnnualCents"
      ],
      "hardMin": "$p.minStandardAnnualCents",
      "hardMax": "$p.maxStandardAnnualCents",
      "errorField": "standardAnnualCents"
    },
    {
      "id": "checkedSingleReturnCents",
      "op": "round.clamp",
      "args": [
        "$in.singleReturnCents"
      ],
      "hardMin": "$p.minSingleReturnCents",
      "hardMax": "$p.maxSingleReturnCents",
      "errorField": "singleReturnCents"
    },
    {
      "id": "checkedCommuteDays",
      "op": "round.clamp",
      "args": [
        "$in.commuteDaysPerYear"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCommuteDays",
      "errorField": "commuteDaysPerYear"
    },
    {
      "id": "employerBpsInt",
      "op": "lookup.exact",
      "args": [
        "$p.employerShareLookup",
        "$in.employerShareBps"
      ],
      "field": "bps"
    },
    {
      "id": "isCustomRoute",
      "op": "logic.eq",
      "args": [
        "$in.routeMode",
        {
          "literal": "custom"
        }
      ]
    },
    {
      "id": "isCctStatutory",
      "op": "logic.eq",
      "args": [
        "$in.employerShareBps",
        {
          "literal": "7048"
        }
      ]
    },
    {
      "id": "isOfficialRoute",
      "op": "logic.not",
      "args": [
        "$n.isCustomRoute"
      ]
    },
    {
      "id": "useExactCctSub",
      "op": "logic.and",
      "args": [
        "$n.isOfficialRoute",
        "$n.isCctStatutory"
      ]
    },
    {
      "id": "tblStdGross",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "stdGross"
    },
    {
      "id": "tblFlex80Gross",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "flex80Gross"
    },
    {
      "id": "tblFlex120Gross",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "flex120Gross"
    },
    {
      "id": "tblSingleRet",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "singleRet"
    },
    {
      "id": "tblStdCctSub",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "stdCctSub"
    },
    {
      "id": "tblFlex80CctSub",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "flex80CctSub"
    },
    {
      "id": "tblFlex120CctSub",
      "op": "lookup.exact",
      "args": [
        "$p.routeTable",
        "$in.routeMode"
      ],
      "field": "flex120CctSub"
    },
    {
      "id": "effectiveStandardAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.isCustomRoute",
        "$n.checkedStandardAnnualCents",
        "$n.tblStdGross"
      ]
    },
    {
      "id": "effectiveSingleReturnCents",
      "op": "logic.if",
      "args": [
        "$n.isCustomRoute",
        "$n.checkedSingleReturnCents",
        "$n.tblSingleRet"
      ]
    },
    {
      "id": "approxFlex80GrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveStandardAnnualCents",
        "$p.flex80RatioPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "approxFlex120GrossCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveStandardAnnualCents",
        "$p.flex120RatioPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "flex80GrossCents",
      "op": "logic.if",
      "args": [
        "$n.isCustomRoute",
        "$n.approxFlex80GrossCents",
        "$n.tblFlex80Gross"
      ]
    },
    {
      "id": "flex120GrossCents",
      "op": "logic.if",
      "args": [
        "$n.isCustomRoute",
        "$n.approxFlex120GrossCents",
        "$n.tblFlex120Gross"
      ]
    },
    {
      "id": "pctStdEmpCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.effectiveStandardAnnualCents",
        "$n.employerBpsInt",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "standardEmployerCents",
      "op": "logic.if",
      "args": [
        "$n.useExactCctSub",
        "$n.tblStdCctSub",
        "$n.pctStdEmpCents"
      ]
    },
    {
      "id": "standardNetCents",
      "op": "math.sub",
      "args": [
        "$n.effectiveStandardAnnualCents",
        "$n.standardEmployerCents"
      ]
    },
    {
      "id": "pctFlex80EmpCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.flex80GrossCents",
        "$n.employerBpsInt",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "flex80EmployerCents",
      "op": "logic.if",
      "args": [
        "$n.useExactCctSub",
        "$n.tblFlex80CctSub",
        "$n.pctFlex80EmpCents"
      ]
    },
    {
      "id": "flex80PassNetCents",
      "op": "math.sub",
      "args": [
        "$n.flex80GrossCents",
        "$n.flex80EmployerCents"
      ]
    },
    {
      "id": "pctFlex120EmpCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.flex120GrossCents",
        "$n.employerBpsInt",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "flex120EmployerCents",
      "op": "logic.if",
      "args": [
        "$n.useExactCctSub",
        "$n.tblFlex120CctSub",
        "$n.pctFlex120EmpCents"
      ]
    },
    {
      "id": "flex120PassNetCents",
      "op": "math.sub",
      "args": [
        "$n.flex120GrossCents",
        "$n.flex120EmployerCents"
      ]
    },
    {
      "id": "rawExtraOver80",
      "op": "math.sub",
      "args": [
        "$n.checkedCommuteDays",
        "$p.flex80QuotaDays"
      ]
    },
    {
      "id": "extraDaysOver80",
      "op": "math.max",
      "args": [
        "$n.rawExtraOver80",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "extraCostOver80Cents",
      "op": "math.mul",
      "args": [
        "$n.extraDaysOver80",
        "$n.effectiveSingleReturnCents"
      ]
    },
    {
      "id": "flex80TotalNetCents",
      "op": "math.add",
      "args": [
        "$n.flex80PassNetCents",
        "$n.extraCostOver80Cents"
      ]
    },
    {
      "id": "rawExtraOver120",
      "op": "math.sub",
      "args": [
        "$n.checkedCommuteDays",
        "$p.flex120QuotaDays"
      ]
    },
    {
      "id": "extraDaysOver120",
      "op": "math.max",
      "args": [
        "$n.rawExtraOver120",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "extraCostOver120Cents",
      "op": "math.mul",
      "args": [
        "$n.extraDaysOver120",
        "$n.effectiveSingleReturnCents"
      ]
    },
    {
      "id": "flex120TotalNetCents",
      "op": "math.add",
      "args": [
        "$n.flex120PassNetCents",
        "$n.extraCostOver120Cents"
      ]
    },
    {
      "id": "singleTicketsTotalCents",
      "op": "math.mul",
      "args": [
        "$n.checkedCommuteDays",
        "$n.effectiveSingleReturnCents"
      ]
    },
    {
      "id": "minFlexPairCents",
      "op": "math.min",
      "args": [
        "$n.flex80TotalNetCents",
        "$n.flex120TotalNetCents"
      ]
    },
    {
      "id": "minSingleOrStdCents",
      "op": "math.min",
      "args": [
        "$n.singleTicketsTotalCents",
        "$n.standardNetCents"
      ]
    },
    {
      "id": "minNetCents",
      "op": "math.min",
      "args": [
        "$n.minFlexPairCents",
        "$n.minSingleOrStdCents"
      ]
    },
    {
      "id": "isStandardBest",
      "op": "logic.eq",
      "args": [
        "$n.standardNetCents",
        "$n.minNetCents"
      ]
    },
    {
      "id": "isFlex120Best",
      "op": "logic.eq",
      "args": [
        "$n.flex120TotalNetCents",
        "$n.minNetCents"
      ]
    },
    {
      "id": "isFlex80Best",
      "op": "logic.eq",
      "args": [
        "$n.flex80TotalNetCents",
        "$n.minNetCents"
      ]
    },
    {
      "id": "codeFlex80OrSingle",
      "op": "logic.if",
      "args": [
        "$n.isFlex80Best",
        {
          "int": "2"
        },
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "codeFlex120OrLower",
      "op": "logic.if",
      "args": [
        "$n.isFlex120Best",
        {
          "int": "3"
        },
        "$n.codeFlex80OrSingle"
      ]
    },
    {
      "id": "bestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.isStandardBest",
        {
          "int": "4"
        },
        "$n.codeFlex120OrLower"
      ]
    },
    {
      "id": "minExclStandardCents",
      "op": "math.min",
      "args": [
        "$n.singleTicketsTotalCents",
        "$n.minFlexPairCents"
      ]
    },
    {
      "id": "minExclFlex120Cents",
      "op": "math.min",
      "args": [
        "$n.flex80TotalNetCents",
        "$n.minSingleOrStdCents"
      ]
    },
    {
      "id": "minExclFlex80Cents",
      "op": "math.min",
      "args": [
        "$n.flex120TotalNetCents",
        "$n.minSingleOrStdCents"
      ]
    },
    {
      "id": "minExclSingleCents",
      "op": "math.min",
      "args": [
        "$n.standardNetCents",
        "$n.minFlexPairCents"
      ]
    },
    {
      "id": "secondBestFlex80OrSingle",
      "op": "logic.if",
      "args": [
        "$n.isFlex80Best",
        "$n.minExclFlex80Cents",
        "$n.minExclSingleCents"
      ]
    },
    {
      "id": "secondBestFlex120OrLower",
      "op": "logic.if",
      "args": [
        "$n.isFlex120Best",
        "$n.minExclFlex120Cents",
        "$n.secondBestFlex80OrSingle"
      ]
    },
    {
      "id": "secondBestNetCents",
      "op": "logic.if",
      "args": [
        "$n.isStandardBest",
        "$n.minExclStandardCents",
        "$n.secondBestFlex120OrLower"
      ]
    },
    {
      "id": "savingsVsNextBestCents",
      "op": "math.sub",
      "args": [
        "$n.secondBestNetCents",
        "$n.minNetCents"
      ]
    },
    {
      "id": "savingsVsSingleCents",
      "op": "math.sub",
      "args": [
        "$n.singleTicketsTotalCents",
        "$n.minNetCents"
      ]
    },
    {
      "id": "rawBreakEvenFlex80",
      "op": "math.divRound",
      "args": [
        "$n.flex80PassNetCents",
        "$n.effectiveSingleReturnCents"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "isFlex80BreakEvenReachable",
      "op": "logic.lte",
      "args": [
        "$n.rawBreakEvenFlex80",
        "$p.flex80QuotaDays"
      ]
    },
    {
      "id": "breakEvenFlex80VsSingle",
      "op": "logic.if",
      "args": [
        "$n.isFlex80BreakEvenReachable",
        "$n.rawBreakEvenFlex80",
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "rawBreakEvenStandard",
      "op": "math.divRound",
      "args": [
        "$n.standardNetCents",
        "$n.effectiveSingleReturnCents"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "isStdBreakEvenReachable",
      "op": "logic.lte",
      "args": [
        "$n.rawBreakEvenStandard",
        "$p.maxYearDays"
      ]
    },
    {
      "id": "breakEvenStandardVsSingle",
      "op": "logic.if",
      "args": [
        "$n.isStdBreakEvenReachable",
        "$n.rawBreakEvenStandard",
        {
          "int": "-1"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "standardAnnualGrossCents",
      "ref": "$n.effectiveStandardAnnualCents",
      "type": "money"
    },
    {
      "id": "singleReturnEffectiveCents",
      "ref": "$n.effectiveSingleReturnCents",
      "type": "money"
    },
    {
      "id": "standardEmployerCents",
      "ref": "$n.standardEmployerCents",
      "type": "money"
    },
    {
      "id": "standardNetCents",
      "ref": "$n.standardNetCents",
      "type": "money"
    },
    {
      "id": "flex80GrossCents",
      "ref": "$n.flex80GrossCents",
      "type": "money"
    },
    {
      "id": "flex80EmployerCents",
      "ref": "$n.flex80EmployerCents",
      "type": "money"
    },
    {
      "id": "flex80PassNetCents",
      "ref": "$n.flex80PassNetCents",
      "type": "money"
    },
    {
      "id": "extraDaysOver80",
      "ref": "$n.extraDaysOver80",
      "type": "integer"
    },
    {
      "id": "flex80TotalNetCents",
      "ref": "$n.flex80TotalNetCents",
      "type": "money"
    },
    {
      "id": "flex120GrossCents",
      "ref": "$n.flex120GrossCents",
      "type": "money"
    },
    {
      "id": "flex120EmployerCents",
      "ref": "$n.flex120EmployerCents",
      "type": "money"
    },
    {
      "id": "flex120PassNetCents",
      "ref": "$n.flex120PassNetCents",
      "type": "money"
    },
    {
      "id": "extraDaysOver120",
      "ref": "$n.extraDaysOver120",
      "type": "integer"
    },
    {
      "id": "flex120TotalNetCents",
      "ref": "$n.flex120TotalNetCents",
      "type": "money"
    },
    {
      "id": "singleTicketsTotalCents",
      "ref": "$n.singleTicketsTotalCents",
      "type": "money"
    },
    {
      "id": "minNetCents",
      "ref": "$n.minNetCents",
      "type": "money"
    },
    {
      "id": "savingsVsNextBestCents",
      "ref": "$n.savingsVsNextBestCents",
      "type": "money"
    },
    {
      "id": "savingsVsSingleCents",
      "ref": "$n.savingsVsSingleCents",
      "type": "money"
    },
    {
      "id": "breakEvenFlex80VsSingle",
      "ref": "$n.breakEvenFlex80VsSingle",
      "type": "integer"
    },
    {
      "id": "breakEvenStandardVsSingle",
      "ref": "$n.breakEvenStandardVsSingle",
      "type": "integer"
    },
    {
      "id": "bestOptionCode",
      "ref": "$n.bestOptionCode",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "flex80TotalNetCents",
          "flex120TotalNetCents",
          "standardNetCents",
          "singleTicketsTotalCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "BE-FLX-01-DEFAULT-HYBRID-2D-BRUSSELS",
      "BE-FLX-02-HYBRID-3D-ANTWERP-50KM",
      "BE-FLX-03-FULL-5D-COMMUTER-50KM",
      "BE-FLX-04-FREELANCE-1D-0PCT",
      "BE-FLX-05-LONG-120KM-CAP-CCT19-90D",
      "BE-FLX-06-TIERS-PAYANT-80-20-FREE",
      "BE-FLX-07-OVER-80-CROSSOVER-BEFORE-86D",
      "BE-FLX-08-OVER-80-CROSSOVER-AT-87D",
      "BE-FLX-09-OVER-120-CROSSOVER-BEFORE-125D",
      "BE-FLX-10-OVER-120-CROSSOVER-AT-126D",
      "BE-FLX-11-BREAKEVEN-SINGLE-VS-FLEX80-20D",
      "BE-FLX-12-BREAKEVEN-SINGLE-VS-FLEX80-21D",
      "BE-FLX-13-CUSTOM-ROUTE-80PCT-90D",
      "BE-FLX-14-UNREACHABLE-FLEX80-BREAKEVEN"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
