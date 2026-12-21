import type {Property} from './calculator';
import {mansionRegions} from './mansionOptions';
export function MansionPropertyFields({property,onChange}:{property:Property;onChange:<K extends keyof Property>(key:K,value:Property[K])=>void}){
 return <div className="mansion-property-fields"><h3>マンション売却価格モデルの物件情報</h3><div className="form-grid">
  <label className="field"><span>購入地域（売却価格モデル）</span><select aria-label="購入地域（売却価格モデル）" value={property.mansionRegion??''} onChange={e=>onChange('mansionRegion',e.target.value||undefined)}><option value="">未選択</option>{mansionRegions.map(region=><option key={region}>{region}</option>)}</select></label>
 </div><p className="fine-print">地域は自動推測しません。購入時の築年は①の建築年と③の試算開始年から自動計算します（未来の建築年は０年）。別入力は不要です。専有面積・駅徒歩分数はこの物件の既存項目を参照します。千葉5市合算は個別市の代替ではなく、明細を合算して再学習した別の選択肢です。</p></div>;
}
