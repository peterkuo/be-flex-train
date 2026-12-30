'use strict';

// Single-source-of-truth adapter delegating all Belgium SNCB/NMBS 2026 Flex Season Ticket
// (80/120 days/yr) vs Standard Annual Season Ticket & Single Return Ticket calculations
// to calculator-kit + descriptor (exact BigInt euro cents, HALF_UP / CEIL).
const BeFlexTrainCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const SNCB_PARAMS = DESCRIPTOR.params.sncb2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

// Annual statutory checkpoint, not a hard lockout (R130/R196).
const LAW_META = Object.freeze({
  region: 'BE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getBrusselsIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Brussels',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getBrusselsIsoDate(now) >= LAW_META.reviewDue;
}

const ROUTE_MODES = Object.freeze(['30km', '50km', '120km', 'custom']);
const EMPLOYER_SHARES = Object.freeze(['0', '7048', '8000', '10000']);
const QUICK_DISTANCES = Object.freeze([
  Object.freeze({ key: '30km', standardAnnualCents: 145600, singleReturnCents: 1300 }),
  Object.freeze({ key: '50km', standardAnnualCents: 204200, singleReturnCents: 1980 }),
  Object.freeze({ key: '120km', standardAnnualCents: 346100, singleReturnCents: 4260 })
]);
const QUICK_DAYS = Object.freeze([45, 78, 118, 215]);

const MIN_STD_ANNUAL_CENTS = Number(SNCB_PARAMS.minStandardAnnualCents);
const MAX_STD_ANNUAL_CENTS = Number(SNCB_PARAMS.maxStandardAnnualCents);
const MIN_SINGLE_RET_CENTS = Number(SNCB_PARAMS.minSingleReturnCents);
const MAX_SINGLE_RET_CENTS = Number(SNCB_PARAMS.maxSingleReturnCents);
const MAX_COMMUTE_DAYS = Number(SNCB_PARAMS.maxCommuteDays);

const DEFAULT_STATE = Object.freeze({
  routeMode: '30km',
  standardAnnualCents: 145600,
  singleReturnCents: 1300,
  employerShareBps: '7048',
  commuteDaysPerYear: 78
});

const PRESET_SCENARIOS = Object.freeze({
  'hybrid-2d-brussels': Object.freeze({
    routeMode: '30km',
    standardAnnualCents: 145600,
    singleReturnCents: 1300,
    employerShareBps: '7048',
    commuteDaysPerYear: 78
  }),
  'hybrid-3d-antwerp': Object.freeze({
    routeMode: '50km',
    standardAnnualCents: 204200,
    singleReturnCents: 1980,
    employerShareBps: '7048',
    commuteDaysPerYear: 118
  }),
  'full-5d-commuter': Object.freeze({
    routeMode: '50km',
    standardAnnualCents: 204200,
    singleReturnCents: 1980,
    employerShareBps: '7048',
    commuteDaysPerYear: 215
  }),
  'freelance-1d': Object.freeze({
    routeMode: '30km',
    standardAnnualCents: 145600,
    singleReturnCents: 1300,
    employerShareBps: '0',
    commuteDaysPerYear: 45
  })
});

function inferRouteMode(routeMode, stdCents, retCents) {
  const hit = QUICK_DISTANCES.find(d => d.standardAnnualCents === stdCents && d.singleReturnCents === retCents);
  if (routeMode === 'custom') return 'custom';
  if (hit && (!routeMode || routeMode === hit.key)) return hit.key;
  if (hit && ROUTE_MODES.includes(routeMode)) return hit.key;
  return 'custom';
}

function formatCentsToDescriptorInput(cents) {
  const n = Math.max(0, Math.round(Number(cents) || 0));
  const euros = Math.floor(n / 100);
  const rem = String(n % 100).padStart(2, '0');
  return `${euros},${rem}`;
}

function parseStrictMoneyCents(raw, { min = 100, max = 1000000 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const norm = raw.trim().replace(/[\uFF10-\uFF19]/g, ch => String(ch.charCodeAt(0) - 0xFF10));
  if (!norm) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/[\s._]/.test(norm)) {
    return { ok: false, status: 'invalid', reason: 'grouping-or-dot-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(norm, {
    digits: 2,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictQuantityInt(raw, { min = 0, max = MAX_COMMUTE_DAYS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const norm = raw.trim().replace(/[\uFF10-\uFF19]/g, ch => String(ch.charCodeAt(0) - 0xFF10));
  if (!norm) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/[\s,._]/.test(norm)) {
    return { ok: false, status: 'invalid', reason: 'grouping-or-decimal-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(norm, {
    digits: 0,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function fmtEurCents(cents, { signed = false, lang = 'fr' } = {}) {
  if (lang === 'en') {
    return CK.formatMoneyBidi(cents, {
      symbol: '€',
      suffix: '',
      digits: 2,
      forceDecimals: true,
      signed,
      locale: 'en-IE',
      isRtl: false
    });
  }
  if (lang === 'nl') {
    return CK.formatMoneyBidi(cents, {
      symbol: '€\u00A0',
      suffix: '',
      digits: 2,
      forceDecimals: true,
      signed,
      locale: 'nl-BE',
      isRtl: false
    });
  }
  return CK.formatMoneyBidi(cents, {
    symbol: '',
    suffix: '\u00A0€',
    digits: 2,
    forceDecimals: true,
    signed,
    locale: 'fr-BE',
    isRtl: false
  });
}

function fmtSignedEurCents(cents, { lang = 'fr' } = {}) {
  return fmtEurCents(cents, { signed: true, lang });
}

function fmtInt(n, { lang = 'fr' } = {}) {
  const num = Math.round(Number(n) || 0);
  const mag = Math.abs(num);
  const neg = num < 0 && mag > 0 ? '−' : '';
  const locale = lang === 'en' ? 'en-IE' : (lang === 'nl' ? 'nl-BE' : 'fr-BE');
  return `${neg}${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(mag)}`;
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const std = clampInt(obj.standardAnnualCents, MIN_STD_ANNUAL_CENTS, MAX_STD_ANNUAL_CENTS, DEFAULT_STATE.standardAnnualCents);
  const ret = clampInt(obj.singleReturnCents, MIN_SINGLE_RET_CENTS, MAX_SINGLE_RET_CENTS, DEFAULT_STATE.singleReturnCents);
  const rawMode = ROUTE_MODES.includes(obj.routeMode) ? obj.routeMode : null;
  const routeMode = inferRouteMode(rawMode, std, ret);
  return {
    routeMode,
    standardAnnualCents: std,
    singleReturnCents: ret,
    employerShareBps: EMPLOYER_SHARES.includes(String(obj.employerShareBps))
      ? String(obj.employerShareBps)
      : DEFAULT_STATE.employerShareBps,
    commuteDaysPerYear: clampInt(obj.commuteDaysPerYear, 0, MAX_COMMUTE_DAYS, DEFAULT_STATE.commuteDaysPerYear)
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.routeMode === p.routeMode &&
      st.standardAnnualCents === p.standardAnnualCents &&
      st.singleReturnCents === p.singleReturnCents &&
      st.employerShareBps === p.employerShareBps &&
      st.commuteDaysPerYear === p.commuteDaysPerYear
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    rm: s.routeMode,
    std: String(s.standardAnnualCents),
    ret: String(s.singleReturnCents),
    emp: s.employerShareBps,
    d: String(s.commuteDaysPerYear)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('std') && !p.has('ret') && !p.has('emp') && !p.has('d') && !p.has('rm')) return null;

    const rm = p.get('rm') ?? DEFAULT_STATE.routeMode;
    const emp = p.get('emp') ?? DEFAULT_STATE.employerShareBps;
    if (!ROUTE_MODES.includes(rm) || !EMPLOYER_SHARES.includes(emp)) return null;

    const parseBoundedIntParam = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const std = parseBoundedIntParam('std', MIN_STD_ANNUAL_CENTS, MAX_STD_ANNUAL_CENTS, DEFAULT_STATE.standardAnnualCents);
    const ret = parseBoundedIntParam('ret', MIN_SINGLE_RET_CENTS, MAX_SINGLE_RET_CENTS, DEFAULT_STATE.singleReturnCents);
    const d = parseBoundedIntParam('d', 0, MAX_COMMUTE_DAYS, DEFAULT_STATE.commuteDaysPerYear);
    if ([std, ret, d].some(x => x === null)) return null;

    return normalizeStateRuntime({
      routeMode: rm,
      standardAnnualCents: std,
      singleReturnCents: ret,
      employerShareBps: emp,
      commuteDaysPerYear: d
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  {
    stateKey: 'standardAnnualCents',
    domId: 'standardAnnualInput',
    kind: 'money',
    min: MIN_STD_ANNUAL_CENTS,
    max: MAX_STD_ANNUAL_CENTS
  },
  {
    stateKey: 'singleReturnCents',
    domId: 'singleReturnInput',
    kind: 'money',
    min: MIN_SINGLE_RET_CENTS,
    max: MAX_SINGLE_RET_CENTS
  },
  {
    stateKey: 'commuteDaysPerYear',
    domId: 'commuteDaysInput',
    kind: 'int',
    min: 0,
    max: MAX_COMMUTE_DAYS
  }
]);

function optionKeyFromCode(code) {
  if (code === 4) return 'standard';
  if (code === 3) return 'flex120';
  if (code === 2) return 'flex80';
  return 'single';
}

function findRunnerUpOption(bestOption, costs) {
  const order = ['standard', 'flex120', 'flex80', 'single'].filter(k => k !== bestOption);
  let bestKey = order[0];
  let bestVal = costs[bestKey];
  for (const k of order.slice(1)) {
    if (costs[k] < bestVal) {
      bestVal = costs[k];
      bestKey = k;
    }
  }
  return bestKey;
}

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  const bestOptionCode = intOut('bestOptionCode');
  const bestOption = optionKeyFromCode(bestOptionCode);
  const standardNetCents = intOut('standardNetCents');
  const flex80TotalNetCents = intOut('flex80TotalNetCents');
  const flex120TotalNetCents = intOut('flex120TotalNetCents');
  const singleTicketsTotalCents = intOut('singleTicketsTotalCents');
  const runnerUpOption = findRunnerUpOption(bestOption, {
    standard: standardNetCents,
    flex120: flex120TotalNetCents,
    flex80: flex80TotalNetCents,
    single: singleTicketsTotalCents
  });
  const isOfficialRoute = cleanState.routeMode !== 'custom';
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    isOfficialRoute,
    isExactOfficialCct: isOfficialRoute && cleanState.employerShareBps === '7048',
    standardAnnualGrossCents: intOut('standardAnnualGrossCents'),
    singleReturnEffectiveCents: intOut('singleReturnEffectiveCents'),
    standardEmployerCents: intOut('standardEmployerCents'),
    standardNetCents,
    flex80GrossCents: intOut('flex80GrossCents'),
    flex80EmployerCents: intOut('flex80EmployerCents'),
    flex80PassNetCents: intOut('flex80PassNetCents'),
    extraDaysOver80: intOut('extraDaysOver80'),
    flex80TotalNetCents,
    flex120GrossCents: intOut('flex120GrossCents'),
    flex120EmployerCents: intOut('flex120EmployerCents'),
    flex120PassNetCents: intOut('flex120PassNetCents'),
    extraDaysOver120: intOut('extraDaysOver120'),
    flex120TotalNetCents,
    singleTicketsTotalCents,
    minNetCents: intOut('minNetCents'),
    savingsVsNextBestCents: intOut('savingsVsNextBestCents'),
    savingsVsSingleCents: intOut('savingsVsSingleCents'),
    breakEvenFlex80VsSingle: intOut('breakEvenFlex80VsSingle'),
    breakEvenStandardVsSingle: intOut('breakEvenStandardVsSingle'),
    bestOptionCode,
    bestOption,
    runnerUpOption
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = normalizeStateRuntime(state);

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = fSpec.kind === 'money'
        ? parseStrictMoneyCents(rawDraft, { min: fSpec.min, max: fSpec.max })
        : parseStrictQuantityInt(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  cleanRuntime.routeMode = inferRouteMode(
    cleanRuntime.routeMode,
    cleanRuntime.standardAnnualCents,
    cleanRuntime.singleReturnCents
  );

  const engineInputs = {
    routeMode: cleanRuntime.routeMode,
    standardAnnualCents: formatCentsToDescriptorInput(cleanRuntime.standardAnnualCents),
    singleReturnCents: formatCentsToDescriptorInput(cleanRuntime.singleReturnCents),
    employerShareBps: cleanRuntime.employerShareBps,
    commuteDaysPerYear: String(cleanRuntime.commuteDaysPerYear)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeFlexTrain(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const employerShareBps = src.employerShareBps !== undefined ? String(src.employerShareBps) : DEFAULT_STATE.employerShareBps;
  if (!EMPLOYER_SHARES.includes(employerShareBps)) {
    return { ok: false, status: 'invalid', errorField: 'employerShareBps', actionsAllowed: false, snapshot: null };
  }

  const routeMode = src.routeMode !== undefined ? String(src.routeMode) : undefined;
  if (routeMode !== undefined && !ROUTE_MODES.includes(routeMode)) {
    return { ok: false, status: 'invalid', errorField: 'routeMode', actionsAllowed: false, snapshot: null };
  }

  const officialHit = routeMode && routeMode !== 'custom'
    ? QUICK_DISTANCES.find(d => d.key === routeMode)
    : null;

  const runtimePatch = {
    ...DEFAULT_STATE,
    routeMode: routeMode ?? DEFAULT_STATE.routeMode,
    standardAnnualCents: officialHit ? officialHit.standardAnnualCents : DEFAULT_STATE.standardAnnualCents,
    singleReturnCents: officialHit ? officialHit.singleReturnCents : DEFAULT_STATE.singleReturnCents,
    employerShareBps
  };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = fSpec.kind === 'money'
        ? parseStrictMoneyCents(rawVal, { min: fSpec.min, max: fSpec.max })
        : parseStrictQuantityInt(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorField: fSpec.stateKey,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null
        };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  if (routeMode === 'custom') {
    runtimePatch.routeMode = 'custom';
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  ROUTE_MODES,
  EMPLOYER_SHARES,
  QUICK_DISTANCES,
  QUICK_DAYS,
  MIN_STD_ANNUAL_CENTS,
  MAX_STD_ANNUAL_CENTS,
  MIN_SINGLE_RET_CENTS,
  MAX_SINGLE_RET_CENTS,
  MAX_COMMUTE_DAYS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  formatCentsToDescriptorInput,
  parseStrictMoneyCents,
  parseStrictQuantityInt,
  fmtEurCents,
  fmtSignedEurCents,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeFlexTrain
});
})();

if (typeof module !== 'undefined') {
  module.exports = BeFlexTrainCalc;
}
