import {describe,expect,test} from 'bun:test';
import {mergeStoredChanges} from './storageMerge';
describe('保存データの同時編集',()=>{
 test('別項目・別物件の外部変更を維持して敷地面積だけ更新する',()=>{const base={portfolio:{selectedId:'a',properties:[{id:'a',facts:{siteArea:100,rent:90000}},{id:'b',facts:{siteArea:200,rent:70000}}]}};const local=structuredClone(base),remote=structuredClone(base);local.portfolio.properties[0].facts.siteArea=333.25;remote.portfolio.properties[0].facts.rent=95000;remote.portfolio.properties[1].facts.siteArea=222;remote.portfolio.selectedId='b';const result=mergeStoredChanges(base,local,remote);expect(result.portfolio.properties[0].facts).toEqual({siteArea:333.25,rent:95000});expect(result.portfolio.properties[1].facts.siteArea).toBe(222);expect(result.portfolio.selectedId).toBe('a');expect(remote.portfolio.properties[0].facts.siteArea).toBe(100);});
 test('同じ敷地面積の競合は上書きしない',()=>{let message='';try{mergeStoredChanges({siteArea:100},{siteArea:200},{siteArea:300},'facts');}catch(e){message=(e as Error).message;}expect(message.includes('敷地面積')).toBe(true);});
 test('外部の追加物件と並び順を維持する',()=>{const base=[{id:'a',x:1},{id:'b',x:2}],local=[{id:'a',x:3},{id:'b',x:2}],remote=[{id:'b',x:2},{id:'a',x:1},{id:'c',x:4}];expect(mergeStoredChanges(base,local,remote)).toEqual([{id:'b',x:2},{id:'a',x:3},{id:'c',x:4}]);});
 test('編集中の物件が外部削除されたら保存を止める',()=>{let blocked=false;try{mergeStoredChanges([{id:'a',x:1}],[{id:'a',x:2}],[]);}catch{blocked=true;}expect(blocked).toBe(true);});
 test('IDのない配列を両画面で編集した場合は勝手に結合しない',()=>{let blocked=false;try{mergeStoredChanges([1],[2],[3]);}catch{blocked=true;}expect(blocked).toBe(true);});
 test('０・未登録と未知項目を保持する',()=>{expect(mergeStoredChanges({x:1,y:2},{x:0,y:2},{x:1,y:2,unknown:7})).toEqual({x:0,y:2,unknown:7});expect(mergeStoredChanges({x:1,y:2},{y:2},{x:1,y:3})).toEqual({y:3});});
});
