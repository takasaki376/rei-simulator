import assert from 'node:assert/strict';
import {startBrowserCheck} from './lib/browser-check.mjs';
const {port,cdp,evaluate,wait,close}=await startBrowserCheck();
try{
 await cdp('Page.enable');await cdp('Page.navigate',{url:`http://127.0.0.1:${port}`});await wait(`!!localStorage.getItem('rei-portfolio-v2')`,'initial storage');
 await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`!!document.querySelector('.purchase-plan-toolbar')`,'toolbar');
 const button=async text=>evaluate(`Array.from(document.querySelectorAll('.purchase-plan-toolbar button')).find(b=>b.textContent.trim()===${JSON.stringify(text)}).click()`);
 const choose=async(label,value)=>evaluate(`(()=>{const e=document.querySelector('[aria-label=${JSON.stringify(label)}]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const rename=async name=>{await evaluate(`(()=>{const e=document.querySelector('[aria-label="購入プラン名"]');e.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(name)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);await evaluate(`document.querySelector('[aria-label="購入プラン名"]').blur()`);await wait(`document.querySelector('[aria-label="購入プランを切り替え"] option:checked').textContent===${JSON.stringify(name)}`,'renamed');};
 const computed=()=>wait(`document.querySelector('#view-panel-multi-purchase .deferred-calculation')?.dataset.calculationState==='computed'`,'calculated');
 const state=()=>evaluate(`JSON.parse(localStorage.getItem('rei-portfolio-v2'))`);
 await rename('早期売却');await choose('1件目の売却時期の指定方法','custom');await choose('1件目の売却年','2030');await computed();
 const a=await evaluate(`document.querySelector('[aria-label="購入プランを切り替え"]').value`);
 await button('＋ 新しいプラン');await wait(`document.querySelector('[aria-label="購入プランを切り替え"]').options.length===2`,'created');await rename('長期保有');
 await evaluate(`document.querySelector('[aria-label="購入計画に使う予測"] [data-forecast="pessimistic"]').click()`);
 await choose('1件目の売却時期の指定方法','custom');await choose('1件目の売却年','2040');await computed();
 const b=await evaluate(`document.querySelector('[aria-label="購入プランを切り替え"]').value`);assert.notEqual(a,b);
 await choose('購入プランを切り替え',a);await computed();assert.equal(await evaluate(`document.querySelector('[aria-label="1件目の売却年"]').value`),'2030');assert.equal(await evaluate(`document.querySelector('[aria-label="購入計画に使う予測"] [aria-pressed=true]').dataset.forecast`),'optimistic');
 await choose('購入プランを切り替え',b);await computed();assert.equal(await evaluate(`document.querySelector('[aria-label="1件目の売却年"]').value`),'2040');
 await button('選択プランを複製');await wait(`document.querySelector('[aria-label="購入プランを切り替え"]').options.length===3`,'duplicated');await choose('1件目の売却年','2035');
 await choose('購入プランを切り替え',b);assert.equal(await evaluate(`document.querySelector('[aria-label="1件目の売却年"]').value`),'2040');
 await wait(`JSON.parse(localStorage.getItem('rei-portfolio-v2')).purchasePlans?.length===3&&JSON.parse(localStorage.getItem('rei-portfolio-v2')).selectedPurchasePlanId===${JSON.stringify(b)}`,'saved');
 await cdp('Page.reload');await wait(`!!document.querySelector('#nav-multi-purchase')`,'reload');await evaluate(`document.querySelector('#nav-multi-purchase').click()`);await wait(`!!document.querySelector('.purchase-plan-toolbar')`,'restored');assert.equal(await evaluate(`document.querySelector('[aria-label="購入プランを切り替え"]').value`),b);assert.equal((await state()).purchasePlans.length,3);
 await button('選択プランを削除');await wait(`document.querySelector('[aria-label="購入プランを切り替え"]').options.length===2`,'deleted');
 console.log('Multiple purchase plans verified: naming, create, independent forecast/sale years, switch, deep copy, persistence and deletion.');
}finally{close();}
