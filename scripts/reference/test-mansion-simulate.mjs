import assert from "node:assert/strict";
import fs from "node:fs";
import { simulate } from "./mansion-simulate.mjs";

const model = JSON.parse(fs.readFileSync(process.argv[2]));
const base = {region:"東京23区内",purchasePrice:30000000,age:20,area:25,walkMinutes:7,years:20};
const result = simulate(model,base);
assert.equal(result.status,"ok");
assert.ok(Math.abs(result.retention - result.ageFactor) < 1e-12);
assert.equal(result.support,"supported");
assert.equal(simulate(model,{...base,years:0}).price, base.purchasePrice);
assert.equal(simulate(model,{...base,years:50}).support, "extrapolation");
assert.equal(simulate(model,{...base,region:"和光市"}).status, "insufficient_data");
assert.equal(simulate(model,{...base,area:0}).status, "invalid_input");
assert.equal(simulate(model,{...base,marketMode:"需給感度"}).status, "market_assumptions_missing");
const linked = simulate(model,{...base,marketMode:"需給感度",demandElasticity:1});
assert.equal(linked.status,"ok");
assert.ok(linked.marketFactor>0);
assert.equal(simulate(model,{...base,years:50,marketMode:"需給感度",demandElasticity:1}).status,"market_assumptions_missing");
assert.ok(simulate(model,{...base,scenario:"楽観"}).price > result.price);
assert.ok(simulate(model,{...base,scenario:"悲観"}).price < result.price);
assert.notEqual(simulate(model,{...base,area:30}).price, result.price);
assert.notEqual(simulate(model,{...base,walkMinutes:15}).price, result.price);
console.log(JSON.stringify({result,linked},null,2));

