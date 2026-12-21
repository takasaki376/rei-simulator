import type {AnnualProjectionRow} from './annualStatements';

// Reuse the existing actual-sale CF and each-year-end-sale comparison. No loan,
// tax, vacancy or operating expense calculation is repeated in the chart.
export function integratedForecast(rows:AnnualProjectionRow[],holding:AnnualProjectionRow[]){
 const byYear=new Map(holding.map(row=>[row.calendarYear,row]));
 return rows.map((row,index)=>({year:row.calendarYear,elapsedYear:row.year,
  annualCashFlow:row.cumulativeInvestment-(rows[index-1]?.cumulativeInvestment??0),income:row.income+row.months.reduce((sum,m)=>sum+m.vacancyLoss,0),
  expenses:row.income+row.months.reduce((sum,m)=>sum+m.vacancyLoss,0)+row.saleIncome-(row.cumulativeInvestment-(rows[index-1]?.cumulativeInvestment??0)),
  cumulative:row.cumulativeInvestment,saleCumulative:byYear.get(row.calendarYear)?.saleProfitInvestment??null,
  hypotheticalSalePrice:byYear.get(row.calendarYear)?.months.at(-1)?.salePrice??null,
  actualSaleIncome:row.saleIncome,
 }));
}

export function integratedAxes(left:readonly number[],right:readonly number[]){
 const extent=(values:readonly number[])=>({positive:Math.max(0,...values),negative:Math.max(0,...values.map(v=>-v))});
 const a=extent(left),b=extent(right),positive=a.positive>0||b.positive>0,negative=a.negative>0||b.negative>0;
 const fraction=negative?(positive?Math.max(.2,Math.min(.65,Math.max(a.negative/(a.positive+a.negative||1),b.negative/(b.positive+b.negative||1)))):1):0;
 const scale=({positive,negative}:{positive:number;negative:number})=>{
  const span=Math.max(1,fraction<1?positive/(1-fraction):0,fraction>0?negative/fraction:0);
  const max=span*(1-fraction),min=-span*fraction;
  return {min,max,y:(v:number)=>30+(max-v)/span*300,ticks:Array.from({length:5},(_,i)=>max-span*i/4)};
 };
 return {left:scale(a),right:scale(b)};
}
