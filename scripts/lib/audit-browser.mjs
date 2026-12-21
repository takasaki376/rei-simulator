import {startBrowserCheck} from './browser-check.mjs';
export async function startAuditBrowser(){
 const browser=await startBrowserCheck();
 const bounded=(fn,label)=>(...args)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Audit timeout: '+label+' '+String(args[0]).slice(0,120))),15000);Promise.resolve(fn(...args)).then(resolve,reject).finally(()=>clearTimeout(timer));});
 return {...browser,cdp:bounded(browser.cdp,'CDP'),evaluate:bounded(browser.evaluate,'evaluate'),wait:bounded(browser.wait,'wait')};
}
