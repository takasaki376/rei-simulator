import fs from 'node:fs';
import crypto from 'node:crypto';
import {buildDataReview} from './lib/v2-data-review.mjs';
const previous=JSON.parse(fs.readFileSync('doc/v2-field-comparison.json','utf8')),review=buildDataReview(previous);
const date=process.argv[2]??new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date()),esc=s=>String(s??'').replaceAll('|','\\|').replaceAll('\n',' ');
if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Generation date must be YYYY-MM-DD');
const fields=review.dataFields.map(f=>({path:f.path,type:f.type,optional:f.optional,nullable:f.nullable,store:f.store,scope:f.scope,unit:f.savedUnit,source:f.source}));
const sources=[...new Set(fields.map(f=>f.source.file))].map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}));
const schema={generatedAt:date,description:'Current TypeScript saved-field snapshot; logical JSON records, not SQL DDL; runtime validators remain authoritative.',storage:{portfolio:'rei-portfolio-v2',profile:'rei-profile-v1',projection:'rei-projection-v1'},sources,fields};
fs.writeFileSync('doc/data-schema.json',JSON.stringify(schema,null,2)+'\n');
let md=`# 保存項目辞書\n\n生成日：${date}。現行TypeScript型から抽出した${fields.length}保存パス。配列は\`[]\`、辞書は\`*\`、予測キーは\`{forecast}\`。実レコード件数ではない。任意は親が未登録の場合も含む。\n\n[データ構造・共有・互換規則](data-specification.md)／[機械可読版](data-schema.json)。保存単位の補足：price／down／closing／acquisitionTax／saleCostsは万円、rent／costs／purchaseTerms.initialCash／prepayment.amountは円。型は入力範囲を保証しないため各バリデータも読む。\n\n再生成：\`node scripts/write-current-data-docs.mjs\`。接続進捗は別資料v2-field-comparison.jsonで管理し、この辞書の存在を接続完了の証拠にしない。\n\n`;
for(const [key,group] of Object.entries(review.dataGroups)){const entries=review.dataFields.filter(f=>f.group===key);if(!entries.length)continue;md+=`## ${group.label}\n\n${group.scope}。保存先：${group.store}。\n\n| 保存パス | 型 | 任意 | null可 | 単位 | 元定義 |\n|---|---|---|---|---|---|\n`;for(const f of entries)md+=`| ${esc(f.path)} | ${esc(f.type)} | ${f.optional?'可':'不可'} | ${f.nullable?'可':'不可'} | ${esc(f.savedUnit)} | [${f.source.file}:${f.source.line}](../${f.source.file}:${f.source.line}) |\n`;md+='\n';}
fs.writeFileSync('doc/data-dictionary.md',md);console.log(`Generated ${fields.length} current saved paths from ${sources.length} source files.`);
