import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require=createRequire(import.meta.url);
const port=5174, host='127.0.0.1';
const mode=process.argv[2];
if(!['dev','start'].includes(mode))throw new Error('Expected dev or start');
const probe=net.createServer();
probe.once('error',error=>{
 console.error(`ポート${port}を使用できません: ${error.message}`);
 if(error.code==='EADDRINUSE') {
  if(process.platform==='win32') {
   try {
    const output=execFileSync('netstat',['-ano','-p','tcp'],{encoding:'utf8'});
    const ids=new Set(output.split(/\r?\n/).map(line=>line.trim().split(/\s+/)).filter(cols=>cols[0]==='TCP'&&cols[1]?.endsWith(`:${port}`)&&cols[3]==='LISTENING').map(cols=>cols[4]).filter(id=>/^\d+$/.test(id)));
    for(const id of ids)console.error(`停止する場合（PowerShell）: Stop-Process -Id ${id}`);
   } catch {}
   console.error(`確認: Get-NetTCPConnection -LocalPort ${port} -State Listen | Select-Object OwningProcess`);
  } else console.error(`確認: lsof -nP -iTCP:${port} -sTCP:LISTEN\n停止する場合: kill <PID>`);
 }
 process.exitCode=1;
});
probe.listen(port,host,()=>probe.close(()=>{
 const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),mode,'--hostname',host,'--port',String(port)],{stdio:'inherit'});
 child.on('error',error=>{console.error(error);process.exitCode=1;});
 child.on('exit',code=>{process.exitCode=code??1;});
}));
