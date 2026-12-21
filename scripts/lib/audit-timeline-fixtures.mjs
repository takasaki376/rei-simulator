export function fixture17(name,c,p,m){
 const settings={...c.defaultProjection,startYear:2026,horizon:31,saleAfterMonths:120},facts={...c.defaultProperty,name:'中野レジデンス',price:2400,rent:100000,structure:'rc',constructionYear:2008,constructionMonth:3,area:25.2,propertyType:'condominium',costs:{management:6000,reserve:7500,other:750,tax:7500,insurance:1000}},portfolio=p.normalizePortfolio(null,facts,2026,settings),company=m.newManagementCompany('audit-company','青葉プロパティ');
 company.finance={down:280,rate:.85,years:35,yearsMode:'manual',vacancy:5,bankName:'青葉銀行',financeClosing:false};portfolio.managementCompanies=[company];portfolio.properties[0].managementCompanyId=company.id;
 const actions=[],click=t=>actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('[data-timeline-connected] button')].find(e=>e.textContent.trim()===${JSON.stringify(t)});e?.click();return !!e})()`}),change=(label,value)=>actions.push({kind:'eval',code:`(()=>{const e=document.querySelector('[aria-label="${label}"]');if(!e)return false;Object.getOwnPropertyDescriptor(e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`});
 if(/悲観/.test(name))click('悲観');
 if(/月単位|月指定/.test(name))click('月単位');
 if(/終点2036/.test(name)){change('表示終点の年','2036');actions.push({kind:'eval',code:`(()=>{const e=document.querySelector('[data-period="2036"]');e?.focus();return !!e})()`});}
 if(/表示期間未登録/.test(name))change('表示終点の年','');
 if(/終点が開始年より前/.test(name))change('表示終点の年','2025');
 if(/表示期間を指定/.test(name))change('表示開始年月','2026-01'),change('表示終了年月','2027-12');
 if(/試算対象外/.test(name))change('表示開始年月','2060-01'),change('表示終了年月','2060-12');
 if(/年月カレンダー/.test(name))actions.push({kind:'calendarField',label:'表示終了年月'});
 if(/出力・コピー/.test(name))click('出力・コピー');
 if(/計算前提を展開/.test(name))actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.querySelector('summary')?.textContent.includes('５系列'));if(e)e.open=true;return !!e})()`});
 if(/３区分内訳/.test(name))actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.textContent.includes('３区分'));if(e)e.open=true;return !!e})()`});
 if(/３区分内訳.*480/.test(name))actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.querySelector('summary')?.textContent.includes('３区分'));if(!e)return false;e.scrollLeft=e.scrollWidth;return {left:e.scrollLeft,width:e.scrollWidth,client:e.clientWidth}})()`});
 if(/ホバー|タップ|悲観へ/.test(name))actions.push({kind:'eval',code:`(()=>{const e=document.querySelector('[data-period="${/月単位/.test(name)?'2026-06':'2036'}"]');if(e){e.focus();e.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));}return !!e})()`});
 if(/表示終点の年を選択/.test(name))actions.push({kind:'select',label:'表示終点の年'});
 if(/５系列0/.test(name)){
  settings.salePriceRatio=0;settings.saleCosts=0;company.finance={...company.finance,down:2400,rate:0,vacancy:0};portfolio.repairTargets=[];
  const entry=portfolio.properties[0];Object.assign(entry.facts,{rent:0,closing:0,acquisitionTax:0,propertyTaxAnnual:0,insuranceBilling:{amount:0,period:'month',years:1},costs:{management:0,reserve:0,other:0,agency:0,accountant:0,tax:0,insurance:0},repairEvents:[],repairUnits:{},purchaseTerms:{date:'2026-01-01',rate:0,initialCash:0}});entry.projection={...settings};entry.forecasts={optimistic:{...settings},pessimistic:{...settings}};
  actions.push({kind:'eval',code:`(()=>{const e=document.querySelector('[data-period="2036"]');e?.focus();return !!e})()`});
 }
 if(/入力不足/.test(name))delete company.finance.rate;
 return {portfolio,settings,actions};
}
