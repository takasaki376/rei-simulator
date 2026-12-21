import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';

const NativeDate=Date;
globalThis.Date=class extends NativeDate{constructor(...args){super(...(args.length?args:['2026-11-21T03:00:00.000Z']));}static now(){return 1795230000000;}};
const modules=createTypeScriptModules();
const {defaultProperty,defaultProfile,defaultProjection,projectCashFlow,recoverySummary}=await modules.load('calculator');
const {annualCashFlows,annualStatements}=await modules.load('annualStatements');
const {monthlyBreakdown}=await modules.load('monthlyBreakdown');
const {loanSaleTable}=await modules.load('loanSaleTable');
const {normalizePortfolio,addProperty,propertyProjection,withSharedFinance}=await modules.load('portfolio');
const {calculatePropertyReport}=await modules.load('reportData');
const {renderForecastReports,renderPurchasePlanReports}=await modules.load('reportHtml');
const {multiInvestment}=await modules.load('multiInvestment');
const hash=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value,(_,v)=>v instanceof Map?[...v]:v)).digest('hex');
const fingerprints={};
const record=(name,value)=>fingerprints[name]=hash(value);
for(let i=0;i<10;i++){
 const property={...defaultProperty,price:1800+i*100,rent:90000+i*4500,years:[1,10,35,40][i%4],rate:[0,.05,1.8,19.9][i%4],down:i*10,
  structure:i%3===0?'wood':i%3===1?'rc':undefined,constructionYear:1988+i,constructionMonth:1+i%12,depreciationMode:i===9?'none':i%3===2?'manual':'auto',acquisitionYear:2026,
  acquisitionTax:15,propertyTaxAnnual:87600,insuranceBilling:{period:'multiYear',years:5,amount:60000},reserveDeductible:i%2===0,costs:{management:12000,reserve:15000,other:1500}};
 const settings={...defaultProjection,startYear:2026,horizon:i===9?50:8,saleAfterMonths:[1,18,48,72][i%4],salePriceRatio:70+i*7,saleCosts:20,
  ratePeriods:[{startYear:2026,endYear:2028,intervalMonths:6,step:i%2===0?.25:-.5},{startYear:2030,endYear:null,intervalMonths:12,step:.3}],
  rentPeriods:[{startYear:2026,endYear:2029,mode:'percent',value:3},{startYear:2030,endYear:null,mode:i%2===0?'amount':'percent',value:i%2===0?3000:-2,capEnabled:true,capPercent:i%3*100}],managementInflation:1,reserveInflation:2,nisaReturn:3};
 const holding=projectCashFlow(property,settings,defaultProfile),sold=projectCashFlow(property,settings,defaultProfile,true);
 record(`projection-${i}`,{holding,sold,recovery:recoverySummary(holding,settings),statements:sold.map(y=>annualStatements(property,y)),monthly:monthlyBreakdown(property,sold),cash:['ordinary','salary'].flatMap(mode=>[false,true].map(tax=>annualCashFlows(property,sold,mode,tax)))});
 if(i<4)record(`loan-sale-${i}`,loanSaleTable(property,settings,defaultProfile));
 if(i<2){
  const portfolio=normalizePortfolio(null,property,2026,settings),input={portfolio,profile:defaultProfile,projection:settings};
  const reports=['optimistic','pessimistic'].map(key=>calculatePropertyReport(input,portfolio.selectedId,key));
  // Legacy baseline fields have no UI/report consumer and are intentionally outside this observable snapshot.
  record(`report-data-${i}`,reports.map(({baseline,holdingBaseline,...used})=>used));
  record(`report-html-${i}`,renderForecastReports(reports,{scope:'selected',annualDetails:true,monthlyDetails:true},'2026/11/21 12:00:00'));
 }
}
let portfolio=addProperty(normalizePortfolio(null),'second',true);
portfolio.finance={...portfolio.finance,rate:.05,years:10,yearsMode:'manual'};
for(const entry of portfolio.properties)entry.projection={...defaultProjection,startYear:2026,horizon:6,saleAfterMonths:60,ratePeriods:[{startYear:2026,endYear:null,intervalMonths:6,step:.25}],rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:5,capEnabled:true,capPercent:100}]};
for(let i=0;i<4;i++){
 const plan={forecast:i%2?'pessimistic':'optimistic',items:[{propertyId:portfolio.properties[0].id,year:2026,month:1,initialCash:null,...(i?{rateAdjustment:-.4,saleDate:{year:2030,month:6}}:{})},{propertyId:'second',year:2028,month:7,initialCash:i?1234500:null,rateAdjustment:-i/10,...(i===3?{saleDate:{year:2032,month:9}}:{})}]};
 if(i===0)plan.items.length=1;
 const result=multiInvestment(portfolio,defaultProfile,defaultProjection,plan);
 record(`purchase-plan-${i}`,result);
 if(i===3)record('purchase-html',renderPurchasePlanReports([result],{scope:'selected',annualDetails:true,monthlyDetails:true}));
}
record('portfolio-settings',portfolio.properties.map(p=>({projection:propertyProjection(portfolio,p,defaultProjection),property:withSharedFinance(p.facts,portfolio.finance)})));
const filename='tasks/refactor-2026-11-21-baseline.json';
if(process.argv.includes('--capture')){
 assert.ok(!fs.existsSync(filename),'A baseline already exists; do not replace evidence from before the refactor.');
 fs.writeFileSync(filename,JSON.stringify({description:'変更前の固定入力による全数値・PDF用HTMLのSHA-256。入力条件はscripts/check-refactor.mjs参照。',fingerprints},null,2)+'\n');
 console.log(`Captured ${Object.keys(fingerprints).length} baseline fingerprints.`);
}else{
 const baseline=JSON.parse(fs.readFileSync(filename,'utf8')).fingerprints;
 for(const [name,expected] of Object.entries(baseline))assert.equal(fingerprints[name],expected,`Behavior changed: ${name}`);
 assert.deepEqual(Object.keys(fingerprints),Object.keys(baseline));
 console.log(`${Object.keys(fingerprints).length} before/after fingerprints match exactly (including floating-point results and report HTML).`);
}
