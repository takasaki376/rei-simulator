// SVG design fixtures only. Do not use these samples as a calculation engine.
export const statementStates={normal:'通常の保有年',purchase:'購入初年',sale:'売却年',tax:'売却後の納税年',deficit:'赤字・預金マイナス',maintenance:'積立・取崩し'} as const;
export type StatementState=keyof typeof statementStates;
export type Amount=number|null;
export type StatementSample={year:number;bs:number[];pl:number[];cf:Amount[];fund:number[]};
// bs: property, deposits, fund, assets, debt, equity
// pl: gross, vacancy, renewal, income, repair, cleaning, operating, interest,
//     depreciation, acquisition tax, expenses, profit, sale price, sale costs, transfer tax
// cf: income, operating payments excl. insurance/property tax, property tax, insurance,
//     interest, income tax settlement, prior resident tax, older resident tax,
//     resident subtotal, operating CF, principal, holding CF, initial payment,
//     sale price, sale costs, sale repayment, net CF, cumulative CF,
//     next income tax, next resident tax, next property tax, later resident tax
export const statementSamples:Record<StatementState,StatementSample>={
 normal:{year:2027,bs:[24000000,96000,60000,24156000,20720000,3436000],pl:[1200000,-60000,0,1140000,0,0,324000,180000,720000,0,1224000,-84000,0,0,0],cf:[1140000,-222000,-90000,-12000,-180000,0,0,0,0,636000,-480000,156000,0,0,0,0,156000,-4244000,null,0,90000,0],fund:[60000,0,0,60000]},
 purchase:{year:2026,bs:[24000000,-4400000,0,19600000,21200000,-1600000],pl:[1200000,-60000,0,1140000,0,0,324000,180000,720000,200000,1424000,-284000,0,0,0],cf:[1140000,-222000,-90000,-12000,-180000,0,0,0,0,636000,-480000,156000,-4400000,0,0,0,-4244000,-4244000,null,0,90000,0],fund:[0,0,0,0]},
 sale:{year:2036,bs:[0,6300000,0,6300000,0,6300000],pl:[1200000,-60000,0,1140000,0,0,324000,180000,720000,0,1224000,-84000,23500000,800000,500000],cf:[1140000,-222000,-90000,-12000,-180000,0,0,0,0,636000,-480000,156000,0,23500000,-800000,-16400000,6456000,3460000,null,0,90000,0],fund:[60000,0,120000,0]},
 tax:{year:2037,bs:[0,5780000,0,5780000,0,5780000],pl:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,500000],cf:[0,0,0,0,0,-400000,-100000,-20000,-120000,-520000,0,-520000,0,0,0,0,-520000,2940000,null,0,0,0],fund:[0,0,0,0]},
 deficit:{year:2029,bs:[24000000,-500000,60000,23560000,20720000,2840000],pl:[1200000,-240000,0,960000,0,276000,600000,300000,720000,0,1620000,-660000,0,0,0],cf:[960000,-498000,-90000,-12000,-300000,0,0,0,0,60000,-480000,-420000,0,0,0,0,-420000,-5000000,null,0,90000,0],fund:[60000,0,0,60000]},
 maintenance:{year:2030,bs:[24000000,84000,60000,24144000,20720000,3424000],pl:[1200000,-60000,0,1140000,180000,0,504000,180000,720000,0,1404000,-264000,0,0,0],cf:[1140000,-402000,-90000,-12000,-180000,0,0,0,0,456000,-480000,-24000,0,0,0,0,-24000,-4424000,null,0,90000,0],fund:[120000,180000,0,60000]},
};
// All-property samples from frame 44. These are independent sample results;
// never calculate a portfolio total by adding a sample property to this total.
export const planStatementSamples:Record<StatementState,{year:number;annual:number;cumulative:number;investment:number;incomeTax:number;residentTax:number;propertyAnnual:number;propertyCumulative:number;transferOut:number}>={
 normal:{year:2031,annual:786000,cumulative:-20326000,investment:696000,incomeTax:60000,residentTax:30000,propertyAnnual:156000,propertyCumulative:-4244000,transferOut:0},
 purchase:{year:2026,annual:-4244000,cumulative:-4244000,investment:-4244000,incomeTax:0,residentTax:0,propertyAnnual:-4244000,propertyCumulative:-4244000,transferOut:0},
 sale:{year:2036,annual:6996000,cumulative:-13500000,investment:6996000,incomeTax:0,residentTax:0,propertyAnnual:6456000,propertyCumulative:3460000,transferOut:0},
 tax:{year:2037,annual:20000,cumulative:-13480000,investment:540000,incomeTax:-400000,residentTax:-120000,propertyAnnual:-500000,propertyCumulative:2960000,transferOut:5800000},
 deficit:{year:2029,annual:-330000,cumulative:-21730000,investment:-420000,incomeTax:60000,residentTax:30000,propertyAnnual:-420000,propertyCumulative:-5000000,transferOut:0},
 maintenance:{year:2030,annual:516000,cumulative:-20596000,investment:516000,incomeTax:0,residentTax:0,propertyAnnual:-24000,propertyCumulative:-4424000,transferOut:0},
};
export const statementDescriptions:Record<StatementState,string>={normal:'年末の既存結果を参照。0円の項目も表示：ON ／ 金額は読み取り専用。',purchase:'購入月の自己負担と不動産取得税の表示例。金額は既存結果の受取枠です。',sale:'年末の物件価値・残債は0円。売却入金・費用・残債精算と、賃貸PLを分けます。',tax:'売却後も前年所得分の税金を支払う状態。物件価値0円と支払税額を区別します。',deficit:'預金や収支がマイナスになる状態。0円や算定不可へ置き換えません。',maintenance:'積立とメンテ実費の取崩しがある年。内部振替と外部支出を二重計上しません。'};
