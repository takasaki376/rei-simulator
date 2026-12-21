import {fixture16} from './audit-maintenance-fixtures.mjs';
export function fixture24(name,c,p,m){
 const f=fixture16('',c,p,m);f.settings.horizon=10;f.settings.saleAfterMonths=81;f.settings.saleCosts=80;f.settings.salePriceRatio=87.5;f.settings.rentPeriods=[{startYear:2026,endYear:2029,mode:'percent',value:3}];f.settings.ratePeriods=[{startYear:2026,endYear:2030,intervalMonths:6,step:.1}];
 const e=f.portfolio.properties[0];e.facts.rent=123000;f.portfolio.managementCompanies[0].finance=structuredClone(f.portfolio.finance);f.portfolio.managementCompanies[0].finance.rate=2;
 const openRate=()=>f.actions.push({kind:'eval',code:"(()=>{const e=[...document.querySelectorAll('.v2-schedule-editor')].find(e=>e.innerText.includes('金利'));if(e)e.open=true;return !!e})()"});
 if(/期間なし/.test(name))f.settings.rentPeriods=[],f.settings.ratePeriods=[];
 if(/通常-480|^ui\/24-480/.test(name)){f.settings.rentPeriods=[{startYear:2026,endYear:null,mode:'amount',value:3000,capEnabled:true,capPercent:100}];openRate();}
 if(/家賃金額/.test(name))f.settings.rentPeriods=[{startYear:2026,endYear:2029,mode:'percent',value:3},{startYear:2030,endYear:null,mode:'amount',value:3000,capEnabled:true,capPercent:100}];
 if(/期間重複・入力エラー|期間入力エラー/.test(name))f.settings.rentPeriods=[{startYear:2026,endYear:2029,mode:'percent',value:3},{startYear:2030,endYear:2032,mode:'amount',value:3000}];
 if(/登録値と複数|金利期間の詳細|見直し間隔|金利の期間重複/.test(name)){f.settings.ratePeriods=[{startYear:2026,endYear:2029,intervalMonths:6,step:.1},{startYear:2030,endYear:null,intervalMonths:18,step:-.15}];openRate();}
 if(/金利期間の詳細/.test(name))f.settings.ratePeriods=f.settings.ratePeriods.slice(0,1);
 if(/売却諸費用0/.test(name))f.settings.saleCosts=0;
 if(/売却年月・諸費用が未登録/.test(name))delete f.settings.saleAfterMonths,delete f.settings.saleCosts;
 if(/参照情報不足/.test(name))delete f.portfolio.managementCompanies[0].finance.rate;
 e.selectedForecast='pessimistic';e.projection=structuredClone(f.settings);e.forecasts={optimistic:structuredClone(f.settings),pessimistic:structuredClone(f.settings)};
 const input=(label,value)=>f.actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify(label)});if(!e)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return e.value})()`});
 if(/家賃・金利を折りたたみ/.test(name))f.actions.push({kind:'eval',code:`(()=>{document.querySelectorAll('.v2-schedule-editor').forEach(e=>e.open=${name.endsWith('-480.svg')}&&e.innerText.includes('金利'));return true})()`});
 if(/期間なし/.test(name))openRate();
 if(/家賃金額/.test(name))f.actions.push({kind:'eval',code:"(()=>{const e=[...document.querySelectorAll('.v2-schedule-editor details')].find(e=>e.querySelector('summary')?.textContent.includes('家賃期間 1'));if(e)e.open=false;return !!e})()"});
 if(/売却年月が試算期間外/.test(name))input('売却年月（月末）','2070-12');
 if(/売却年月・諸費用の入力エラー/.test(name))input('売却諸費用','-1');
 if(/期間重複・入力エラー|期間入力エラー/.test(name))f.actions.push({kind:'type',label:'家賃期間1 終了年（空欄は終了なし）',value:''},{kind:'type',label:'家賃期間2 終了年（空欄は終了なし）',value:'2029'},{kind:'eval',code:'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))'});
 if(/金利の期間重複/.test(name))f.actions.push({kind:'type',label:'金利期間1 終了年（空欄は終了なし）',value:'2031'});
 if(/３区分/.test(name))f.actions.push({kind:'eval',code:"(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.textContent.includes('３区分'));if(e)e.open=true;return !!e})()"});
 if(/カレンダー展開/.test(name))f.actions.push({kind:'calendarField',label:'売却年月（月末）'});
 if(/３予測の候補/.test(name))f.actions.push({kind:'select',label:'編集中の予測'});
 if(/自動保存・保存でき|予測切替時/.test(name)){
  f.actions.push({kind:'fail'},{kind:'type',label:'試算期間',value:'11'});
  if(/予測切替時/.test(name))f.actions.push({kind:'eval',code:"(()=>{const e=document.querySelector('[aria-label=\"編集中の予測\"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,'optimistic');e.dispatchEvent(new Event('change',{bubbles:true}));return e.value})()"});
  f.actions.push({kind:'waitFailure'});
 }
 if(/自動保存・別の画面/.test(name))f.actions.push({kind:'type',label:'試算期間',value:'11'},{kind:'eval',code:"(()=>{const p=JSON.parse(localStorage.getItem('rei-portfolio-v2'));p.properties[0].forecasts.pessimistic.horizon=12;localStorage.setItem('rei-portfolio-v2',JSON.stringify(p));return true})()"},{kind:'eval',code:"new Promise(resolve=>setTimeout(resolve,650))"});
 if(/自動保存・保存中/.test(name))f.actions.push({kind:'type',label:'試算期間',value:'11'},{kind:'eval',code:'new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))'});
 return f;
}

