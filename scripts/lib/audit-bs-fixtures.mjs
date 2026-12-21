import {fixture16} from './audit-maintenance-fixtures.mjs';
export function fixture20(name,c,p,m){const f=fixture16('',c,p,m);f.actions=[];const run=code=>f.actions.push({kind:'eval',code}),click=text=>run(`(()=>{const e=[...document.querySelectorAll('[data-bs20] button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!e||e.disabled)return false;e.click();return true})()`);
 f.settings.saleAfterMonths=132;f.portfolio.properties[0].projection={...f.settings};
 f.portfolio.repairTargets=[];
 f.portfolio.properties[0].facts.repairEvents=[{id:'audit-paid',name:'設備交換',year:2030,month:6,amount:180000},{id:'audit-later',name:'次回交換',year:2040,month:6,amount:180000,savingStart:1,savingDuration:174}];
 if(/赤字/.test(name))f.portfolio.properties[0].facts.rent=50000;
 const mode=/購入初年/.test(name)?'購入初年':/売却後/.test(name)?'売却後の納税年':/売却年/.test(name)?'売却年':/赤字/.test(name)?'赤字・預金マイナス':/積立/.test(name)?'積立・取崩し':/通常/.test(name)?'通常の保有年':null;if(mode)click(mode);
 const y=/積立/.test(name)?2030:/赤字/.test(name)?2029:/売却後/.test(name)?2037:/売却年/.test(name)?2036:/購入初年/.test(name)?2026:null;
 if(y)run(`(()=>{const e=document.querySelector('[aria-label="対象年"]');if(!e)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,'${y}');e.dispatchEvent(new Event('change',{bubbles:true}));return e.value})()`);
 if(/３区分/.test(name))run(`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.textContent.includes('３区分'));if(e)e.open=true;return !!e})()`);
 return f;}
