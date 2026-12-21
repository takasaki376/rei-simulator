// Isolated test data from the existing screen 04 audit. Never use user storage.
import {createTypeScriptModules} from './typescript-modules.mjs';
const mods=createTypeScriptModules(),c=await mods.load('calculator'),p=await mods.load('portfolio'),m=await mods.load('management');
export const settings={...c.defaultProjection,startYear:2026,horizon:40,saleAfterMonths:120};
export const profile=c.defaultProfile;
export function fixture(name){
 const facts={...c.defaultProperty,name:'中野レジデンス',price:2400,rent:100000,constructionYear:2008,constructionMonth:3,propertyType:'condominium',closing:140,acquisitionTax:20,costs:{management:6000,reserve:7500,other:0,tax:7500,insurance:1000}},portfolio=p.normalizePortfolio(null,facts,2026,settings),first=portfolio.properties[0],company=m.newManagementCompany('audit-company','青葉プロパティ');
 first.id='p1';portfolio.selectedId='p1';first.managementCompanyId=company.id;first.forecasts={optimistic:settings,pessimistic:settings};first.selectedForecast='optimistic';portfolio.managementCompanies=[company];
 const second=structuredClone(first),third=structuredClone(first);second.id='p2';second.facts.name='三軒茶屋ハイツ';third.id='p3';third.facts.name='大宮ガーデン';portfolio.properties.push(second,third);
 const plan={forecast:'optimistic',items:[{propertyId:'p1',year:2026,month:1,initialCash:null,saleDate:{year:2036,month:12}},{propertyId:'p2',year:2028,month:1,initialCash:null,saleDate:{year:2038,month:12}},{propertyId:'p3',year:2030,month:1,initialCash:null,saleDate:{year:2055,month:12}}],prepayments:[{id:'pre1',funding:'property',propertySource:'sale',sourcePropertyId:'p1',targetPropertyId:'p3',year:2037,month:1,amount:null}]};
 const actions=[];
 if(name.includes('繰上返済なし'))plan.prepayments=[];
 if(name.includes('充当額0円')){plan.items[0].saleDate={year:2035,month:9};plan.prepayments=[{id:'owner-zero',funding:'owner',targetPropertyId:'p1',year:2036,month:6,repeat:true,amount:100000},{id:'sale-zero',funding:'property',propertySource:'sale',sourcePropertyId:'p2',targetPropertyId:'p1',year:2037,month:1,amount:null},{id:'rent-zero',funding:'property',propertySource:'rent',sourcePropertyId:'p3',targetPropertyId:'p1',year:2037,month:1,amount:null}];}
 if(name.includes('初期自己負担0円')){plan.items[0].initialCash=0;plan.items[0].buildingAtPurchase='sameAge';}
 if(name.includes('１件目の初期自己負担'))plan.items[0].initialCash=3000000;
 if(name.includes('購入日と金利')){first.facts.purchaseTerms={date:'2027-06-15',rate:1.8,initialCash:4400000};plan.items[0].saleDate=null;first.forecasts={optimistic:{...settings,saleAfterMonths:100},pessimistic:{...settings,saleAfterMonths:100}};}
 if(name.includes('全物件を折りたたみ'))actions.push({kind:'accordion',open:false});
 if(name.includes('３物件の条件'))actions.push({kind:'accordion',open:true});
 if(name.includes('年間収支'))actions.push({kind:'mode',text:'年間収支（③と同じ基準）'});
 if(name.includes('累計収支'))actions.push({kind:'mode',text:'累計収支'});
 if(name.includes('拡大OFF'))actions.push({kind:'checkbox',text:'通常年',checked:false});
 if(name.includes('拡大ON')){first.forecasts={optimistic:{...settings,salePriceRatio:500},pessimistic:{...settings,salePriceRatio:500}};plan.prepayments=[];actions.push({kind:'checkbox',text:'通常年',checked:true});}
 if(name.includes('税効果ON'))actions.push({kind:'checkbox',text:'本業の税効果',checked:true});
 if(name.includes('ツールチップ')||name.includes('内訳と'))actions.push({kind:'hover',year:name.includes('2045')?2045:2035});
 if(/年間CF・拡大|年間収支/.test(name)&&!actions.some(a=>a.kind==='hover'))actions.push({kind:'hover',year:2035});
 if(name.includes('2045年末'))actions.push({kind:'year',year:2045});
 if(name.includes('３区分内訳展開'))actions.push({kind:'classificationDetails'});
 if(name.includes('物件・金利優遇'))actions.push({kind:'select',label:'金利優遇'});
 if(name.includes('年月カレンダー'))actions.push({kind:'calendar',label:'購入年月をカレンダーで選択'});
 if(name.includes('入力エラー'))actions.push({kind:'invalidCash'});
 if(name.includes('入力不足')){delete first.facts.constructionYear;delete first.facts.constructionMonth;actions.push({kind:'missingMonth'});}
 if(name.includes('計算エラー'))plan.items[1].propertyId='p1';
 if(name.includes('結果なし'))plan.items=[];
 if(name.includes('結果未算出')||name.includes('結果更新中')||name.includes('計算エラー'))actions.push({kind:'unavailableResultState',state:name});
 if(/自動保存/.test(name))actions.push({kind:'accordion',open:false});
 if(name.includes('保存中'))actions.push({kind:'saving'});
 if(name.includes('保存できません'))actions.push({kind:'saveFailure'});
 if(name.includes('別の画面で変更'))actions.push({kind:'conflict'});
 if(name.includes('算定済み全額0円')){
  plan.prepayments=[];portfolio.finance={...portfolio.finance,down:2400};company.finance={...portfolio.finance,down:2400,rate:0,vacancy:0};
  for(const property of portfolio.properties){property.facts.rent=0;property.facts.closing=0;property.facts.acquisitionTax=0;property.facts.costs={management:0,reserve:0,other:0,tax:0,insurance:0};property.forecasts={optimistic:{...settings,salePriceRatio:0,saleCosts:0},pessimistic:{...settings,salePriceRatio:0,saleCosts:0}};}
  for(const row of plan.items)row.initialCash=0;
 }
 portfolio.purchasePlans=[{id:'audit-plan',name:'段階購入・3物件プラン',plan}];portfolio.selectedPurchasePlanId='audit-plan';portfolio.purchasePlan=plan;
 return {portfolio,actions};
}