export type CheckStatus = 'unknown'|'good'|'partial'|'issue'|'na';
export type Review = {status:CheckStatus;note?:string};
export type Presence = 'unknown'|'yes'|'some'|'no';
export type FundingWork = {id:string;name:string;year:number;month:number;amount:number};
export type PropertyAssessment = {
  lifecycle?:'new'|'existing';
  checks?:Record<string,Review>;
  documents?:Record<string,string>;
  risks?:Record<string,Review>;
  amenities?:Record<string,Presence>;
  drivers?:Record<string,{presence:Presence;budgeted:boolean}>;
  funding?:{basis:'building'|'property';startYear:number;years:number;balance?:number;annualContribution?:number;increase:number;costInflation:number;complete:boolean;works:FundingWork[]};
  evidence?:string;checkedOn?:string;notes?:string;stationMinutes?:number;
};
export const assessmentChecks = [
  {id:'plan',group:'修繕',label:'30年以上の長期修繕計画と、残期間に大規模修繕２回以上',hint:'屋根・外壁・防水・配管・設備更新を含む計画。工事項目の抜けも確認'},
  {id:'review',group:'修繕',label:'計画の作成・見直しが７年以内、工事単価と物価上昇を反映',hint:'新築も販売時の単価根拠・見直し予定を確認'},
  {id:'approval',group:'修繕',label:'計画・積立額・将来の増額が承認済みで、一時金に頼らない',hint:'区分は総会議事録・規約、新築は引継ぎ予定の計画、一棟は所有者の資金計画を確認'},
  {id:'collection',group:'修繕',label:'管理費・修繕積立金の滞納報告、積立実績・借入・売主の未納を確認',newLabel:'初期基金・入居後の積立開始額・徴収方法を確認',hint:'管理費と修繕積立金それぞれの未収金・滞納状況の報告を確認。中古の管理組合は３か月以上の修繕積立金滞納が年額の10%以下か、借入返済と残高も確認'},
  {id:'condition',group:'修繕',label:'過去の修繕履歴と劣化調査が計画に反映されている',newLabel:'保証・施工資料・初回点検と初回修繕予定を確認',hint:'漏水・外壁・屋上・給排水管の状態、保証対象外と将来の更新費用'},
  {id:'accounts',group:'管理',label:'管理費と修繕積立金の会計が分離され、予算・決算を開示',hint:'下の会計・資金管理の詳細５項目を踏まえて評価。総会・議事録も確認。一棟は運営口座と修繕資金の別管理を確認'},
  {id:'contracts',group:'管理',label:'管理委託の業務・人員・清掃頻度と見積金額が釣り合う',hint:'複数見積・契約仕様・管理状態・値上げ予定・駐車場収支への依存を比較'},
] as const;
export const accountingChecks = [
 {id:'accountStatements',label:'管理費会計・修繕積立金会計それぞれに収支表・貸借対照表がある',hint:'両会計の収入・支出・資産・負債と、前年度からの繰越を確認'},
 {id:'bankBalance',label:'銀行口座の残高証明書が決算資料に添付されている',hint:'決算日と残高証明の基準日、帳簿の預金残高との一致を確認'},
 {id:'signedAudit',label:'監査報告書に監事の署名・捺印がある',hint:'監査報告書の有無だけでなく、監事による確認の記載を確認'},
 {id:'deficitExplanation',label:'赤字決算の原因と対応方針が報告されている',hint:'赤字がない場合は「対象外」を選び、その理由を記録'},
 {id:'separateCustody',label:'組合の通帳と印鑑が別々に管理されている',hint:'保管者・保管場所・出金承認の手順を確認'},
] as const;
export const documentItems = [
  ['confirmation','建築確認済証'],['inspection','検査済証（完了検査）'],['drawings','確認申請図面・竣工図・増改築の記録'],['seismic','耐震性の根拠資料・耐震診断'],['regulations','管理規約・使用細則／一棟は維持管理資料'],['minutes','総会議事録・管理状況の重要事項調査報告書'],['history','修繕履歴・点検報告書・保証書'],
] as const;
export const riskItems = [
 ['hazard','洪水・内水・高潮・津波・土砂災害、浸水履歴と保険対象'],
 ['rights','登記・所有権／借地権・境界・越境・接道・再建築の条件'],
 ['compliance','現況と図面の一致、違反増改築・既存不適格・用途制限'],
 ['defects','漏水・雨漏り・ひび割れ・傾き・シロアリ・アスベスト調査'],
 ['tenants','賃貸借契約・入金実績・滞納・敷金承継・サブリース解除条件'],
 ['demand','募集実績・空室理由・近隣競合・騒音・臭い・日照・買物や通勤'],
 ['rules','ペット・民泊・用途変更・賃貸制限・管理組合の紛争'],
] as const;
export const costDrivers = [
 ['planting','植栽・大木（剪定・除草・散水）'],['parking','機械式駐車場（点検・更新・撤去）'],['lift','エレベーター（保守・更新）'],['water','受水槽・給排水ポンプ'],['security','オートロック・防犯・消防設備'],['shared','内廊下・ラウンジ・ゲストルーム等'],['staff','常駐管理人・コンシェルジュ'],['exterior','タイル外壁・複雑な屋根や外形'],['grounds','擁壁・斜面・屋上庭園・塩害対策'],
] as const;
export const amenityItems = [
 ['bathToilet','バス・トイレ別'],['basin','独立洗面台'],['washer','室内洗濯機置場'],['dryer','浴室乾燥機'],['reheat','追い焚き'],['toilet','温水洗浄便座'],['aircon','エアコン'],['kitchen','２口以上のコンロ'],['gas','都市ガス'],['lock','オートロック'],['intercom','モニター付インターホン'],['camera','防犯カメラ'],['delivery','宅配ボックス'],['elevator','エレベーター'],['internet','インターネット無料'],['fiber','光回線対応'],['storage','収納・クローゼット'],['balcony','バルコニー'],['garbage','敷地内ごみ置場'],['bike','駐輪場'],['car','駐車場'],['pet','ペット可・相談可'],['two','二人入居可・相談可'],['upper','２階以上'],['south','南向き'],['corner','角部屋'],
] as const;
const object=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const amount=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e12;
export function normalizeAssessment(value:unknown):PropertyAssessment|undefined {
 if(!object(value))return undefined;
 const result:PropertyAssessment={};
 if(['new','existing'].includes(value.lifecycle))result.lifecycle=value.lifecycle;
 for(const key of ['evidence','checkedOn','notes'] as const)if(typeof value[key]==='string')result[key]=value[key];
 if(amount(value.stationMinutes)&&value.stationMinutes<=240)result.stationMinutes=value.stationMinutes;
 for(const key of ['checks','risks'] as const)if(object(value[key]))result[key]=Object.fromEntries(Object.entries(value[key]).filter(([,v])=>object(v)&&['unknown','good','partial','issue','na'].includes(v.status)).map(([k,v])=>[k,{status:v.status,...(typeof v.note==='string'?{note:v.note}:{})}]));
 if(object(value.documents))result.documents=Object.fromEntries(Object.entries(value.documents).filter(([,v])=>['unknown','verified','unseen','lost','notIssued','pending'].includes(v as string)));
 if(object(value.amenities))result.amenities=Object.fromEntries(Object.entries(value.amenities).filter(([,v])=>['unknown','yes','some','no'].includes(v as string))) as Record<string,Presence>;
 if(object(value.drivers))result.drivers=Object.fromEntries(Object.entries(value.drivers).filter(([,v])=>object(v)&&['unknown','yes','some','no'].includes(v.presence)).map(([k,v])=>[k,{presence:v.presence,budgeted:v.budgeted===true}]));
 const f=value.funding;
 if(object(f)&&['building','property'].includes(f.basis)&&Number.isInteger(f.startYear)&&f.startYear>=1900&&f.startYear<=2300&&Number.isInteger(f.years)&&f.years>=1&&f.years<=60&&amount(f.increase)&&f.increase<=100&&amount(f.costInflation)&&f.costInflation<=100){
  result.funding={basis:f.basis,startYear:f.startYear,years:f.years,increase:f.increase,costInflation:f.costInflation,complete:f.complete===true,works:[]};
  if(amount(f.balance))result.funding.balance=f.balance;
  if(amount(f.annualContribution))result.funding.annualContribution=f.annualContribution;
  if(Array.isArray(f.works))result.funding.works=f.works.filter(w=>object(w)&&typeof w.id==='string'&&typeof w.name==='string'&&Number.isInteger(w.year)&&w.year>=1900&&w.year<=2300&&Number.isInteger(w.month)&&w.month>=1&&w.month<=12&&amount(w.amount)).slice(0,200).map(w=>({...w}));
 }
 return result;
}
export function fundingForecast(a:PropertyAssessment){
 const f=a.funding;
 if(!f||f.balance===undefined||f.annualContribution===undefined)return null;
 let balance=f.balance,min=balance;let shortage:string|null=null;
 const rows=Array.from({length:f.years},(_,i)=>{
  const year=f.startYear+i;let paid=0;const contribution=f.annualContribution!*Math.pow(1+f.increase/100,i);
  for(let month=1;month<=12;month++){
   const cost=f.works.filter(w=>w.year===year&&w.month===month).reduce((sum,w)=>sum+w.amount*Math.pow(1+f.costInflation/100,i),0);
   balance+=contribution/12-cost;paid+=cost;min=Math.min(min,balance);
   if(balance<-.01&&!shortage)shortage=`${year}年${month}月`;
  }
  return {year,contribution,paid,balance};
 });
 const outside=f.works.filter(w=>w.year<f.startYear||w.year>=f.startYear+f.years).length;
 return {rows,min,shortage:shortage as string|null,outside,ready:f.complete&&f.works.some(w=>w.amount>0&&w.year>=f.startYear&&w.year<f.startYear+f.years)&&outside===0};
}
export function assessProperty(value:unknown){
 const a=normalizeAssessment(value)??{};
 let points=0,possible=10,confirmed=0,issues=0,excluded=0;
 for(const c of assessmentChecks){const r=a.checks?.[c.id];
  if(r?.status==='na'&&r.note?.trim()){possible--;excluded++;continue;}
  if(r&&['good','partial','issue'].includes(r.status)){confirmed++;points+=r.status==='good'?1:r.status==='partial'?.5:0;if(r.status==='issue')issues++;}
 }
 const drivers=costDrivers.map(([id])=>a.drivers?.[id]);
 if(drivers.every(d=>d&&d.presence!=='unknown')){
  confirmed++;const present=drivers.filter(d=>d!.presence!=='no');
  points+=present.length?present.filter(d=>d!.budgeted).length/present.length:1;
  if(present.some(d=>!d!.budgeted))issues++;
 }
 const funding=fundingForecast(a);
 if(funding?.ready){confirmed+=2;if(!funding.shortage)points+=2;else issues++;}
 return {score:confirmed?points/possible*10:null,coverage:confirmed/possible*100,issues,excluded,funding};
}
