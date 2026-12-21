'use client';
import {useEffect,useState} from 'react';
import {acquisitionDateValue,acquisitionDateText,parseAcquisitionDate,type AcquisitionDateFields} from './acquisitionDate';
export function AcquisitionDateInput({property,onChange,referenceYear=2026}:{property:AcquisitionDateFields;onChange:(value:AcquisitionDateFields)=>void;referenceYear?:number}){
 const value=acquisitionDateValue(property),[text,setText]=useState(value),[error,setError]=useState('');
 useEffect(()=>{setText(value);setError('');},[value]);
 return <label className="field v2-field acquisition-date-field"><span>取得・賃貸開始日（未登録なら試算開始年の1月1日）</span><div className="v2-input-wrap"><input aria-label="取得・賃貸開始日（未登録なら試算開始年の1月1日）" data-acquisition-date readOnly={!!property.purchaseTerms} type="date" min="1000-01-01" max="9999-12-31" value={text} aria-invalid={!!error} onChange={e=>{const raw=e.target.value;setText(raw);const next=parseAcquisitionDate(raw);if(e.target.validity.badInput||!e.target.validity.valid||next===null){setError('1000年1月1日～9999年12月31日の実在する日付を入力してください。');return;}setError('');onChange(next);}}/></div>{property.purchaseTerms&&<small>購入確定日を参照しています。変更は「購入時の条件」で行います。</small>}<small>年だけの登録は1月1日として扱います。未登録時：{referenceYear}年1月1日。適用日：{acquisitionDateText(property,referenceYear)}</small>{error&&<small role="alert">{error}</small>}</label>;
}
