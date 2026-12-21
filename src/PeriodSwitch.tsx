export function PeriodSwitch({value,onChange,label}:{value:'year'|'month';onChange:(value:'year'|'month')=>void;label:string}){
 return <label className="field"><span>表示単位</span><select aria-label={label} value={value} onChange={e=>onChange(e.target.value as 'year'|'month')}><option value="year">１年単位</option><option value="month">１か月単位</option></select></label>;
}
