import {test,expect} from 'bun:test';
import {loanSaleTable,applyLoanSaleScenario} from './loanSaleTable';
import {defaultProperty,defaultProjection,projectCashFlow,recoverySummary} from './calculator';
import {normalizePortfolio,updatePropertyProjection,addProperty,propertyProjection} from './portfolio';
import {saleRoi} from './saleRoi';
import {saleCellColor} from './saleCellColor';

test('same-yield valuation follows monthly rent while retaining the original gross yield',()=>{
 const p={...defaultProperty,price:1000,rent:50000};
 const table=loanSaleTable(p,{...defaultProjection,startYear:2026,rentPeriods:[{startYear:2026,endYear:2028,mode:'percent',value:20}]});
 expect(table.initialGrossYield).toBe(6);
 expect(table.sales[0].monthlyRent).toBe(50000);expect(table.sales[0].salePriceAtOriginalYield).toBeCloseTo(10000000);
 const revised=table.sales.find(r=>r.calendarYear===2028&&r.month===1)!;
 expect(revised.monthlyRent).toBe(60000);expect(revised.salePriceAtOriginalYield).toBeCloseTo(12000000);
});
test('same-yield valuation excludes vacancy and responds to declining rents',()=>{
 const p={...defaultProperty,price:1000,rent:50000,vacancy:100};
 const table=loanSaleTable(p,{...defaultProjection,startYear:2026,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-10}]});
 expect(table.sales[0].salePriceAtOriginalYield).toBeCloseTo(10000000);
 expect(table.sales.find(r=>r.calendarYear===2028)!.salePriceAtOriginalYield).toBeCloseTo(9000000);
});
test('zero original rent is unpriceable, and a later zero rent prices at zero',()=>{
 const invalid=loanSaleTable({...defaultProperty,rent:0},defaultProjection);
 expect(invalid.initialGrossYield).toBe(null);expect(invalid.sales[0].salePriceAtOriginalYield).toBe(null);
 const zero=loanSaleTable({...defaultProperty,rent:50000},{...defaultProjection,startYear:2026,rentPeriods:[{startYear:2026,endYear:null,mode:'percent',value:-100}]});
 expect(zero.sales.find(r=>r.calendarYear===2028)!.salePriceAtOriginalYield).toBe(0);
});

