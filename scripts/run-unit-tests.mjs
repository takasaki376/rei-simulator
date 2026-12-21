// Dependency-free fallback for this repository's synchronous bun:test suites.
// The canonical `npm test` remains unchanged; this runner uses installed TypeScript.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTypeScriptModules} from './lib/typescript-modules.mjs';

const modules=createTypeScriptModules();
for(const name of fs.readdirSync('src').filter(n=>n.endsWith('.ts')&&!n.endsWith('.test.ts')&&!n.endsWith('.d.ts')).map(n=>n.slice(0,-3)))globalThis[name]=await modules.load(name);
let passed=0,failed=0;
globalThis.describe=(_,run)=>run();
globalThis.test=(name,run)=>{try{const result=run();assert.ok(!result?.then,'This fallback supports synchronous tests only.');passed++;}catch(error){failed++;console.error(`FAIL ${name}: ${error.message}`);}};
globalThis.expect=actual=>({
 toBe:expected=>assert.equal(actual,expected),
 toEqual:expected=>assert.deepEqual(actual,expected),
 toBeCloseTo:(expected,digits=2)=>assert.ok(Math.abs(actual-expected)<.5*10**-digits,`${actual} is not close to ${expected}`),
 toBeLessThan:expected=>assert.ok(actual<expected),
 toBeGreaterThan:expected=>assert.ok(actual>expected),
});
for(const file of fs.readdirSync('src').filter(n=>n.endsWith('.test.ts'))){
 const source=fs.readFileSync(`src/${file}`,'utf8').replace(/import\s*\{[^}]+\}\s*from ['"]bun:test['"];?/g,'').replace(/import\s*\{([^}]+)\}\s*from ['"]\.\/([^'"]+)['"];?/g,'const {$1}=globalThis.$2;');
 await modules.evaluate(source);
}
console.log(`${passed} tests passed${failed?`, ${failed} failed`:''}`);
if(failed)process.exitCode=1;
