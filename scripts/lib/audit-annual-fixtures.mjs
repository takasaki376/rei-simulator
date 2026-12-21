import {fixture17} from './audit-timeline-fixtures.mjs';
export function fixture18(name,c,p,m){
 const f=fixture17('',c,p,m);f.actions=[];const run=code=>f.actions.push({kind:'eval',code}),click=text=>run(`(()=>{const e=[...document.querySelectorAll('[data-annual18] button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});e?.click();return !!e})()`);
 if(/表示期間/.test(name))click('2026〜2056年⌄');
 if(/表示列設定|一部非表示|追加列|属性|税・売却|償却|満室家賃|築年数|所得税|住民税|売却手取り|未算出・0/.test(name)){
  click('表示列を選択');
  let keys=/一部非表示/.test(name)?['内部積立','残り償却期間']:null;
  if(keys)run(`(()=>{const off=${JSON.stringify(keys)};for(const e of document.querySelectorAll('.v2-annual18-columns input')){const want=!off.some(k=>e.getAttribute('aria-label')===k+'を表示');if(e.checked!==want)e.click();}return off})()`);
  else if(!/表示列設定/.test(name))run(`(()=>{for(const e of document.querySelectorAll('.v2-annual18-columns input'))if(!e.checked)e.click();return true})()`);
  if(!/表示列設定|一部非表示/.test(name))click('表示列を選択');
 }
 if(/年次詳細/.test(name))run(`(()=>{const rows=[...document.querySelectorAll('[data-year]')],e=rows.find(e=>e.dataset.year==='2036')?.querySelector('button');e?.click();return !!e})()`);
 if(/３区分内訳/.test(name))run(`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.textContent.includes('３区分'));if(e)e.open=true;return !!e})()`);
 if(/追加列|属性|税・売却|償却|満室家賃|築年数|所得税|住民税|売却手取り/.test(name)){
  const key=/住民税・税累計/.test(name)?'grossRent':/償却・年齢/.test(name)?'reserve':/所得税・住民税/.test(name)?'rate':/築年数/.test(name)?'balance':/満室家賃/.test(name)?'debt':/売却手取り/.test(name)?'buildingAge':/税・売却/.test(name)?(name.endsWith('480.svg')?'incomeTax':'rate'):/未算出/.test(name)?'remaining':'operating';
  run(`(()=>{const e=document.querySelector('.v2-annual18-scroll'),h=e?.querySelector('thead [data-column="${key}"]');if(e&&h)e.scrollLeft+=h.getBoundingClientRect().left-e.querySelector('thead th').getBoundingClientRect().right;return {key:${JSON.stringify(key)},left:e?.scrollLeft,firstVisible:h?.textContent}})()`);
 }
 return f;
}
