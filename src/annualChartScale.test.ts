import {test,expect} from 'bun:test';
import {annualChartScale} from './annualChartScale';
test('annual peaks use an empty axis break with exactly 70 percent allocated to ordinary years',()=>{
 const ordinary=[-500000,-100000,0],values=[...ordinary,6000000,9000000];
 const axis=annualChartScale(values,ordinary,true);
 expect(axis.broken).toBe(true);
 expect(axis.y(-500000)-axis.y(0)).toBeCloseTo(205*.7);
 expect(axis.y(9000000)).toBeCloseTo(25);
 expect(axis.y(-500000)).toBeCloseTo(230);
 expect(values.some(v=>v>axis.gap!.low&&v<axis.gap!.high)).toBe(false);
 expect(axis.y(6000000)).toBeLessThan(axis.gap!.top);
});
test('linear display is retained without a large empty interval or when disabled',()=>{
 expect(annualChartScale([-100,0,100,200],[-100,0,100],true).broken).toBe(false);
 expect(annualChartScale([-500000,0,9000000],[-500000,0],false).broken).toBe(false);
 expect(annualChartScale([],[],true).broken).toBe(false);
 expect(annualChartScale([-1000,-100,0],[-1000,-100,0],true).broken).toBe(false);
});
test('separate sale values stay ordered and identical amounts map to identical positions',()=>{
 const axis=annualChartScale([-500000,-100000,0,6000000,9000000],[-500000,-100000,0],true);
 const ordered=[-500000,-100000,0,6000000,9000000];
 expect(ordered.slice(1).every((v,i)=>axis.y(v)<axis.y(ordered[i]))).toBe(true);
 expect(Number.isFinite(annualChartScale([0,1000000],[0],true).y(0))).toBe(true);
});

test('multiple property sale peaks and purchase-year losses still allow ordinary-year zoom',()=>{
 const ordinary=[-3500000,-2000000,0,3300000];
 const values=[...ordinary,-8360000,12000000,82460000];
 const axis=annualChartScale(values,ordinary,true),linear=annualChartScale(values,ordinary,false);
 expect(axis.broken).toBe(true);
 expect(linear.broken).toBe(false);
 expect(values.some(v=>v>axis.gap!.low&&v<axis.gap!.high)).toBe(false);
 expect(axis.y(-8360000)).toBeCloseTo(230);
 expect(axis.y(82460000)).toBeCloseTo(25);
 expect(axis.y(-3500000)-axis.y(3300000)).toBeGreaterThan(linear.y(-3500000)-linear.y(3300000));
 const sorted=[...values].sort((a,b)=>a-b);
 expect(sorted.every((v,i)=>i===0||axis.y(v)<axis.y(sorted[i-1]))).toBe(true);
});
