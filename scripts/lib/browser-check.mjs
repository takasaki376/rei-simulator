import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {setTimeout as delay} from 'node:timers/promises';

const freePort=()=>new Promise((resolve,reject)=>{const probe=net.createServer();probe.once('error',reject);probe.listen(0,'127.0.0.1',()=>{const port=probe.address().port;probe.close(()=>resolve(port));});});

// Own only the server and browser started by this check.
export async function startBrowserCheck(){
const port=await freePort(),debugPort=await freePort();
const browserRoot=process.env.LOCALAPPDATA?path.join(process.env.LOCALAPPDATA,'ms-playwright'):'';
const installed=browserRoot&&fs.existsSync(browserRoot)?fs.readdirSync(browserRoot).filter(n=>n.startsWith('chromium_headless_shell-')).sort((a,b)=>Number(b.split('-').at(-1))-Number(a.split('-').at(-1))):[];
const executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||(installed.length?path.join(browserRoot,installed[0],'chrome-headless-shell-win64','chrome-headless-shell.exe'):null);
if(!executable||!fs.existsSync(executable))throw new Error('Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to an installed Chromium headless executable.');
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{stdio:'ignore'});
let browser,ws;
const close=()=>{ws?.close();browser?.kill();server.kill();};
try{
 for(let i=0;i<60;i++){try{if((await fetch(`http://127.0.0.1:${port}`)).ok)break;}catch{}await delay(250);}
 browser=spawn(executable,[`--remote-debugging-port=${debugPort}`,'--no-sandbox','--disable-gpu','--no-first-run','--window-size=1400,1000','about:blank'],{stdio:'inherit'});
 let targets;for(let i=0;i<100;i++){try{targets=await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();if(targets.length)break;}catch{}if(browser.exitCode!==null)break;await delay(100);}
 if(!targets?.length)throw new Error(`Chromium did not expose DevTools (exit code: ${browser.exitCode}).`);
 ws=new WebSocket(targets[0].webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
 let id=0;const pending=new Map();
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const q=pending.get(m.id);pending.delete(m.id);if(m.error)q.reject(new Error(m.error.message));else q.resolve(m.result);}});
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const message={id:++id,method,params};pending.set(id,{resolve,reject});ws.send(JSON.stringify(message));});
 const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error((r.exceptionDetails.exception?.description??r.exceptionDetails.text)+' BODY: '+await evaluate('document.body.innerText.slice(-2000)'));return r.result.value;};
 const wait=async(expression,label)=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await delay(100);}throw new Error(`Timeout: ${label}`);};
 return {port,debugPort,targets,cdp,evaluate,wait,close};
}catch(error){close();throw error;}
}
