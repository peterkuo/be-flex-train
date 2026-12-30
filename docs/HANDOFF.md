# be-flex-train — 交接文件（HANDOFF）

- **版本**：`v003 · Beta`
- **地區分類**：`(A)` 類比利時限定（`data-region="BE"`，法／荷／英三語 `[fr, nl, en]` UI ＋ 18 語 `tools/directory-names.json`）
- **法規規格書**：[docs/LAW-SPEC.md](./LAW-SPEC.md)（`R0-VERIFIED`，2027-01-01 核實）
- **測試矩陣**：[tools/test-profile.json](../tools/test-profile.json)（`status: "confirmed"`, `v003`）
- **發布狀態**：已發布至 `origin/main`（`https://github.com/peterkuo/be-flex-train.git`），並完成 `R0-VERIFIED` 法規補證、calculator-kit 升級重編與獨立唯讀評審團 2.2 驗收。

## 官方依據（2026-02-01 生效，reviewDue 2027-02-01）
- **SNCB / NMBS 2026-02-01 官方 2 等車廂成人尖峰票價表（不含 Train+）**（`belgiantrain.be` / `nmbs.be` / `sncb.be`，+2.60%，最高計費距離上限由 150 km 下調至 120 km）：
  - **30 km**：Standard Annual €1,456（CCT 19/9 法定補助 €1,026）、Flex 80 €902（CCT €636）、Flex 120 €1,194（CCT €842）、單程來回 €13.00。
  - **50 km**：Standard Annual €2,042（CCT 19/9 法定補助 €1,440）、Flex 80 €1,266（CCT €893）、Flex 120 €1,674（CCT €1,181）、單程來回 €19.80。
  - **120 km 上限**：Standard Annual €3,461（CCT 19/9 法定補助 €2,441）、Flex 80 €2,146（CCT €1,513）、Flex 120 €2,838（CCT €2,002）、單程來回 €42.60。
- **自訂路線與模型假設**：非上述三組官方距離時，`routeMode` 自動切換為 `custom`，並明確標示 62% / 82% 與 70.48% 為參考近似值。超出 80/120 天加計全額單程來回票屬建模假設（SNCB 亦允許配額用盡後重購新 Flex）；單程來回票假設未獲補助（請依各產業／公司團體協約確認）；80/20 第三方代付（80% 雇主 + 20% 聯邦政府）始免自付額。

## 核心架構與品質防護
- 單一來源計算核心：`tools/calculator-kit/descriptor.json` 經 `upgrade-fleet.mjs` 編譯至 `calc-descriptor.js` 與 `calc-kit.js`，全精確 `BigInt` 歐分（`HALF_UP` / `CEIL`）。
- 若 Flex 80 自付額高於 80 趟單程來回票，回本天數輸出 `-1`（介面顯示 `None (> 80 d)` / `Aucun (> 80 j)` / `Geen (> 80 d)`）。
- 14 筆獨立手算 Oracle（含官方三距離精確表與不可達回本邊界案例）＋ 8 項 R230 探針（`tools/oracles/index.json`）。
- 預設拒絕分享隱私（`privacy.share: "none"`），`derivedOutputIds` 涵蓋全部結果欄位與 `traceRuleVal`。
