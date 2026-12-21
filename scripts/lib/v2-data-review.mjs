import {resolveV2File} from './v2-paths.mjs';
import fs from 'node:fs';
import {applySavedDesignPresence} from './apply-v2-design-review.mjs';
import crypto from 'node:crypto';
import path from 'node:path';
import ts from 'typescript';

// Saved-field review, separate from label presence. Never infer connection completion
// from a matching label or an editable sample. Paths are stable tracking keys.
const date='2026-12-04';
const program=ts.createProgram(['src/portfolio.ts','src/calculator.ts'],{strict:true,target:ts.ScriptTarget.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,module:ts.ModuleKind.ESNext,skipLibCheck:true});
const checker=program.getTypeChecker();
const lineOf=n=>({file:path.relative(process.cwd(),n.getSourceFile().fileName).replaceAll('\\','/'),line:n.getSourceFile().getLineAndCharacterOfPosition(n.getStart()).line+1});
function alias(file,name){const sf=program.getSourceFile(file);const n=sf?.statements.find(n=>ts.isTypeAliasDeclaration(n)&&n.name.text===name);if(!n)throw Error(`Missing type ${file}:${name}`);return checker.getTypeAtLocation(n);}
function leaves(type,path,optional=false,source=null,depth=0){
 const originalType=checker.typeToString(type),nullable=!!(type.flags&ts.TypeFlags.Union)&&type.types.some(t=>t.flags&ts.TypeFlags.Null);
 optional=optional||!!(type.flags&ts.TypeFlags.Union)&&type.types.some(t=>t.flags&ts.TypeFlags.Undefined);
 type=checker.getNonNullableType(type);
 if(depth>14)throw Error('Unexpected recursive saved type '+path);
 if(checker.isArrayType(type))return leaves(checker.getTypeArguments(type)[0],path+'[]',optional,source,depth+1);
 const members=type.isUnion()?type.types:[type];
 if(members.every(t=>t.flags&(ts.TypeFlags.StringLike|ts.TypeFlags.NumberLike|ts.TypeFlags.BooleanLike|ts.TypeFlags.Null|ts.TypeFlags.Undefined)))return [{path,type:originalType,nullable,optional,source}];
 const props=checker.getPropertiesOfType(type);
 const index=checker.getIndexTypeOfType(type,ts.IndexKind.String);
 if(index)return leaves(index,path+'.*',optional,source,depth+1);
 if(!props.length)throw Error('Unresolved saved type '+path+': '+originalType);
 return props.flatMap(p=>{const decl=p.valueDeclaration??p.declarations?.[0];return leaves(checker.getTypeOfSymbolAtLocation(p,decl??program.getSourceFile('src/calculator.ts')),path+'.'+p.name,optional||!!(p.flags&ts.SymbolFlags.Optional),decl?lineOf(decl):source,depth+1);});
}
const target=(route,file,label,readiness='adapter_required',note='')=>({route,file:resolveV2File('src/v2/'+file+'.tsx'),label,readiness,note});
const conditions=label=>target('/v2/conditions','ConditionsPage',label);
const costs=label=>target('/v2/conditions','CostDesignPages',label);
const depreciation=label=>target('/v2/depreciation','CostDesignPages',label);
const finance=label=>target('/v2/finance-conditions','DetailPages',label);
const assessment=label=>target('/v2/assessment','AssessmentPage',label);
const settings=label=>target('/v2/settings','CommonSettingsPage',label);
const scenario=label=>target('/v2/scenario-settings','ScenarioSettingsPage',label);
const maintenance=label=>target('/v2/maintenance','MaintenancePage',label);
const plan=label=>target('/v2/purchase-plan/property','PlanDetailPages',label);
const transfer=label=>target('/v2/purchase-plan/transfers','PrepaymentDesignPage',label);
const gap=(t,note)=>({...t,readiness:'ui_gap',note});
const preserve=(label,note)=>({route:null,file:null,label,readiness:'preserve_only',note});
const groups={
 railway:{label:'路線・駅マスター',scope:'全物件共通。路線IDと駅ID・順序を保持',store:'rei-portfolio-v2',source:'src/railwayCatalog.ts',phase:'data'},
 property:{label:'物件の基本情報・費用',scope:'物件IDごと',store:'rei-portfolio-v2',source:'src/portfolio.ts',phase:'data'},
 assessment:{label:'物件評価・長期資金計画の入力',scope:'物件IDごと',store:'rei-portfolio-v2',source:'src/propertyAssessment.ts',phase:'data'},
 maintenance:{label:'メンテ台数・保証・旧予定',scope:'物件IDごと（対象ID参照）',store:'rei-portfolio-v2',source:'src/repairWarranty.ts',phase:'data'},
 company:{label:'委託先共通条件',scope:'管理委託先IDごと',store:'rei-portfolio-v2',source:'src/management.ts',phase:'data'},
 fallback:{label:'委託先未設定時の共通融資',scope:'portfolio.finance。会社financeがあれば会社条件優先',store:'rei-portfolio-v2',source:'src/portfolio.ts',phase:'data'},
 profile:{label:'収入・税のプロフィール',scope:'全物件共通',store:'rei-profile-v1',source:'src/calculator.ts',phase:'data'},
 forecast:{label:'予測別の試算条件',scope:'物件ID×予測キー（旧はoptimistic/pessimistic）',store:'rei-portfolio-v2',source:'src/calculator.ts',phase:'data'},
 model:{label:'価格モデルの入力',scope:'物件ID×予測キー',store:'rei-portfolio-v2',source:'src/mansionExitSettings.ts',phase:'independent_calculation'},
 yield:{label:'旧④表面利回り試算の入力',scope:'旧の共通試算条件',store:'rei-projection-v1',source:'src/calculator.ts',phase:'independent_calculation'},
 common:{label:'全物件共通費用・NISA',scope:'全物件共通',store:'rei-portfolio-v2',source:'src/portfolio.ts',phase:'data'},
 master:{label:'メンテ対象マスター',scope:'全物件共通。対象IDを維持',store:'rei-portfolio-v2',source:'src/repairWarranty.ts',phase:'data'},
 purchase:{label:'購入計画の設定',scope:'購入計画IDごと。物件ID参照',store:'rei-portfolio-v2',source:'src/purchasePlan.ts',phase:'data'},
 identity:{label:'選択ID・旧互換・管理値',scope:'ルート／物件／計画のIDを保持',store:'rei-portfolio-v2',source:'src/portfolio.ts',phase:'data'},
};
const propertyLabels={name:'物件名 必須',propertyType:'物件種別 必須',unitCount:'総戸数／戸数（一棟全体）',groundFloors:'建物の地上階数 任意',grossFloorArea:'建築延床面積（建物全体）',url:'掲載元URL 任意',constructionYear:'建築年月 必須',constructionMonth:'建築年月 必須',nearestStation:'駅名 任意',railwayLine:'路線 任意',structure:'構造 必須',price:'購入価格 必須',rent:'月額家賃 必須',area:'専有面積 任意',layout:'間取り 任意',closing:'購入諸費用（取得税を除く）',acquisitionTax:'不動産取得税',otherCostDescription:'費用の内容',propertyTaxAnnual:'固定資産税・都市計画税（年額）'};
const financeLabels={down:'頭金',rate:'金利',years:'返済期間',vacancy:'空室率',financeClosing:'購入諸費用の借入組込',bankName:'紹介銀行名・融資プラン'};
function financeTarget(k){return k==='yearsMode'?gap(finance('返済期間の初期値'),'旧のdepreciation/manual方式の編集先がない。年数の整数入力とは別。未編集なら元の方式を保持し、年数を編集した場合だけmanualへ変える方針を接続時に実装。'):finance(financeLabels[k]??k);}
function propertyTarget(k){
 if(k.startsWith('managementFeePlan'))return k.endsWith('.id')?preserve(k,'管理費期間IDを維持する。'):target('/v2/purchase-conditions','ManagementFeePlanEditor','管理費の確定月額計画：'+k);
 if(['managementIncreaseRiskEnabled','reserveIncreaseRiskEnabled'].includes(k))return target('/v2/conditions /v2/purchase-conditions','CostIncreaseRiskFields',k==='managementIncreaseRiskEnabled'?'管理費の上昇リスクを計上する':'修繕積立金の上昇リスクを計上する');
 if(k.startsWith('purchaseTerms.'))return target('/v2/purchase-conditions','screens/48-purchase-conditions/PurchaseConditions48Page',({'purchaseTerms.date':'購入年月日','purchaseTerms.rate':'購入時の確定金利','purchaseTerms.initialCash':'購入時の初期自己負担合計','repairWarranty.startDate':'設備保証の加入年月日'})[k]);
 if(k==='vacancyRiskEnabled')return conditions('空室リスクを計上する');
 if(k.startsWith('reserveContributionPlan'))return k.endsWith('.id')?preserve(k,'期間IDを維持する。'):target('/v2/purchase-conditions','ReserveContributionPlanEditor','修繕積立金の期間計画：'+k);
 if(k==='buildingAllocationMode')return target('/v2/conditions /v2/depreciation','LandAllocationEditor','建物割合の指定方法');
 if(k==='assessment.funding.works[].id')return preserve('工事予定ID','追加・削除時の参照ID。利用者の直接編集対象ではなく、既存IDと順序を保持する。');
 if(k==='assessment.stationMinutes')return {...conditions('駅から徒歩 任意'),note:'旧保存先はfacts.assessment.stationMinutes。facts直下にstationMinutesを新設して二重管理しない。'};
 if(k.startsWith('assessment.'))return assessment(k.replace('assessment.',''));
 if(/repairEvents\[\]\.(id|expense|savingStart)$/.test(k))return preserve(k,'旧予定のID・経費属性・積立開始月は利用者向けの追加入力ではない。予定名・年月金額を更新するときも元の属性を保持。故障実費と旧積立予定の扱いを混同しない。');
 if(k.startsWith('repairEvents'))return target('/v2/maintenance','LegacyMaintenance','旧メンテ予定（互換設定）：'+k);
 if(k.startsWith('repairUnits'))return maintenance('対象別の台数・箇所数');
 if(k.startsWith('repairEnrollment.'))return target('/v2/maintenance /v2/purchase-conditions','common/forms/PropertyWarrantyEnrollmentFields',k.endsWith('enabled')?'設備保証への加入':'設備保証の加入年月日');
 if(k.startsWith('repairWarranty'))return preserve('旧物件別保証（保存値のみ）：'+k,'計算と編集は会社equipmentWarranty・物件repairEnrollmentへ分離。新しい加入設定がない場合だけ旧enabled/startDateを読み取る。旧amount/period/coverageは計算に使わず、会社画面の参照表で保持する。');
 if(k.startsWith('renewalTerms'))return target('/v2/renewal-costs','CostDesignPages',({mode:'指定方法',amount:'更新料（固定金額／新家賃の月数）',intervalMonths:'更新間隔（保存する月数）'})[k.split('.').at(-1)]);
 if(k.startsWith('insuranceBilling'))return costs('火災・地震保険：'+k.split('.').at(-1));
 if(['siteArea','landShareNumerator','landShareDenominator','buildingConsumptionTax','landUnitPrice','buildingRatio'].includes(k))return target('/v2/conditions /v2/depreciation','LandAllocationEditor',({siteArea:'敷地面積（建物全体）',landShareNumerator:'共有持分（分子）',landShareDenominator:'共有持分（分母）',buildingConsumptionTax:'建物の消費税額',landUnitPrice:'土地の平均単価',buildingRatio:'販売価格のうち建物割合（手入力時）'})[k]);
 if(['statutoryLife','acquisitionYear','depreciationMode','depreciation','reserveDeductible'].includes(k))return depreciation(({statutoryLife:'法定耐用年数（その他の構造用・物件情報を参照）',acquisitionYear:'取得・賃貸開始日（年）',depreciationMode:'償却費の指定方法',depreciation:'年間減価償却費',reserveDeductible:'修繕積立金の経費算入'})[k]);
 if(k==='acquisitionMonth'||k==='acquisitionDay')return depreciation(k==='acquisitionMonth'?'取得・賃貸開始日（月）':'取得・賃貸開始日（日）');
 if(k==='mansionRegion')return conditions('購入地域 必須');
 if(k==='scale')return gap(conditions('建物全体の規模（旧の比較区分）'),'旧の手動区分を変更する選択欄がない。登録区分を参照表示し、面積・戸数からの自動区分で保存値を上書きしない。区分編集は課題対応後。');
 if(['buildingAge','mansionPurchaseAge'].includes(k))return preserve(k,'旧互換値。建築年月からの自動表示で上書きしない。現在のモデルはmansionPurchaseAgeを直接参照しない。');
 if(k.startsWith('costs.'))return preserve('月額費用の上書き値 '+k,'既知キーは具体キーで別行に照合。未知キーも削除しない。null／未登録は概算値、０は実額０円。');
 return propertyLabels[k]?(['otherCostDescription','propertyTaxAnnual'].includes(k)?costs(propertyLabels[k]):conditions(propertyLabels[k])):null;
}
function forecastTarget(k){
 if(k.startsWith('mansionExit.'))return target('/v2/sale-reference','SaleReferencePage',k);
 if(k.startsWith('rentPeriods'))return target('/v2/scenario-settings','ScheduleEditor','家賃期間行：'+k);
 if(k.startsWith('ratePeriods'))return target('/v2/scenario-settings','ScheduleEditor','金利期間行：'+k);
 if(k.startsWith('inflationPeriods')||['managementInflation','reserveInflation','nisaReturn'].includes(k))return preserve(k,'旧予測内の共通値。現在はportfolio.inflation／nisaReturnを優先。正規化の移行順序を再利用し、物件予測の保存で共通値を巻き戻さない。');
 if(k==='saleAfterMonths')return gap(scenario('個別物件の売却時期'),'新24は試算期間と売却割合を編集するが、旧の売却月数を独立して保持・編集する専用欄はない。購入計画の売却年月とは別。試算期間から暗黙に上書きしない。');
 if(k==='saleCosts')return gap(scenario('個別物件の売却諸費用'),'旧予測の売却諸費用（万円）に相当する編集先を確認できない。売却手取りの結果表示で代替しない。');
 if(k==='targetGrossYield')return preserve('予測内の旧目標表面利回り','現在の旧④はrei-projection-v1.targetGrossYieldを使う。予測内の同名値は互換保持し、共通値へ勝手に上書きしない。実際の旧④入力はprojection.targetGrossYield行で管理する。');
 if(['rentGrowth','rentGrowthMode','rentGrowthAmount','rateEvery','rateStep'].includes(k))return target('/v2/scenario-settings','ScheduleEditor',k,'adapter_required','旧の単一変動条件を期間行へ表示するためrentPeriodsFor／ratePeriodsForの移行規則を利用。未編集値を保持し、単位千円／円、金利の年／月間隔を変換。');
 return scenario(({horizon:'試算期間',startYear:'試算開始年',salePriceRatio:'想定売却価格（購入価格に対する割合）'})[k]??k);
}
function purchaseTarget(k){
 if(k.startsWith('plan.prepayments')){const key=k.split('.').at(-1);if(key==='id')return preserve('繰上返済設定ID','追加／削除後もIDと実行順を保持する。');return transfer('繰上返済：'+key);}
 if(k==='plan.items[].downPayment')return preserve('旧downPayment','normalizedPurchasePlansが旧値を除去する。initialCashと同一値として自動転記しない。');
 if(k==='id')return preserve('購入計画ID','プランの選択・複製・削除で参照整合性を維持。');
 if(k==='name')return target('/v2/purchase-plan/plans','PlanDetailPages','プラン名');
 if(k==='plan.forecast')return target('/v2/purchase-plan','PurchasePlanPage','使用する予測','adapter_required','旧はoptimistic/pessimisticの２値。新の標準は旧型で保存不可。標準を別キーへ黙って置換しない。');
 const key=k.split('.').at(-1);return plan(({propertyId:'購入する物件',year:'購入年月／売却年月',month:'購入年月／売却年月',initialCash:'初期自己負担（1件目も編集可）',rateAdjustment:'金利優遇（元の金利から差引）',buildingAtPurchase:'参照方法'})[key]??k);
}
function contractTarget(group,k){
 if(group==='railway')return target('/v2/settings','RailwaySettings','路線・駅：'+k);
 if(group==='yield')return gap(target('/v2/sale-basis','CalculationPages','目標表面利回り'),'実保存先はrei-projection-v1.targetGrossYield。旧④独立ツールの入力画面がない。新の参考価格は代替ではなく、独立ツールのUI課題対応後に表示・更新する。');
 if(group==='property'||group==='assessment'||group==='maintenance')return propertyTarget(k);
 if(group==='company'){
  if(k.startsWith('equipmentWarranty.'))return target('/v2/companies/edit','CostDesignPages','会社の設備保証：'+k);
  if(k==='id')return preserve('管理委託先ID','同じ会社名でもIDで紐付ける。名称変更で物件の所属を変えない。');
  if(k==='name')return target('/v2/companies/edit','SettingsPages','管理会社名 必須');
  if(k.startsWith('finance.'))return financeTarget(k.slice(8));
  return target('/v2/companies/edit','CostDesignPages',({name:'管理会社名 必須',managementMode:'管理委託費の方式',managementRate:'月額賃料に対する割合',managementMonthly:'登録済み固定金額',renewalOwnerPercent:'更新料のオーナー受取割合',memo:'会社ごとのメモ'})[k]??'会社共通費用：'+k);
 }
 if(group==='fallback')return {...financeTarget(k),note:'会社未設定時のportfolio.financeへ保存する必要あり。新15は会社共通の説明が中心。会社ありとなしで更新先を分岐する。'+(financeTarget(k).note||'')};
 if(group==='profile'){
  if(['saved','deductions','residentDeductions'].includes(k))return preserve(k,k==='saved'?'プロフィール確認済みフラグ。保存操作に合わせて維持。':'旧の合計控除。normalizeProfileで未分類を引き継ぐ。新の明細合計で消さない。');
  return settings(k.startsWith('deductionItems.')?'所得税／住民税の控除：'+k:({birthYear:'生まれ年',salary:'給与年収（額面）',sideRevenue:'副業の年間売上',sideCosts:'副業の年間経費',withheld:'源泉徴収税額（所得税）'})[k]??k);
 }
 if(group==='forecast'||group==='model')return forecastTarget(k);
 if(group==='master')return k==='id'?preserve('メンテ対象ID','全物件の台数・保証対象の参照ID。利用者の直接編集対象にせず保持する。'):target('/v2/settings/maintenance-master','MaintenanceMasterPage','共通対象：'+k);
 if(group==='common')return k==='nisaReturn'?settings('NISAの想定利回り'):target('/v2/settings','ScheduleEditor','全物件共通費用：'+k);
 if(group==='purchase')return purchaseTarget(k);
 if(group==='identity'&&k==='selectedId')return target('/v2/compare','ComparePage','物件名リンクから選択','adapter_required','現状は固定物件名と共通URL。IDを選択状態またはURLへ渡し、サイドバー・各ページ・再読込で同じ物件を参照する。');
 if(group==='identity'&&k==='selectedPurchasePlanId')return target('/v2/purchase-plan','PurchasePlanPage','購入プラン');
 if(group==='identity'&&k==='selectedForecast')return scenario('編集中の予測');
 if(group==='identity'&&k==='managementCompanyId')return {...finance('選択中の管理会社'),note:'保存データ接続時に未設定と旧参照を区別する候補を補完。null／undefined／会社IDを区別し、会社名ではなくIDで保存する。'};
 return preserve(k,'選択ID・旧形式・バージョンは画面の入力項目ではない。旧正規化と参照IDを保持し、新規保存で落とさない。');
}
function unit(group,k){
 if(group==='company'&&k==='equipmentWarranty.amount')return '円（periodで月額／年額）';
 if(group==='company'&&k==='equipmentWarranty.coverage[].limit')return '円／１台・１故障';
 if(group==='company'&&k==='equipmentWarranty.provided')return 'boolean（会社の提供有無）';
 if(k==='purchaseTerms.date'||k==='repairWarranty.startDate'||k==='repairEnrollment.startDate')return '年月日（YYYY-MM-DD）';
 if(k.startsWith('managementFeePlan')&&/Month$/.test(k))return '年月（YYYY-MM、終了nullは終了未定）';
 if(k==='managementFeePlan.periods[].monthlyAmount')return '円／月';
 if(k==='purchaseTerms.rate')return '％／年';
 if(k==='purchaseTerms.initialCash')return '円保存（画面は万円）';
 if(k==='targetGrossYield')return '％';
 if(group==='profile'&&k==='birthYear')return '西暦年';
 if(group==='profile'&&k==='saved')return 'boolean（確認済み）';
 if(group==='company'&&['brokerage','advertising','photography','renewal','guarantee','cleaning','restoration'].includes(k))return '円／１回（募集・撮影・更新・契約・退去の区分はcompanyFeeFields参照）';
 if(group==='company'&&k==='accountant')return '円／年';
 if(group==='company'&&k==='managementMonthly')return '円／月';
 if(['rentGrowthAmount','rentGrowth'].includes(k)||/rentPeriods\[\]\.value$/.test(k))return k==='rentGrowthAmount'?'円／月額家賃の改定幅（新UIの千円から×1000）':k==='rentGrowth'?'％／家賃改定（２年ごと）':'mode=percentなら％、amountなら円（新UI千円から×1000）';
 if(k==='nisaReturn')return '％／年';
 if(k==='landUnitPrice')return '円／㎡';
 if(k==='buildingConsumptionTax')return '円';
 if(['area','siteArea','grossFloorArea'].includes(k))return '㎡';
 if(/landShare(Numerator|Denominator)/.test(k))return '持分の分子／分母（小数可）';
 if(k==='assessment.stationMinutes')return '分（０～240）';
 if(k==='saleAfterMonths')return '試算開始からの月数（売却月を含む）';
 if(k==='rateEvery')return '年（期間行のintervalMonthsは月）';
 if(/(constructionYear|acquisitionYear|startYear|endYear|\.year|endYear|baseYear)$/.test(k))return '西暦年（nullの終了年は終了なし）';
 if(/(constructionMonth|acquisitionMonth|\.month|endMonth)$/.test(k))return '月（１～12）';
 if(/intervalMonths/.test(k))return '月数';
 if(/(horizon|\.years|firstAge|\.interval)$/.test(k)||k==='years')return '年数（周期０は初回のみ）';
 if(group==='profile'&&['deductions','residentDeductions'].includes(k))return '万円／年（旧合計。控除明細の円とは別）';
 if(/(Id|\.id)$|(^|\.)(name|url|memo|notes|evidence|checkedOn|nearestStation|layout)$/.test(k))return 'ID／文字列／日付（型参照）';
 if(group==='profile')return /salary|sideRevenue|sideCosts/.test(k)?'万円／年':'円／年（生まれ年は西暦）';
 if(/initialCash|downPayment/.test(k))return '円（新UIが万円なら×10000／÷10000）';
 if(/prepayments.*amount/.test(k))return '円またはnull（新UI万円との変換。nullは全額、0は0円）';
 if(['price','closing','acquisitionTax'].includes(k)||(['company','fallback'].includes(group)&&/(^|\.)down$/.test(k))||k==='saleCosts')return '万円';
 if(k==='renewalTerms.amount')return 'mode=monthsなら月数、fixedなら円';
 if(/mansionExit\.(marketGrowth|demandElasticity|scenarioShifts)/.test(k))return '率は小数、弾力性は倍率（UIの％との変換が必要）';
 if(/amount|Cost|balance|Contribution|\.depreciation$/.test(k))return '円（元型・入力ラベルも照合）';
 if(k==='depreciation'||k==='rent'||k==='propertyTaxAnnual'||k.startsWith('costs.'))return k==='propertyTaxAnnual'?'円／年':'円（家賃・costsは月額、償却は年額）';
 if(/Rate|rate|Percent|percent|Growth|Inflation|vacancy|Ratio|increase|costInflation|rateStep|step/.test(k))return '％／ポイント（変動方式amountは円、元型の契約を参照）';
 return '元型の値／列挙値（年月・間隔・面積・台数は下記変換規則を参照）';
}
function task(status='not_started'){return {status,evidence:[],verifiedAt:null,note:''};}
function carry(old,key,defaults){return {...defaults,...old?.[key]};}
export function buildDataReview(previous={}){
 const data=[];
 function add(group,type,path,filter=()=>true,rootSource={file:groups[group].source,line:1}){for(const l of leaves(type,path,false,rootSource).filter(filter)){
  const k=l.path===path?path.split('.').at(-1):l.path.slice(path.length+1),actualGroup=group==='property'?(k.startsWith('assessment.')?'assessment':/^(repairEvents|repairWarranty|repairEnrollment|repairUnits)/.test(k)?'maintenance':'property'):group==='forecast'&&k.startsWith('mansionExit.')?'model':group;
  const ui=contractTarget(actualGroup,k);if(!ui)throw Error('Unreviewed saved field '+l.path);
  const files={railway:'SharedDataPages',property:'PropertyDataPage',assessment:'AssessmentDataPage',maintenance:'MaintenanceDataPage',company:'SharedDataPages',fallback:'SharedDataPages',profile:'SharedDataPages',common:'SharedDataPages',master:'MaintenanceDataPage',forecast:'ForecastDataPage',model:'ForecastDataPage',purchase:'PurchaseDataPage',identity:k==='selectedId'?'DataContext':k==='selectedPurchasePlanId'?'PurchaseDataPage':k==='selectedForecast'?'ForecastDataPage':'SharedDataPages'};
  if(ui.file&&k!=='targetGrossYield'&&!k.startsWith('purchaseTerms.')&&!k.startsWith('repairEnrollment.'))ui.file='src/v2/data/'+files[actualGroup]+'.tsx';
  if(actualGroup==='company'&&k.startsWith('equipmentWarranty.'))ui.file='src/CompanyEquipmentWarrantyEditor.tsx';
  data.push({...l,key:l.path,group:actualGroup,...groups[actualGroup],...(k==='targetGrossYield'?{phase:'independent_calculation'}:{}),source:l.source,savedUnit:unit(actualGroup,k),ui});
 }}
 add('property',alias('src/calculator.ts','Property'),'portfolio.properties[].facts',l=>!/^portfolio\.properties\[\]\.facts\.(down|rate|years|vacancy|financeClosing|managementCompany|repairTargets)(\.|\[|$)/.test(l.path));
 add('company',alias('src/management.ts','ManagementCompany'),'portfolio.managementCompanies[]');
 add('fallback',alias('src/management.ts','CompanyFinance'),'portfolio.finance');
 add('profile',alias('src/calculator.ts','Profile'),'profile');
 add('forecast',alias('src/calculator.ts','ProjectionSettings'),'portfolio.properties[].forecasts.{forecast}');
 const yieldSymbol=alias('src/calculator.ts','ProjectionSettings').getProperty('targetGrossYield');
 add('yield',checker.getTypeOfSymbolAtLocation(yieldSymbol,yieldSymbol.valueDeclaration),'projection.targetGrossYield',undefined,lineOf(yieldSymbol.valueDeclaration));
 add('master',alias('src/repairWarranty.ts','RepairTarget'),'portfolio.repairTargets[]');
 add('purchase',alias('src/purchasePlan.ts','NamedPurchasePlan'),'portfolio.purchasePlans[]');
 add('railway',alias('src/railwayCatalog.ts','RailwayLine'),'portfolio.railwayCatalog[]');
 const portfolio=alias('src/portfolio.ts','Portfolio');
 for(const name of ['inflation','nisaReturn','version','selectedId','selectedManagementCompanyId','selectedPurchasePlanId']){
  const s=portfolio.getProperty(name),decl=s.valueDeclaration;add(['inflation','nisaReturn'].includes(name)?'common':'identity',checker.getTypeOfSymbolAtLocation(s,decl),'portfolio.'+name,undefined,lineOf(decl));
 }
 // Cross-references are persisted independently of Property and NamedPurchasePlan.
 for(const name of ['id','managementCompanyId','selectedForecast']){
  const s=alias('src/portfolio.ts','RegisteredProperty').getProperty(name),decl=s.valueDeclaration;
  add('identity',checker.getTypeOfSymbolAtLocation(s,decl),'portfolio.properties[].'+name,undefined,lineOf(decl));
 }
 // A primitive root has an empty relative path; replace generic label with path.
 for(const d of data){if(!d.ui.label)d.ui.label=d.path;}
 // Record keys with named consumers are separate from the wildcard (unknown keys retained).
 const wildcard=data.find(d=>d.path.endsWith('.facts.costs.*'));
 const costLabels={management:'管理組合への管理費',reserve:'管理組合への修繕積立金',insurance:'保険料の旧月額上書き',tax:'固定資産税の旧月額上書き',other:'その他の費用',agency:'委託先未設定時の管理委託費',accountant:'委託先未設定時の税理士費用',repair:'旧メンテ積立上書き',warranty:'旧保証料上書き'};
 for(const [key,label] of Object.entries(costLabels)){
  let ui=key==='management'||key==='reserve'?conditions(label):costs(label);
  if(['insurance','tax'].includes(key))ui.note='旧の月額上書きを新のinsuranceBilling／propertyTaxAnnualの入力と重複させない。未登録・null・０を保持し、未編集で新形式へ強制変換しない。';
  if(['agency','accountant'].includes(key))ui=gap(finance(label),'会社未設定時の物件別月額上書き。会社共通料金とは保存先が違い、同等の編集欄がない。会社設定へ勝手に移さず既存値を保持。');
  if(['repair','warranty'].includes(key))ui=preserve(label,'現在のoperatingCostsはrepairを０、warrantyをrepairWarranty由来で扱う。旧の上書き値を新入力として復活させない。');
  data.push({...wildcard,path:wildcard.path.replace('*',key),key:wildcard.path.replace('*',key),ui});
 }
 const old=new Map((previous.dataFields??[]).map(d=>[d.key,d]));
 for(const d of data){const p=old.get(d.key);if(d.group==='property'&&d.ui.file)d.ui.file='src/v2/common/forms/PropertyDataPage.tsx';if(d.group==='property'&&/costs\.(agency|accountant)$/.test(d.key))d.ui.file='src/v2/common/forms/SharedDataPages.tsx';d.tracking={display:carry(p?.tracking,'display',task(d.ui.readiness==='preserve_only'?'not_applicable':'not_started')),update:carry(p?.tracking,'update',task(d.ui.readiness==='preserve_only'?'not_applicable':'not_started')),preservation:carry(p?.tracking,'preservation',task()),calculation:carry(p?.tracking,'calculation',task('deferred'))};}
 applySavedDesignPresence(data);
 for(const d of data)if(/\.facts\.(managementFeePlan|managementIncreaseRiskEnabled|reserveIncreaseRiskEnabled)/.test(d.key)&&d.ui.file)d.ui.file=d.key.includes('managementFeePlan')?'src/ManagementFeePlanEditor.tsx':'src/CostIncreaseRiskFields.tsx';
 const newFields=[
  {key:'new.standardForecast',reference:'A01',label:'標準予測と購入計画の標準選択',route:'/v2/scenario-settings /v2/purchase-plan',decision:'旧ForecastKeyと購入計画は２値。標準を保存する方式は未実装。楽観／悲観へ置換しない。変動を適用しない計算は次工程。'},
  {key:'new.unitFloor',reference:'A15',label:'所在階（購入住戸）',route:'/v2/conditions',decision:'groundFloorsは建物の地上階数。所在階の旧保存キーはない。別の任意キーとして型・保存・旧データ未登録を設計する。'},
  {key:'new.buildingAllocationMode',reference:'A16',label:'建物割合の明示的な自動／手入力',route:'/v2/conditions /v2/depreciation',decision:'2026-12-01接続済み。任意buildingAllocationModeを保存。未登録／autoは旧優先順位、manualだけ手入力割合を優先。非適用の割合・税額・土地情報も保持。'},
  {key:'new.documentFile',reference:'A03',label:'添付書類の実ファイル・ファイル名・差替え',route:'/v2/document-preview',decision:'旧の書類確認状態には実ファイルの保存先がない。保存方式・容量・物件と書類種別の対応を決めるまで保留。架空のファイルを保存データとして表示しない。'},
  {key:'new.documentCheckedOn',reference:'A04',label:'書類ごとの確認日',route:'/v2/document-preview',decision:'旧のassessment.checkedOnは評価全体の確認日。書類ごとの値へコピーせず、個別日付の保存モデルを決めてから接続する。'},
  {key:'new.documentNote',reference:'A05',label:'書類ごとの確認メモ',route:'/v2/document-preview',decision:'旧の資料根拠や購入判断メモと別の保存値。各書類への紐付けと保存モデルを決めてから接続する。'},
  {key:'new.planUpdatedAt',reference:'A11',label:'購入計画の更新日時',route:'/v2/purchase-plan/plans',decision:'旧の購入計画に更新日時はない。自動記録の保存仕様を決めてから接続する。過去の日時を捏造せず、手入力項目にも置き換えない。'},
  {key:'new.planHistory',reference:'A12',label:'購入計画の変更履歴',route:'/v2/purchase-plan/history',decision:'旧の計画に履歴は保存されていない。履歴の記録時点・対象・差分・容量を決めてから接続する。現在値から過去の操作を生成しない。'},
 ].map(n=>({...n,tracking:previous.newFields?.find(p=>p.key===n.key)?.tracking??{display:{...task('blocked'),note:n.decision},update:{...task('blocked'),note:n.decision},calculation:task('deferred')}}));
 for(const d of data)if(d.ui.file)d.ui.file=resolveV2File(d.ui.file);
 return {schemaVersion:2,date,scope:'saved data display/update readiness; UI presence and calculation completion are separate',statusDefinitions:{not_started:'未着手',in_progress:'対応中',blocked:'要確認・保留',done:'対応完了（根拠と検証日が必須）',deferred:'後工程',not_applicable:'対象外'},phaseDefinitions:{data:'先行：保存データの表示・更新・保持',independent_calculation:'独立計算の入力接続（基本データとは別単位）',simulation_results:'後工程：シミュレーション計算・結果表示',actions:'データ操作・出力'},reviewPolicy:'ui.readinessは入力枠の確認のみ。not_startedは実データ未接続。doneにはevidenceとverifiedAtを記載する。再生成はkeyごとにtrackingを保持する。削除したキーはretiredDataFieldsへ退避。',dataGroups:groups,dataFields:data,newFields,legacySources:[{path:'portfolio.properties[].projection',canonical:'portfolio.properties[].forecasts.{forecast}',rule:'旧単一予測。normalizePortfolio／forecastsForの補完規則を再利用。予測なし・選択なしを新UIのサンプルで埋めない。'},{path:'portfolio.purchasePlan',canonical:'portfolio.purchasePlans[].plan',rule:'normalizedPurchasePlans／storePurchasePlansで旧単一計画と選択計画の写しを同期。二重に編集しない。'},{path:'rei-projection-v1',canonical:'commonProjection／portfolio.inflation／portfolio.nisaReturn／各物件予測',rule:'Simulator.tsxの初期化・commonInflation・withoutInflationに従う。全キーを各物件に一律コピーしない。targetGrossYieldは旧独立ツールの条件として保持。'},{path:'rei-property-v1',canonical:'portfolio.properties[].facts / portfolio.finance',rule:'normalizePortfolioの移行経路を維持。旧融資値と物件固有値を分離。'}],retiredDataFields:[...(previous.retiredDataFields??[]),...(previous.dataFields??[]).filter(d=>!data.some(n=>n.key===d.key))]};
}
const inputs=new Set(['BuildingAllocationFields.tsx','BuildingDetails.tsx','BuildingSizeFields.tsx','CompanyFinanceEditor.tsx','CostInflationEditor.tsx','DeductionEditor.tsx','MansionPropertyFields.tsx','PlanPrepaymentEditor.tsx','RenewalFields.tsx','RentScheduleEditor.tsx','RepairPlanEditor.tsx','RepairTargetPlanEditor.tsx','RepairWarrantyEditor.tsx','PropertyAssessmentEditor.tsx','ManagementCompanies.tsx','ManagementCompanyEditor.tsx','ProfileEditor.tsx','management.ts','propertyAssessment.ts','calculator.ts']);
export function enrichRows(rows,previous={}){
 const before=new Map((previous.rows??[]).map(r=>[r.key??r.file+'|'+r.label,r]));
 let max=Math.max(0,...(previous.rows??[]).map(r=>Number(r.id.slice(1))));
 return rows.map(r=>{
  const key=r.file+'|'+r.label,p=before.get(key),f=r.file.split('/').at(-1);
  let phase='simulation_results';
  if(inputs.has(f)||f==='Projection.tsx'&&!/比較|収支|税効果/.test(r.label)||f==='Simulator.tsx'&&/給与年収|生まれ年|源泉徴収|副業|費用の内容|年間減価償却費|必要経費の要件|建物全体の規模/.test(r.label))phase='data';
  if(/GrossYield|LoanSale|MansionExitReference|MansionProperty/.test(f))phase='independent_calculation';
  if(r.kind==='明細・列'&&!['PropertyList.tsx','calculator.ts','management.ts','propertyAssessment.ts'].includes(f))phase='simulation_results';
  if(f==='BuildingDetails.tsx'&&/構造の法定|経過期間|取得後の償却|残り償却|償却終了|建物取得価額|初年度（年）/.test(r.label))phase='simulation_results';
  if(f==='Projection.tsx'&&/減価償却累計|取得費|課税譲渡|所得税|NISA運用利益|通常年|グラフ|総損益に表示|税効果/.test(r.label))phase='simulation_results';
  if(/CopyButton|PdfExport|PurchasePlanToolbar|PropertyPicker/.test(f)||f==='Simulator.tsx'&&/書き出す|読み込む/.test(r.label))phase='actions';
  // List raw data and derived results are different even within the same table.
  if(f==='PropertyList.tsx'&&/^(物件名|物件種別／戸数|委託先|価格|家賃|ローン・空室率|掲載元を開く|削除)$/.test(r.label))phase='data';
  const display=task(),update=task(phase==='data'||phase==='independent_calculation'?'not_started':'not_applicable');
  const note=phase==='data'&&p?.tracking?.update?.status==='done'?'保存済みデータの表示・編集・保存・再読込を接続。保存先・単位・共有範囲はdataFieldsを参照。計算は後工程。':r.note;
  return {...r,note,id:p?.id??`F${String(++max).padStart(3,'0')}`,key,phase,tracking:{display:carry(p?.tracking,'display',display),update:carry(p?.tracking,'update',update),calculation:carry(p?.tracking,'calculation',task('deferred'))}};
 });
}
export function reviewHash(){return crypto.createHash('sha256').update(fs.readFileSync('scripts/lib/v2-data-review.mjs')).digest('hex');}
