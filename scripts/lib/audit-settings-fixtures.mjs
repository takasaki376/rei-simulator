import {fixture16} from './audit-maintenance-fixtures.mjs';
export function fixture33(name,c,p,m){
 const x=fixture16(name,c,p,m);x.actions=[];
 x.portfolio.inflation={managementInflation:0,reserveInflation:0};
 x.portfolio.railwayCatalog=[{id:'jr',name:'JR中央線',stations:[{id:'shinjuku',name:'新宿駅'},{id:'nakano',name:'中野駅'},{id:'koenji',name:'高円寺駅'}]},{id:'metro',name:'東京メトロ東西線',stations:[]}];
 x.portfolio.inflation.inflationPeriods=[{startYear:2026,endYear:null,managementEveryYears:5,managementRate:10,reserveEveryYears:10,reserveRate:20}];
 if(/複数期間/.test(name)){x.portfolio.inflation.inflationPeriods[0].endYear=2035;x.portfolio.inflation.inflationPeriods.push({startYear:2036,endYear:null,managementEveryYears:3,managementRate:5,reserveEveryYears:6,reserveRate:12});x.actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('details')].find(e=>e.querySelector('summary')?.textContent.includes('費用期間 2'));if(e)e.open=false;return !!e})()`});}
 if(/路線|駅|入力エラー|削除確認|未登録/.test(name))x.actions.push({kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('[role=tablist] button')].find(e=>e.textContent==='路線・駅');e?.click();return !!e})()`});
 if(/未登録/.test(name))x.portfolio.railwayCatalog=[];
 if(/並べ替え/.test(name))x.actions.push({kind:'eval',code:`(()=>{const e=document.querySelector('button[aria-label="中野駅を上へ"]');e?.click();return !!e})()`});
 if(/入力エラー/.test(name))x.actions.push({kind:'type',label:'追加する路線名',value:'JR中央線'},{kind:'eval',code:`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.textContent==='路線を追加');e?.click();return !!e})()`});
 if(/削除確認/.test(name))x.actions.push({kind:'eval',code:`(()=>{let text='';window.confirm=message=>{text=message;return false;};const e=[...document.querySelectorAll('button')].find(e=>e.textContent==='路線を削除');e?.click();return {called:!!text,message:text};})()`});
 if(/SLp1U/.test(name)){
  x.actions.push({kind:'type',label:'副業の年間経費',value:'-1'},
   {kind:'type',label:'社会保険料控除（所得税）',value:'-1'},
   {kind:'type',label:'生命保険料控除（所得税）',value:'abc'});
 }
 if(/xRIiJ/.test(name)){
  x.profile={...c.defaultProfile,saved:true,deductions:100,residentDeductions:0};delete x.profile.deductionItems;
  x.portfolio.inflation={managementInflation:2,reserveInflation:2};
 }
 if(/関連状態-480\.svg$/.test(name)){
  x.profile={...c.defaultProfile,salary:0,sideRevenue:0,sideCosts:0,withheld:0,saved:false,deductions:0,residentDeductions:0,deductionItems:c.emptyDeductions()};delete x.profile.birthYear;
  x.portfolio.inflation.inflationPeriods=[];
  x.actions.push({kind:'type',label:'給与年収（額面）',value:''});
 }
 return x;
}
