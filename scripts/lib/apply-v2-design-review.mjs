import fs from 'node:fs';
export function applyDesignPresenceReview(rows){
 const review=JSON.parse(fs.readFileSync('doc/v2-design-presence-review.json','utf8')),byKey=new Map(review.corrections.map(r=>[r.key,r]));
 for(const row of rows){const r=byKey.get(row.key);if(!r)continue;for(const p of r.evidence)if(!fs.existsSync(p))throw Error('Design review evidence missing: '+p);row.designReview={date:review.date,previousStatus:row.designReview?.previousStatus??row.status,previousNote:row.designReview?.previousNote??row.note,presence:'present',basis:r.evidence,scope:'UI presence only; tracking and screenConnections are unchanged'};for(const k of ['status','routes','place','note'])row[k]=r[k];}
 return rows;
}
export function applySavedDesignPresence(data){
 for(const d of data){if(/^portfolio\.properties\[\]\.forecasts\.\{forecast\}\.(saleCosts|saleAfterMonths)$/.test(d.key)){d.ui={...d.ui,readiness:'adapter_required',route:'/v2/scenario-settings',file:'src/v2/screens/24-scenario-settings/Forecast24DataPage.tsx',note:'修正版24に売却年月・諸費用の入力が存在し、通常の表示・更新も接続済み。過去のUI不足判定へ戻さない。'};continue;}const scale=d.key==='portfolio.properties[].facts.scale',finance=d.key.endsWith('finance.yearsMode'),cost=/facts\.costs\.(agency|accountant)$/.test(d.key);if(!scale&&!finance&&!cost)continue;d.ui={...d.ui,readiness:'connection_gap',designPresence:'present',designFile:scale?'src/v2/screens/02-property-conditions/PropertyConditionsDesign.tsx':'src/v2/common/finance/FinanceConditionsDesign.tsx',note:scale?'修正版02に自動／指定・比較区分のUIが存在。通常の方式・区分編集接続が保留。Figmaへの再追加不要。':finance?'修正版13/15に償却残期間から自動／手動指定の選択UIが存在。通常の方式保存・自動算出は保留。Figmaへの再追加不要。':'修正版13/15の会社未設定状態に物件別管理委託費・税理士費用の概算／実額UIが存在。通常の編集接続が保留。会社共通料金へ移さない。'};}
 return data;
}
