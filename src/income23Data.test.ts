import {test,expect} from 'bun:test';
import {income23Data} from './income23Data';
import {annual18Data} from './annual18Data';
import {defaultProperty,defaultProjection,defaultProfile,projectCashFlow} from './calculator';
test('23 shares annual CF and classified lines without double counting repairs and reserves',()=>{
 const p={...defaultProperty,rent:107500,repairEvents:[{id:'repair',name:'repair',year:2027,month:5,amount:150000}]},rows=projectCashFlow(p,{...defaultProjection,horizon:4,saleAfterMonths:30},defaultProfile,true),before=JSON.stringify(rows),out=income23Data(p,rows),annual=annual18Data(p,rows);
 out.forEach((y,i)=>{expect(y.cf).toBe(annual[i].cf);expect(y.operating).toBe(-annual[i].operating);const classified=y.lines.filter(l=>['確定収入・支出','内部積立','シミュレーション増減'].includes(l.group));expect(classified.reduce((n,l)=>n+l.annual,0)).toBeCloseTo(y.cf,5);expect(y.lines.find(l=>l.key==='repair')!.group).toBe('参考・実支払');expect(y.months.reduce((n,m)=>n+m.cf,0)).toBeCloseTo(y.cf,5);});expect(JSON.stringify(rows)).toBe(before);
});
test('23 exposes three kinds, dynamic expense items and reference year-end fund balance',()=>{
 const rows=projectCashFlow(defaultProperty,{...defaultProjection,horizon:1},defaultProfile,true),y=income23Data(defaultProperty,rows)[0];for(const label of ['税理士費用','設備保証料','その他の費用','ローン元金（登録金利基準）','ローン利息（登録金利基準）'])expect(y.lines.some(l=>l.label===label)).toBe(true);for(const group of ['確定収入・支出','内部積立','シミュレーション増減'])expect(y.lines.some(l=>l.group===group)).toBe(true);expect(y.lines.find(l=>l.key==='fundBalance')!.annual).toBe(rows[0].repairFund.balance);
});
