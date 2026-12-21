import {fixture40} from './audit-plan-detail-fixtures.mjs';
import {fixture20} from './audit-bs-fixtures.mjs';
export function fixture44(name,c,p,m){
 if(!/売却年|売却後|取崩し|赤字/.test(name))return fixture40(name,c,p,m);
 const x=fixture20(name,c,p,m);x.actions=[];
 const a=x.portfolio.properties[0];a.forecasts={optimistic:structuredClone(x.settings),pessimistic:structuredClone(x.settings)};a.selectedForecast='optimistic';
 const plan={forecast:'optimistic',items:[{propertyId:a.id,year:2026,month:1,initialCash:null,saleDate:{year:2036,month:12}}],prepayments:[]};
 x.portfolio.purchasePlans=[{id:'audit44',name:'SVG状態照合・１物件',plan}];x.portfolio.purchasePlan=plan;x.portfolio.selectedPurchasePlanId='audit44';return x;
}
