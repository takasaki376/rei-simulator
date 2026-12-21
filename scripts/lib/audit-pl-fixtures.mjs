import {fixture20} from './audit-bs-fixtures.mjs';
export function fixture21(name,c,p,m){
 const f=fixture20(name,c,p,m);f.actions=[];
 if(/購入初年/.test(name))f.portfolio.properties[0].facts.acquisitionTax=20;
 const year=/購入初年/.test(name)?2026:/赤字/.test(name)?2029:/売却後/.test(name)?2037:/売却年/.test(name)?2036:/積立/.test(name)?2030:2027;
 f.actions.push({kind:'eval',code:`(()=>{const e=document.querySelector('[aria-label="対象年"]');if(!e)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,'${year}');e.dispatchEvent(new Event('change',{bubbles:true}));return e.value})()`});
 if(/売却後/.test(name))f.actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('[data-financial-kind=cf] input[type=checkbox]')].find(e=>e.parentElement.textContent.includes('本業の税効果'));if(e&&!e.checked)e.click();return e?e.checked:null})()`});
 if(/３区分/.test(name))f.actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.textContent.includes('３区分'));if(e)e.open=true;return !!e})()`});
 return f;
}