test('loan table reproduces the PDF loan and gross sale examples using matching conditions',()=>{
 const p={...defaultProperty,price:14840,down:0,years:40,rate:2.45,buildingRatio:100-8460/14840*100};
 const settings={...defaultProjection,startYear:2026,ratePeriods:[{startYear:2026,endYear:2035,intervalMonths:60,step:.5},{startYear:2036,endYear:2036,intervalMonths:60,step:.5}]};
 const table=loanSaleTable(p,settings);
 expect(Math.round(table.annual[0].debt)).toBe(5823674);
 expect(Math.round(table.annual[0].interest)).toBe(3611064);
 expect(Math.round(table.annual[0].balance)).toBe(146187390);
 expect(Math.round(table.annual[14].balance)).toBe(111795716);
 const fifteen=table.sales[179];
 expect(Math.round(fifteen.cells.find(c=>c.ratio===90)!.gross)).toBe(21764284);
 expect(Math.round(fifteen.cells.find(c=>c.id==='land')!.salePrice)).toBe(84600000);
 expect(table.annual[39].balance).toBe(0);expect(table.maxMonth).toBe(600);
});
test('holding comparisons ignore the selected early sale and preserve post-payoff cash',()=>{
 const p={...defaultProperty,years:2,rate:0,down:0};
 const table=loanSaleTable(p,{...defaultProjection,horizon:1,saleAfterMonths:1,ratePeriods:[]});
 expect(table.annual.length).toBe(2);expect(table.sales.length).toBe(144);
 expect(table.annual[1].balance).toBe(0);
 expect(table.sales[143].cells.find(c=>c.ratio===100)!.gross).toBe(p.price*10000);
 expect(table.sales[0].balance).toBeGreaterThan(table.sales[11].balance);
});
test('net comparison and scenario links agree with the existing simulation including tax and sale costs',()=>{
 const p={...defaultProperty,years:12,constructionYear:2026,structure:'wood' as const,acquisitionYear:2026,depreciationMode:'auto' as const};
 const settings={...defaultProjection,horizon:5,saleAfterMonths:1,saleCosts:25,ratePeriods:[{startYear:2026,endYear:2028,intervalMonths:6,step:.25}]};
 const table=loanSaleTable(p,settings);
 const cell=table.sales[180].cells.find(c=>c.ratio===110)!;
 const applied=applyLoanSaleScenario(settings,181,110);
 expect(applied.horizon).toBe(16);expect(applied.saleAfterMonths).toBe(181);expect(applied.salePriceRatio).toBe(110);
 expect(applied.ratePeriods).toEqual(settings.ratePeriods);expect(settings.horizon).toBe(5);
 const selected=recoverySummary(projectCashFlow(p,applied),applied).selected;
 expect(cell.net).toBeCloseTo(selected.saleNetAfterTransferTax);
 expect(cell.profit).toBeCloseTo(selected.saleProfitAfterTransferTax);
 expect(cell.gross-cell.net).toBeCloseTo(cell.costs+cell.transferTax);
 expect(selected.calendarYear).toBe(2041);expect(selected.month).toBe(1);
 const owned=projectCashFlow(p,applied).flatMap(r=>r.months).slice(0,181);
 const roi=saleRoi(p,selected,owned.reduce((s,m)=>s+m.operatingPayment,0),owned.reduce((s,m)=>s+m.loanInterest,0));
 expect(cell.roi!).toBeCloseTo(roi.roi!);
});
test('ROI coloring uses negative, white and five-point blue bands including exact boundaries',()=>{
 expect(saleCellColor(-1).backgroundColor).toBe('#e2e5e8');
 expect(saleCellColor(0).backgroundColor).toBe('#ffffff');
 expect(saleCellColor(5).backgroundColor).toBe('#ffffff');
 expect(saleCellColor(5.01).backgroundColor).toBe(saleCellColor(10).backgroundColor);
 expect(saleCellColor(10.01).backgroundColor===saleCellColor(10).backgroundColor).toBe(false);
 expect(saleCellColor(null).percentage).toBe(null);
});
test('applying a comparison changes only the selected property and persists its exact month and land ratio',()=>{
 let portfolio=addProperty(normalizePortfolio(null),'second');
 const original=propertyProjection(portfolio,portfolio.properties[0],defaultProjection);
 const target=applyLoanSaleScenario(defaultProjection,241,57.5);
 portfolio=updatePropertyProjection(portfolio,target);
 const restored=normalizePortfolio(JSON.parse(JSON.stringify(portfolio)));
 expect(propertyProjection(restored,restored.properties[1],defaultProjection).saleAfterMonths).toBe(241);
 expect(propertyProjection(restored,restored.properties[1],defaultProjection).salePriceRatio).toBe(57.5);
 expect(propertyProjection(restored,restored.properties[0],defaultProjection)).toEqual(original);
});
test('aligned sale rows supply matching year-to-date repayment and zero payments after payoff',()=>{
 const p={...defaultProperty,years:2,rate:0,down:0};
 const table=loanSaleTable(p,{...defaultProjection,ratePeriods:[]});
 const january=table.sales[12];
 expect(january.month).toBe(1);expect(january.repayment.debt).toBeCloseTo(p.price*10000/24);
 const december=table.sales[23];
 expect(december.repayment.debt).toBeCloseTo(table.annual[1].debt);
 expect(december.balance).toBe(0);
 expect(table.sales[35].repayment.debt).toBe(0);
 expect(table.sales[35].repayment.interest).toBe(0);
 expect(table.sales[35].repayment.principal).toBe(0);
});
