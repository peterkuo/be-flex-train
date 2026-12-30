'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const flexCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof BeFlexTrainCalc !== 'undefined' ? BeFlexTrainCalc : null);

if (!flexCalcMod) {
  throw new Error('BeFlexTrainCalc (calc.js) must be loaded before app.js');
}

const {
  LAW_META,
  isLawReviewDue,
  ROUTE_MODES,
  EMPLOYER_SHARES,
  QUICK_DISTANCES,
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
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = flexCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    routeMode: {
      type: 'enum',
      options: [...ROUTE_MODES],
      default: DEFAULT_STATE.routeMode
    },
    standardAnnualCents: {
      type: 'int',
      min: MIN_STD_ANNUAL_CENTS,
      max: MAX_STD_ANNUAL_CENTS,
      default: DEFAULT_STATE.standardAnnualCents,
      v2String: true
    },
    singleReturnCents: {
      type: 'int',
      min: MIN_SINGLE_RET_CENTS,
      max: MAX_SINGLE_RET_CENTS,
      default: DEFAULT_STATE.singleReturnCents,
      v2String: true
    },
    employerShareBps: {
      type: 'enum',
      options: [...EMPLOYER_SHARES],
      default: DEFAULT_STATE.employerShareBps
    },
    commuteDaysPerYear: {
      type: 'int',
      min: 0,
      max: MAX_COMMUTE_DAYS,
      default: DEFAULT_STATE.commuteDaysPerYear,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['hybrid-2d-brussels', 'presetHybrid2dBtn'],
    ['hybrid-3d-antwerp', 'presetHybrid3dBtn'],
    ['full-5d-commuter', 'presetFull5dBtn'],
    ['freelance-1d', 'presetFreelanceBtn']
  ];

  const DERIVED_OUTPUT_IDS = [
    'heroVerdictOut',
    'heroSubCompareOut',
    'barFlex80Val',
    'barFlex120Val',
    'barStandardVal',
    'barSingleVal',
    'employerOut',
    'employerSub',
    'breakEvenOut',
    'breakEvenSub',
    'extraDaysOut',
    'extraDaysSub',
    'vsSingleOut',
    'vsSingleSub',
    'traceRuleVal'
  ];

  function employerPctLabel(bps, lang) {
    if (bps === '10000') return '80/20 (100%)';
    if (bps === '8000') return '80%';
    if (bps === '7048') return lang === 'en' ? '70.48%' : '70,48%';
    return '0%';
  }

  function optionName(optKey, t) {
    if (optKey === 'standard') return t.barStandardLabel;
    if (optKey === 'flex120') return t.barFlex120Label;
    if (optKey === 'flex80') return t.barFlex80Label;
    return t.barSingleLabel;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'be-flex-train',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    derivedOutputIds: DERIVED_OUTPUT_IDS,
    inputs: [
      {
        id: 'standardAnnualInput',
        field: 'standardAnnualCents',
        parse: raw => parseStrictMoneyCents(raw, { min: MIN_STD_ANNUAL_CENTS, max: MAX_STD_ANNUAL_CENTS }),
        formatDisplay: val => formatCentsToDescriptorInput(val),
        formatFocus: val => formatCentsToDescriptorInput(val),
        stepDownId: 'standardAnnualDown',
        stepUpId: 'standardAnnualUp',
        stepDelta: 10000,
        stepMin: MIN_STD_ANNUAL_CENTS,
        stepMax: MAX_STD_ANNUAL_CENTS
      },
      {
        id: 'singleReturnInput',
        field: 'singleReturnCents',
        parse: raw => parseStrictMoneyCents(raw, { min: MIN_SINGLE_RET_CENTS, max: MAX_SINGLE_RET_CENTS }),
        formatDisplay: val => formatCentsToDescriptorInput(val),
        formatFocus: val => formatCentsToDescriptorInput(val),
        stepDownId: 'singleReturnDown',
        stepUpId: 'singleReturnUp',
        stepDelta: 100,
        stepMin: MIN_SINGLE_RET_CENTS,
        stepMax: MAX_SINGLE_RET_CENTS
      },
      {
        id: 'commuteDaysInput',
        field: 'commuteDaysPerYear',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_COMMUTE_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'commuteDaysDown',
        stepUpId: 'commuteDaysUp',
        stepDelta: 5,
        stepMin: 0,
        stepMax: MAX_COMMUTE_DAYS
      }
    ],
    segmented: [
      {
        selector: '[data-employer-share]',
        datasetKey: 'employerShare',
        field: 'employerShareBps'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const langToggleBtn = el('langToggleBtn');
      if (langToggleBtn) {
        langToggleBtn.textContent = t.langSwitchLabel;
        langToggleBtn.setAttribute('aria-label', t.langSwitchAria);
      }

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      for (const chip of document.querySelectorAll('[data-quick-dist]')) {
        const isMatch = activeDraftKeys.length === 0 && state.routeMode === chip.dataset.quickDist;
        chip.setAttribute('aria-pressed', String(isMatch));
      }

      const unitDay = lang === 'fr' ? 'j' : 'd';
      for (const chip of document.querySelectorAll('[data-quick-days]')) {
        const d = Number(chip.dataset.quickDays);
        chip.textContent = `${d}\u00A0${unitDay}`;
        chip.setAttribute('aria-pressed', String(activeDraftKeys.length === 0 && state.commuteDaysPerYear === d));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const ratioHintEl = el('flexRatioHintEl');
      if (ratioHintEl) {
        ratioHintEl.textContent = state.routeMode === 'custom'
          ? t.flexRatioHintCustom
          : t.flexRatioHintOfficial;
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('heroVerdictOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        let errMsg;
        if (res.status === 'notApplicable') {
          errMsg = t.dateNotApplicableHint;
        } else if (res.errorKind === 'money') {
          errMsg = t.invalidMoneyFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        } else {
          errMsg = t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);
        }

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        for (const fillId of ['barFlex80Fill', 'barFlex120Fill', 'barStandardFill', 'barSingleFill']) {
          const fNode = el(fillId);
          if (fNode) fNode.style.width = '0%';
        }
        for (const rowId of ['barRowFlex80', 'barRowFlex120', 'barRowStandard', 'barRowSingle']) {
          el(rowId)?.classList.remove('is-winner');
        }
        heroOut.dataset.winner = 'paused';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        const modeTag = res.isOfficialRoute ? res.state.routeMode : 'custom';
        traceNode.textContent = `${res.snapshot.ruleSetId} (${modeTag}) · ${res.snapshot.evaluationDate}`;
      }

      const fmt = cents => fmtEurCents(cents, { lang });
      const flex80Str = fmt(res.flex80TotalNetCents);
      const flex120Str = fmt(res.flex120TotalNetCents);
      const stdStr = fmt(res.standardNetCents);
      const singleStr = fmt(res.singleTicketsTotalCents);
      const savingsStr = fmt(res.savingsVsNextBestCents);
      const vsSingleStr = fmt(res.savingsVsSingleCents);
      const daysStr = fmtInt(state.commuteDaysPerYear, { lang });
      const empPctStr = employerPctLabel(state.employerShareBps, lang);
      const winName = optionName(res.bestOption, t);
      const runnerUpName = optionName(res.runnerUpOption, t);

      pill.dataset.status = res.bestOption;
      if (res.bestOption === 'flex80') pill.textContent = t.statusFlex80Wins;
      else if (res.bestOption === 'flex120') pill.textContent = t.statusFlex120Wins;
      else if (res.bestOption === 'standard') pill.textContent = t.statusStandardWins;
      else pill.textContent = t.statusSingleWins;

      heroOut.dataset.winner = res.bestOption;
      if (res.minNetCents === 0 && state.employerShareBps === '10000') {
        heroOut.textContent = t.heroFreeTiersPayantFmt.replaceAll('{winner}', winName);
      } else if (res.savingsVsNextBestCents === 0) {
        heroOut.textContent = t.heroTieFmt
          .replaceAll('{winner}', winName)
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{cost}', fmt(res.minNetCents));
      } else {
        heroOut.textContent = t.heroWinsFmt
          .replaceAll('{winner}', winName)
          .replaceAll('{savings}', savingsStr);
      }

      el('heroSubCompareOut').textContent = t.heroSubCompareFmt
        .replaceAll('{flex80}', flex80Str)
        .replaceAll('{flex120}', flex120Str)
        .replaceAll('{standard}', stdStr)
        .replaceAll('{single}', singleStr);

      const maxBar = Math.max(
        res.flex80TotalNetCents,
        res.flex120TotalNetCents,
        res.standardNetCents,
        res.singleTicketsTotalCents,
        100
      );
      const pctW = v => (v > 0 ? Math.min(100, Math.max(5, (v / maxBar) * 100)) : 0);

      el('barFlex80Fill').style.width = `${pctW(res.flex80TotalNetCents).toFixed(1)}%`;
      el('barFlex120Fill').style.width = `${pctW(res.flex120TotalNetCents).toFixed(1)}%`;
      el('barStandardFill').style.width = `${pctW(res.standardNetCents).toFixed(1)}%`;
      el('barSingleFill').style.width = `${pctW(res.singleTicketsTotalCents).toFixed(1)}%`;

      el('barFlex80Val').textContent = flex80Str;
      el('barFlex120Val').textContent = flex120Str;
      el('barStandardVal').textContent = stdStr;
      el('barSingleVal').textContent = singleStr;

      el('barRowFlex80')?.classList.toggle('is-winner', res.bestOption === 'flex80');
      el('barRowFlex120')?.classList.toggle('is-winner', res.bestOption === 'flex120');
      el('barRowStandard')?.classList.toggle('is-winner', res.bestOption === 'standard');
      el('barRowSingle')?.classList.toggle('is-winner', res.bestOption === 'single');

      const activeEmpCents = res.bestOption === 'standard'
        ? res.standardEmployerCents
        : (res.bestOption === 'flex120'
            ? res.flex120EmployerCents
            : (res.bestOption === 'flex80' ? res.flex80EmployerCents : 0));
      const activeGrossCents = res.bestOption === 'standard'
        ? res.standardAnnualGrossCents
        : (res.bestOption === 'flex120'
            ? res.flex120GrossCents
            : (res.bestOption === 'flex80' ? res.flex80GrossCents : res.singleTicketsTotalCents));

      el('employerOut').textContent = fmt(activeEmpCents);
      if (res.bestOption === 'single') {
        el('employerSub').textContent = t.kpiEmployerSingleSub;
      } else if (state.employerShareBps === '10000') {
        el('employerSub').textContent = t.kpiEmployerTiersPayantSubFmt.replaceAll('{gross}', fmt(activeGrossCents));
      } else if (res.isExactOfficialCct) {
        el('employerSub').textContent = t.kpiEmployerExactSubFmt.replaceAll('{gross}', fmt(activeGrossCents));
      } else {
        el('employerSub').textContent = t.kpiEmployerSubFmt
          .replaceAll('{gross}', fmt(activeGrossCents))
          .replaceAll('{pct}', empPctStr);
      }

      if (res.breakEvenFlex80VsSingle < 0) {
        el('breakEvenOut').textContent = t.kpiBreakEvenNone;
      } else if (res.breakEvenFlex80VsSingle === 0) {
        el('breakEvenOut').textContent = t.kpiBreakEvenZero;
      } else {
        el('breakEvenOut').textContent = t.kpiBreakEvenUnitsFmt
          .replaceAll('{days}', fmtInt(res.breakEvenFlex80VsSingle, { lang }));
      }
      el('breakEvenSub').textContent = res.breakEvenStandardVsSingle < 0
        ? t.kpiBreakEvenStdNone
        : t.kpiBreakEvenSubFmt.replaceAll('{stdDays}', fmtInt(res.breakEvenStandardVsSingle, { lang }));

      el('extraDaysOut').textContent = t.kpiExtraUnitsFmt
        .replaceAll('{d80}', fmtInt(res.extraDaysOver80, { lang }))
        .replaceAll('{d120}', fmtInt(res.extraDaysOver120, { lang }));
      el('extraDaysSub').textContent = t.kpiExtraSubFmt
        .replaceAll('{ret}', fmt(res.singleReturnEffectiveCents));

      el('vsSingleOut').textContent = vsSingleStr;
      el('vsSingleSub').textContent = t.kpiVsSingleSubFmt
        .replaceAll('{days}', daysStr)
        .replaceAll('{single}', singleStr);

      const beFlex80Text = res.breakEvenFlex80VsSingle < 0
        ? t.kpiBreakEvenNone
        : t.kpiBreakEvenUnitsFmt.replaceAll('{days}', fmtInt(res.breakEvenFlex80VsSingle, { lang }));

      banner.dataset.tone = res.bestOption === 'single' ? 'single' : 'ok';
      if (state.employerShareBps === '10000') {
        banner.textContent = t.insightTiersPayantFmt
          .replaceAll('{stdGross}', fmt(res.standardAnnualGrossCents))
          .replaceAll('{single}', singleStr);
      } else if (res.bestOption === 'flex80') {
        banner.textContent = t.insightFlex80Fmt
          .replaceAll('{days}', daysStr)
          .replaceAll('{flex80}', flex80Str)
          .replaceAll('{flex80Gross}', fmt(res.flex80GrossCents))
          .replaceAll('{savings}', savingsStr)
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{extra80}', fmtInt(res.extraDaysOver80, { lang }))
          .replaceAll('{pct}', empPctStr);
      } else if (res.bestOption === 'flex120') {
        banner.textContent = t.insightFlex120Fmt
          .replaceAll('{days}', daysStr)
          .replaceAll('{flex120}', flex120Str)
          .replaceAll('{flex120Gross}', fmt(res.flex120GrossCents))
          .replaceAll('{savings}', savingsStr)
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{pct}', empPctStr);
      } else if (res.bestOption === 'standard') {
        banner.textContent = t.insightStandardFmt
          .replaceAll('{days}', daysStr)
          .replaceAll('{stdNet}', stdStr)
          .replaceAll('{stdGross}', fmt(res.standardAnnualGrossCents))
          .replaceAll('{savings}', savingsStr)
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{pct}', empPctStr);
      } else {
        banner.textContent = t.insightSingleFmt
          .replaceAll('{days}', daysStr)
          .replaceAll('{single}', singleStr)
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{savings}', savingsStr)
          .replaceAll('{beFlex80}', beFlex80Text);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal commute schedule unless explicitly opted in.
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const fmt = cents => fmtEurCents(cents, { lang });
      const winName = optionName(res.bestOption, t);
      const beFlex80Text = res.breakEvenFlex80VsSingle < 0
        ? t.kpiBreakEvenNone
        : fmtInt(res.breakEvenFlex80VsSingle, { lang });
      const summary = t.summaryTemplate
        .replaceAll('{days}', fmtInt(state.commuteDaysPerYear, { lang }))
        .replaceAll('{pct}', employerPctLabel(state.employerShareBps, lang))
        .replaceAll('{winner}', winName)
        .replaceAll('{savings}', fmt(res.savingsVsNextBestCents))
        .replaceAll('{flex80}', fmt(res.flex80TotalNetCents))
        .replaceAll('{flex120}', fmt(res.flex120TotalNetCents))
        .replaceAll('{standard}', fmt(res.standardNetCents))
        .replaceAll('{single}', fmt(res.singleTicketsTotalCents))
        .replaceAll('{beFlex80}', beFlex80Text);

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t, lang }) {
      const beRow = res.breakEvenFlex80VsSingle < 0
        ? [{ kind: 'text', value: t.csvBreakEvenFlex80 }, { kind: 'text', value: t.kpiBreakEvenNone }, { kind: 'text', value: 'days/yr' }]
        : [{ kind: 'text', value: t.csvBreakEvenFlex80 }, { kind: 'validated-number', minor: BigInt(res.breakEvenFlex80VsSingle), digits: 0 }, { kind: 'text', value: 'days/yr' }];
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvStandardGross }, { kind: 'validated-number', minor: BigInt(res.standardAnnualGrossCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvSingleReturn }, { kind: 'validated-number', minor: BigInt(res.singleReturnEffectiveCents), digits: 2 }, { kind: 'text', value: 'EUR' }],
        [{ kind: 'text', value: t.csvEmployerPct }, { kind: 'text', value: employerPctLabel(state.employerShareBps, lang) }, { kind: 'text', value: 'CCT 19/9' }],
        [{ kind: 'text', value: t.csvCommuteDays }, { kind: 'validated-number', minor: BigInt(state.commuteDaysPerYear), digits: 0 }, { kind: 'text', value: 'days/yr' }],
        [{ kind: 'text', value: t.csvFlex80Gross }, { kind: 'validated-number', minor: BigInt(res.flex80GrossCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvFlex80Net }, { kind: 'validated-number', minor: BigInt(res.flex80TotalNetCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvFlex120Gross }, { kind: 'validated-number', minor: BigInt(res.flex120GrossCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvFlex120Net }, { kind: 'validated-number', minor: BigInt(res.flex120TotalNetCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvStandardNet }, { kind: 'validated-number', minor: BigInt(res.standardNetCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvSingleTotal }, { kind: 'validated-number', minor: BigInt(res.singleTicketsTotalCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBestCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        beRow
      ];
    }
  });

  // Wire 1-tap FR -> NL -> EN -> FR topbar toggle via #language select
  const langToggleBtn = el('langToggleBtn');
  const langSelect = el('language');
  if (langToggleBtn && langSelect) {
    langToggleBtn.onclick = () => {
      const cur = workbench.getLang();
      const nextLang = cur === 'fr' ? 'nl' : (cur === 'nl' ? 'en' : 'fr');
      langSelect.value = nextLang;
      if (typeof langSelect.onchange === 'function') {
        langSelect.onchange();
      }
    };
  }

  // Wire 4 Belgium commuter preset buttons
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  // Wire 3 verified 2026 SNCB/NMBS distance-band chips
  for (const chip of document.querySelectorAll('[data-quick-dist]')) {
    chip.onclick = () => {
      const dist = QUICK_DISTANCES.find(x => x.key === chip.dataset.quickDist);
      if (!dist) return;
      const cur = workbench.getState();
      workbench.applyExternalState(
        {
          ...cur,
          routeMode: dist.key,
          standardAnnualCents: dist.standardAnnualCents,
          singleReturnCents: dist.singleReturnCents
        },
        { persist: true, pushToHistory: true, historyLabel: `dist-${dist.key}` }
      );
    };
  }

  // Wire 4 quick annual commute-day chips
  for (const chip of document.querySelectorAll('[data-quick-days]')) {
    chip.onclick = () => {
      const days = Number(chip.dataset.quickDays);
      if (!Number.isSafeInteger(days) || days < 0 || days > MAX_COMMUTE_DAYS) return;
      const cur = workbench.getState();
      workbench.applyExternalState(
        { ...cur, commuteDaysPerYear: days },
        { persist: true, pushToHistory: true, historyLabel: `days-${days}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = flexCalcMod;
}
})();
