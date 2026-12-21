import {rentalIncome} from './rentalIncome';

export function VacancyRiskFields({property,onChange}:{property:{rent:number;vacancy:number;vacancyRiskEnabled?:boolean};onChange:(enabled:boolean)=>void}){
 const flow=rentalIncome(property.rent,property.vacancy,property.vacancyRiskEnabled!==false);
 return <section className="vacancy-risk-fields"><label className="check-label"><input type="checkbox" aria-label="空室リスクを計上する" checked={property.vacancyRiskEnabled!==false} onChange={e=>onChange(e.target.checked)}/>空室リスクを計上する（この物件のみ）</label><p className="fine-print">家賃は満額で表示します。空室リスクは家賃×空室率{property.vacancy}％を円単位で四捨五入した予測上の控除です。現在の月額：{flow.vacancyLoss>0?'−':''}{flow.vacancyLoss.toLocaleString('ja-JP')}円。実支払や税務上の必要経費ではありません。更新料は減額しません。</p></section>;
}
