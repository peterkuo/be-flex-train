# be-flex-train — 專案開工說明

- 本專案為比利時 `(A)` 類硬法規通勤試算器（`data-region="BE"`，三語 `[fr, nl, en]` UI，`v001 · Beta`）。
- 核心邏輯與參數單一來源在 `tools/calculator-kit/descriptor.json`，禁止手改編譯產物 `calc-descriptor.js` 與 `calc-kit.js`；修改後一律執行：
  `node C:\projects\webApp\webapp-kit\tools\upgrade-fleet.mjs --apps be-flex-train --rebuild-offline --verify --smoke`
- 必先閱讀 `docs/HANDOFF.md`、`docs/KNOWLEDGE.md` 與 `tools/test-profile.json`。
- 年度法規複核日：`2027-02-01`（`Europe/Brussels`），對應 SNCB/NMBS 年度調價日（2 月 1 日）。
