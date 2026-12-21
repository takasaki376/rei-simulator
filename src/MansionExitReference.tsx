import {useEffect,useState} from 'react';
import type {Property,ProjectionSettings} from './calculator';
import {mansionModel} from './mansionModelData';
import {mansionAreaBand,mansionWalkGroup,mansionSupport,simulateMansion} from './mansionExit';
import {defaultMansionExit,mansionScenarios,type MansionExitSettings} from './mansionExitSettings';

const money=(n:number)=>Math.round(n).toLocaleString('ja-JP');
const percent=(n:number)=>(n*100).toLocaleString('ja-JP',{maximumFractionDigits:2})+'%';
function ModelNumber({label,value,onChange,unit,min,integer=false}:{label:string;value:number|undefined;onChange:(n:number|undefined)=>void;unit:string;min?:number;integer?:boolean}){
 const [draft,setDraft]=useState(value===undefined?'':String(value));useEffect(()=>setDraft(value===undefined?'':String(value)),[value]);
 return <label className="field"><span>{label}</span><div className="input-wrap"><input aria-label={label} type="number" inputMode="decimal" min={min} step={integer?1:'any'} value={draft} onChange={e=>{setDraft(e.target.value);const n=e.target.valueAsNumber;if(e.target.value==='')onChange(undefined);else if(Number.isFinite(n)&&(!integer||Number.isInteger(n))&&(min===undefined||n>=min))onChange(n);}} onBlur={()=>setDraft(value===undefined?'':String(value))}/><em>{unit}</em></div></label>;
}
export function MansionExitReference({property,settings,elapsedMonths,saleYear,saleMonth,onChange}:{property:Property;settings:ProjectionSettings;elapsedMonths:number;saleYear:number;saleMonth:number;onChange:(s:ProjectionSettings)=>void}){
 const config=settings.mansionExit??defaultMansionExit;
 const update=(patch:Partial<MansionExitSettings>)=>onChange({...settings,mansionExit:{...config,...patch}});
 const baseYear=config.baseYear??settings.startYear??2026;
 const age=property.constructionYear===undefined?undefined:Math.max(0,(settings.startYear??2026)-property.constructionYear);
 const years=elapsedMonths/12,walk=property.assessment?.stationMinutes;
 const input={...config,region:property.mansionRegion??'',purchasePrice:property.price*10000,age:age??NaN,area:property.area,walkMinutes:walk,years,baseYear};
 const result=simulateMansion(mansionModel,input);
 const group=config.cohort==='面積帯'?mansionAreaBand(property.area):config.cohort;
 const walkGroup=mansionWalkGroup(mansionModel,walk);
 const profile=mansionModel.profiles[[property.mansionRegion,group,walkGroup].join('|')];
 const support=profile&&age!==undefined&&age+years<=profile.index.length-1?mansionSupport(profile,age,age+years,mansionModel.minNearby):null;
 const eligible=property.propertyType!=='apartmentBuilding';
 const reason=!eligible?'一棟アパートは対象外です。区分マンションを対象にした価格モデルです。':!property.mansionRegion?'①の物件情報で購入地域を選択してください。':age===undefined?'①で建築年を入力してください。':result.status==='insufficient_data'?`「${property.mansionRegion}・${group}・${walkGroup}」に対応する曲線がありません。区分を明示的に選び直してください。`:result.status==='age_out_of_range'?'売却時の築年がモデルの指数範囲（築120年まで）を超えています。':result.status==='invalid_curve_value'?'選択した築年の指数が無効なため推計できません。':result.status==='invalid_market_growth'?'市場年率とケース加減算の合計は−100％より大きくしてください。':result.status==='market_assumptions_missing'?'価格弾力性、または同一地域・ケースの評価起点年／売却年の物理需給系列がありません。系列の範囲外（2070年超など）は推計を保留します。':result.status!=='ok'?'購入価格・面積・購入時築年・市場設定を確認してください。':'';
 const shown=eligible&&result.status==='ok'?result:null;
 const ratio=shown?Math.round(shown.price)/(property.price*10000)*100:null;
 const canApply=ratio!==null&&Number.isFinite(ratio)&&ratio>=0&&!!shown&&Number.isSafeInteger(Math.round(shown.price));
 const [applied,setApplied]=useState<string|null>(null);
 const revision=JSON.stringify(input);
 return <section className="mansion-exit-reference sale-yield-reference" aria-label="地域別マンション売却価格モデル">
  <h4>取引実績モデルによる参考売却価格</h4>
  <p>購入地域：{property.mansionRegion??'未選択'} ／ 購入価格 {money(property.price*10000)}円 ／ 購入時 築{age??'未登録'}年 ／ 専有面積 {property.area}㎡ ／ 駅徒歩 {walk===undefined?'不明':walk+'分'}</p>
  <p>③の指定売却時期：{saleYear}年{saleMonth}月末 ／ 保有 {Math.floor(elapsedMonths/12)}年{elapsedMonths%12}か月（{years.toFixed(4)}年）</p>
  <div className="form-grid">
   <label className="field"><span>モデルの物件区分</span><select aria-label="モデルの物件区分" value={config.cohort} onChange={e=>update({cohort:e.target.value as MansionExitSettings['cohort']})}><option>1R・1K</option><option>全体</option><option value="面積帯">面積帯（専有面積で判定）</option></select></label>
   <label className="field"><span>価格モデルのケース</span><select aria-label="価格モデルのケース" value={config.scenario} onChange={e=>update({scenario:e.target.value as MansionExitSettings['scenario']})}>{mansionScenarios.map(s=><option key={s}>{s}</option>)}</select></label>
   <label className="field"><span>市場計算モード</span><select aria-label="市場計算モード" value={config.marketMode} onChange={e=>update({marketMode:e.target.value as MansionExitSettings['marketMode']})}><option>手入力</option><option>需給感度</option></select></label>
   {config.marketMode==='需給感度'&&<ModelNumber label="需給を比較する基準年" value={baseYear} integer min={1900} unit="年" onChange={n=>{if(n===undefined||n<=2300)update({baseYear:n});}}/>}
   {config.marketMode==='手入力'?<ModelNumber label="市場年率（価格モデル）" value={config.marketGrowth*100} unit="%／年" onChange={n=>update({marketGrowth:(n??0)/100})}/>:<ModelNumber label="価格弾力性（需給感度）" value={config.demandElasticity} unit="" onChange={n=>update({demandElasticity:n})}/>}
  </div>
  <p className="fine-print">購入時の築年＝③の試算開始年（{settings.startYear??2026}年）−①の建築年（{property.constructionYear??'未登録'}年）。取引モデルは年単位のため建築月は使いません。</p>
  {config.marketMode==='需給感度'&&<p className="fine-print">需給を比較する基準年は、建築年ではありません。購入時点の市場環境を表す年で、初期値は③の試算開始年です。この年と保有期間経過後の年の物理需給比を比較します。</p>}
  {config.marketMode==='手入力'&&<details><summary>ケース別の年率加減算（編集可能な感度仮定）</summary><div className="form-grid">{mansionScenarios.map(s=><ModelNumber key={s} label={`${s}ケースの加減算`} value={config.scenarioShifts[s]*100} unit="ポイント／年" onChange={n=>update({scenarioShifts:{...config.scenarioShifts,[s]:(n??0)/100}})}/>)}</div></details>}
  <p className="fine-print">適用区分：{group} ／ {walkGroup}。20以上25未満は「20–24㎡」、25以上30未満は「25–29㎡」、30以上40未満は「30–39㎡」です。曲線不足時に別地域・全体へ自動置換しません。</p>
  {reason&&<p role="status" className="deduction-notice">{reason}</p>}
  {result.status==='insufficient_data'&&(mansionModel.pooledRegions['千葉5市合算']??[]).includes(property.mansionRegion??'')&&<p className="fine-print">①の購入地域には「千葉5市合算」もあります。個別市を残したまま独立に再学習したモデルです。利用する場合は①で明示的に選択してください。</p>}
  {!shown&&'ageFactor' in result&&<p>経年維持率：{percent(result.ageFactor!)}（市況不足のため価格は保留）</p>}
  {shown&&<><strong data-mansion-price={Math.round(shown.price)}>{money(shown.price)} 円</strong><dl className="building-life-summary">
   <div><dt>売却時築年</dt><dd>{Number(shown.saleAge.toFixed(4))}年</dd></div><div><dt>経年維持率</dt><dd>{percent(shown.ageFactor)}</dd></div><div><dt>市場倍率</dt><dd>{shown.marketFactor.toFixed(4)}倍</dd></div><div><dt>購入比の価格維持率</dt><dd>{percent(shown.retention)}</dd></div><div><dt>下落額（負は上昇）</dt><dd>{money(shown.declineAmount)} 円</dd></div><div><dt>年平均下落率</dt><dd>{shown.averageAnnualDecline===null?'—':percent(shown.averageAnnualDecline)}</dd></div><div><dt>検証誤差による参考下限〜上限</dt><dd>{money(shown.referenceLow)}〜{money(shown.referenceHigh)} 円</dd></div><div><dt>支持状況</dt><dd>{shown.support==='supported'?'支持範囲内':shown.support==='extrapolation'?'外挿・参考':'低支持・参考'}</dd></div>
  </dl><button type="button" className="outline-button" disabled={!canApply} onClick={()=>{if(ratio!==null&&canApply){onChange({...settings,salePriceRatio:ratio});setApplied(revision);}}}>この参考価格を想定売却価格へ反映</button>{!canApply&&<p role="status">価格が円単位で正確に扱える数値範囲を超えるため反映できません。</p>}{applied===revision&&<p role="status">想定売却価格へ反映しました。</p>}</>}
  <p className="fine-print">費用・税引前の参考価格です。ボタンを押すまでは想定売却価格を変更しません。押した後に売却時期・モデル条件を変えても自動追従しません。反映時は表示額（円）を購入価格比へ換算し、既存の売却諸費用・譲渡税・残債精算へ渡します。</p>
  <details className="mansion-model-metadata"><summary>モデル版・出典・学習／検証件数</summary><p>モデル版：{mansionModel.modelVersion} ／ データ期間：{mansionModel.sourceCoverage} ／ 採用モデル：{profile?.model??'該当曲線なし'}</p><p>観測築年範囲：{profile?`${profile.minAge}〜${profile.maxAge}年`:'—'} ／ 品質：{profile?.quality??'該当曲線なし'}</p><p>学習 {profile?.trainN.toLocaleString('ja-JP')??'—'}件 ／ 検証 {profile?.validationN.toLocaleString('ja-JP')??'—'}件</p><p>購入時・売却時の築年近傍（前後２年）件数：{support?`${support.nearbyStart}件 ／ ${support.nearbyEnd}件`:'該当する築年の曲線なし'}。支持の目安は各{mansionModel.minNearby}件以上。</p><p><a href="https://www.reinfolib.mlit.go.jp/realEstatePrices/" target="_blank" rel="noopener noreferrer">国土交通省 不動産情報ライブラリ</a>の公開CSV（取引価格情報）を学習。<a href="https://github.com/micoficial/soubacho/releases/tag/data-latest" target="_blank" rel="noopener noreferrer">保存版データ</a>を使用。さいたま市は全10区。千葉5市合算は市川・浦安・松戸・流山・船橋の明細を合わせて再学習しています。</p><p>需給系列は29㎡以下民営借家の推計に基づく同一地域の物理需給比です。価格弾力性は未校正の入力仮定で、市場年率・ケース加減算や築年効果を含む競争力指数を重ねません。</p><p>参考上下限は時系列検証の実績÷予測のP10・P90です。長期の確率予測や価格保証ではありません。整数年は参照実装と同じ計算、端数の保有年は築年指数の対数補間です。築０の中古取引モデルは新築販売プレミアムを識別しません。</p><p className="fine-print">入力データSHA-256：{Object.values(mansionModel.dataSha256).join(' ／ ')}</p></details>
 </section>;
}
