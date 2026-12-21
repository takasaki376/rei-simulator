import {fixture16} from './audit-maintenance-fixtures.mjs';
export function fixture32(name,c,p,m){const f=fixture16('',c,p,m),co=f.portfolio.managementCompanies[0];f.actions=[];co.managementMode='percent';co.managementRate=5;co.managementMonthly=1200;co.renewalOwnerPercent=100;co.equipmentWarranty.amount=1200;co.equipmentWarranty.coverage=[{targetId:'aircon',mode:'full',limit:0},{targetId:'water',mode:'limited',limit:100000}];
 co.equipmentWarranty.amount=500;
 if(/以前の物件別/.test(name)){f.portfolio.properties[0].facts.repairWarranty={enabled:false,amount:500,period:'month',coverage:[{targetId:'aircon',mode:'full',limit:0},{targetId:'water',mode:'limited',limit:100000}]};f.actions.push({kind:'eval',code:"(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.querySelector('summary')?.innerText.includes('旧物件別'));if(e)e.open=true;return !!e})()"});}
 if(/月額固定額/.test(name))co.managementMode='fixed',co.managementMonthly=5500.5;
 if(/対象未登録/.test(name))co.equipmentWarranty.coverage=[];
 if(/年額/.test(name))co.equipmentWarranty.period='year',co.equipmentWarranty.amount=6000;
 if(/提供なし/.test(name))co.equipmentWarranty.provided=false;
 if(/新規受取/.test(name))co.renewalOwnerPercent=0;
 if(/範囲外/.test(name))f.actions.push({kind:'type',label:'月額賃料に対する割合',value:'101'},{kind:'type',label:'広告費（AD）',value:'-1'});
 return f;}
