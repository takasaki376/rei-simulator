import {test,expect} from 'bun:test';
import {multiInvestmentDetailsTsv} from './multiInvestmentDetailsTsv';
import {multiInvestment} from './multiInvestment';
import {defaultProperty,defaultProjection,defaultProfile} from './calculator';
import {normalizePortfolio,addProperty} from './portfolio';

const settings={...defaultProjection,startYear:2026,horizon:4,saleAfterMonths:48};
function fixture(){const p=addProperty(normalizePortfolio(null,{...defaultProperty,name:'返済先',price:1000,down:100,closing:5,acquisitionTax:10,rate:2,years:35,rent:100001,vacancy:3.33,costs:{management:1234.56,reserve:2345.67}},2026,settings),'source',true);p.finance.yearsMode='manual';p.properties[1].facts.name='資金元';return p;}
const plan={forecast:'optimistic' as const,items:[{propertyId:'initial-property',year:2026,month:1,initialCash:null},{propertyId:'source',year:2028,month:7,initialCash:300000,saleDate:{year:2029,month:6}}],prepayments:[{id:'own',funding:'owner' as const,targetPropertyId:'initial-property',year:2026,month:12,amount:200000},{id:'sale',funding:'property' as const,propertySource:'sale' as const,sourcePropertyId:'source',targetPropertyId:'initial-property',year:2026,month:12,amount:null}]};

test('all property years export signed BS/PL/CF details, shifted totals and exact rounding reconciliation',()=>{
 const result=multiInvestment(fixture(),defaultProfile,settings,plan);
 const cells=multiInvestmentDetailsTsv(result).split('\n').slice(1).map(line=>line.split('\t'));
 expect(cells.every(row=>row.length===9)).toBe(true);
 expect(cells.every(row=>row.slice(5).filter(Boolean).every(value=>/^-?\d+$/.test(value)))).toBe(true);
 for(const year of result.rows){
  const date=`${year.calendarYear}/12`;
  for(const p of year.parts){
   const group=cells.filter(row=>row[0]===date&&row[1]===p.name);
   const bs=group.filter(row=>row[2]==='BS'),pl=group.filter(row=>row[2]==='PL'),cf=group.filter(row=>row[2]==='CF');
   const find=(label:string)=>group.find(row=>`${row[2]}：${row[3]}`===label)!;
   const sum=(rows:string[][],column:number)=>rows.reduce((n,row)=>n+Number(row[column]),0);
   expect(sum(bs,5)).toBe(Number(find('BS：資産合計')[6]));
   expect(sum(bs,6)).toBe(Number(find('BS：純資産')[7]));
   expect(sum(pl,5)).toBe(Number(find('PL：運営費の必要経費（小計）')[6]));
   expect(sum(pl,6)).toBe(Number(find('PL：必要経費合計')[7]));
   expect(sum(pl,7)).toBe(Number(find('PL：不動産所得（青色申告特別控除前）')[8]));
   expect(Number(find('PL：不動産所得（青色申告特別控除前）')[8])).toBe(Math.round(p.propertyIncome)||0);
   expect(sum(cf,5)).toBe(Number(find('CF：年間収支（初期自己負担・売却・譲渡所得税を含む）')[6]));
   expect(sum(cf,5)).toBe(Math.round(p.investmentCashFlow-p.initialPayment)||0);
   if(p.ownedMonths)expect(Number(find('CF：確定収入・支出／ローン元金（登録金利基準）')[5])<=0).toBe(true);
   if(p.ownedMonths)expect(Number(find('CF：確定収入・支出／家賃収入（登録家賃）')[5])>=0).toBe(true);
   expect(cf.some(row=>row[3].includes('減価償却'))).toBe(false);
  }
  const global=cells.filter(row=>row[0]===date&&row[1]==='全物件合計');
  expect(Number(global.find(row=>row[2]==='CF'&&row[3]==='全物件の年間収支')![7])).toBe(Math.round(year.cashFlow)||0);
  expect(Number(global.find(row=>row[2]==='CF'&&row[3]==='全物件の累計収支')![8])).toBe(Math.round(year.cumulative)||0);
 }
});
test('transfers stay in reference rows and copy sanitizes multiline property names',()=>{
 const p=fixture();p.properties[1].facts.name='資金元\t２\n号';
 const result=multiInvestment(p,defaultProfile,settings,plan),tsv=multiInvestmentDetailsTsv(result);
 expect(tsv.includes('資金元 ２ 号')).toBe(true);
 expect(tsv.includes('資金振替・参考\t他物件からの充当（収入に含めない）')).toBe(true);
 expect(result.prepayments.some(e=>e.eventId==='sale'&&e.amount>0)).toBe(true);
});
